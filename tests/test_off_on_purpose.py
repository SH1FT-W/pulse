"""Devices that are off on purpose: powered by a switch (#16), or off for the season by label (#20)."""

from __future__ import annotations

from datetime import timedelta
import time

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, issue_registry as ir, label_registry as lr

from common import add_device, seed, tick
from custom_components.pulse.const import DOMAIN
from custom_components.pulse.rhythm import learn

HOUR = 3600.0
DAY = 86400.0


async def _result(client):
    response = await client.receive_json()
    while response.get("type") == "event":
        response = await client.receive_json()
    return response


# ── Power switch (#16) ───────────────────────────────────────────────────


def test_rhythm_leaves_out_gaps_across_a_power_pause():
    # Ten hourly reports, then the plug is off for ten hours; six times
    events = [day * 20 * HOUR + i * HOUR for day in range(6) for i in range(10)]
    pauses = [(day * 20 * HOUR + 9.5 * HOUR, (day + 1) * 20 * HOUR - 0.5 * HOUR) for day in range(5)]
    assert learn(events).longest >= 10 * HOUR  # the off nights count as gaps
    assert learn(events, pauses).longest == HOUR


async def test_switched_off_device_is_no_problem(hass: HomeAssistant, setup, hass_ws_client):
    monitor = setup["monitor"]
    freezer = setup["freezer"]
    thermo = setup["devices"]["thermo"]
    plug = add_device(hass, "plug", "Zwischenstecker", [("switch", "switch", "outlet")], platform="eve")
    hass.states.async_set(plug.entities["switch"], "on")
    await hass.async_block_till_done()
    seed(monitor, thermo.device_id, HOUR, 48, time.time() - 600)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "pulse/power_switch_choices"})
    choices = (await _result(client))["result"]["choices"]
    assert plug.entities["switch"] in [c["entity_id"] for c in choices]
    await client.send_json_auto_id(
        {"type": "pulse/power_switch", "device_id": thermo.device_id, "entity_id": "sensor.nope"}
    )
    assert (await _result(client))["error"]["code"] == "invalid_switch"
    await client.send_json_auto_id(
        {"type": "pulse/power_switch", "device_id": thermo.device_id, "entity_id": plug.entities["switch"]}
    )
    assert (await _result(client))["success"]
    device = monitor.devices[thermo.device_id]
    # Off for two days: no report, but no problem either
    hass.states.async_set(plug.entities["switch"], "off")
    await hass.async_block_till_done()
    for _ in range(48):
        await tick(hass, freezer, timedelta(hours=1))
    assert (device.status, device.reason["key"]) == ("learning", "powered_off")
    assert not device.problem
    assert ir.async_get(hass).async_get_issue(DOMAIN, f"failed_{thermo.device_id}") is None
    assert monitor.snapshot("en")["devices"][0] is not None
    # Back on: silence counts from now, the two days are no gap of its rhythm
    hass.states.async_set(plug.entities["switch"], "on")
    await hass.async_block_till_done()
    await tick(hass, freezer, timedelta(minutes=30))
    assert not device.problem
    assert device.reason["key"] != "powered_off"
    assert len(device.record["power_off"]) == 1
    assert device.rhythm.longest is not None and device.rhythm.longest < 3 * HOUR
    # Still silent hours later: a real problem again
    for _ in range(12):
        await tick(hass, freezer, timedelta(hours=1))
    assert device.problem
    # Removing the switch
    monitor.set_power_switch(thermo.device_id, None)
    assert device.record["power_switch"] is None


# ── Seasonal labels (#20) ────────────────────────────────────────────────


async def _seasonal_plug(hass: HomeAssistant, monitor, label: str = "seasonal"):
    plug = add_device(hass, "xmas", "Weihnachtsbaum", [("switch", "switch", "outlet")], platform="eve")
    lr.async_get(hass).async_create(label.capitalize())
    dr.async_get(hass).async_update_device(plug.device_id, labels={label})
    monitor.store.settings = {**monitor.store.settings, "seasonal_labels": [label]}
    return plug


