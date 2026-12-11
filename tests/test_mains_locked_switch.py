"""#19: a HomeWizard Energy Socket with its switch lock on keeps the outlet switch unavailable for good, while its
power and energy sensors keep updating. The socket is there; Pulse must not call it unreachable."""

from __future__ import annotations

from datetime import timedelta

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er, issue_registry as ir

from common import add_device, tick
from custom_components.pulse.const import DOMAIN


def _socket(hass: HomeAssistant, slug: str = "socket"):
    socket = add_device(
        hass,
        slug,
        "Energy Socket",
        [("switch", "power_on", "outlet"), ("sensor", "power", "power"), ("sensor", "energy", "energy")],
        manufacturer="HomeWizard",
        model="HWE-SKT",
        platform="homewizard",
    )
    reg = er.async_get(hass)
    reg.async_update_entity(socket.entities["power"], capabilities={"state_class": "measurement"})
    reg.async_update_entity(socket.entities["energy"], capabilities={"state_class": "total_increasing"})
    return socket


async def test_locked_switch_with_live_sensors_is_reachable(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    socket = _socket(hass)
    hass.states.async_set(socket.entities["power_on"], "on")
    hass.states.async_set(socket.entities["power"], "12.0")
    monitor.async_rediscover()
    await hass.async_block_till_done()
    device = monitor.devices[socket.device_id]
    # Switch lock on: HomeWizard marks the outlet switch unavailable, the meter keeps measuring
    hass.states.async_set(socket.entities["power_on"], "unavailable")
    for i in range(3 * 24):
        hass.states.async_set(socket.entities["power"], f"{12 + i % 5}.0")
        await tick(hass, setup["freezer"], timedelta(hours=1))
    assert device.unavailable_since is None
    assert device.status != "failed"
    assert ir.async_get(hass).async_get_issue(DOMAIN, f"failed_{socket.device_id}") is None


async def test_socket_with_everything_gone_is_still_unreachable(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    socket = _socket(hass, "socket2")
    hass.states.async_set(socket.entities["power_on"], "on")
    hass.states.async_set(socket.entities["power"], "12.0")
    monitor.async_rediscover()
    await hass.async_block_till_done()
    device = monitor.devices[socket.device_id]
    for key in ("power_on", "power", "energy"):
        hass.states.async_set(socket.entities[key], "unavailable")
    await tick(hass, setup["freezer"], timedelta(hours=3))
    assert device.unavailable_since is not None
    assert (device.status, device.reason["key"]) == ("failed", "unavailable")
    issue = ir.async_get(hass).async_get_issue(DOMAIN, f"failed_{socket.device_id}")
    assert issue is not None
    # A mains device has no battery: its repair notice must not say so
    assert issue.translation_key == "device_failed_mains"
