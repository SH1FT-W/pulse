"""Calendar in the device detail (#35): 7 or 14 days, reachable windows, report times of one day."""

from __future__ import annotations

import time
from typing import Any

from homeassistant.core import HomeAssistant

from custom_components.pulse.const import KEEP_DAYS, MAX_EVENTS, STRIP_DAYS

DAY = 86400.0


async def _ask(client: Any, message: dict[str, Any]) -> dict[str, Any]:
    await client.send_json_auto_id(message)
    response: dict[str, Any] = await client.receive_json()
    while response.get("type") == "event":
        response = await client.receive_json()
    return response


async def test_fourteen_days(hass: HomeAssistant, setup, hass_ws_client):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    now = time.time()
    monitor.devices[door].record["events"] = [now - 10 * DAY, now - 3600]
    client = await hass_ws_client(hass)
    beat = (await _ask(client, {"type": "pulse/heartbeat", "device_ids": [door], "days": 14}))["result"]
    assert beat["days"] == KEEP_DAYS and len(beat["day_starts"]) == 15
    assert len(beat["devices"][door]) == 14 and len(beat["strips"][door]) == 14 * 12
    assert sum(b or 0 for b in beat["strips"][door]) == 2
    # Seven days stay the default and do not see the older report, also right after the longer window
    week = (await _ask(client, {"type": "pulse/heartbeat", "device_ids": [door]}))["result"]
    assert week["days"] == STRIP_DAYS and week["day_starts"] == beat["day_starts"][7:]
    assert sum(b or 0 for b in week["strips"][door]) == 1
    refused = await _ask(client, {"type": "pulse/heartbeat", "device_ids": [door], "days": 30})
    assert not refused["success"]


async def test_no_data_windows_do_not_mix(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    now = time.time()
    monitor.store.uptime = [[now - 13 * DAY, now - 10 * DAY], [now - 9 * DAY, now]]
    long, week = monitor.day_starts(KEEP_DAYS)[0], monitor.day_starts()[0]
    for _ in range(2):  # the second round comes from the cache
        assert [now - 10 * DAY, now - 9 * DAY] in monitor.no_data(long, now, KEEP_DAYS)
        assert monitor.no_data(week, now) == []


async def test_full_storage_is_no_silence(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    now = time.time()
    events = [now - (MAX_EVENTS - i) * 120.0 for i in range(MAX_EVENTS)]
    monitor.devices[door].record["events"] = events
    assert monitor.heartbeats([door], KEEP_DAYS)["known_from"] == {door: events[0]}
    assert monitor.heartbeats([door])["known_from"] == {}
    monitor.devices[door].record["events"] = events[1:]
    assert monitor.heartbeats([door], KEEP_DAYS)["known_from"] == {}


async def test_reachable_windows(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    device = monitor.devices[setup["devices"]["door"].device_id]
    now = time.time()
    monitor.store.uptime = [[now - 20 * DAY, now]]
    device.record["reached"] = [[now - 13 * DAY, now]]
    device.spec.reachable_via = "Tado"
    week = monitor.heartbeats([device.device_id])["reached"][device.device_id]
    long = monitor.heartbeats([device.device_id], KEEP_DAYS)["reached"][device.device_id]
    assert week == monitor.serialize(device, now)["reached"]
    assert week[0][0] == 0 and long[0][0] > 0
    assert long[-1][1] == week[-1][1] + 7 * 12


async def test_report_times(hass: HomeAssistant, setup, hass_ws_client, hass_read_only_access_token):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    starts = monitor.day_starts(KEEP_DAYS)
    day = starts[5]
    events = [day - 1, day, day + 3600.5, starts[6] - 1, starts[6]]
    monitor.devices[door].record["events"] = events
    client = await hass_ws_client(hass, hass_read_only_access_token)
    ask = {"type": "pulse/report_times", "device_id": door, "day_start": day}
    result = (await _ask(client, ask))["result"]
    assert result == {"times": events[1:4], "merge_seconds": 120.0}
    for wrong in ({"device_id": "x"}, {"day_start": day + 1}, {"day_start": starts[-1]}):
        assert (await _ask(client, {**ask, **wrong}))["error"]["code"] == "not_found"
