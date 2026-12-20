"""Pro Gerät: Status und „zuletzt gemeldet“. Gesamt: Probleme und überwachte Geräte."""

from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING, Any

from homeassistant.components.sensor import SensorDeviceClass, SensorEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

from . import battery as batt
from .const import SIGNAL_NEW_DEVICES, SIGNAL_REMOVED_DEVICES, STATUSES
from .entity import PulseDeviceEntity, PulseHubEntity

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

    async_add_entities([ProblemsSensor(monitor), MonitoredSensor(monitor)])
    add(list(monitor.devices))

    @callback
    def removed(device_ids: list[str]) -> None:
        # Entitäten sind aus der Registry entfernt – kommt das Gerät zurück, entstehen sie neu
        known.difference_update(device_ids)

    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_NEW_DEVICES, add))
    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_REMOVED_DEVICES, removed))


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


def _battery_attributes(device: Any) -> dict[str, Any]:
    replaced = device.record.get("replaced") or ()
    forecast = device.forecast
    return {
        "battery_type": batt.battery_label(device.battery_info),
        "battery_kind": device.record.get("chemistry"),
        "battery_replaced": dt_util.utc_from_timestamp(replaced[-1]).isoformat() if replaced else None,
        "battery_until": dt_util.as_local(dt_util.utc_from_timestamp(forecast.until)).date().isoformat()
        if forecast is not None
        else None,
    }


class StatusSensor(PulseDeviceEntity, SensorEntity):
    # Stabile Werte für Automationen (kein laufend wechselnder Satz); nicht in den Verlauf
    _unrecorded_attributes = frozenset(
        {
            "reason_key",
            "silent_since",
            "unavailable_since",
            "problem_since",
            "typical_interval",
            "snoozed_until",
            "battery_type",
            "battery_kind",
            "battery_replaced",
            "battery_until",
        }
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
            # For dashboards: what goes in, when it was changed last, and until when it lasts by the forecast
            # (a local day, recalculated once a day; the forecast itself is a range, this is its middle)
            **_battery_attributes(device),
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
    _unrecorded_attributes = frozenset({"devices", "postponed"})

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
            ],
            # Postponed reminders (#18): still problems, not in the count until they are due
            "postponed": [
                {"device_id": d.device_id, "name": d.name, "status": d.status} for d in self.monitor.postponed()
            ],
        }


class MonitoredSensor(PulseHubEntity, SensorEntity):
    def __init__(self, monitor: Any) -> None:
        super().__init__(monitor, "monitored")

    @property
    def native_value(self) -> int:
        return len(self.monitor.monitored())
