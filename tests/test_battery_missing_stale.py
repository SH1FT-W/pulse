"""#12: "Battery level missing" stays after the battery entity that had no value is disabled."""

from __future__ import annotations

from datetime import timedelta
import time

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from common import seed, tick
from custom_components.pulse.monitor import PulseMonitor

HOUR = 3600.0


async def test_disabled_battery_entity_ends_battery_missing(hass: HomeAssistant, setup):
    """A valve on a wall adapter whose backup battery entity is always unknown: disabling that entity is the
    way to say "no battery". The device stays watched (added by hand), the finding has to go."""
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

    monitor.set_manual(door.device_id, True)
    er.async_get(hass).async_update_entity(door.entities["battery"], disabled_by=er.RegistryEntryDisabler.USER)
    hass.states.async_remove(door.entities["battery"])
    await hass.async_block_till_done()
    monitor._rediscover()
    hass.states.async_set(door.entities["contact"], "off")
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    device = monitor.devices[door.device_id]
    assert device.spec.battery is None
    assert device.record["battery_missing_since"] is None
    assert device.reason["key"] != "battery_missing"
    assert monitor.serialize(device, time.time())["battery"]["missing_since"] is None
