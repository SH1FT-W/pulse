"""Battery stock (#25): tracked per type, taken on a change, put back on undo, told once when it runs short."""

from __future__ import annotations

from datetime import timedelta
import time

from homeassistant.core import HomeAssistant
import pytest
import voluptuous as vol

from common import tick
from custom_components.pulse import stock
from custom_components.pulse.const import DOMAIN
from custom_components.pulse.snapshot import card, snapshot


def _types(monitor, devices) -> None:
    for key, kind, count in (("thermo", "CR2032", 1), ("door", "CR2032", 1), ("leak", "AAA", 2)):
        record = monitor.devices[devices[key].device_id].record
        record["battery_type"], record["battery_count"] = kind, count
        record["chemistry"] = None  # the library knows some of them as NiMH (#29)


async def _due(hass: HomeAssistant, setup) -> None:
    """The aquarium sensor's battery is low: one CR2032 is needed now."""
    hass.states.async_set(setup["devices"]["thermo"].entities["battery"], "12")
    await tick(hass, setup["freezer"], timedelta(minutes=1))


async def test_change_takes_from_stock_and_undo_puts_back(hass: HomeAssistant, setup):
    monitor, devices = setup["monitor"], setup["devices"]
    _types(monitor, devices)
    await hass.services.async_call(DOMAIN, "set_stock", {"battery_type": "CR2032", "count": 4}, blocking=True)
    door_id = devices["door"].device_id
    monitor.mark_replaced(door_id)
    assert monitor.store.stock["CR2032"]["count"] == 3
    assert monitor.undo_replaced(door_id)
    assert monitor.store.stock["CR2032"]["count"] == 4
    # Untracked type: nothing changes, nothing is created
    monitor.mark_replaced(devices["leak"].device_id)
    assert "AAA" not in monitor.store.stock
    # Bought ten more
    await hass.services.async_call(DOMAIN, "add_stock", {"battery_type": "CR2032", "count": 10}, blocking=True)
    assert monitor.store.stock["CR2032"]["count"] == 14


async def test_change_dated_back_takes_nothing(hass: HomeAssistant, setup):
    monitor, devices = setup["monitor"], setup["devices"]
    _types(monitor, devices)
    monitor.set_stock("CR2032", 2)
    monitor.mark_replaced(devices["door"].device_id, "manual", time.time() - 30 * 86400)
    assert monitor.store.stock["CR2032"]["count"] == 2


async def test_stock_never_below_zero(hass: HomeAssistant, setup):
    monitor, devices = setup["monitor"], setup["devices"]
    _types(monitor, devices)
    monitor.set_stock("AAA", 1)
    leak_id = devices["leak"].device_id
    monitor.mark_replaced(leak_id)  # needs two, one in stock
    assert monitor.store.stock["AAA"]["count"] == 0
    assert monitor.undo_replaced(leak_id)
    assert monitor.store.stock["AAA"]["count"] == 1


async def test_short_stock_told_once(hass: HomeAssistant, setup):
    monitor, devices, pushes = setup["monitor"], setup["devices"], setup["pushes"]
    _types(monitor, devices)
    await _due(hass, setup)
    pushes.clear()
    monitor.set_stock("CR2032", 0, 2, keep_min=False)
    assert [(p.data["title"], p.data["message"]) for p in pushes] == [
        ("Batterievorrat knapp", "Nachkaufen: 3× CR2032.")
    ]
    # Still short: not again
    monitor.set_stock("CR2032", 1)
    monitor.check_stock()
    assert len(pushes) == 1
    # Enough again, then short again: told again
    monitor.add_stock("CR2032", 5)
    monitor.set_stock("CR2032", 0)
    assert len(pushes) == 2


async def test_no_stock_push_when_battery_notifications_are_off(hass: HomeAssistant, setup):
    monitor, devices, pushes = setup["monitor"], setup["devices"], setup["pushes"]
    _types(monitor, devices)
    monitor.store.settings["levels"]["battery"] = "off"
    await _due(hass, setup)
    pushes.clear()
    monitor.set_stock("CR2032", 0)
    assert not pushes


