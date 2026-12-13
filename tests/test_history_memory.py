"""Reading history from the recorder stays small, however many rows an entity has (#28)."""

from __future__ import annotations

from datetime import timedelta
from itertools import pairwise
import time
import tracemalloc

from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.db_schema import States, StatesMeta
from homeassistant.core import HomeAssistant
from homeassistant.helpers.recorder import session_scope
from homeassistant.util import dt as dt_util
import pytest

from custom_components.pulse import history
from custom_components.pulse.history import async_load_history, async_load_outages

RADAR = "sensor.radar_target_1_distance"
DOOR = "binary_sensor.door"


async def _write(hass: HomeAssistant, entity_id: str, rows: list[tuple[str | None, float]]) -> None:
    """Rows straight into the database (a million state changes through the bus would take minutes)."""

    def _insert() -> None:
        with session_scope(hass=hass) as session:
            meta = StatesMeta(entity_id=entity_id)
            session.add(meta)
            session.flush()
            session.bulk_insert_mappings(
                States, [{"metadata_id": meta.metadata_id, "state": s, "last_updated_ts": ts} for s, ts in rows]
            )

    await get_instance(hass).async_add_executor_job(_insert)


async def test_a_chatty_sensor_does_not_fill_the_memory(hass: HomeAssistant, recorder_mock):
    """A presence radar writes several rows a second: 200,000 rows took over 100 MB, two million killed HA."""
    begin = time.time() - 5 * 86400
    await _write(hass, RADAR, [(str(i % 977), begin + i * 0.4) for i in range(200_000)])
    tracemalloc.start()
    try:
        result = await async_load_history(hass, [RADAR], 10)
        peak = tracemalloc.get_traced_memory()[1]
    finally:
        tracemalloc.stop()
    reports, _ = result[RADAR]
    assert peak < 20_000_000
    # The whole time is there, not only the first page
    assert reports[0] == pytest.approx(begin, abs=1) and reports[-1] == pytest.approx(begin + 80_000, abs=60)
    assert max(b - a for a, b in pairwise(reports)) < 60


async def test_pages_join_without_gap_or_double(hass: HomeAssistant, recorder_mock, monkeypatch):
    """Every row is read once, also when rows share a time across a page border and a page ends exactly full."""
    monkeypatch.setattr(history, "PAGE_ROWS", 3, raising=False)
    begin = float(int(time.time()) - 86400)
    times = [0, 100, 200, 200, 200, 200, 300, 400, 500]
    await _write(hass, DOOR, [("on" if i % 2 else "off", begin + t) for i, t in enumerate(times)])
    await _write(hass, "sensor.other", [("1", begin + 50), ("2", begin + 60)])

    def _read() -> list[tuple[str, float]]:
        with session_scope(hass=hass, read_only=True) as session:
            return [(r.state, r.updated - begin) for r in history._entity_rows(session, DOOR, begin - 1)]

    rows = await get_instance(hass).async_add_executor_job(_read)
    assert rows == [("on" if i % 2 else "off", t) for i, t in enumerate(times)]
    result = await async_load_history(hass, [DOOR, "sensor.other", "sensor.missing"], 10)
    assert result[DOOR][1] == [begin + t for t in (100, 200, 200, 200, 200, 300, 400, 500)]
    assert "sensor.missing" not in result


async def test_outage_across_pages(hass: HomeAssistant, recorder_mock, monkeypatch):
    """An outage that begins on one page and ends on another; an entity without rows stays unknown."""
    monkeypatch.setattr(history, "PAGE_ROWS", 2, raising=False)
    begin = float(int(time.time()) - 86400)
    states = ["on", "unavailable", "unavailable", "unavailable", "on", "unavailable"]
    await _write(hass, DOOR, [(s, begin + i * 3600) for i, s in enumerate(states)])
    result = await async_load_outages(hass, [DOOR, "sensor.missing"], 10)
    assert result == {DOOR: ([(begin + 3600, begin + 4 * 3600)], begin + 5 * 3600)}


async def test_same_result_as_the_history_of_home_assistant(hass: HomeAssistant, recorder_mock, freezer):
    """Our own query returns what `get_significant_states` returns: guards against a changed recorder schema."""
    from homeassistant.components.recorder.history import get_significant_states

    freezer.move_to("2026-10-03 10:00:00+00:00")
    start = dt_util.utcnow() - timedelta(minutes=1)
    for i, state in enumerate(["1", "2", "2", "unavailable", "unknown", "2", "3"]):
        freezer.tick(timedelta(minutes=7))
        hass.states.async_set("sensor.a", state, {"n": i})  # an attribute change keeps `last_changed`
    hass.states.async_remove("sensor.a")
    await hass.async_block_till_done()
    await get_instance(hass).async_block_till_done()

    def _both() -> tuple[list[history.Row], list[history.Row]]:
        theirs = get_significant_states(
            hass,
            start,
            None,
            ["sensor.a"],
            include_start_time_state=False,
            significant_changes_only=False,
            no_attributes=True,
        )
        with session_scope(hass=hass, read_only=True) as session:
            ours = list(history._entity_rows(session, "sensor.a", start.timestamp()))
        return ours, list(history._rows(theirs["sensor.a"]))

    ours, theirs = await get_instance(hass).async_add_executor_job(_both)
    assert len(ours) >= 7
    assert [r.state for r in ours] == [r.state for r in theirs]
    assert [r.updated for r in ours] == pytest.approx([r.updated for r in theirs], abs=1e-5)
    assert [r.changed for r in ours] == pytest.approx([r.changed for r in theirs], abs=1e-5)
