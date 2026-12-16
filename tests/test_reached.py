"""Reachable, but nothing to report (#32): the bar shows when the integration vouched for the device, and only then."""

from __future__ import annotations

from datetime import timedelta
import time
from typing import Any
from unittest.mock import patch

from homeassistant.core import HomeAssistant

from common import add_device, tick
from custom_components.pulse.history import Row, reached
from custom_components.pulse.monitor import PulseMonitor
from custom_components.pulse.rhythm import merge_reached, reached_windows

HOUR = 3600.0
DAY = 86400.0
T0 = 1_790_000_000.0
STARTS = [T0, T0 + DAY, T0 + 2 * DAY]


def test_rows_to_times():
    rows = [Row(s, T0 + i * HOUR, T0 + i * HOUR) for i, s in enumerate(["on", "unavailable", "on", "off", "on"])]
    assert reached(rows, "on") == ([(T0, T0 + HOUR), (T0 + 2 * HOUR, T0 + 3 * HOUR)], T0 + 4 * HOUR)
    # Matter: any real value says it is there
    assert reached(rows) == ([(T0, T0 + HOUR)], T0 + 2 * HOUR)


def test_short_breaks_join_and_old_times_go():
    spans = [(T0 + HOUR, T0 + 2 * HOUR), (T0 + 2 * HOUR + 600, T0 + 3 * HOUR), (T0 + 5 * HOUR, T0 + 6 * HOUR)]
    assert merge_reached(spans, T0) == [[T0 + HOUR, T0 + 3 * HOUR], [T0 + 5 * HOUR, T0 + 6 * HOUR]]
    assert merge_reached(spans, T0 + 4 * HOUR) == [[T0 + 5 * HOUR, T0 + 6 * HOUR]]


def test_windows_leave_out_the_outage_and_the_future():
    now = T0 + DAY + 5 * HOUR
    # Gone from 15:40 to 18:17 on the first day: the windows 14-16, 16-18 and 18-20 do not count
    out, back = T0 + 15 * HOUR + 2400, T0 + 18 * HOUR + 1620
    assert reached_windows([[T0, out], [back, now]], [], STARTS, 12, now) == [[0, 7], [10, 15]]
    # Ten minutes into a window are no reason to leave it out; being gone for a whole one is
    assert reached_windows([[T0, T0 + 2 * HOUR + 300]], [], STARTS, 12, now) == [[0, 1]]
    assert reached_windows([], [], STARTS, 12, now) == []


def test_home_assistant_off_says_nothing():
    now = T0 + 12 * HOUR
    spans = [[T0, T0 + 3 * HOUR], [T0 + 7 * HOUR, now]]
    assert reached_windows(spans, [], STARTS, 12, now) == [[0, 1], [4, 6]]
    # The part without data is hatched; a window lying entirely in it has nothing to show
    assert reached_windows(spans, [[T0 + 3 * HOUR, T0 + 7 * HOUR]], STARTS, 12, now) == [[0, 2], [3, 6]]


def _valve(hass: HomeAssistant) -> Any:
    valve = add_device(
        hass,
        "valve",
        "Heizkörper",
        [("binary_sensor", "battery", "battery"), ("binary_sensor", "connection", "connectivity")],
        manufacturer="Tado",
        model="VA02",
        platform="tado",
    )
    hass.states.async_set(valve.entities["battery"], "off")
    hass.states.async_set(valve.entities["connection"], "on")
    return valve


async def _found(hass: HomeAssistant, setup: Any, rows: dict[str, Any]) -> tuple[PulseMonitor, Any, Any]:
    monitor: PulseMonitor = setup["monitor"]

    async def _load(*_args: Any) -> dict[str, Any]:
        return rows

    with patch("custom_components.pulse.monitor.async_load_reached", _load):
        valve = _valve(hass)
        monitor._rediscover()
        await hass.async_block_till_done()
        device = monitor.devices[valve.device_id]
        if device.record["reached"] is None:
            await monitor._async_learn_reached()
    return monitor, valve, device


async def test_outage_stays_out_of_the_bar(hass: HomeAssistant, setup):
    monitor, valve, device = await _found(hass, setup, {})
    freezer = setup["freezer"]
    assert device.record["last_level"] is None and device.record["events"] == []
    for _ in range(4):
        await tick(hass, freezer, timedelta(minutes=15))
    assert len(device.record["reached"]) == 1
    up_to = device.record["reached"][0][1]
    for entity_id in valve.entities.values():
        hass.states.async_set(entity_id, "unavailable")
    await hass.async_block_till_done()
    for _ in range(20):
        await tick(hass, freezer, timedelta(minutes=15))
    assert device.record["reached"][-1][1] <= up_to + 60
    hass.states.async_set(valve.entities["battery"], "off")
    hass.states.async_set(valve.entities["connection"], "on")
    await hass.async_block_till_done()
    for _ in range(12):
        await tick(hass, freezer, timedelta(minutes=15))
    assert len(device.record["reached"]) == 2
    now = time.time()
    data = monitor.serialize(device, now)
    assert data["reason_key"] == "ok_reachable"
    # The last window counts again, and the five hours it was gone leave a hole of at least two windows
    current = int((now - monitor.day_starts()[0]) // (2 * HOUR))
    assert data["reached"][-1][1] == current + 1
    covered = {i for a, b in data["reached"] for i in range(a, b)}
    assert len([i for i in range(current - 4, current) if i not in covered]) >= 2


async def test_past_days_come_from_the_recorder_once(hass: HomeAssistant, setup):
    now = time.time()
    entity_id = "binary_sensor.valve_connection"
    valve_rows: dict[str, Any] = {}
    monitor, valve, device = await _found(hass, setup, valve_rows)
    device.record["reached"] = None
    entity_id = valve.entities["connection"]
    calls: list[list[str]] = []

    async def _load(_hass: Any, ids: list[str], _days: int, online: Any) -> dict[str, Any]:
        calls.append(ids)
        assert online == {entity_id: "on"}
        return {entity_id: ([(now - 6 * DAY, now - 3 * DAY)], now - 2 * DAY)}

    with patch("custom_components.pulse.monitor.async_load_reached", _load):
        await monitor._async_learn_reached()
        await monitor._async_learn_reached()
    assert calls == [[entity_id]]
    assert [round((b - a) / DAY, 1) for a, b in device.record["reached"]] == [3.0, 2.0]


async def test_device_nobody_vouches_for_has_none(hass: HomeAssistant, setup):
    monitor: PulseMonitor = setup["monitor"]
    plain = next(d for d in monitor.devices.values() if d.spec.reachable_via is None)
    await tick(hass, setup["freezer"], timedelta(minutes=5))
    assert plain.record["reached"] is None
    assert monitor.serialize(plain, time.time())["reached"] == []
