"""#27: a device that can run on batteries but is powered by USB: "No battery" as the kind of battery."""

from __future__ import annotations

from datetime import timedelta
import time

from homeassistant.core import HomeAssistant

from common import seed, tick
from custom_components.pulse.forecast import Forecast
from custom_components.pulse.monitor import PulseMonitor

HOUR = 3600.0


async def _missing(hass: HomeAssistant, setup) -> None:
    """A siren on USB: its battery entity never has a value, everything else reports."""
    monitor: PulseMonitor = setup["monitor"]
    door = setup["devices"]["door"]
    device = monitor.devices[door.device_id]
    seed(monitor, door.device_id, 1800, 200, time.time() - 60)
    hass.states.async_set(door.entities["battery"], "unknown")
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    device.record["battery_missing_since"] = time.time() - 39 * HOUR
    hass.states.async_set(door.entities["contact"], "on")
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    assert (device.status, device.reason["key"]) == ("watch", "battery_missing")


async def test_no_battery_ends_battery_missing(hass: HomeAssistant, setup, hass_ws_client):
    monitor: PulseMonitor = setup["monitor"]
    door = setup["devices"]["door"]
    await _missing(hass, setup)
    device = monitor.devices[door.device_id]

    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "pulse/device", "device_id": door.device_id, "chemistry": "none"})
    assert (await client.receive_json())["success"]
    assert device.reason["key"] != "battery_missing" and not device.problem
    assert device.record["battery_missing_since"] is None
    shown = monitor.serialize(device, time.time())["battery"]
    assert shown["chemistry"] == "none" and shown["missing_since"] is None and shown["type"] is None

    # still watched: the entity stays without a value, a day later nothing has come back
    hass.states.async_set(door.entities["contact"], "off")
    await tick(hass, setup["freezer"], timedelta(hours=30))
    hass.states.async_set(door.entities["contact"], "on")
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    assert device.reason["key"] != "battery_missing"
    assert device.record["battery_missing_since"] is None

    # batteries in again: the kind is taken back and the missing level is a finding again
    monitor.update_device(door.device_id, {"chemistry": None})
    await tick(hass, setup["freezer"], timedelta(hours=30))
    hass.states.async_set(door.entities["contact"], "off")
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    assert device.reason["key"] == "battery_missing"


async def test_no_battery_ignores_what_the_entity_says(hass: HomeAssistant, setup):
    """Some devices report 0 % or "low" without batteries in them: neither is a finding, nor due, nor a change."""
    monitor: PulseMonitor = setup["monitor"]
    door = setup["devices"]["door"]
    device = monitor.devices[door.device_id]
    seed(monitor, door.device_id, 1800, 200, time.time() - 60)
    device.record.update(battery_type="CR2032", chemistry="none")
    device.forecast = Forecast(days_min=3, days_max=9, until=time.time() + 6 * 86400, rate_per_week=7.0, threshold=10.0)
    hass.states.async_set(door.entities["battery"], "3")
    hass.states.async_set(door.entities["contact"], "on")
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    assert not device.problem
    assert device not in monitor.notifier.due_batteries()
    assert monitor.battery_level(device) is None and monitor.battery_percent(device) is None
    assert device.battery_info is None
    assert monitor.stock_devices().get("CR2032", []) == [
        (d, n) for d, n in monitor.stock_devices().get("CR2032", []) if d != door.device_id
    ]
    shown = monitor.serialize(device, time.time())["battery"]
    assert shown["level"] is None and shown["low"] is False and shown["forecast"] is None

    # a jump to 100 % is no battery change
    hass.states.async_set(door.entities["battery"], "100")
    await tick(hass, setup["freezer"], timedelta(minutes=30))
    hass.states.async_set(door.entities["battery"], "100", {"again": 1})
    await tick(hass, setup["freezer"], timedelta(minutes=30))
    assert device.record["replaced"] == []
    # the type is kept for the day batteries go in again
    assert device.record["battery_type"] == "CR2032"
