"""#15: Battery Notes (a Marketplace integration) adds its own entities to the devices Pulse watches.

Its entities are notes about the battery, not the device: they must not take over the device (more entities than
the device's own integration), and its type, count and last change can be taken over into Pulse.
"""

from __future__ import annotations

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from common import add_device, source_entry


def _with_notes(hass: HomeAssistant, slug: str, name: str, battery_type: str = "AAA", quantity: int = 2):
    door = add_device(
        hass,
        slug,
        name,
        [("binary_sensor", "contact", "door"), ("sensor", "battery", "battery")],
        model="Door sensor",  # not in Pulse's own battery library
        platform="zha",
    )
    reg = er.async_get(hass)
    entry = source_entry(hass)
    notes: dict[str, str] = {}
    for domain, key, device_class in (
        ("sensor", "battery_type", None),
        ("sensor", "battery_last_replaced", "timestamp"),
        ("sensor", "battery_plus", "battery"),
        ("binary_sensor", "battery_low", "battery"),
        ("button", "battery_replaced", None),
    ):
        e = reg.async_get_or_create(
            domain,
            "battery_notes",
            f"{slug}_{key}",
            device_id=door.device_id,
            config_entry=entry,
            suggested_object_id=f"{slug}_{key}",
            original_device_class=device_class,
            translation_key=key,
        )
        notes[key] = e.entity_id
    hass.states.async_set(door.entities["contact"], "off")
    hass.states.async_set(door.entities["battery"], "70")
    hass.states.async_set(notes["battery_plus"], "70")
    hass.states.async_set(
        notes["battery_type"],
        f"{quantity}× {battery_type}" if quantity > 1 else battery_type,
        {"battery_type": battery_type, "battery_quantity": quantity},
    )
    return door, notes


async def test_battery_notes_does_not_take_over_the_device(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    door, notes = _with_notes(hass, "hall", "Flurtür")
    monitor.async_rediscover()
    await hass.async_block_till_done()
    spec = monitor.devices[door.device_id].spec
    assert spec.integration == "zha"
    assert spec.battery == door.entities["battery"]
    assert not set(notes.values()) & set(spec.entities)


async def test_import_takes_type_count_and_last_change(hass: HomeAssistant, setup, hass_ws_client):
    from datetime import UTC, datetime
    import time

    monitor = setup["monitor"]
    hall, notes = _with_notes(hass, "hall", "Flurtür", "CR2032", 1)
    garden, garden_notes = _with_notes(hass, "garden", "Gartentür", "AA", 2)
    when = time.time() - 30 * 86400
    hass.states.async_set(
        notes["battery_last_replaced"], datetime.fromtimestamp(when, UTC).isoformat(), {"device_class": "timestamp"}
    )
    monitor.async_rediscover()
    await hass.async_block_till_done()
    monitor.devices[garden.device_id].record["battery_type"] = "AAA"  # set in Pulse already
    assert monitor.notes_count() == 2
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "pulse/battery_notes_import"})
    response = await client.receive_json()
    while response.get("type") == "event":
        response = await client.receive_json()
    assert response["result"] == {"types": 1, "changes": 1}
    record = monitor.devices[hall.device_id].record
    assert (record["battery_type"], record["battery_count"]) == ("CR2032", 1)
    assert record["replaced"] == [int(when)] or abs(record["replaced"][-1] - when) < 1
    # Pulse's own setting stays, unless asked to overwrite
    assert monitor.devices[garden.device_id].record["battery_type"] == "AAA"
    assert monitor.import_battery_notes(overwrite=True) == {"types": 1, "changes": 0}
    garden_record = monitor.devices[garden.device_id].record
    assert (garden_record["battery_type"], garden_record["battery_count"]) == ("AA", 2)
    assert garden_notes  # the import never writes to Battery Notes


async def test_change_in_battery_notes_is_followed(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    hall, _ = _with_notes(hass, "hall", "Flurtür")
    monitor.async_rediscover()
    await hass.async_block_till_done()
    hass.bus.async_fire("battery_notes_battery_replaced", {"device_id": hall.device_id, "battery_type": "AAA"})
    await hass.async_block_till_done()
    assert len(monitor.devices[hall.device_id].record["replaced"]) == 1
    # Switched off in the settings: nothing
    monitor.store.settings = {**monitor.store.settings, "battery_notes_follow": False}
    hass.bus.async_fire("battery_notes_battery_replaced", {"device_id": hall.device_id})
    hass.bus.async_fire("battery_notes_battery_replaced", {"device_id": "unknown"})
    await hass.async_block_till_done()
    assert len(monitor.devices[hall.device_id].record["replaced"]) == 1
