"""Snapshot fürs Panel: alles, was das Panel über die Geräte wissen muss (aus dem Wächter ausgelagert)."""

from __future__ import annotations

import time
from typing import TYPE_CHECKING, Any

from . import battery as batt, stock
from .const import (
    AVAILABILITY_INTEGRATIONS,
    SEVERITY,
    STATUS_LEARNING,
    STATUS_OK,
    STRIP_BUCKET_HOURS,
    STRIP_DAYS,
    STRIP_PER_DAY,
)
from .rhythm import BATTERY_MISSING_AFTER
from .texts import TEMPLATE_VARS, template_defaults

DAY_SECONDS = 86400.0

if TYPE_CHECKING:
    from .monitor import Device, PulseMonitor


def _battery(monitor: PulseMonitor, device: Device, now: float) -> dict[str, Any]:
    record = device.record
    info = device.battery_info
    percent = monitor.battery_percent(device)
    flag = monitor.battery_flag(device)
    missing = record.get("battery_missing_since")
    forecast = device.forecast
    return {
        "level": percent,
        "flag": flag,
        "low": flag and monitor.battery_level(device) is not None,
        "voltage": monitor.voltage(device),
        "type": info.type if info else None,
        "count": info.count if info else None,
        "chemistry": record.get("chemistry"),
        "trusted": batt.level_trusted(record.get("chemistry")),
        "replaced": list(record["replaced"]),
        "entity": device.spec.battery,
        "forecast": forecast.as_dict() if forecast else None,
        "forecast_reason": device.forecast_reason if forecast is None and percent is not None else None,
        "missing_since": missing if missing is not None and now - missing >= BATTERY_MISSING_AFTER else None,
        # Das Gerät meldet „schwach“, der Prozentwert sagt etwas anderes
        "flag_conflict": bool(device.spec.battery_low)
        and monitor.flag_on(device)
        and percent is not None
        and percent > batt.LEVEL_SOON,
    }


def _battery_choices(monitor: PulseMonitor, device: Device) -> list[dict[str, Any]]:
    """Sensors that can be chosen as the battery of a device added by hand, with their name and current value."""
    if not device.spec.manual:
        return []
    result: list[dict[str, Any]] = []
    for entity_id in device.spec.battery_choices:
        state = monitor.hass.states.get(entity_id)
        result.append({"entity_id": entity_id, "name": state.name if state is not None else entity_id})
    chosen = device.record.get("battery_entity")
    if isinstance(chosen, str) and chosen not in device.spec.battery_choices:
        # Chosen, but no longer offered (removed, other device class): still shown, so it can be set to "None"
        result.append({"entity_id": chosen, "name": chosen, "gone": True})
    return result


def _suggestions(monitor: PulseMonitor, device: Device) -> list[dict[str, Any]]:
    if device.record.get("partner"):
        return []
    dismissed = set(device.record.get("partner_dismissed") or ())
    result: list[dict[str, Any]] = []
    for suggestion in device.suggestions:
        partner = monitor.devices.get(suggestion.id)
        if partner is not None and suggestion.id not in dismissed:
            result.append(
                {"id": suggestion.id, "name": partner.name, "score": suggestion.score, "together": suggestion.together}
            )
    return result


def serialize(
    monitor: PulseMonitor, device: Device, now: float, starts: list[float] | None = None, language: str | None = None
) -> dict[str, Any]:
    record = device.record
    if starts is None:
        starts = monitor.day_starts()
    partner = monitor.devices.get(record.get("partner") or "")
    z2m = monitor.z2m
    return {
        "id": device.device_id,
        "name": device.name,
        "area": device.spec.area,
        "manufacturer": device.spec.manufacturer,
        "model": device.spec.model,
        "integration": device.spec.integration,
        "icon": device.spec.icon,
        "status": device.status,
        "reason": monitor.reason(device, language),
        "reason_key": device.reason.get("key"),
        "critical": device.critical,
        "critical_auto": device.spec.critical,
        "critical_manual": record.get("critical"),
        "ignored": device.ignored,
        "label": device.spec.label,
        "mains": device.spec.mains,
        "manual": device.spec.manual,
        # Devices added by hand: the battery sensor chosen (also one no longer offered, so "None" can be picked)
        # and the ones to choose from (#9)
        "battery_entity": record.get("battery_entity") if device.spec.manual else None,
        "battery_choices": _battery_choices(monitor, device),
        "manual_battery": monitor.manual_battery(device),
        "last_activity": device.last_activity,
        "silence_from": monitor.silence_from(device),
        "silence_start": monitor.silence_start(device),
        "strays": device.strays,
        "typical": device.rhythm.typical,
        "samples": device.rhythm.samples,
        "unavailable_since": device.unavailable_since,
        "cloud": device.cloud,
        "cloud_auto": device.spec.cloud,
        # "Why?" in the device detail: what Pulse listens to and who vouches for the device being reachable
        "why": _why(monitor, device),
        "radio_only": device.reason.get("key") == "radio_only",
        "battery": _battery(monitor, device, now),
        "partner": partner.device_id if partner else None,
        "partner_name": partner.name if partner else None,
        "partner_suggestions": _suggestions(monitor, device),
        "snooze_until": record.get("snooze_until"),
        # Off on purpose: the switch that powers it (#16), seasonal label and off for the season (#20)
        "power_switch": record.get("power_switch"),
        "power_switch_name": _entity_name(monitor, record.get("power_switch")),
        "powered_off": monitor.powered_off(device),
        "seasonal": device.spec.seasonal,
        "season_off": record.get("season_off") if device.spec.seasonal else None,
        "strip": monitor.strip_of(device, starts, now),
        # Windows of the bar in which its integration vouched for it, as ranges [from, to) (#32)
        "reached": monitor.reached_of(device, starts, now),
        "zigbee": bool(device.spec.ieee),
        "exact": bool(device.spec.ieee and z2m and z2m.last_seen_enabled),
    }


