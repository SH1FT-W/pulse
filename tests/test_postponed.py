"""#18: a problem whose reminder is postponed stays a problem and stays watched, but is not counted until due."""

from __future__ import annotations

from datetime import timedelta
import time

from homeassistant.core import HomeAssistant

from common import seed, tick


async def test_postponed_problem_leaves_the_count_until_due(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    door = setup["devices"]["door"].device_id
    now = time.time()
    seed(monitor, door, 3600, 48, now - 5 * 86400)  # hourly, silent for five days
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    await tick(hass, setup["freezer"], timedelta(seconds=2))  # entity updates are bundled per second
    device = monitor.devices[door]
    assert device.problem
    assert device in monitor.problems()
    problems = "sensor.pulse_probleme"
    assert hass.states.get(problems).state == "1"
    monitor.snooze(door, 48)
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    await tick(hass, setup["freezer"], timedelta(seconds=2))
    assert device.problem  # still the problem itself
    assert monitor.problems() == []
    assert monitor.postponed() == [device]
    state = hass.states.get(problems)
    assert state.state == "0"
    assert state.attributes["postponed"][0]["device_id"] == door
    snapshot = monitor.snapshot("en")
    assert (snapshot["summary"]["problems"], snapshot["summary"]["postponed"]) == (0, 1)
    # Due again and still silent: back in the count
    await tick(hass, setup["freezer"], timedelta(hours=49))
    await tick(hass, setup["freezer"], timedelta(seconds=2))
    assert monitor.problems() == [device]
    assert monitor.postponed() == []
    assert hass.states.get(problems).state == "1"
