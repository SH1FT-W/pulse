"""Watched workloads: the second category, next to the battery devices.

A battery device is judged on whether it still speaks (`monitor.py`). A workload is judged on what it
does: a sump pump that normally runs twelve seconds and now runs twenty-five has something wrong with it
long before anything goes silent. The runs come from state changes the chosen entity writes anyway – as
everywhere in Pulse, nothing is ever polled and nothing is ever switched.

Not discovered, always picked: the owner chooses a device, one of its entities and the state that means
"running" ("on", or a power draw above a threshold). Which is deliberate – whether a switch is driven by a
float or by its owner cannot be read off a registry, and a wrong guess here would produce confident
nonsense (the pump that "runs longer" because someone changed an automation).

Judging is pure logic in `cycles.py`; this module only has the parts that need Home Assistant: the
listeners, the runs, the recorder read for a first baseline, and the minute tick.
"""

from __future__ import annotations

from collections.abc import Callable, Collection
from dataclasses import dataclass, field
import hashlib
import logging
import re
import time
from typing import TYPE_CHECKING, Any

from homeassistant.const import EntityCategory
from homeassistant.core import Event, EventStateChangedData, HomeAssistant, State, callback
from homeassistant.helpers import (
    area_registry as ar,
    device_registry as dr,
    entity_registry as er,
    issue_registry as ir,
)
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_state_change_event

from . import cycles
from .const import (
    DOMAIN,
    EVENT_HEALTH_CHANGED,
    EVENT_HEALTH_RUN,
    HEALTH_DOMAINS,
    HEALTH_HISTORY_DAYS,
    HEALTH_MAX,
    HEALTH_MODE_ABOVE,
    HEALTH_MODE_STATE,
    HEALTH_NUMERIC_CLASSES,
    SEVERITY,
    SIGNAL_NEW_HEALTH,
    SIGNAL_REMOVED_HEALTH,
    STATUS_CHECK,
    STATUS_FAILED,
    STATUS_LEARNING,
)
from .cycles import CycleFacts, judge
from .history import async_load_runs
from .rhythm import DAY, near_start, overlap
from .store import SAVE_DELAY_EVENTS, PulseStore, default_health_record
from .texts import reason_text

if TYPE_CHECKING:
    from .monitor import PulseMonitor

_LOGGER = logging.getLogger(__name__)

# A workload's own ID: short and derived from the entity, so it survives a rename and reads in a log
ID_LENGTH = 8


def load_id_for(entity_id: str) -> str:
    """Stable own ID for a workload on this entity (also its unique_id part, so it must never change)."""
    # A name, not a secret: short, stable and free of characters that would upset an entity ID
    return hashlib.sha1(entity_id.encode(), usedforsecurity=False).hexdigest()[:ID_LENGTH]


# unique_id of a workload's entities: <device>_health_<workload>_<kind> (`entity.PulseLoadEntity`)
_UNIQUE_ID = re.compile(rf"^[0-9a-f]{{32}}_health_([0-9a-f]{{{ID_LENGTH}}})_[a-z_]+$")


def load_of(unique_id: str) -> str | None:
    """Which workload this Pulse entity belongs to (None: it is one of a battery device)."""
    found = _UNIQUE_ID.match(unique_id)
    return found.group(1) if found else None


@dataclass
class Load:
    """One watched workload at runtime."""

    load_id: str
    record: dict[str, Any]
    status: str = STATUS_LEARNING
    reason: dict[str, Any] = field(default_factory=lambda: {"key": "health_learning", "params": {}})
    # The entity is no longer in Home Assistant
    missing: bool = False
    # Before the recorder was read the status is provisional; the first judgement after it is the baseline
    baseline: bool = False
    # Numbers for the panel and the entities, recalculated when a run ends
    stats: dict[str, Any] = field(default_factory=dict)

    @property
    def device_id(self) -> str:
        return str(self.record.get("device_id") or "")

    @property
    def entity_id(self) -> str:
        return str(self.record.get("entity_id") or "")

    @property
    def mode(self) -> str:
        return str(self.record.get("mode") or HEALTH_MODE_STATE)

    @property
    def active(self) -> str | None:
        value = self.record.get("active")
        return str(value) if isinstance(value, str) else None

    @property
    def threshold(self) -> float | None:
        value = self.record.get("threshold")
        return float(value) if isinstance(value, int | float) and not isinstance(value, bool) else None

    @property
    def ignored(self) -> bool:
        return bool(self.record.get("ignored"))

    @property
    def running_since(self) -> float | None:
        value = self.record.get("running_since")
        return float(value) if isinstance(value, int | float) and not isinstance(value, bool) else None

    @property
    def runs(self) -> list[list[float]]:
        runs = self.record.get("runs")
        return runs if isinstance(runs, list) else []

    @property
    def problem(self) -> bool:
        return SEVERITY[self.status] >= SEVERITY[STATUS_CHECK]

    def name(self, hass: HomeAssistant) -> str:
        """Own name, else the entity's current one, else its ID."""
        own = self.record.get("name")
        if isinstance(own, str) and own.strip():
            return own.strip()
        state = hass.states.get(self.entity_id)
        return state.name if state is not None else self.entity_id


