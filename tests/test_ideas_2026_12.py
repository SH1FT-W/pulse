"""Ideas from the user test round (Dec 2026): seasonal areas, weekly overview, pause reminders, Ring/Eufy batteries,
battery attributes, cloud switch and the "Why?" data of the device detail."""

from __future__ import annotations

from datetime import timedelta
import time

from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar, device_registry as dr, entity_registry as er

from common import add_device, seed, tick
from custom_components.pulse import battery as batt
from custom_components.pulse.const import DOMAIN


def titles(setup) -> list[str]:
    return [p.data["title"] for p in setup["pushes"]]


async def test_seasonal_area_makes_its_devices_seasonal(hass: HomeAssistant, setup, hass_ws_client):
    monitor = setup["monitor"]
    thermo_id = setup["devices"]["thermo"].device_id
    door_id = setup["devices"]["door"].device_id
    area = ar.async_get(hass).async_create("Ferienhaus")
    dr.async_get(hass).async_update_device(thermo_id, area_id=area.id)
    await tick(hass, setup["freezer"], timedelta(seconds=10))
    assert not monitor.devices[thermo_id].spec.seasonal

    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "pulse/settings", "settings": {"seasonal_areas": [area.id, area.id]}})
    result = await client.receive_json()
    assert result["success"] and result["result"]["settings"]["seasonal_areas"] == [area.id]
    await tick(hass, setup["freezer"], timedelta(seconds=10))
    assert monitor.devices[thermo_id].spec.seasonal
    assert not monitor.devices[door_id].spec.seasonal  # other rooms stay as they are
    # The panel gets the areas to choose from
    await client.send_json({"id": 2, "type": "pulse/subscribe"})
    assert (await client.receive_json())["success"]
    event = await client.receive_json()
    assert {"id": area.id, "name": "Ferienhaus"} in event["event"]["areas"]


