"""Diagnose-Download: Zustand ohne Empfänger, Personen und Gerätenamen."""

from __future__ import annotations

from pathlib import Path
import time

from homeassistant.core import HomeAssistant
import yaml

from common import add_device
from custom_components.pulse.const import SNOOZE_MAX_HOURS
from custom_components.pulse.diagnostics import _device, async_get_config_entry_diagnostics

SERVICES_YAML = Path(__file__).parents[1] / "custom_components" / "pulse" / "services.yaml"


async def test_diagnostics(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    monitor.store.settings["targets"] = ["mobile_app_alex"]
    monitor.store.settings["arrive_home"]["persons"] = ["person.alex"]
    data = await async_get_config_entry_diagnostics(hass, setup["entry"])
    assert data["settings"]["targets"] == "**REDACTED**"
    assert data["settings"]["arrive_home"]["persons"] == "**REDACTED**"
    assert data["zigbee2mqtt"]["active"] is False
    assert len(data["devices"]) == 4
    door = next(d for d in data["devices"] if d["record"]["battery_type"] == "AAA")
    assert door["status"] == "learning"
    assert "events" not in door["record"]
    assert isinstance(door["events"], int)
    text = str(data)
    assert "mobile_app_alex" not in text
    assert all(d.name not in text for d in monitor.devices.values())


async def test_diagnostics_names_source_of_signs(hass: HomeAssistant, setup):
    """Woher ein Strich kam: Art der Entität und Auslöser, auch wenn sich die Batterie-Entität nicht ändert (#5)."""
    monitor = setup["monitor"]
    monitor.started_at = time.time() - 600  # past the start: same value again counts (test_restart_replay.py)
    thermo = setup["devices"]["thermo"]
    temperature = thermo.entities["temperature"]
    hass.states.async_set(temperature, "30.1", hass.states.get(temperature).attributes)
    await hass.async_block_till_done()
    data = await async_get_config_entry_diagnostics(hass, setup["entry"])
    device = monitor.devices[thermo.device_id]
    entry = data["devices"][list(monitor.devices).index(thermo.device_id)]
    assert entry["recent_signs"][-1]["trigger"] == "changed"
    assert entry["recent_signs"][-1]["entity"].startswith("sensor")
    assert entry["recent_signs"][-1]["at"] == entry["recent_events"][-1]
    assert sum(entry["sign_counts"].values()) == 1
    assert sum(entry["entity_kinds"].values()) == len(device.spec.entities)
    battery = hass.states.get(device.spec.battery)
    assert entry["battery_state"]["last_changed"] == battery.last_changed.isoformat()
    # Same value again: counted with its own trigger, the stored mark (thinned) keeps the first source
    hass.states.async_set(temperature, "30.1", hass.states.get(temperature).attributes)
    await hass.async_block_till_done()
    data = await async_get_config_entry_diagnostics(hass, setup["entry"])
    entry = data["devices"][list(monitor.devices).index(thermo.device_id)]
    assert any(key.endswith(":reported") for key in entry["sign_counts"])
    assert len(entry["recent_signs"]) == 1
    text = str(data)
    assert temperature not in text
    assert all(d.name not in text for d in monitor.devices.values())


async def test_diagnostics_hides_partner_device_ids(hass: HomeAssistant, setup):
    """Partner und verworfene Vorschläge sind Geräte-IDs und bleiben draußen."""
    monitor = setup["monitor"]
    door, lock = setup["devices"]["door"].device_id, setup["devices"]["lock"].device_id
    monitor.devices[door].record["partner"] = lock
    monitor.devices[door].record["partner_dismissed"] = [setup["devices"]["thermo"].device_id]
    data = await async_get_config_entry_diagnostics(hass, setup["entry"])
    text = str(data)
    assert all(device_id not in text for device_id in monitor.devices)
    record = next(d for d in data["devices"] if d["record"]["partner"] is True)["record"]
    assert record["partner_dismissed"] == 1


def test_snooze_limit_matches_services_yaml():
    """Die Grenze im Dienst-Schema und die im Dienste-Formular sind dieselbe (ein Jahr)."""
    services = yaml.safe_load(SERVICES_YAML.read_text(encoding="utf-8"))
    assert services["snooze"]["fields"]["hours"]["selector"]["number"]["max"] == SNOOZE_MAX_HOURS


async def test_diagnostics_show_what_vouches_for_a_device(hass: HomeAssistant, setup):
    """#26: a Tado valve with a "battery low" sensor and a connection sensor looked like one watched entity."""
    monitor = setup["monitor"]
    valve = add_device(
        hass,
        "valve",
        "Heizkörperventil Büro",
        [("binary_sensor", "battery", "battery"), ("binary_sensor", "connection_state", "connectivity")],
        manufacturer="Tado",
        model="VA02",
        platform="tado",
    )
    hass.states.async_set(valve.entities["battery"], "off")
    hass.states.async_set(valve.entities["connection_state"], "on", {"device_class": "connectivity"})
    monitor._rediscover()
    await hass.async_block_till_done()
    device = monitor.devices[valve.device_id]
    assert device.spec.entities == [valve.entities["battery"]]

    def shown() -> dict:
        return _device(monitor, device)["reachability"]

    state = hass.states.get(valve.entities["connection_state"])
    assert shown() == {
        "source": "binary_sensor/connectivity",
        "state": "on",
        "last_changed": state.last_changed.isoformat(),
        "reachable": True,
    }
    hass.states.async_set(valve.entities["connection_state"], "unavailable", {"device_class": "connectivity"})
    await hass.async_block_till_done()
    assert (shown()["state"], shown()["reachable"]) == ("unavailable", False)
    assert valve.entities["connection_state"] not in str(await async_get_config_entry_diagnostics(hass, setup["entry"]))
    # A device without such a sensor, and a Matter device (reachable while its entities are available)
    door = monitor.devices[setup["devices"]["door"].device_id]
    assert _device(monitor, door)["reachability"] is None
    device.spec.reachable_via = "matter"
    assert shown() == {"source": "matter", "state": None, "last_changed": None, "reachable": True}


async def test_diagnostics_hide_what_names_rooms_and_switches(hass: HomeAssistant, setup):
    """The download goes into public issues: the switch that powers a device, seasonal areas, labels, devices added
    by hand and own notification texts name rooms and devices of the home. Only how many there are."""
    monitor = setup["monitor"]
    thermo = setup["devices"]["thermo"]
    monitor.devices[thermo.device_id].record["power_switch"] = "switch.nursery_christmas_lights"
    monitor.store.settings.update(
        manual_devices=["0123456789abcdef"],
        ignore_labels=["alex_only"],
        seasonal_labels=["xmas_lights", "pool"],
        seasonal_areas=["holiday_home"],
    )
    monitor.store.settings["templates"]["failed_title"] = "Hello Alex, {name} is gone"
    # A connection sensor that is gone from the state machine must not fall back to its entity ID either
    door = monitor.devices[setup["devices"]["door"].device_id]
    door.spec.reachable_via = "binary_sensor.nursery_connection"
    data = await async_get_config_entry_diagnostics(hass, setup["entry"])
    text = str(data)
    for secret in ("nursery", "0123456789abcdef", "alex_only", "xmas_lights", "holiday_home", "Hello Alex"):
        assert secret not in text
    settings = data["settings"]
    assert (settings["manual_devices"], settings["seasonal_labels"], settings["seasonal_areas"]) == (1, 2, 1)
    assert settings["templates"] == ["failed_title"]
    records = [d["record"] for d in data["devices"]]
    assert sum(r.get("power_switch") is True for r in records) == 1
    # The settings themselves stay as they are
    assert monitor.store.settings["seasonal_areas"] == ["holiday_home"]
