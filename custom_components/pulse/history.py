"""Learning from history: read the last days from the recorder so Pulse knows right away."""

from __future__ import annotations

from bisect import bisect_right
from collections.abc import Callable, Iterable, Iterator, Mapping, Sequence
from datetime import timedelta
from itertools import chain
import logging
from typing import TYPE_CHECKING, Any, NamedTuple

from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import HomeAssistant, State
from homeassistant.util import dt as dt_util

from .battery import LEVEL_LOW
from .const import ENTITY_ID_ECHO, REGISTRY_ECHO
from .forecast import Forecast, predict
from .rhythm import RESTART_AFTER, RESTART_BEFORE, near_start

if TYPE_CHECKING:
    from sqlalchemy.orm import Session

_LOGGER = logging.getLogger(__name__)

NOT_REAL = {STATE_UNAVAILABLE, STATE_UNKNOWN, ""}
# Rows per query, the most that is ever in memory at once: a presence radar writes millions of rows in the
# days Pulse reads (#28), so neither entities nor time bound a query, only rows do
PAGE_ROWS = 5000
# The first KEEP_ALL reports of an entity are kept as they are, of those after it one per HISTORY_THIN: only a very
# chatty entity gets there, and its device is thinned to one report per THIN_SECONDS afterwards anyway. Thinning a
# device with few reports would shift its learned rhythm
KEEP_ALL = 10_000
HISTORY_THIN = 30.0


class Row(NamedTuple):
    """One recorder row, only what Pulse needs (a State object costs about 1 kB)."""

    state: str
    updated: float
    changed: float


def _rows(states: Iterable[Any]) -> Iterator[Row]:
    for state in states:
        if isinstance(state, Row):
            yield state
        elif isinstance(state, State):
            yield Row(state.state, state.last_updated.timestamp(), state.last_changed.timestamp())


def registry_rewrite(written: float, changes: Sequence[float]) -> bool:
    """A write right after a registry change of the entity (`changes`: sorted times, `store.registry_changes`)."""
    idx = bisect_right(changes, written)
    return idx > 0 and written - changes[idx - 1] <= REGISTRY_ECHO


def real_reports(
    states: Iterable[Any],
    starts: Sequence[float] = (),
    changes: Sequence[float] = (),
    moves: Sequence[float] = (),
) -> tuple[list[float], list[float]]:
    """(Signs of life, actions) from a sequence of states.

    A sign of life is every row whose predecessor was already a real value; a value right after
    "unavailable" is a restart echo, as is the row HA rewrites on start (`starts`: own starts from
    `store.uptime`). An action is a real change to a different value. A row right after a registry change
    (`changes`) is HA's rewrite: no sign of life, no action. Its value stays the predecessor of the next row (a unit
    change converts the value). After a new entity ID (`moves`) the first row is the re-added entity, also when it
    comes later than REGISTRY_ECHO (up to ENTITY_ID_ECHO).

    A rewrite before an own start is no candidate for the restart echo (otherwise a rename shortly before a restart
    would use up the echo and the real start row would count). One from the start on is: an integration loading
    after Pulse updates its entries right before its start row, which then is both, and the next real report must
    not become the echo.

    Reads `states` (oldest first) once and keeps only the result, thinned for very chatty entities (KEEP_ALL).
    """
    reports: list[float] = []
    actions: list[float] = []
    previous: str | None = None
    pending = sorted(moves)
    move = 0
    # Restart echoes as in `rhythm.restart_echoes`: per start the first row from shortly before it on, if there is
    # an earlier one and it comes soon enough
    begun = sorted(starts)
    start = 0
    earlier = False
    echo: float | None = None
    for state, updated, changed in _rows(states):
        readded = False
        while move < len(pending) and pending[move] <= updated:
            readded = readded or updated - pending[move] <= ENTITY_ID_ECHO
            move += 1
        if state in NOT_REAL:
            previous = None
            continue
        rewrite = previous is not None and (readded or registry_rewrite(updated, changes))
        if not rewrite or any(ts <= updated <= ts + RESTART_AFTER for ts in begun):
            while start < len(begun) and begun[start] - RESTART_BEFORE <= updated:
                if earlier and updated <= begun[start] + RESTART_AFTER:
                    echo = updated
                start += 1
            earlier = True
        if not rewrite and previous is not None and updated != echo:
            if len(reports) < KEEP_ALL or updated - reports[-1] >= HISTORY_THIN:
                reports.append(updated)
            if state != previous and (len(actions) < KEEP_ALL or changed - actions[-1] >= HISTORY_THIN):
                actions.append(changed)
        previous = state
    return reports, actions


