"""#13: a battery change dated back, one battery round for several devices, battery settings for several."""

from __future__ import annotations

from datetime import timedelta
import time

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import device_registry as dr
from homeassistant.util import dt as dt_util
import pytest

from common import add_device, seed, tick
from custom_components.pulse.const import DOMAIN

DAY = 86400.0


async def _result(client):
    response = await client.receive_json()
    while response.get("type") == "event":
        response = await client.receive_json()
    return response


async def test_change_dated_back_does_not_wait_for_a_report(hass: HomeAssistant, setup):
    """Batteries changed a week ago and recorded today: the device reported since, so nothing to wait for."""
    monitor = setup["monitor"]
    thermo = setup["devices"]["thermo"].device_id
    now = time.time()
    seed(monitor, thermo, 3600, 24 * 9, now - 600)
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    week_ago = now - 7 * DAY
    monitor.mark_replaced(thermo, "manual", week_ago)
    device = monitor.devices[thermo]
    assert device.record["replaced"][-1] == week_ago
    assert device.reason["key"] != "waiting_first"
    # Recorded for today, it waits as before
    monitor.mark_replaced(thermo, "manual")
    assert device.reason["key"] == "waiting_first"


async def test_undo_takes_back_the_change_dated_back(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    record = monitor.devices[door].record
    now = time.time()
    monitor.mark_replaced(door, "auto", now - 2 * DAY)
    monitor.mark_replaced(door, "manual", now - 10 * DAY)
    assert record["replaced"] == [now - 10 * DAY, now - 2 * DAY]
    assert monitor.undo_replaced(door)
    # The change dated back is gone, the newer automatic one stays
    assert record["replaced"] == [now - 2 * DAY]
    assert record["replaced_source"] == ["auto"]
    assert not monitor.undo_replaced(door)


async def test_battery_round_for_several_devices(hass: HomeAssistant, setup, hass_ws_client):
    monitor = setup["monitor"]
    devices = setup["devices"]
    ids = [devices[k].device_id for k in ("thermo", "door", "leak")]
    plug = add_device(hass, "plug", "Steckdose", [("switch", "switch", "outlet")], manufacturer="Eve", platform="eve")
    hass.states.async_set(plug.entities["switch"], "on")
    monitor.async_rediscover()
    await hass.async_block_till_done()
    assert monitor.devices[plug.device_id].spec.mains
    client = await hass_ws_client(hass)
    at = time.time() - 3 * DAY
    await client.send_json_auto_id(
        {"type": "pulse/replaced_many", "device_ids": [*ids, ids[0], plug.device_id, "gone"], "at": at}
    )
    response = await _result(client)
    assert response["result"] == {"count": 3}  # once each, the plug has no battery, unknown ones are skipped
    for device_id in ids:
        assert monitor.devices[device_id].record["replaced"] == [at]
    assert monitor.devices[plug.device_id].record["replaced"] == []
    # Each one can still be undone on its own
    assert monitor.undo_replaced(ids[1])
    assert monitor.devices[ids[1]].record["replaced"] == []
    assert monitor.devices[ids[0]].record["replaced"] == [at]


async def test_dates_outside_the_last_year_are_refused(hass: HomeAssistant, setup, hass_ws_client):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    client = await hass_ws_client(hass)
    now = time.time()
    for at in (now + DAY, now - 400 * DAY):
        for command in (
            {"type": "pulse/replaced", "device_id": door, "at": at},
            {"type": "pulse/replaced_many", "device_ids": [door], "at": at},
        ):
            await client.send_json_auto_id(command)
            assert (await _result(client))["error"]["code"] == "invalid_date"
    assert monitor.devices[door].record["replaced"] == []
    await client.send_json_auto_id({"type": "pulse/replaced", "device_id": door, "at": now - DAY})
    assert (await _result(client))["success"]
    assert monitor.devices[door].record["replaced"] == [pytest.approx(now - DAY)]


async def test_action_takes_a_date(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    day = (dt_util.now() - timedelta(days=5)).date()
    await hass.services.async_call(DOMAIN, "mark_replaced", {"device_id": door, "when": day}, blocking=True)
    stamp = monitor.devices[door].record["replaced"][-1]
    assert dt_util.as_local(dt_util.utc_from_timestamp(stamp)).date() == day
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN,
            "mark_replaced",
            {"device_id": door, "when": dt_util.now() + timedelta(days=2)},
            blocking=True,
        )


async def test_battery_settings_for_identical_devices(hass: HomeAssistant, setup, hass_ws_client):
    monitor = setup["monitor"]
    devices = setup["devices"]
    door, leak, lock = (devices[k].device_id for k in ("door", "leak", "lock"))
    monitor.devices[lock].record["chemistry"] = "lithium"
    client = await hass_ws_client(hass)
    await client.send_json_auto_id(
        {"type": "pulse/devices_battery", "device_ids": [door, leak, lock], "battery_type": "CR2", "battery_count": 2}
    )
    assert (await _result(client))["result"] == {"count": 3}
    for device_id in (door, leak, lock):
        record = monitor.devices[device_id].record
        assert (record["battery_type"], record["battery_count"]) == ("CR2", 2)
    # Only what was sent changes
    assert monitor.devices[lock].record["chemistry"] == "lithium"
    await client.send_json_auto_id({"type": "pulse/devices_battery", "device_ids": [door], "chemistry": "radium"})
    assert not (await _result(client))["success"]
    await client.send_json_auto_id({"type": "pulse/devices_battery", "device_ids": [], "battery_type": "AA"})
    assert not (await _result(client))["success"]


async def test_bulk_commands_are_for_admins(hass: HomeAssistant, setup, hass_ws_client, hass_read_only_access_token):
    door = setup["devices"]["door"].device_id
    client = await hass_ws_client(hass, hass_read_only_access_token)
    for command in (
        {"type": "pulse/replaced_many", "device_ids": [door]},
        {"type": "pulse/devices_battery", "device_ids": [door], "battery_type": "AA"},
    ):
        await client.send_json_auto_id(command)
        assert (await _result(client))["error"]["code"] == "unauthorized"
    assert dr.async_get(hass).async_get(door) is not None
