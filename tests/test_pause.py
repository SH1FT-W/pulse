"""Pause (maintenance): nothing is sent, critical messages neither, and the paused time is no silence."""

from __future__ import annotations

from datetime import timedelta
import time

from homeassistant.core import HomeAssistant

from common import seed, tick
from custom_components.pulse.const import DOMAIN
from custom_components.pulse.snapshot import snapshot


async def test_pause_holds_everything_until_it_ends(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    pushes = setup["pushes"]
    leak_id = setup["devices"]["leak"].device_id
    await hass.services.async_call(DOMAIN, "pause", {"hours": 1}, blocking=True)
    assert monitor.paused() and monitor.store.pause_until is not None

    seed(monitor, leak_id, 3000, 200, time.time() - 6 * 3600)
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    # Critical, and still held back while paused
    assert monitor.devices[leak_id].status == "failed"
    assert not pushes and len(monitor.notifier.queue) == 1

    # The hour is over: the pause ends by itself and the message goes out
    await tick(hass, setup["freezer"], timedelta(minutes=61))
    assert not monitor.paused() and len(monitor.store.pauses) == 1
    assert [p.data["title"] for p in pushes] == ["Lecksensor Bad antwortet nicht"]


async def test_paused_time_is_no_silence(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    pushes = setup["pushes"]
    thermo_id = setup["devices"]["thermo"].device_id
    # Reports every 30 minutes, the last one just now
    seed(monitor, thermo_id, 1800, 200, time.time())
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    assert monitor.devices[thermo_id].status == "ok"

    await hass.services.async_call(DOMAIN, "pause", {}, blocking=True)
    assert monitor.store.pause_until is None  # until resumed
    # Eight hours of maintenance without a single report
    for _ in range(8):
        await tick(hass, setup["freezer"], timedelta(hours=1))
    await hass.services.async_call(DOMAIN, "resume", {}, blocking=True)
    await tick(hass, setup["freezer"], timedelta(minutes=1))

    thermo = monitor.devices[thermo_id]
    # Like after a restart: waits for the next report, named after the pause, and tells nobody
    assert thermo.status == "watch" and thermo.reason["key"] == "pause_waiting"
    assert not pushes
    # Eight hours without a pause would have been far beyond its 30 minute rhythm
    assert monitor.facts(thermo, time.time()).downtime >= 8 * 3600


async def test_resume_drops_what_recovered(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    pushes = setup["pushes"]
    leak_id = setup["devices"]["leak"].device_id
    monitor.pause(None)
    seed(monitor, leak_id, 3000, 200, time.time() - 6 * 3600)
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    assert len(monitor.notifier.queue) == 1
    # Back before the pause ends: its message is dropped, not sent late
    seed(monitor, leak_id, 3000, 200, time.time() - 60)
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    monitor.resume()
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    assert not [p for p in pushes if "antwortet nicht" in p.data["title"]]


async def test_pause_from_the_panel(hass: HomeAssistant, setup, hass_ws_client):
    monitor = setup["monitor"]
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "pulse/pause", "hours": 4})
    assert (await client.receive_json())["success"]
    assert monitor.paused() and monitor.store.pause_until == time.time() + 4 * 3600
    assert snapshot(monitor)["pause"] == {"since": time.time(), "until": time.time() + 4 * 3600}
    await client.send_json({"id": 2, "type": "pulse/pause", "resume": True})
    assert (await client.receive_json())["success"]
    assert not monitor.paused() and snapshot(monitor)["pause"] is None