def outages(
    states: Iterable[Any], offline: str | None = None, starts: Sequence[float] = (), shortest: float = 0.0
) -> tuple[list[tuple[float, float]], float | None]:
    """(Finished outages, start of the one still running), reading `states` once.

    Finished: [start, end] of the times the entity was "unavailable" (or `offline`, e.g. a connectivity sensor's
    "off") and came back by itself, at least `shortest` long. One beginning at an HA start (`starts`) is the
    integration loading. The row HA rewrites on start keeps an outage that was already running, so it is counted
    once with its real start, and a running one has its real start too."""
    spans: list[tuple[float, float]] = []
    since: float | None = None
    for state, updated, _ in _rows(states):
        if state == STATE_UNAVAILABLE or (offline is not None and state == offline):
            if since is None:
                since = updated
        elif since is not None:
            # Any other state ends it, also "unknown": an entity whose normal state is unknown (a siren, a
            # button) is there; only "unavailable" means gone
            if updated - since >= shortest and not near_start(since, starts):
                spans.append((since, updated))
            since = None
    return spans, since


def reached(states: Iterable[Any], online: str | None = None) -> tuple[list[tuple[float, float]], float | None]:
    """(Finished times the entity was there, start of the one still running), reading `states` once.

    There: in the state `online` (a connectivity sensor's "on"), without one any real value."""
    spans: list[tuple[float, float]] = []
    since: float | None = None
    for state, updated, _ in _rows(states):
        if state == online if online is not None else state not in NOT_REAL:
            if since is None:
                since = updated
        elif since is not None:
            spans.append((since, updated))
            since = None
    return spans, since


def _entity_rows(session: Session, entity_id: str, start: float) -> Iterator[Row]:
    """The recorder rows of an entity after `start`, oldest first, read in pages of PAGE_ROWS.

    Its own query because `history.get_significant_states` has no row limit and builds a State object per row.
    Each page goes on after the last row of the one before (time and row ID: several rows may share a time)."""
    from homeassistant.components.recorder.db_schema import States, StatesMeta
    from sqlalchemy import or_, select

    metadata_id = session.execute(
        select(StatesMeta.metadata_id).where(StatesMeta.entity_id == entity_id)
    ).scalar_one_or_none()
    if metadata_id is None:
        return
    columns = select(States.state_id, States.state, States.last_updated_ts, States.last_changed_ts)
    query = columns.where(States.metadata_id == metadata_id, States.last_updated_ts > start)
    while True:
        page = session.execute(query.order_by(States.last_updated_ts, States.state_id).limit(PAGE_ROWS)).all()
        for _, state, updated, changed in page:
            # `last_changed_ts` is only stored when it differs
            yield Row(state or "", updated, changed or updated)
        if len(page) < PAGE_ROWS:
            return
        last_id, _, last, _ = page[-1]
        query = columns.where(
            States.metadata_id == metadata_id,
            States.last_updated_ts >= last,
            or_(States.last_updated_ts > last, States.state_id > last_id),
        )


