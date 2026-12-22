"""Diagnostics download: state of the monitor without names, recipients and persons."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

from .const import AVAILABILITY_INTEGRATIONS
from .monitor import _entity_kind

if TYPE_CHECKING:
    from . import PulseConfigEntry
    from .monitor import Device, PulseMonitor

TO_REDACT = {"targets", "persons"}
# Times of the stored reports: this far back, at most this many (the latest)
RECENT_SPAN = 48 * 3600
RECENT_MAX = 100
# Settings that list IDs made from names (areas, labels) or device IDs: only how many
COUNTED = ("manual_devices", "ignore_labels", "seasonal_labels", "seasonal_areas")
# Record fields holding an entity ID
NAMED = ("battery_entity", "power_switch")


def _iso(ts: float | None) -> str | None:
    return dt_util.utc_from_timestamp(ts).isoformat() if ts else None


def _settings(settings: dict[str, Any]) -> dict[str, Any]:
    """Settings without recipients, persons and anything that names a room, a label or a person of the home."""
    return {
        **async_redact_data(settings, TO_REDACT),
        **{key: len(settings.get(key) or ()) for key in COUNTED},
        # Own notification texts: only which ones
        "templates": sorted(key for key, text in (settings.get("templates") or {}).items() if text),
    }


def _kinds(hass: HomeAssistant, entity_ids: list[str]) -> dict[str, int]:
    """How many entities of which kind count as signs of life (without names)."""
    kinds: dict[str, int] = {}
    for entity_id in entity_ids:
        state = hass.states.get(entity_id)
        kind = _entity_kind(state) if state is not None else entity_id.partition(".")[0]
        kinds[kind] = kinds.get(kind, 0) + 1
    return kinds


def _battery_entity(hass: HomeAssistant, entity_id: str | None) -> dict[str, Any] | None:
    """What HA shows for the battery entity: "last changed" is not "last reported"."""
    state = hass.states.get(entity_id) if entity_id else None
    if state is None:
        return None
    return {
        "state": state.state,
        "last_changed": state.last_changed.isoformat(),
        "last_reported": state.last_reported.isoformat(),
    }


def _reachability(monitor: PulseMonitor, device: Device) -> dict[str, Any] | None:
    """What tells Pulse the device is reachable (#26): the integration's connectivity sensor or a router's tracker
    is no sign of life and so not among `entities`; without this the download looked as if Pulse ignored it."""
    via = device.spec.reachable_via
    if via is None:
        return None
    state = monitor.hass.states.get(via) if via not in AVAILABILITY_INTEGRATIONS else None
    return {
        "source": (via if via in AVAILABILITY_INTEGRATIONS else via.partition(".")[0])
        if state is None
        else _entity_kind(state),
        "state": state.state if state is not None else None,
        "last_changed": state.last_changed.isoformat() if state is not None else None,
        # what Pulse makes of it right now (reason `ok_reachable`)
        "reachable": monitor.reachable(device) is not None,
    }


def _device(monitor: PulseMonitor, device: Device) -> dict[str, Any]:
    spec, record, rhythm = device.spec, device.record, device.rhythm
    recent_from = dt_util.utcnow().timestamp() - RECENT_SPAN
    return {
        "integration": spec.integration,
        "manufacturer": spec.manufacturer,
        "model": spec.model,
        "entities": len(spec.entities),
        "battery_entity": spec.battery is not None,
        "voltage_entity": spec.voltage is not None,
        "zigbee2mqtt": spec.ieee is not None,
        "status": device.status,
        "reason_key": device.reason.get("key"),
        "rhythm": {
            "typical": rhythm.typical,
            "longest": rhythm.longest,
            "quiet": rhythm.quiet,
            "samples": rhythm.samples,
        },
        "last_activity": _iso(device.last_activity),
        "silence_from": _iso(monitor.silence_from(device)),
        "unavailable_since": _iso(device.unavailable_since),
        "battery_level": monitor.battery_level(device),
        "cloud": device.cloud,
        "strays": device.strays,
        "silence_start": _iso(monitor.silence_start(device)),
        "radio_last": _iso(device.radio_last),
        "forecast": device.forecast.as_dict() if device.forecast else None,
        "forecast_reason": device.forecast_reason,
        "partner_suggestions": len(device.suggestions),
        "events": len(record["events"]),
        # Where the ticks come from: times of the last reports, source of the latest (since the start; kind of
        # entity and trigger, no name) and what counts as a sign of life at all
        "recent_events": [_iso(ts) for ts in record["events"] if ts >= recent_from][-RECENT_MAX:],
        "recent_signs": [{"at": _iso(ts), "entity": kind, "trigger": trigger} for ts, kind, trigger in device.signs],
        "sign_counts": dict(device.sign_counts),
        "entity_kinds": _kinds(monitor.hass, spec.entities),
        "battery_state": _battery_entity(monitor.hass, spec.battery),
        "reachability": _reachability(monitor, device),
        "actions": len(record["actions"]),
        # Partner and dismissed suggestions are device IDs; the battery sensor chosen by hand (#9) and the switch that
        # powers the device (#16) are entity IDs with a name in them: only whether / how many
        "record": {
            **{
                k: v
                for k, v in record.items()
                if k not in ("events", "actions", "partner", "partner_dismissed", *NAMED)
            },
            "partner": record.get("partner") is not None,
            "partner_dismissed": len(record.get("partner_dismissed") or ()),
            **{key: record[key] is not None for key in NAMED if key in record},
        },
    }


async def async_get_config_entry_diagnostics(hass: HomeAssistant, entry: PulseConfigEntry) -> dict[str, Any]:
    monitor = entry.runtime_data
    z2m = monitor.z2m
    return {
        "settings": _settings(monitor.store.settings),
        "started_at": _iso(monitor.started_at),
        "bootstrapped": monitor.bootstrapped,
        "zigbee2mqtt": {
            "active": monitor.z2m_active,
            "present": z2m.present if z2m else False,
            "version": z2m.version if z2m else None,
            "last_seen_enabled": z2m.last_seen_enabled if z2m else False,
            "availability_enabled": z2m.availability_enabled if z2m else False,
            "enabled_at": _iso(monitor.store.z2m_enabled_at),
            "health": z2m.health if z2m else False,
            "health_requested_at": _iso(monitor.store.z2m_health_at),
        },
        "uptime_spans": len(monitor.store.uptime),
        "downtime_gaps": len(monitor.downtime_gaps()),
        "cloud_outages": [{"count": o["count"], "since": _iso(o["since"])} for o in monitor.cloud_outages.values()],
        "summary_sent": monitor.store.summary_sent,
        "summary_pending": monitor.store.summary_pending,
        # Device names and IDs stay out: numbered is enough to find a problem
        "devices": [_device(monitor, d) for d in monitor.devices.values()],
    }
