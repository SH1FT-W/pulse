"""#15: Battery Notes (a Marketplace integration) adds its own entities to the devices Pulse watches.

Its entities are notes about the battery, not the device: they must not take over the device (more entities than
the device's own integration), and its type, count and last change can be taken over into Pulse.
"""

from __future__ import annotations

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from common import add_device, source_entry


def _with_notes(
    hass: HomeAssistant,
    slug: str,
    name: str,
    battery_type: str = "AAA",
    quantity: int = 2,
    platform: str = "zha",
    manufacturer: str = "IKEA",
):
    door = add_device(
        hass,
        slug,
        name,
        [("binary_sensor", "contact", "door"), ("sensor", "battery", "battery")],
        manufacturer=manufacturer,
        model="Door sensor",  # not in Pulse's own battery library
        platform=platform,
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


async def test_import_shows_the_type_over_the_ring_preset(hass: HomeAssistant, setup):
    """A Ring device preset as "built-in rechargeable": a battery type from Battery Notes would stay hidden behind
    that kind and still count as taken over. The kind came from the preset, so the import sets it back."""
    monitor = setup["monitor"]
    ring, _ = _with_notes(hass, "ring_cam", "Kamera", "CR123A", 2, platform="ring", manufacturer="Ring")
    monitor.async_rediscover()
    await hass.async_block_till_done()
    record = monitor.devices[ring.device_id].record
    assert record["chemistry"] == "builtin" and record["chemistry_preset"]
    assert monitor.import_battery_notes() == {"types": 1, "changes": 0}
    assert (record["battery_type"], record["battery_count"], record["chemistry"]) == ("CR123A", 2, None)
    assert not record["chemistry_preset"]
    assert monitor.devices[ring.device_id].battery_info is not None


async def test_import_leaves_a_kind_the_owner_chose(hass: HomeAssistant, setup):
    """Built in or no battery, chosen by the owner: the type is not taken over, and not counted."""
    monitor = setup["monitor"]
    ring, _ = _with_notes(hass, "ring_door", "Klingel", "CR123A", 1, platform="ring", manufacturer="Ring")
    hall, _ = _with_notes(hass, "hall", "Flurtür", "CR2032", 1)
    monitor.async_rediscover()
    await hass.async_block_till_done()
    monitor.update_device(ring.device_id, {"chemistry": "builtin"})
    monitor.update_device(hall.device_id, {"chemistry": "none"})
    assert not monitor.devices[ring.device_id].record["chemistry_preset"]
    for overwrite in (False, True):
        assert monitor.import_battery_notes(overwrite) == {"types": 0, "changes": 0}
    assert monitor.devices[ring.device_id].record["battery_type"] is None
    assert monitor.devices[ring.device_id].record["chemistry"] == "builtin"
    assert monitor.devices[hall.device_id].record["battery_type"] is None
    assert monitor.devices[hall.device_id].record["chemistry"] == "none"


async def test_kind_set_for_several_devices_is_the_owners(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    ring, _ = _with_notes(hass, "ring_side", "Seite", "AA", 2, platform="ring", manufacturer="Ring")
    monitor.async_rediscover()
    await hass.async_block_till_done()
    assert monitor.devices[ring.device_id].record["chemistry_preset"]
    monitor.update_battery_many([ring.device_id], {"chemistry": "builtin"})
    assert monitor.import_battery_notes() == {"types": 0, "changes": 0}


async def test_rechargeable_in_battery_notes_is_a_kind_not_a_type(hass: HomeAssistant, setup):
    """Battery Notes calls a Ring doorbell's pack "Rechargeable" and uses "MANUAL" as a placeholder: neither is a
    battery to buy. "Rechargeable" becomes the kind "built in" where none is set, the preset stays."""
    monitor = setup["monitor"]
    ring, _ = _with_notes(hass, "ring_bell", "Klingel", "Rechargeable", 1, platform="ring", manufacturer="Ring")
    hall, _ = _with_notes(hass, "hall", "Flurtür", "USB-C Rechargeable", 1)
    cellar, _ = _with_notes(hass, "cellar", "Keller", "MANUAL", 1)
    monitor.async_rediscover()
    await hass.async_block_till_done()
    assert monitor.import_battery_notes() == {"types": 1, "changes": 0}
    ring_record = monitor.devices[ring.device_id].record
    assert (ring_record["battery_type"], ring_record["chemistry"]) == (None, "builtin")
    assert not ring_record["chemistry_preset"]  # Battery Notes says so too: a later real type does not replace it
    hall_record = monitor.devices[hall.device_id].record
    assert (hall_record["battery_type"], hall_record["chemistry"]) == (None, "builtin")
    assert monitor.devices[cellar.device_id].record["battery_type"] is None
    assert monitor.import_battery_notes(overwrite=True) == {"types": 0, "changes": 0}