async def _async_read[T](
    hass: HomeAssistant, entity_ids: list[str], days: int, boil: Callable[[str, Iterable[Row]], T]
) -> dict[str, T]:
    """Per entity with history `boil(entity_id, rows)` over the last `days` days. Empty if no recorder is running."""
    if not entity_ids or "recorder" not in hass.config.components:
        return {}
    from homeassistant.components.recorder import get_instance
    from homeassistant.helpers.recorder import session_scope

    start = (dt_util.utcnow() - timedelta(days=days)).timestamp()

    def _load() -> dict[str, T]:
        result: dict[str, T] = {}
        for entity_id in entity_ids:
            # A session per entity: no read transaction stays open over the whole history
            with session_scope(hass=hass, read_only=True) as session:
                rows = _entity_rows(session, entity_id, start)
                if (first := next(rows, None)) is not None:
                    result[entity_id] = boil(entity_id, chain((first,), rows))
        return result

    try:
        return await get_instance(hass).async_add_executor_job(_load)
    except Exception:  # history is a bonus; Pulse learns live if need be
        _LOGGER.exception("Could not read history")
        return {}


async def async_load_history(
    hass: HomeAssistant,
    entity_ids: list[str],
    days: int,
    starts: Sequence[float] = (),
    changes: Mapping[str, Sequence[float]] | None = None,
    moves: Mapping[str, Sequence[float]] | None = None,
) -> dict[str, tuple[list[float], list[float]]]:
    """Per entity (signs of life, actions) of the last `days` days (`changes`: entity → its registry changes,
    `moves`: those that gave it a new ID; both copies, the executor reads them). Empty if no recorder is running."""
    changes = changes or {}
    moves = moves or {}
    return await _async_read(
        hass,
        entity_ids,
        days,
        lambda e, rows: real_reports(rows, starts, sorted(changes.get(e, ())), moves.get(e, ())),
    )


async def async_load_outages(
    hass: HomeAssistant,
    entity_ids: list[str],
    days: int,
    offline: Mapping[str, str] | None = None,
    starts: Sequence[float] = (),
    shortest: float = 0.0,
) -> dict[str, tuple[list[tuple[float, float]], float | None]]:
    """Per entity (finished outages, start of the one still running) of the last `days` days (`offline`:
    entity → its "gone" state)."""
    offline = offline or {}
    return await _async_read(
        hass,
        entity_ids,
        days,
        lambda e, rows: outages(rows, offline.get(e), starts, shortest),
    )


async def async_load_reached(
    hass: HomeAssistant, entity_ids: list[str], days: int, online: Mapping[str, str]
) -> dict[str, tuple[list[tuple[float, float]], float | None]]:
    """Per entity (finished times it was there, start of the one still running) of the last `days` days (`online`:
    entity → its "reachable" state)."""
    return await _async_read(hass, entity_ids, days, lambda e, rows: reached(rows, online.get(e)))


def load_forecasts(
    hass: HomeAssistant, jobs: list[tuple[str, str, float, bool]], now: float
) -> dict[str, tuple[Forecast | None, str | None]]:
    """In the recorder executor: hourly means of long-term statistics per battery entity → forecast.

    jobs: (device ID, battery entity, since when, percentage trustworthy).
    """
    from homeassistant.components.recorder.statistics import statistics_during_period

    result: dict[str, tuple[Forecast | None, str | None]] = {}
    for device_id, entity_id, start, trusted in jobs:
        if not trusted:
            result[device_id] = (None, "untrusted")
            continue
        try:
            rows = statistics_during_period(
                hass, dt_util.utc_from_timestamp(start), None, {entity_id}, "hour", None, {"mean"}
            ).get(entity_id, [])
        except Exception:  # statistics are a bonus; without them there is simply no forecast
            _LOGGER.debug("Statistics for %s not readable", entity_id, exc_info=True)
            rows = []
        points = [(float(row["start"]), float(mean)) for row in rows if (mean := row.get("mean")) is not None]
        result[device_id] = predict(points, now, float(LEVEL_LOW), trusted)
    return result
