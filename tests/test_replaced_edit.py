"""#31: delete one recorded battery change or correct its date; the other changes stay as they are."""

from __future__ import annotations

from datetime import timedelta
import time

from homeassistant.core import HomeAssistant

from common import seed, tick
from custom_components.pulse import replacement
from custom_components.pulse.forecast import Forecast

DAY = 86400.0


async def _result(client):
    response = await client.receive_json()
    while response.get("type") == "event":
        response = await client.receive_json()
    return response


def _three(monitor, device_id: str, now: float) -> dict:
    monitor.mark_replaced(device_id, "manual", now - 30 * DAY)
    monitor.mark_replaced(device_id, "auto", now - 10 * DAY)
    monitor.mark_replaced(device_id, "manual", now - 2 * DAY)
    return monitor.devices[device_id].record


async def test_delete_one_change_keeps_the_others(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    now = time.time()
    record = _three(monitor, door, now)
    assert monitor.remove_replaced(door, now - 10 * DAY)
    assert record["replaced"] == [now - 30 * DAY, now - 2 * DAY]
    assert record["replaced_source"] == ["manual", "manual"]
    # Gone is gone: a second time there is nothing to delete, and nothing else is touched
    assert not monitor.remove_replaced(door, now - 10 * DAY)
    assert not monitor.remove_replaced(door, now - 11 * DAY)
    assert not monitor.remove_replaced("nope", now - 2 * DAY)
    assert record["replaced"] == [now - 30 * DAY, now - 2 * DAY]


async def test_delete_the_newest_change_drops_its_forecast_and_undo(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    now = time.time()
    record = _three(monitor, door, now)
    device = monitor.devices[door]
    device.forecast = Forecast(days_min=30.0, days_max=50.0, until=0.0, rate_per_week=1.0, threshold=20.0)
    # An older one: the forecast counts from the newest change and stays
    assert monitor.remove_replaced(door, now - 30 * DAY)
    assert device.forecast is not None
    assert record["undo_replaced"][0] == now - 2 * DAY
    assert monitor.remove_replaced(door, now - 2 * DAY)
    assert device.forecast is None
    assert "undo_replaced" not in record
    assert record["replaced"] == [now - 10 * DAY]
    assert record["replaced_source"] == ["auto"]


async def test_delete_gives_the_batteries_back_to_the_stock(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    record = monitor.devices[door].record
    record["battery_type"], record["battery_count"], record["chemistry"] = "CR2032", 1, None
    monitor.set_stock("CR2032", 5)
    monitor.mark_replaced(door, "manual")
    assert monitor.store.stock["CR2032"]["count"] == 4
    at = monitor.devices[door].record["replaced"][-1]
    assert monitor.remove_replaced(door, at)
    assert monitor.store.stock["CR2032"]["count"] == 5


async def test_correct_the_date_of_a_change(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    now = time.time()
    record = _three(monitor, door, now)
    # The automatic one was really five weeks ago: it moves to the front and keeps its source
    assert monitor.move_replaced(door, now - 10 * DAY, now - 35 * DAY)
    assert record["replaced"] == [now - 35 * DAY, now - 30 * DAY, now - 2 * DAY]
    assert record["replaced_source"] == ["auto", "manual", "manual"]
    # "Undo" still means the change recorded last, wherever its date moves
    assert monitor.move_replaced(door, now - 2 * DAY, now - 3 * DAY)
    assert record["undo_replaced"][0] == now - 3 * DAY
    assert monitor.undo_replaced(door)
    assert record["replaced"] == [now - 35 * DAY, now - 30 * DAY]
    assert not monitor.move_replaced(door, now - 2 * DAY, now - 4 * DAY)
    assert not monitor.move_replaced("nope", now - 30 * DAY, now - 4 * DAY)
    # Never into the future, and without a date it is now
    assert monitor.move_replaced(door, now - 30 * DAY, now + DAY)
    assert now - 5 <= record["replaced"][-1] <= time.time()
    assert monitor.move_replaced(door, now - 35 * DAY)
    assert len(record["replaced"]) == 2 and record["replaced"][0] >= now - 5


async def test_records_without_sources_get_them(hass: HomeAssistant, setup):
    """Changes from before the source was kept count as recorded by hand."""
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    now = time.time()
    record = monitor.devices[door].record
    record["replaced"][:] = [now - 30 * DAY, now - 20 * DAY, now - 10 * DAY]
    record["replaced_source"] = ["auto"]
    assert monitor.remove_replaced(door, now - 30 * DAY)
    assert record["replaced"] == [now - 20 * DAY, now - 10 * DAY]
    assert record["replaced_source"] == ["manual", "auto"]


async def test_edit_over_websocket(hass: HomeAssistant, setup, hass_ws_client, hass_read_only_access_token):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    now = time.time()
    record = _three(monitor, door, now)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id(
        {"type": "pulse/replaced_move", "device_id": door, "from": now - 10 * DAY, "at": now - 12 * DAY}
    )
    assert (await _result(client))["result"] == {"moved": True}
    assert record["replaced"] == [now - 30 * DAY, now - 12 * DAY, now - 2 * DAY]
    # More than a year back is refused, an entry that is not there moves nothing
    await client.send_json_auto_id(
        {"type": "pulse/replaced_move", "device_id": door, "from": now - 12 * DAY, "at": now - 400 * DAY}
    )
    assert (await _result(client))["error"]["code"] == "invalid_date"
    await client.send_json_auto_id({"type": "pulse/replaced_move", "device_id": door, "from": now - 99 * DAY})
    assert (await _result(client))["result"] == {"moved": False}
    await client.send_json_auto_id({"type": "pulse/replaced_remove", "device_id": door, "at": now - 12 * DAY})
    assert (await _result(client))["result"] == {"removed": True}
    await client.send_json_auto_id({"type": "pulse/replaced_remove", "device_id": door, "at": now - 12 * DAY})
    assert (await _result(client))["result"] == {"removed": False}
    await client.send_json_auto_id({"type": "pulse/replaced_remove", "device_id": "x", "at": now})
    assert (await _result(client))["error"]["code"] == "unknown_device"
    await client.send_json_auto_id({"type": "pulse/replaced_move", "device_id": "x", "from": now})
    assert (await _result(client))["error"]["code"] == "unknown_device"
    assert record["replaced"] == [now - 30 * DAY, now - 2 * DAY]
    # Read-only users change nothing
    guest = await hass_ws_client(hass, hass_read_only_access_token)
    await guest.send_json_auto_id({"type": "pulse/replaced_remove", "device_id": door, "at": now - 2 * DAY})
    assert (await _result(guest))["error"]["code"] == "unauthorized"
    assert record["replaced"] == [now - 30 * DAY, now - 2 * DAY]


async def test_delete_an_older_change_keeps_the_stock_note_of_the_newest(hass: HomeAssistant, setup):
    """ "Undo" of the change recorded last still gives its batteries back after another entry was deleted."""
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    record = monitor.devices[door].record
    record["battery_type"], record["battery_count"], record["chemistry"] = "CR2032", 1, None
    monitor.set_stock("CR2032", 5)
    now = time.time()
    monitor.mark_replaced(door, "manual", now - 30 * DAY)
    monitor.mark_replaced(door, "manual")
    assert monitor.store.stock["CR2032"]["count"] == 4
    assert monitor.remove_replaced(door, now - 30 * DAY)
    assert monitor.store.stock["CR2032"]["count"] == 4
    assert monitor.undo_replaced(door)
    assert monitor.store.stock["CR2032"]["count"] == 5


def _absorbed(step: float) -> dict:
    at = step + 60
    return {"at": at, "dated": at, "before": 10.0, "value": 100.0, "prev": step - 3600, "level_before": 10.0}


async def test_a_deleted_automatic_change_does_not_come_back(hass: HomeAssistant, setup):
    """Level and voltage report the same swap: the second step was taken for the change and goes with it."""
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    device = monitor.devices[door]
    record = device.record
    step = time.time() - 2 * 3600
    monitor.mark_replaced(door, "auto", step, level_before=10)
    replacement._state(record)["voltage"]["absorbed"] = _absorbed(step)
    assert monitor.remove_replaced(door, step)
    monitor._battery_tick(device, time.time())
    assert record["replaced"] == []


async def test_a_moved_change_leaves_no_second_one(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    device = monitor.devices[door]
    record = device.record
    now = time.time()
    step = now - 2 * 3600
    monitor.mark_replaced(door, "manual", step)
    replacement._state(record)["level"]["absorbed"] = _absorbed(step)
    assert monitor.move_replaced(door, step, now - 5 * DAY)
    monitor._battery_tick(device, time.time())
    assert record["replaced"] == [now - 5 * DAY]
    # A step taken for another change stays as it is
    other = _absorbed(now - 40 * DAY)
    replacement._state(record)["voltage"]["absorbed"] = other
    assert monitor.remove_replaced(door, now - 5 * DAY)
    assert replacement._state(record)["voltage"]["absorbed"] == other


async def test_two_changes_close_together_exactly_the_one_asked_for(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    record = monitor.devices[door].record
    now = time.time()
    record["replaced"][:] = [now - 100.0, now - 99.7]
    record["replaced_source"] = ["auto", "manual"]
    assert monitor.remove_replaced(door, now - 99.7)
    assert record["replaced"] == [now - 100.0]
    assert record["replaced_source"] == ["auto"]


async def test_two_changes_moved_to_the_same_day_stay_apart(hass: HomeAssistant, setup):
    """The panel sends noon of the day: both keep a time of their own, so each can still be picked."""
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    record = monitor.devices[door].record
    now = time.time()
    monitor.mark_replaced(door, "auto", now - 10 * DAY)
    monitor.mark_replaced(door, "manual", now - 1000)
    noon = now - 3 * DAY
    assert monitor.move_replaced(door, now - 1000, noon)
    assert monitor.move_replaced(door, now - 10 * DAY, noon)
    assert record["replaced"] == [noon - 1.0, noon]
    assert record["replaced_source"] == ["auto", "manual"]
    assert monitor.undo_replaced(door)  # the manual one, recorded last
    assert record["replaced_source"] == ["auto"]


async def test_a_deleted_change_is_not_recorded_again_by_a_pending_step(hass: HomeAssistant, setup):
    """Level confirmed the swap, the voltage step for it is still held: deleted is deleted (ZHA: days apart)."""
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    device = monitor.devices[door]
    record = device.record
    step = time.time() - 8 * 3600
    monitor.mark_replaced(door, "auto", step, level_before=10)
    replacement._state(record)["voltage"]["candidate"] = _absorbed(step + 3600)
    assert monitor.remove_replaced(door, step)
    monitor._battery_tick(device, time.time() + 7 * 3600)
    assert record["replaced"] == []


async def test_delete_the_newest_change_does_not_renotify(hass: HomeAssistant, setup):
    """Marked the wrong device: taking the change out again brings no second message for the same outage."""
    monitor = setup["monitor"]
    thermo = setup["devices"]["thermo"].device_id
    seed(monitor, thermo, 1800, 200, time.time() - 7 * 3600)
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    assert len(setup["pushes"]) == 1
    monitor.mark_replaced(thermo, "manual")
    assert monitor.remove_replaced(thermo, monitor.devices[thermo].record["replaced"][-1])
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    assert monitor.devices[thermo].status == "failed"
    assert len(setup["pushes"]) == 1
