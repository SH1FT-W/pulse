"""Dashboard card (custom:pulse-card): a small read-only payload over `pulse/card`."""

from __future__ import annotations

from datetime import timedelta
import time

from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar, device_registry as dr

from common import seed, tick


async def _first_event(client) -> dict:
    result = await client.receive_json()
    assert result["success"], result
    event = await client.receive_json()
    return event["event"]


async def test_card_payload(hass: HomeAssistant, setup, hass_ws_client, hass_read_only_access_token):
    monitor = setup["monitor"]
    devices = setup["devices"]
    door = devices["door"].device_id
    now = time.time()
    # The door reported every 10 minutes for a week and has been silent for two days
    seed(monitor, door, 600, 1000, now - 2 * 86400)
    monitor._tick(None)
    await hass.async_block_till_done()
    assert monitor.devices[door].problem

    # Read only users see the card too (like the panel), it carries no settings or recipients
    client = await hass_ws_client(hass, hass_read_only_access_token)
    await client.send_json_auto_id({"type": "pulse/card", "language": "de", "limit": 3})
    payload = await _first_event(client)
    assert payload["loaded"] is True
    assert payload["summary"]["total"] == 4
    assert payload["summary"]["problems"] == 1
    assert "settings" not in payload and "targets" not in payload
    row = payload["devices"][0]
    assert row["id"] == door
    assert row["silence_start"] is not None
    assert len(row["days"]) == 7
    assert row["days"][-1] == "silent" and "on" in row["days"]
    assert payload["more"] == 0

    # Only one area; an unknown area shows nothing, not everything
    area = ar.async_get(hass).async_create("Flur")
    dr.async_get(hass).async_update_device(door, area_id=area.id)
    monitor.async_rediscover()
    await hass.async_block_till_done()
    await client.send_json_auto_id({"type": "pulse/card", "area_id": area.id})
    payload = await _first_event(client)
    assert payload["summary"]["total"] == 1
    await client.send_json_auto_id({"type": "pulse/card", "area_id": "gone"})
    payload = await _first_event(client)
    assert payload["summary"]["total"] == 0


async def test_card_follows_updates(hass: HomeAssistant, setup, hass_ws_client):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "pulse/card"})
    payload = await _first_event(client)
    assert payload["last_replaced"] is None
    monitor.mark_replaced(door, "manual")
    await tick(hass, setup["freezer"], timedelta(seconds=2))  # updates are bundled to one a second
    event = await client.receive_json()
    assert event["event"]["last_replaced"]["id"] == door