def _why(monitor: PulseMonitor, device: Device) -> dict[str, Any]:
    via = device.spec.reachable_via
    if via is None:
        via_name = None
    elif via in AVAILABILITY_INTEGRATIONS:
        via_name = monitor.integration_name(device.spec.integration)
    else:
        via_name = _entity_name(monitor, via)
    return {
        "entities": len(device.spec.entities),
        "via": via_name,
        "reachable": None if via is None else monitor.reachable(device) is not None,
    }


def _entity_name(monitor: PulseMonitor, entity_id: Any) -> str | None:
    if not isinstance(entity_id, str):
        return None
    state = monitor.hass.states.get(entity_id)
    return state.name if state is not None else entity_id


def snapshot(monitor: PulseMonitor, language: str | None = None) -> dict[str, Any]:
    now = time.time()
    starts = monitor.day_starts()
    day_start = starts[0]
    devices = [serialize(monitor, d, now, starts, language) for d in monitor.devices.values()]
    devices.sort(key=lambda d: (-SEVERITY[d["status"]], d["area"] or "~", d["name"].lower()))
    monitored = monitor.monitored()
    z2m = monitor.z2m
    notifier = monitor.notifier
    return {
        "now": now,
        "strip_start": day_start,
        "day_starts": starts,
        "strip_per_day": STRIP_PER_DAY,
        "strip_days": STRIP_DAYS,
        "bucket_hours": STRIP_BUCKET_HOURS,
        "no_data": monitor.no_data(day_start, now),
        "language": language or monitor.hass.config.language,
        "bootstrapped": monitor.bootstrapped,
        "devices": devices,
        "summary": {
            "total": len(monitored),
            "problems": len(monitor.problems()),
            "postponed": len(monitor.postponed()),
            # Watched battery devices with a note in Battery Notes (#15)
            "battery_notes": monitor.notes_count(),
            "watch": len([d for d in monitored if SEVERITY[d.status] == 1]),
            "learning": len([d for d in monitored if d.status == STATUS_LEARNING]),
            "next_battery": notifier.battery_due_text(),
            "low_batteries": [d.name for d in notifier.due_batteries()],
            "due_batteries": [
                {
                    "id": d.device_id,
                    "name": d.name,
                    "type": d.battery_info.type if d.battery_info else None,
                    "count": d.battery_info.count if d.battery_info else None,
                    "until": until,
                }
                for d, until in notifier.due_soon()
            ],
            "cloud_outages": [
                {"integration": outage["name"], "count": outage["count"], "since": outage["since"]}
                for outage in monitor.cloud_outages.values()
            ],
        },
        "settings": monitor.store.settings,
        "stock": monitor.stock_rows(),
        "pause": {"since": monitor.store.pause_since, "until": monitor.store.pause_until} if monitor.paused() else None,
        # Own notification texts start from these (in the language of the notifications, not of the panel)
        "template_defaults": template_defaults(monitor.notifier.language),
        "template_vars": list(TEMPLATE_VARS),
        "targets": notifier.available_targets(),
        "default_targets": notifier.default_targets(),
        "persons": sorted(monitor.hass.states.async_entity_ids("person")),
        # Integrations whose own availability says a device is reachable (#33): nothing to switch on, the panel
        # only shows how many devices they cover
        "builtin": {
            via: len([d for d in monitor.devices.values() if d.spec.reachable_via == via])
            for via in sorted(AVAILABILITY_INTEGRATIONS)
        },
        "z2m": {
            "present": bool(z2m and z2m.present),
            "last_seen": bool(z2m and z2m.last_seen_enabled),
            "availability": bool(z2m and z2m.availability_enabled),
            "health": bool(z2m and z2m.health),
            "version": z2m.version if z2m else None,
            "devices": len([d for d in monitor.devices.values() if d.spec.ieee]),
            "requested_at": monitor.store.z2m_enabled_at,
            "health_requested_at": monitor.store.z2m_health_at,
        },
    }