async def test_shopping_list_and_panel_rows(hass: HomeAssistant, setup):
    monitor, devices = setup["monitor"], setup["devices"]
    _types(monitor, devices)
    await _due(hass, setup)
    assert card(monitor)["shopping"] == [{"type": "CR2032", "count": 1}]
    monitor.set_stock("CR2032", 3)
    # Covered by the stock: nothing to buy
    assert card(monitor)["shopping"] == []
    # A reserve of three: one to buy
    monitor.set_stock("CR2032", minimum=3, keep_min=False)
    assert card(monitor)["shopping"] == [{"type": "CR2032", "count": 1}]
    rows = {r["type"]: r for r in snapshot(monitor)["stock"]}
    assert rows["CR2032"] == {
        "type": "CR2032",
        "tracked": True,
        "count": 3,
        "min": 3,
        "installed": 2,
        "devices": [{"id": devices[key].device_id, "count": 1} for key in ("thermo", "door")],
        "need": 1,
        "buy": 1,
    }
    assert rows["AAA"]["tracked"] is False and rows["AAA"]["installed"] == 2
    monitor.remove_stock("CR2032")
    assert "CR2032" not in monitor.store.stock


@pytest.mark.parametrize("chemistry", ["nimh", "builtin"])
async def test_rechargeables_stay_out_of_the_stock(hass: HomeAssistant, setup, hass_ws_client, chemistry):
    """#29: charged, not bought: neither installed nor needed nor taken, but watched and due as before."""
    monitor, devices = setup["monitor"], setup["devices"]
    _types(monitor, devices)
    await _due(hass, setup)
    monitor.set_stock("CR2032", 3)
    thermo_id = devices["thermo"].device_id
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "pulse/device", "device_id": thermo_id, "chemistry": chemistry})
    assert (await client.receive_json())["success"]
    rows = {r["type"]: r for r in snapshot(monitor)["stock"]}
    assert rows["CR2032"]["devices"] == [{"id": devices["door"].device_id, "count": 1}]
    assert (rows["CR2032"]["installed"], rows["CR2032"]["need"]) == (1, 0)
    assert card(monitor)["shopping"] == []
    monitor.remove_stock("CR2032")
    assert card(monitor)["shopping"] == []  # also when the type is not counted
    monitor.set_stock("CR2032", 3)
    monitor.mark_replaced(thermo_id)
    assert monitor.store.stock["CR2032"]["count"] == 3
    device = monitor.devices[thermo_id]
    shown = next(d for d in snapshot(monitor)["devices"] if d["id"] == thermo_id)["battery"]
    assert shown["level"] == 12 and len(shown["replaced"]) == 1
    # The type is kept for the day it is a disposable battery again
    assert device.record["battery_type"] == "CR2032"
    assert shown["type"] == (None if chemistry == "builtin" else "CR2032")


async def test_built_in_battery_still_warns(hass: HomeAssistant, setup):
    """#29: a built-in battery reports its level as usual, so it is still due when it runs low."""
    monitor, devices = setup["monitor"], setup["devices"]
    _types(monitor, devices)
    device = monitor.devices[devices["thermo"].device_id]
    device.record["chemistry"] = "builtin"
    await _due(hass, setup)
    assert device in monitor.notifier.due_batteries()
    assert device.reason["key"] == "battery_soon"


async def test_summary_says_what_to_buy(hass: HomeAssistant, setup):
    monitor, devices, pushes = setup["monitor"], setup["devices"], setup["pushes"]
    _types(monitor, devices)
    await _due(hass, setup)
    monitor.set_stock("CR2032", 0)
    pushes.clear()
    assert monitor.notifier.send_summary()
    assert "Nachkaufen: 1× CR2032." in pushes[-1].data["message"]


async def test_set_stock_validates(hass: HomeAssistant, setup):
    with pytest.raises(vol.Invalid):
        await hass.services.async_call(DOMAIN, "set_stock", {"battery_type": "", "count": 1}, blocking=True)
    with pytest.raises(vol.Invalid):
        await hass.services.async_call(DOMAIN, "set_stock", {"battery_type": "AA", "count": -1}, blocking=True)


def test_clean_drops_broken_entries():
    raw = {
        "AA": {"count": 4, "min": 2, "warned": True},
        "AAA": {"count": "x"},
        "": {"count": 1},
        "CR2": {"count": 99999, "min": 0},
        "9V": None,
    }
    assert stock.clean(raw) == {
        "AA": {"count": 4, "min": 2, "warned": True},
        "CR2": {"count": stock.STOCK_MAX, "min": None, "warned": False},
    }
    assert stock.clean(None) == {}