async def test_weekly_overview_only_when_switched_on(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    door_id = setup["devices"]["door"].device_id
    monitor.mark_replaced(door_id)
    seed(monitor, setup["devices"]["thermo"].device_id, 3000, 200, time.time() - 6 * 3600)
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    setup["pushes"].clear()
    # 2026-10-03 is a Saturday; off by default: nothing at the summary time
    setup["freezer"].move_to("2026-10-03 16:00:30+00:00")
    await tick(hass, setup["freezer"], timedelta(seconds=1))
    assert "Pulse diese Woche" not in titles(setup)

    monitor.store.settings["weekly_summary"] = True
    monitor.store.settings["weekly_day"] = 6  # Sunday
    setup["freezer"].move_to("2026-10-04 16:00:30+00:00")
    await tick(hass, setup["freezer"], timedelta(seconds=1))
    weekly = [p for p in setup["pushes"] if p.data["title"] == "Pulse diese Woche"]
    assert len(weekly) == 1
    message = weekly[0].data["message"]
    assert "im Takt" in message and "Brauchen dich: Aquarium Temperatur" in message
    assert "Batteriewechsel diese Woche: 1." in message
    # Once only: the next minutes and a Monday send nothing more
    await tick(hass, setup["freezer"], timedelta(minutes=5))
    setup["freezer"].move_to("2026-10-05 16:00:30+00:00")
    await tick(hass, setup["freezer"], timedelta(seconds=1))
    assert len([t for t in titles(setup) if t == "Pulse diese Woche"]) == 1


async def test_weekly_overview_not_while_paused(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    monitor.store.settings["weekly_summary"] = True
    monitor.store.settings["weekly_day"] = 5  # Saturday
    monitor.pause(None)
    setup["freezer"].move_to("2026-10-03 16:00:30+00:00")
    await tick(hass, setup["freezer"], timedelta(seconds=1))
    assert not monitor.notifier.send_weekly()
    assert "Pulse diese Woche" not in titles(setup)
    assert not any(m["title"] == "Pulse diese Woche" for m in monitor.notifier.queue)


async def test_open_pause_reminds_every_week(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    monitor.pause(None)
    # Six days on: no reminder yet
    setup["freezer"].move_to("2026-10-09 16:00:30+00:00")
    await tick(hass, setup["freezer"], timedelta(seconds=1))
    assert "Pulse ist noch pausiert" not in titles(setup)
    # A week: one reminder, although Pulse is paused
    setup["freezer"].move_to("2026-10-10 16:00:30+00:00")
    await tick(hass, setup["freezer"], timedelta(seconds=1))
    await tick(hass, setup["freezer"], timedelta(minutes=5))
    reminders = [p for p in setup["pushes"] if p.data["title"] == "Pulse ist noch pausiert"]
    assert len(reminders) == 1 and "Seit 7 Tagen" in reminders[0].data["message"]
    # Day 8: none
    setup["freezer"].move_to("2026-10-11 16:00:30+00:00")
    await tick(hass, setup["freezer"], timedelta(seconds=1))
    assert titles(setup).count("Pulse ist noch pausiert") == 1


async def test_pause_with_an_end_gives_no_weekly_reminder(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    monitor.pause(24 * 30)
    setup["freezer"].move_to("2026-10-10 16:00:30+00:00")
    await tick(hass, setup["freezer"], timedelta(seconds=1))
    assert "Pulse ist noch pausiert" not in titles(setup)


async def test_long_pause_says_when_pulse_watches_again(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    await hass.services.async_call(DOMAIN, "pause", {"hours": 48}, blocking=True)
    await tick(hass, setup["freezer"], timedelta(hours=47))
    assert "Pulse passt wieder auf" not in titles(setup)
    await tick(hass, setup["freezer"], timedelta(hours=1, minutes=1))
    assert not monitor.paused()
    assert titles(setup).count("Pulse passt wieder auf") == 1


async def test_short_pause_ends_quietly(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    monitor.pause(4)
    await tick(hass, setup["freezer"], timedelta(hours=4, minutes=1))
    assert not monitor.paused() and "Pulse passt wieder auf" not in titles(setup)


def _ring(hass: HomeAssistant, slug: str = "ring_door"):
    return add_device(
        hass,
        slug,
        "Klingel",
        [("sensor", "battery", "battery"), ("binary_sensor", "ding", "occupancy")],
        manufacturer="Ring",
        model="Video Doorbell 4",
        platform="ring",
    )


async def test_ring_battery_is_preset_as_built_in_once(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    ring = _ring(hass)
    hass.states.async_set(ring.entities["battery"], "80")
    monitor._rediscover()
    await hass.async_block_till_done()
    device = monitor.devices[ring.device_id]
    assert device.record["chemistry"] == batt.BUILTIN and device.battery_info is None
    # The owner sets it back to "unknown": a restart (the device is new to the monitor) leaves that alone
    monitor.update_device(ring.device_id, {"chemistry": None})
    monitor.devices.pop(ring.device_id)
    monitor._rediscover()
    assert monitor.devices[ring.device_id].record["chemistry"] is None


async def test_ring_with_a_battery_type_set_is_left_alone(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    ring = _ring(hass, "ring_cam")
    monitor.store.record(ring.device_id).update(battery_type="CR123A", battery_count=2)
    hass.states.async_set(ring.entities["battery"], "80")
    monitor._rediscover()
    record = monitor.devices[ring.device_id].record
    assert record["chemistry"] is None and record["builtin_preset"]


async def test_other_integrations_get_no_preset(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    for key in ("thermo", "door", "leak"):
        record = monitor.devices[setup["devices"][key].device_id].record
        assert record["chemistry"] != batt.BUILTIN and not record["builtin_preset"]


async def test_status_sensor_names_the_battery(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    door_id = setup["devices"]["door"].device_id
    monitor.update_device(door_id, {"battery_type": "CR2032", "battery_count": 2, "chemistry": "lithium"})
    monitor.mark_replaced(door_id)
    await tick(hass, setup["freezer"], timedelta(seconds=2))
    status = next(
        e.entity_id
        for e in er.async_get(hass).entities.values()
        if e.platform == DOMAIN and e.device_id == door_id and e.translation_key == "status"
    )
    attrs = hass.states.get(status).attributes
    assert attrs["battery_type"] == "2× CR2032"
    assert attrs["battery_kind"] == "lithium"
    assert attrs["battery_replaced"].startswith("2026-10-03T10:00")
    assert attrs["battery_until"] is None  # no forecast yet


async def test_battery_until_is_the_local_day_of_the_forecast(hass: HomeAssistant, setup):
    from custom_components.pulse.forecast import Forecast
    from custom_components.pulse.sensor import _battery_attributes

    monitor = setup["monitor"]
    device = monitor.devices[setup["devices"]["door"].device_id]
    # 23:30 UTC is already the next day in Berlin
    until = 1_791_243_000.0  # 2026-10-05 23:30 UTC
    device.forecast = Forecast(days_min=1, days_max=3, until=until, rate_per_week=5, threshold=10)
    assert _battery_attributes(device)["battery_until"] == "2026-10-06"


async def test_cloud_can_be_set_by_hand(hass: HomeAssistant, setup, hass_ws_client):
    monitor = setup["monitor"]
    thermo_id = setup["devices"]["thermo"].device_id
    device = monitor.devices[thermo_id]
    assert not device.cloud
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "pulse/device", "device_id": thermo_id, "cloud": True})
    assert (await client.receive_json())["success"]
    assert device.cloud
    serialized = monitor.serialize(device, time.time())
    assert serialized["cloud"] is True and serialized["cloud_auto"] is False
    # A poll repeating the same value is no sign of life any more
    count = len(device.record["events"])
    hass.states.async_set(setup["devices"]["thermo"].entities["temperature"], "21.0", force_update=True)
    await hass.async_block_till_done()
    hass.states.async_set(setup["devices"]["thermo"].entities["temperature"], "21.0", force_update=True)
    await hass.async_block_till_done()
    assert len(device.record["events"]) <= count + 1
    # Back to automatic
    await client.send_json({"id": 2, "type": "pulse/device", "device_id": thermo_id, "cloud": None})
    assert (await client.receive_json())["success"]
    assert not device.cloud and device.record["cloud"] is None


async def test_why_names_what_vouches_for_the_device(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    thermo = monitor.devices[setup["devices"]["thermo"].device_id]
    why = monitor.serialize(thermo, time.time())["why"]
    assert why == {"entities": len(thermo.spec.entities), "via": None, "reachable": None}


async def test_ring_intercom_with_more_ring_plus_entities_is_preset(hass: HomeAssistant, setup):
    """Daniel's Ring Intercom: Ring Plus brings more entities than Ring, so the main integration is ring_plus."""
    monitor = setup["monitor"]
    intercom = add_device(
        hass,
        "intercom",
        "Eingangstür",
        [
            ("sensor", "battery", "battery"),
            ("binary_sensor", "ding", "occupancy"),
            ("sensor", "signal", "signal_strength"),
        ],
        manufacturer="Ring",
        model="Intercom",
        platform="ring_plus",
    )
    from custom_components.pulse.const import BUILTIN_BATTERY_INTEGRATIONS

    er.async_get(hass).async_get_or_create(
        "event", "ring", "intercom_ding_ring", device_id=intercom.device_id, config_entry=None
    )
    hass.states.async_set(intercom.entities["battery"], "80")
    monitor._rediscover()
    device = monitor.devices[intercom.device_id]
    assert device.spec.integration == "ring_plus"
    assert "ring_plus" in BUILTIN_BATTERY_INTEGRATIONS
    assert device.record["chemistry"] == batt.BUILTIN


async def test_device_with_only_one_ring_entity_counts(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    door = add_device(
        hass,
        "chime_sensor",
        "Klingeltaster",
        [("sensor", "battery", "battery"), ("sensor", "temp", "temperature"), ("sensor", "hum", "humidity")],
        manufacturer="Ring",
        model="Doorbell",
    )
    er.async_get(hass).async_get_or_create("sensor", "ring", "chime_sensor_wifi", device_id=door.device_id)
    hass.states.async_set(door.entities["battery"], "70")
    monitor._rediscover()
    assert monitor.devices[door.device_id].spec.integration != "ring"
    assert monitor.devices[door.device_id].record["chemistry"] == batt.BUILTIN


async def test_preset_flag_survives_pairing_again(hass: HomeAssistant, setup):
    """A Ring device deleted and paired again keeps the owner's "unknown" kind: the preset does not come back."""
    from custom_components.pulse.monitor import GONE_KEEP_SETTINGS

    monitor = setup["monitor"]
    ring = _ring(hass, "ring_back")
    hass.states.async_set(ring.entities["battery"], "80")
    monitor._rediscover()
    monitor.update_device(ring.device_id, {"chemistry": None})
    assert "builtin_preset" in GONE_KEEP_SETTINGS
    device = dr.async_get(hass).async_get(ring.device_id)
    identifiers = device.identifiers
    rows = [
        (e.domain, e.platform, e.unique_id, e.original_device_class)
        for e in er.async_entries_for_device(er.async_get(hass), ring.device_id)
        if e.platform != DOMAIN
    ]
    dr.async_get(hass).async_remove_device(ring.device_id)
    await tick(hass, setup["freezer"], timedelta(seconds=10))
    assert monitor.store.devices[ring.device_id].get("gone_since") is not None
    from common import source_entry

    entry = source_entry(hass)
    again = dr.async_get(hass).async_get_or_create(
        config_entry_id=entry.entry_id, identifiers=identifiers, name="Klingel"
    )
    assert again.id == ring.device_id
    for domain, platform, uid, device_class in rows:
        er.async_get(hass).async_get_or_create(
            domain, platform, uid, device_id=again.id, config_entry=entry, original_device_class=device_class
        )
    await tick(hass, setup["freezer"], timedelta(seconds=10))
    record = monitor.devices[ring.device_id].record
    assert record["builtin_preset"] and record["chemistry"] is None