# ── Dashboard card (custom:pulse-card) ────────────────────────────────────
# A small payload for every dashboard that shows the card: no settings, no recipients, only what the three
# variants draw. Not the panel snapshot, which is ~1.4 KiB per device and goes out up to once a second.
CARD_MAX_ROWS = 20


def _card_days(monitor: PulseMonitor, device: Device, starts: list[float], now: float) -> list[str]:
    """The last 7 days of a device as one mark each: on (reported), off (nothing), silent (in its silence), none."""
    strip = monitor.strip_of(device, starts, now)
    silent_from = monitor.silence_start(device) if device.problem else None
    days: list[str] = []
    for i, start in enumerate(starts[:STRIP_DAYS]):
        bins = strip[i * STRIP_PER_DAY : (i + 1) * STRIP_PER_DAY]
        known = [b for b in bins if b is not None]
        if silent_from is not None and start + DAY_SECONDS > silent_from and not any(known):
            days.append("silent")
        elif not known:
            days.append("none")
        else:
            days.append("on" if any(known) else "off")
    return days


def card(monitor: PulseMonitor, language: str | None = None, area: str | None = None, limit: int = 5) -> dict[str, Any]:
    """What the dashboard card shows: counts, the devices that need you, batteries due and the last change."""
    # Due now means "until" = the time `due_soon` was called: take our own time after it, never before
    due_all = monitor.notifier.due_soon()
    now = time.time()
    starts = monitor.day_starts()
    limit = max(1, min(limit, CARD_MAX_ROWS))
    pool = [d for d in monitor.monitored() if area is None or d.spec.area == area]
    ids = {d.device_id for d in pool}
    problems = [d for d in monitor.problems() if d.device_id in ids]
    watch = [d for d in pool if SEVERITY[d.status] == 1 and not d.record.get("snooze_until")]
    rows = sorted(problems, key=lambda d: (-SEVERITY[d.status], d.name.lower())) + sorted(
        watch, key=lambda d: d.name.lower()
    )
    due = [(d, until) for d, until in due_all if d.device_id in ids]
    known = [d.battery_info for d, _ in due if d.battery_info is not None]
    totals = stock.totals((info.type, info.count) for info in known if info.stocked)
    # The whole home: only what the stock does not cover (#25); an area alone cannot share the stock
    if area is None:
        totals = stock.shopping(monitor.store.stock, totals)
    last: tuple[float, Device] | None = None
    for d in pool:
        if d.record["replaced"] and (last is None or d.record["replaced"][-1] > last[0]):
            last = (d.record["replaced"][-1], d)
    return {
        "loaded": True,
        "now": now,
        "bootstrapped": monitor.bootstrapped,
        "summary": {
            "total": len(pool),
            "ok": len([d for d in pool if d.status == STATUS_OK]),
            "problems": len(problems),
            "watch": len(watch),
            "postponed": len([d for d in monitor.postponed() if d.device_id in ids]),
            "learning": len([d for d in pool if d.status == STATUS_LEARNING]),
        },
        "devices": [
            {
                "id": d.device_id,
                "name": d.name,
                "area": d.spec.area,
                "icon": d.spec.icon,
                "status": d.status,
                "reason_key": d.reason.get("key"),
                "reason": monitor.reason(d, language),
                "silence_start": monitor.silence_start(d) if d.problem else None,
                "battery": monitor.battery_percent(d),
                "days": _card_days(monitor, d, starts, now),
            }
            for d in rows[:limit]
        ],
        "more": max(0, len(rows) - limit),
        "batteries": [
            {
                "id": d.device_id,
                "name": d.name,
                "level": monitor.battery_percent(d),
                "until": until,
                "type": d.battery_info.type if d.battery_info else None,
                "count": d.battery_info.count if d.battery_info else None,
            }
            for d, until in due[:limit]
        ],
        "batteries_due_now": len([1 for _, until in due if until <= now]),
        "shopping": [
            {"type": kind, "count": count} for kind, count in sorted(totals.items(), key=lambda kv: (-kv[1], kv[0]))
        ],
        "last_replaced": {"id": last[1].device_id, "name": last[1].name, "at": last[0]} if last else None,
    }