async def test_labelled_while_in_storage_stays_quiet(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    plug = await _seasonal_plug(hass, monitor)
    hass.states.async_set(plug.entities["switch"], "unavailable")
    monitor.async_rediscover()
    await hass.async_block_till_done()
    device = monitor.devices[plug.device_id]
    assert device.spec.seasonal
    for _ in range(6):
        await tick(hass, setup["freezer"], timedelta(hours=1))
    assert (device.status, device.reason["key"]) == ("learning", "season_off")
    # Plugged in for December: watched as normal from now on
    hass.states.async_set(plug.entities["switch"], "on")
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    assert device.record["season_off"] is None
    assert device.reason["key"] != "season_off"


async def test_gone_after_the_season_asks_then_stays_quiet(hass: HomeAssistant, setup, hass_ws_client):
    monitor = setup["monitor"]
    plug = await _seasonal_plug(hass, monitor)
    hass.states.async_set(plug.entities["switch"], "on")
    monitor.async_rediscover()
    await hass.async_block_till_done()
    device = monitor.devices[plug.device_id]
    # The panel switch (before the clock moves on: the websocket would time out); refused without the label
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "pulse/season", "device_id": plug.device_id, "off": True})
    assert (await _result(client))["success"]
    assert device.record["season_off"] is not None
    await client.send_json_auto_id({"type": "pulse/season", "device_id": plug.device_id, "off": False})
    assert (await _result(client))["success"]
    door = setup["devices"]["door"].device_id
    await client.send_json_auto_id({"type": "pulse/season", "device_id": door, "off": True})
    assert (await _result(client))["error"]["code"] == "not_seasonal"
    await client.close()
    await tick(hass, setup["freezer"], timedelta(minutes=5))
    assert device.record["season_seen"] and device.record.get("season_off") is None
    pushes = setup["pushes"]
    before = len(pushes)
    # January: back into storage. It is a problem, and the notification offers "off for the season"
    hass.states.async_set(plug.entities["switch"], "unavailable")
    for _ in range(4):
        await tick(hass, setup["freezer"], timedelta(hours=1))
    assert device.problem
    sent = [p for p in pushes[before:] if p.data.get("data", {}).get("actions")]
    assert sent
    assert sent[-1].data["data"]["actions"][0]["action"] == f"PULSE_SEASON_OFF::{plug.device_id}"
    hass.bus.async_fire("mobile_app_notification_action", {"action": f"PULSE_SEASON_OFF::{plug.device_id}"})
    await hass.async_block_till_done()
    assert (device.status, device.reason["key"]) == ("learning", "season_off")
    assert not device.problem


async def test_chosen_labels_from_the_settings(hass: HomeAssistant, setup, hass_ws_client):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    lr.async_get(hass).async_create("Garden")
    dr.async_get(hass).async_update_device(door, labels={"garden"})
    await hass.async_block_till_done()
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "pulse/subscribe"})
    first = await client.receive_json()
    while first.get("type") != "event":
        first = await client.receive_json()
    assert {"id": "garden", "name": "Garden"} in first["event"]["labels"]
    await client.send_json_auto_id(
        {"type": "pulse/settings", "settings": {"ignore_labels": ["garden"], "seasonal_labels": []}}
    )
    response = await _result(client)
    assert response["result"]["settings"]["ignore_labels"] == ["garden"]
    await hass.async_block_till_done()
    assert monitor.devices[door].ignored
    # One meaning per label: seasonal wins
    await client.send_json_auto_id(
        {"type": "pulse/settings", "settings": {"ignore_labels": ["garden"], "seasonal_labels": ["garden"]}}
    )
    settings = (await _result(client))["result"]["settings"]
    assert (settings["ignore_labels"], settings["seasonal_labels"]) == ([], ["garden"])
    await hass.async_block_till_done()
    assert not monitor.devices[door].ignored
    assert monitor.devices[door].spec.seasonal
    # The label taken off the device: no longer seasonal, the flags are cleared
    dr.async_get(hass).async_update_device(door, labels=set())
    await hass.async_block_till_done()
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    assert not monitor.devices[door].spec.seasonal
    assert not monitor.devices[door].record.get("season_seen")
