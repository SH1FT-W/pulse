"""Pro Gerät: Status und „zuletzt gemeldet“. Gesamt: Probleme und überwachte Geräte."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.const import EntityCategory, UnitOfTime
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from .const import (
    SIGNAL_NEW_DEVICES,
    SIGNAL_NEW_HEALTH,
    SIGNAL_REMOVED_DEVICES,
    SIGNAL_REMOVED_HEALTH,
    STATUSES,
)
from .entity import PulseDeviceEntity, PulseHubEntity, PulseLoadEntity

if TYPE_CHECKING:
    from . import PulseConfigEntry

# Pulse schickt die Werte selbst (kein Abfragen), Entitäten schreiben ohne Wartezeit
PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant, entry: PulseConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    monitor = entry.runtime_data
    known: set[str] = set()

    @callback
    def add(device_ids: list[str]) -> None:
        fresh = [d for d in device_ids if d not in known and monitor.keeps_entities(d)]
        known.update(fresh)
        entities: list[SensorEntity] = []
        for device_id in fresh:
            entities += [StatusSensor(monitor, device_id), LastReportSensor(monitor, device_id)]
        async_add_entities(entities)

    async_add_entities([ProblemsSensor(monitor), MonitoredSensor(monitor), HealthProblemsSensor(monitor)])
    add(list(monitor.devices))

    @callback
    def removed(device_ids: list[str]) -> None:
        # Entitäten sind aus der Registry entfernt – kommt das Gerät zurück, entstehen sie neu
        known.difference_update(device_ids)

    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_NEW_DEVICES, add))
    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_REMOVED_DEVICES, removed))

    known_loads: set[str] = set()

    @callback
    def add_loads(health_ids: list[str]) -> None:
        fresh = [h for h in health_ids if h not in known_loads and h in monitor.health.loads]
        known_loads.update(fresh)
        loads: list[SensorEntity] = []
        for health_id in fresh:
            loads += [LoadStatusSensor(monitor, health_id), LoadRuntimeSensor(monitor, health_id)]
        async_add_entities(loads)

    add_loads(list(monitor.health.loads))

    @callback
    def removed_loads(health_ids: list[str]) -> None:
        known_loads.difference_update(health_ids)

    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_NEW_HEALTH, add_loads))
    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_REMOVED_HEALTH, removed_loads))


# Reasons where `silent_since` is the start of a silence or outage (not just the last report)
QUIET_REASONS = frozenset(
    {
        "silent",
        "silent_new",
        "partner",
        "radio_only",
        "unavailable",
        "unavailable_usual",
        "unavailable_often",
        "cloud_outage",
    }
)


def _rough(seconds: float) -> int:
    """Two significant digits (312 → 310, 1834 → 1800, 45 → 45)."""
    value = round(seconds)
    if value < 100:
        return value
    step = int(10 ** (len(str(value)) - 2))
    return int(round(value / step) * step)


class StatusSensor(PulseDeviceEntity, SensorEntity):
    # Stabile Werte für Automationen (kein laufend wechselnder Satz); nicht in den Verlauf
    _unrecorded_attributes = frozenset(
        {"reason_key", "silent_since", "unavailable_since", "problem_since", "typical_interval", "snoozed_until"}
    )
    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = STATUSES
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, monitor: Any, device_id: str) -> None:
        super().__init__(monitor, device_id, "status")

    @property
    def native_value(self) -> str | None:
        device = self.device
        return None if device is None else device.status

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        device = self.device
        if device is None:
            return {}
        # Only for silence or an outage: otherwise (in rhythm, battery soon/low) it is the last report, which changed
        # the state row after nearly every report (a recorder row each time); `last_report` is the entity for that
        since = self.monitor.silent_since(device) if device.reason.get("key") in QUIET_REASONS else None
        gone = device.unavailable_since
        reported = device.record.get("problem_since")
        snooze = device.record.get("snooze_until")
        return {
            "reason_key": device.reason.get("key"),
            "silent_since": dt_util.utc_from_timestamp(since).isoformat() if since else None,
            "unavailable_since": dt_util.utc_from_timestamp(gone).isoformat() if gone else None,
            # Since when Pulse reports this problem (status + reason), None without a problem; dashboards use it
            # as the time of the notice (silent_since is the start of the silence, often long before)
            "problem_since": dt_util.utc_from_timestamp(reported).isoformat() if reported else None,
            # Two significant digits: relearning moves it a little on every report, the attribute stays put
            "typical_interval": _rough(device.rhythm.typical) if device.rhythm.typical else None,
            "critical": device.critical,
            "snoozed_until": dt_util.utc_from_timestamp(snooze).isoformat() if snooze else None,
        }


class LastReportSensor(PulseDeviceEntity, SensorEntity):
    # Jede Meldung wäre eine Zeile im Recorder (gesprächige Geräte: Zehntausende am Tag); wer die Zeit
    # in einer Automation braucht, schaltet die Entität ein
    _attr_entity_registry_enabled_default = False
    _attr_device_class = SensorDeviceClass.TIMESTAMP
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, monitor: Any, device_id: str) -> None:
        super().__init__(monitor, device_id, "last_report")

    @property
    def native_value(self) -> datetime | None:
        device = self.device
        if device is None or device.last_activity is None:
            return None
        return dt_util.utc_from_timestamp(device.last_activity)


class ProblemsSensor(PulseHubEntity, SensorEntity):
    _unrecorded_attributes = frozenset({"devices"})

    def __init__(self, monitor: Any) -> None:
        super().__init__(monitor, "problems")

    @property
    def native_value(self) -> int:
        return len(self.monitor.problems())

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {
            "devices": [
                {
                    "device_id": d.device_id,
                    "name": d.name,
                    "status": d.status,
                    "reason_key": d.reason.get("key"),
                    "reason": self.monitor.reason(d),
                }
                for d in self.monitor.problems()
            ]
        }


class MonitoredSensor(PulseHubEntity, SensorEntity):
    def __init__(self, monitor: Any) -> None:
        super().__init__(monitor, "monitored")

    @property
    def native_value(self) -> int:
        return len(self.monitor.monitored())


class HealthProblemsSensor(PulseHubEntity, SensorEntity):
    """Wie viele überwachte Arbeiten auffällig sind (eigene Kategorie, darum ein eigener Zähler)."""

    _unrecorded_attributes = frozenset({"loads"})

    def __init__(self, monitor: Any) -> None:
        super().__init__(monitor, "health_problems")

    @property
    def native_value(self) -> int:
        return len(self.monitor.health.problems())

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        return {
            "loads": [
                {
                    "health_id": load.load_id,
                    "device_id": load.device_id,
                    "entity_id": load.entity_id,
                    "name": load.name(self.monitor.hass),
                    "status": load.status,
                    "reason_key": load.reason.get("key"),
                    "reason": self.monitor.health.reason(load),
                }
                for load in self.monitor.health.problems()
            ]
        }


class LoadStatusSensor(PulseLoadEntity, SensorEntity):
    """Befund zu einer überwachten Arbeit. Attribute bleiben im Takt stehen (sonst eine Recorder-Zeile je Lauf)."""

    _unrecorded_attributes = frozenset({"reason_key", "problem_since", "typical", "every", "snoozed_until"})
    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options = STATUSES
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, monitor: Any, health_id: str) -> None:
        super().__init__(monitor, health_id, "status")

    @property
    def native_value(self) -> str | None:
        load = self.load
        return None if load is None else load.status

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        load = self.load
        if load is None:
            return {}
        since = load.record.get("problem_since")
        snooze = load.record.get("snooze_until")
        typical = load.stats.get("typical")
        every = load.stats.get("every")
        return {
            "reason_key": load.reason.get("key"),
            # Grob gerundet: der gelernte Takt wandert bei jedem Lauf ein wenig, das Attribut bleibt stehen
            "typical": _rough(typical) if isinstance(typical, int | float) else None,
            "every": _rough(every) if isinstance(every, int | float) else None,
            "problem_since": dt_util.utc_from_timestamp(since).isoformat() if since else None,
            "snoozed_until": dt_util.utc_from_timestamp(snooze).isoformat() if snooze else None,
        }


class LoadRuntimeSensor(PulseLoadEntity, SensorEntity):
    """Wie lange der letzte Lauf dauerte – eine Recorder-Zeile je Lauf, das ist der Sinn der Sache."""

    _unrecorded_attributes = frozenset(
        {"running_since", "recent", "longest", "runs_day", "seconds_day", "runs_total", "hours_total", "last_run"}
    )
    _attr_device_class = SensorDeviceClass.DURATION
    _attr_native_unit_of_measurement = UnitOfTime.SECONDS
    _attr_suggested_display_precision = 0

    def __init__(self, monitor: Any, health_id: str) -> None:
        super().__init__(monitor, health_id, "runtime")

    @property
    def native_value(self) -> float | None:
        load = self.load
        if load is None:
            return None
        last = load.stats.get("last_duration")
        return round(float(last), 1) if isinstance(last, int | float) else None

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        load = self.load
        if load is None:
            return {}
        stats = load.stats
        running = load.running_since
        last = stats.get("last")
        seconds = float(load.record.get("seconds_total") or 0.0)
        return {
            "running_since": dt_util.utc_from_timestamp(running).isoformat() if running else None,
            "last_run": dt_util.utc_from_timestamp(last).isoformat() if isinstance(last, int | float) else None,
            "recent": stats.get("recent"),
            "longest": stats.get("longest"),
            "runs_day": stats.get("runs_day"),
            "seconds_day": stats.get("seconds_day"),
            # Lebenslauf des Geräts: Starts und Stunden seit dem letzten „gewartet/getauscht“
            "runs_total": int(load.record.get("runs_total") or 0),
            "hours_total": round(seconds / 3600, 1),
        }