def _numeric(entry: er.RegistryEntry) -> bool:
    """A sensor whose value a threshold can be put on (a pump's watts)."""
    device_class = entry.device_class or entry.original_device_class
    return entry.domain == "sensor" and device_class in HEALTH_NUMERIC_CLASSES


def _watchable(entry: er.RegistryEntry) -> bool:
    """Can this entity carry a workload? A switch, a valve, a fan, a running flag, a power sensor.

    Never Pulse's own entities (its problem flag sits on the same device) and never a config switch
    (a plug's child lock is no work). Diagnostic ones stay: several integrations file power there.
    """
    if entry.platform == DOMAIN or entry.disabled_by is not None or entry.domain not in HEALTH_DOMAINS:
        return False
    if entry.entity_category == EntityCategory.CONFIG:
        return False
    if entry.domain == "sensor":
        return _numeric(entry)
    return True


class HealthWatcher:
    """Owns the watched workloads: listeners, runs, findings."""

    def __init__(self, hass: HomeAssistant, monitor: PulseMonitor) -> None:
        self.hass = hass
        self.monitor = monitor
        self.loads: dict[str, Load] = {}
        self._unsubs: list[Callable[[], None]] = []
        self._stopped = False
        self.bootstrapped = False
        self._started_at = time.time()

    # ── Setup ────────────────────────────────────────────────────────────

    @property
    def store(self) -> PulseStore:
        return self.monitor.store

    @property
    def enabled(self) -> bool:
        """Beta switch in the panel. Off means: nothing is watched, nothing is judged."""
        return bool(self.store.settings.get("health_beta"))

    @callback
    def async_start(self) -> None:
        self._started_at = time.time()
        self._rebuild()

    @callback
    def async_stop(self) -> None:
        self._stopped = True
        self._unsubscribe()

    def _unsubscribe(self) -> None:
        while self._unsubs:
            self._unsubs.pop()()

    @callback
    def async_refresh(self) -> None:
        """Something changed about the workloads (added, removed, switched off): rebuild and resubscribe."""
        if not self._stopped:
            self._rebuild()

    def _rebuild(self) -> None:
        """Bring `loads` in line with the store and listen to exactly their entities."""
        wanted = dict(self.store.health) if self.enabled else {}
        gone = [load_id for load_id in self.loads if load_id not in wanted]
        fresh: list[str] = []
        for load_id, record in wanted.items():
            load = self.loads.get(load_id)
            if load is None:
                self.loads[load_id] = Load(load_id, record)
                fresh.append(load_id)
            else:
                load.record = record
        for load_id in gone:
            self.loads.pop(load_id, None)
            ir.async_delete_issue(self.hass, DOMAIN, f"health_{load_id}")
        self._unsubscribe()
        entity_ids = sorted({load.entity_id for load in self.loads.values() if load.entity_id})
        if entity_ids:
            self._unsubs.append(async_track_state_change_event(self.hass, entity_ids, self._state_changed))
        now = time.time()
        for load in self.loads.values():
            self._sync_open(load, now)
        if gone:
            self.drop_entities(gone)
            async_dispatcher_send(self.hass, SIGNAL_REMOVED_HEALTH, gone)
        if fresh:
            async_dispatcher_send(self.hass, SIGNAL_NEW_HEALTH, fresh)
            if self.bootstrapped:
                # Added while running: read its history right away, so it does not learn from scratch
                self.hass.async_create_task(self.async_bootstrap(set(fresh)), "pulse health history")

    @callback
    def drop_entities(self, load_ids: Collection[str]) -> None:
        """Remove the Pulse entities of workloads that are no longer watched.

        Without this they would hang around unavailable, and switching the beta on again would add a second
        entity with the same unique_id. They come back under their old entity ID when the workload returns
        (HA keeps deleted entities, as for the battery devices).
        """
        if not load_ids:
            return
        entities = er.async_get(self.hass)
        for entry in list(er.async_entries_for_config_entry(entities, self.monitor.entry.entry_id)):
            if load_of(entry.unique_id) in load_ids:
                entities.async_remove(entry.entity_id)

    def _sync_open(self, load: Load, now: float) -> None:
        """Align a stored open run with what the entity says right now (restart, entity gone).

        Running right now: it has been running since the entity last changed – which is the real start,
        unless that "change" is the row Home Assistant rewrites on its own start. Then only the recorder
        knows when the run began, and until it is read nothing is assumed.
        """
        state = self.hass.states.get(load.entity_id)
        load.missing = state is None and bool(load.entity_id)
        running = cycles.is_active(state.state if state else None, load.mode, load.active, load.threshold)
        if running is True and load.running_since is None and state is not None:
            began = state.last_changed.timestamp()
            if not near_start(began, self.monitor.starts()):
                load.record["running_since"] = min(began, now)
        elif running is not True and load.running_since is not None:
            # Not running (any more) and nobody saw it stop: no finished run, its length is unknown
            load.record["running_since"] = None

    # ── Runs ─────────────────────────────────────────────────────────────

    @callback
    def _state_changed(self, event: Event[EventStateChangedData]) -> None:
        if self._stopped:
            return
        entity_id = event.data["entity_id"]
        new = event.data["new_state"]
        old = event.data["old_state"]
        for load in self.loads.values():
            if load.entity_id == entity_id:
                self._load_changed(load, old, new)

    def _load_changed(self, load: Load, old: State | None, new: State | None) -> None:
        load.missing = new is None
        if new is None:
            load.record["running_since"] = None  # entity removed: the open run's length is unknown
            self.monitor.async_update()
            return
        was = cycles.is_active(old.state if old else None, load.mode, load.active, load.threshold)
        running = cycles.is_active(new.state, load.mode, load.active, load.threshold)
        at = min(new.last_changed.timestamp(), time.time())
        if running is None:
            # Unavailable mid-run: drop the open run instead of inventing a truncated one
            if load.running_since is not None:
                load.record["running_since"] = None
                self.store.async_delay_save(SAVE_DELAY_EVENTS)
            return
        if running and was is False:
            # Only a real "was not running → is running" starts a run. Coming back from unavailable (and the
            # row HA rewrites on start) shows that it runs, not since when – as in `history.run_spans`.
            self._start_run(load, at)
        elif not running and load.running_since is not None:
            self._end_run(load, at)

    def _start_run(self, load: Load, at: float) -> None:
        runs = load.runs
        if runs and at - (float(runs[-1][0]) + float(runs[-1][1])) < cycles.MIN_GAP:
            # Right after the last one: the same run, briefly dipping below the threshold
            previous = runs.pop()
            load.record["running_since"] = float(previous[0])
            load.record["runs_total"] = max(0, int(load.record.get("runs_total") or 0) - 1)
            load.record["seconds_total"] = max(0.0, float(load.record.get("seconds_total") or 0.0) - float(previous[1]))
        else:
            load.record["running_since"] = at
        self.store.async_delay_save(SAVE_DELAY_EVENTS)
        self.monitor.async_update()

    def _end_run(self, load: Load, at: float) -> None:
        start = load.running_since
        load.record["running_since"] = None
        if start is None or at <= start:
            return
        # Times when Home Assistant was not running are no part of the run (as they are no silence)
        duration = at - start - overlap(self.monitor.downtime_gaps(), start, at)
        added = cycles.add_run(load.runs, start, duration, time.time() - cycles.RUNS_KEEP_DAYS * DAY)
        if added:
            load.record["runs_total"] = int(load.record.get("runs_total") or 0) + 1
            load.record["seconds_total"] = float(load.record.get("seconds_total") or 0.0) + duration
            self.hass.bus.async_fire(
                EVENT_HEALTH_RUN,
                {
                    "health_id": load.load_id,
                    "device_id": load.device_id,
                    "entity_id": load.entity_id,
                    "name": load.name(self.hass),
                    "duration": round(duration, 1),
                    "runs_total": load.record["runs_total"],
                },
            )
        self.store.async_delay_save(SAVE_DELAY_EVENTS)
        self._evaluate(load, time.time())
        self.monitor.async_update()

    # ── First baseline from the recorder ─────────────────────────────────

    async def async_bootstrap(self, only: set[str] | None = None) -> None:
        """Read the runs of the last days, so a workload has a baseline the day it is added."""
        loads = [
            load
            for load in self.loads.values()
            if (only is None or load.load_id in only) and load.entity_id and not load.record.get("bootstrapped")
        ]
        if loads:
            specs = {load.entity_id: (load.mode, load.active, load.threshold) for load in loads}
            try:
                found = await async_load_runs(self.hass, specs, HEALTH_HISTORY_DAYS)
            except Exception:  # history is a bonus; a workload also learns live
                _LOGGER.exception("Could not read the history of the watched workloads")
                found = {}
            if self._stopped:
                return
            now = time.time()
            keep_from = now - cycles.RUNS_KEEP_DAYS * DAY
            gaps = self.monitor.downtime_gaps()
            for load in loads:
                spans, open_since = found.get(load.entity_id, ([], None))
                for start, end in spans:
                    cycles.add_run(load.runs, start, end - start - overlap(gaps, start, end), keep_from)
                if open_since is not None and load.running_since is None:
                    load.record["running_since"] = open_since
                load.record["bootstrapped"] = True
            self.store.async_delay_save()
        self.bootstrapped = True
        now = time.time()
        for load in self.loads.values():
            self._evaluate(load, now, announce=False)
        self.monitor.async_update()

    # ── Judging ──────────────────────────────────────────────────────────

    def facts(self, load: Load, now: float) -> CycleFacts:
        running_since = load.running_since
        return CycleFacts(
            now=now,
            runs=cycles.runs_in(load.runs, 0.0, now + cycles.MAX_RUN),
            running_since=running_since,
            watched_since=load.record.get("created"),
            missing=load.missing,
            downtime=overlap(self.monitor.downtime_gaps(), running_since, now) if running_since else 0.0,
        )

    def _evaluate(self, load: Load, now: float, announce: bool = True) -> None:
        if load.ignored:
            load.status = STATUS_LEARNING
            load.reason = {"key": "health_learning", "params": {"count": len(load.runs), "needed": 0}}
            load.stats = cycles.summary(load.runs, now)
            ir.async_delete_issue(self.hass, DOMAIN, f"health_{load.load_id}")
            self._track_problem(load, now, False)
            return
        verdict = judge(self.facts(load, now))
        previous = load.status
        changed = verdict.status != previous or verdict.reason.get("key") != load.reason.get("key")
        load.status, load.reason = verdict.status, verdict.reason
        load.stats = cycles.summary(load.runs, now)
        first = not load.baseline
        if self.bootstrapped:
            load.baseline = True
        self._track_problem(load, now, announce and self.bootstrapped and not first)
        if load.status == STATUS_FAILED:
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                f"health_{load.load_id}",
                is_fixable=False,
                is_persistent=False,
                severity=ir.IssueSeverity.WARNING,
                translation_key="load_failed",
                translation_placeholders={"name": load.name(self.hass), "reason": self.reason(load)},
            )
        else:
            ir.async_delete_issue(self.hass, DOMAIN, f"health_{load.load_id}")
        notifier = self.monitor.notifier
        observed = announce and self.bootstrapped and changed and not first
        if self.bootstrapped and load.problem:
            notifier.maybe_notify_health(load)
        if not load.problem and not observed and (load.record.get("notified") or load.record.get("told")):
            # Fine again without Pulse seeing the transition (restart, baseline reset): clear the flag,
            # otherwise the next finding would stay silent
            notifier.forget_health(load)
        if not changed:
            return
        if observed:
            self.hass.bus.async_fire(
                EVENT_HEALTH_CHANGED,
                {
                    "health_id": load.load_id,
                    "device_id": load.device_id,
                    "entity_id": load.entity_id,
                    "name": load.name(self.hass),
                    "status": load.status,
                    "previous": previous,
                    "reason": self.reason(load),
                    "reason_key": load.reason.get("key"),
                },
            )
            notifier.on_health(load, previous)
        self.monitor.async_update()

    def _track_problem(self, load: Load, now: float, observed: bool) -> None:
        """Since when Pulse reports this finding (kept across restarts, like a device's `problem_since`)."""
        record = load.record
        if not load.problem:
            if record.get("problem_since") is not None or record.get("problem_of") is not None:
                record["problem_since"] = record["problem_of"] = None
                self.store.async_delay_save()
            return
        key = f"{load.status}|{load.reason.get('key')}"
        if record.get("problem_of") == key and record.get("problem_since") is not None:
            return
        since = now
        if not observed:
            # A finding Pulse did not see begin: date it to the run that started it, not to "now"
            running = load.running_since
            last = load.runs[-1][0] if load.runs else None
            start = running if running is not None else last
            since = min(float(start), now) if start is not None else now
        record["problem_of"], record["problem_since"] = key, since
        self.store.async_delay_save()

    @callback
    def async_tick(self, now: float) -> None:
        """Every minute: a run that does not end is only noticed by the clock."""
        for load in list(self.loads.values()):
            self._evaluate(load, now)
        for load in list(self.loads.values()):
            until = load.record.get("snooze_until")
            if until and until <= now:
                load.record["snooze_until"] = None
                load.record["notified"] = None
                self.monitor.notifier.maybe_notify_health(load)

    def reason(self, load: Load, language: str | None = None) -> str:
        return reason_text(language or self.hass.config.language, load.reason)

    def by_entity(self, entity_id: str) -> Load | None:
        """The workload watched on this entity (how actions and services name one)."""
        return self.loads.get(load_id_for(entity_id))

    def problems(self) -> list[Load]:
        return [load for load in self.loads.values() if load.problem and not load.ignored]

    # ── What the panel changes ───────────────────────────────────────────

    def add(
        self,
        device_id: str,
        entity_id: str,
        mode: str = HEALTH_MODE_STATE,
        active: str | None = None,
        threshold: float | None = None,
        name: str | None = None,
    ) -> str | None:
        """Watch a new workload. None = already there or the limit is reached."""
        load_id = load_id_for(entity_id)
        if load_id in self.store.health or len(self.store.health) >= HEALTH_MAX:
            return None
        record = default_health_record()
        record.update(
            {
                "device_id": device_id,
                "entity_id": entity_id,
                "mode": mode,
                "active": active or ("on" if mode == HEALTH_MODE_STATE else None),
                "threshold": threshold if mode == HEALTH_MODE_ABOVE else None,
                "name": name,
                "created": time.time(),
            }
        )
        self.store.health[load_id] = record
        self.store.async_delay_save()
        self.async_refresh()
        return load_id

    def remove(self, load_id: str) -> bool:
        if load_id not in self.store.health:
            return False
        del self.store.health[load_id]
        self.store.async_delay_save()
        self.async_refresh()
        return True

    def update(self, load_id: str, changes: dict[str, Any]) -> None:
        """Change what is watched. Anything that changes the meaning of a run clears the learned ones."""
        load = self.loads.get(load_id)
        record = self.store.health.get(load_id)
        if record is None:
            return
        rebaseline = any(key in changes and changes[key] != record.get(key) for key in ("mode", "active", "threshold"))
        for key in ("name", "mode", "active", "threshold", "ignored"):
            if key in changes:
                record[key] = changes[key]
        if rebaseline:
            # A different threshold means different runs; keeping the old ones would compare apples to pears
            self._clear(record)
        self.store.async_delay_save()
        if load is not None and rebaseline:
            load.baseline = False
        self.async_refresh()
        if load is not None:
            self._evaluate(load, time.time(), announce=False)
        self.monitor.async_update()

    def reset(self, load_id: str) -> bool:
        """ "Serviced/replaced": the ledger and the baseline start over (as `mark_replaced` does for a battery)."""
        record = self.store.health.get(load_id)
        if record is None:
            return False
        serviced = record.get("serviced")
        record["serviced"] = [*(serviced if isinstance(serviced, list) else []), time.time()][-20:]
        record["runs_total"] = 0
        record["seconds_total"] = 0.0
        self._clear(record)
        record["notified"] = None
        record["told"] = False
        self.store.async_delay_save()
        load = self.loads.get(load_id)
        if load is not None:
            load.baseline = False
            self._evaluate(load, time.time(), announce=False)
        self.monitor.async_update()
        return True

    @staticmethod
    def _clear(record: dict[str, Any]) -> None:
        """Forget the learned runs (a repaired pump is a new pump) but keep what is watched."""
        record["runs"] = []
        record["running_since"] = None
        record["bootstrapped"] = False
        record["problem_since"] = record["problem_of"] = None

    def snooze(self, load_id: str, hours: float) -> None:
        record = self.store.health.get(load_id)
        if record is None:
            return
        record["snooze_until"] = time.time() + hours * 3600 if hours > 0 else None
        self.store.async_delay_save()
        self.monitor.async_update()

    # ── What the panel offers ────────────────────────────────────────────

    def area_name(self, area_id: str | None) -> str | None:
        area = ar.async_get(self.hass).async_get_area(area_id) if area_id else None
        return area.name if area else None

    def candidates(self) -> list[dict[str, Any]]:
        """Devices with entities a workload can be put on, with those entities (for the picker)."""
        registry = er.async_get(self.hass)
        devices = dr.async_get(self.hass)
        by_device: dict[str, list[er.RegistryEntry]] = {}
        for entry in registry.entities.values():
            if entry.device_id and _watchable(entry):
                by_device.setdefault(entry.device_id, []).append(entry)
        result: list[dict[str, Any]] = []
        for device_id, entries in by_device.items():
            device = devices.async_get(device_id)
            if device is None or device.disabled_by is not None:
                continue
            result.append(
                {
                    "id": device_id,
                    "name": device.name_by_user or device.name or device_id,
                    "area": self.area_name(device.area_id),
                    # Child devices (HA 2026.11) carry neither; they are shown by name alone
                    "manufacturer": getattr(device, "manufacturer", None),
                    "model": getattr(device, "model", None),
                    "entities": sorted(
                        (self._choice(entry) for entry in entries), key=lambda c: str(c["name"]).lower()
                    ),
                }
            )
        result.sort(key=lambda d: (str(d["area"] or "~").lower(), str(d["name"]).lower()))
        return result

    def _choice(self, entry: er.RegistryEntry) -> dict[str, Any]:
        state = self.hass.states.get(entry.entity_id)
        numeric = _numeric(entry)
        return {
            "entity_id": entry.entity_id,
            "name": state.name if state is not None else entry.entity_id,
            "state": state.state if state is not None else None,
            "unit": state.attributes.get("unit_of_measurement") if state is not None else None,
            # Which modes make sense here: a power sensor needs a threshold, a switch a state
            "mode": HEALTH_MODE_ABOVE if numeric else HEALTH_MODE_STATE,
            "watched": load_id_for(entry.entity_id) in self.store.health,
        }

    def serialize(self, language: str | None = None) -> list[dict[str, Any]]:
        now = time.time()
        return [
            {
                "id": load.load_id,
                "device_id": load.device_id,
                "entity_id": load.entity_id,
                "name": load.name(self.hass),
                "own_name": load.record.get("name"),
                "mode": load.mode,
                "active": load.active,
                "threshold": load.threshold,
                "status": load.status,
                "reason": self.reason(load, language),
                "reason_key": load.reason.get("key"),
                "ignored": load.ignored,
                "missing": load.missing,
                "running_since": load.running_since,
                "problem_since": load.record.get("problem_since"),
                "snooze_until": load.record.get("snooze_until"),
                "runs_total": int(load.record.get("runs_total") or 0),
                "seconds_total": round(float(load.record.get("seconds_total") or 0.0)),
                "serviced": list(load.record.get("serviced") or ()),
                "created": load.record.get("created"),
                # The last runs, newest last: the panel draws them as bars
                "recent_runs": [[round(float(run[0]), 1), round(float(run[1]), 1)] for run in load.runs[-40:]],
                # Numbers from the last judgement; before the first one (panel open during the start) fresh
                **(load.stats or cycles.summary(load.runs, now)),
            }
            for load in sorted(self.loads.values(), key=lambda load: (-SEVERITY[load.status], load.name(self.hass)))
        ]
