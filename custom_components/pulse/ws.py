"""WebSocket-API fürs Panel."""

from __future__ import annotations

import time
from typing import Any

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import area_registry as ar, device_registry as dr, label_registry as lr
from homeassistant.helpers.dispatcher import async_dispatcher_connect
import voluptuous as vol

from .battery import BATTERY_TYPES, CHEMISTRIES
from .const import (
    DOMAIN,
    HEARTBEAT_RANGES,
    IMPORTANT_UNREACHABLE_CHOICES,
    LABEL_IGNORE,
    LABEL_IMPORTANT,
    NOTIFY_DAILY,
    NOTIFY_NOW,
    NOTIFY_OFF,
    OFTEN_CALM_CHOICES,
    SIGNAL_UPDATE,
    SNOOZE_MAX_HOURS,
    STRIP_DAYS,
    WHEN_MAX_DAYS,
)
from .monitor import PulseMonitor
from .snapshot import CARD_MAX_ROWS, card as card_payload
from .stock import STOCK_MAX
from .store import merge_settings
from .texts import TEMPLATE_KEYS

LEVEL = vol.In([NOTIFY_NOW, NOTIFY_DAILY, NOTIFY_OFF])
TIME = vol.Match(r"^([01]\d|2[0-3]):[0-5]\d$")
# MQTT-Thema ohne Platzhalter und ohne Schrägstrich am Rand
TEMPLATE = vol.All(str, vol.Strip, vol.Length(max=300))
TOPIC = vol.All(str, vol.Strip, vol.Match(r"^[^#+/\s]([^#+]*[^#+/\s])?$"))


def _monitor(hass: HomeAssistant) -> PulseMonitor | None:
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        return None
    monitor: PulseMonitor = entries[0].runtime_data
    return monitor


def _need(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> PulseMonitor | None:
    monitor = _monitor(hass)
    if monitor is None:
        connection.send_error(msg["id"], "not_loaded", "Pulse is not set up")
    return monitor


def _need_device(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> PulseMonitor | None:
    monitor = _need(hass, connection, msg)
    if monitor is not None and msg["device_id"] not in monitor.devices:
        connection.send_error(msg["id"], "unknown_device", "Unknown device")
        return None
    return monitor


@callback
def async_register(hass: HomeAssistant) -> None:
    for handler in (
        ws_subscribe,
        ws_device_update,
        ws_replaced,
        ws_replaced_undo,
        ws_replaced_remove,
        ws_replaced_move,
        ws_replaced_many,
        ws_devices_battery,
        ws_season,
        ws_battery_notes_import,
        ws_card,
        ws_power_switch,
        ws_power_switch_choices,
        ws_snooze,
        ws_settings,
        ws_enable_z2m,
        ws_enable_z2m_health,
        ws_partner_dismiss,
        ws_test,
        ws_pause,
        ws_stock,
        ws_summary,
        ws_heartbeat,
        ws_report_times,
        ws_manual_candidates,
        ws_manual_device,
    ):
        websocket_api.async_register_command(hass, handler)


def _without_recipients(payload: dict[str, Any]) -> dict[str, Any]:
    """Nicht-Admins: Empfänger (notify-Dienste) und Personen bleiben draußen, Zeiten und Stufen sind sichtbar."""
    settings = dict(payload.get("settings") or {})
    settings["targets"] = None
    settings["arrive_home"] = {**(settings.get("arrive_home") or {}), "persons": []}
    return {**payload, "settings": settings, "targets": [], "default_targets": [], "persons": []}


@websocket_api.websocket_command(
    {
        vol.Required("type"): "pulse/card",
        vol.Optional("language"): vol.All(str, vol.Length(max=35)),
        vol.Optional("area_id"): vol.Any(None, vol.All(str, vol.Length(max=64))),
        vol.Optional("limit", default=5): vol.All(int, vol.Range(min=1, max=CARD_MAX_ROWS)),
    }
)
@websocket_api.async_response
async def ws_card(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Dashboard card: a small payload on every update, for every signed-in user (read only, no recipients)."""
    language = msg.get("language")
    area_name: str | None = None
    if msg.get("area_id"):
        area = ar.async_get(hass).async_get_area(msg["area_id"])
        # A removed area shows nothing rather than everything
        area_name = area.name if area is not None else "\u0000"

    @callback
    def send() -> None:
        monitor = _monitor(hass)
        payload = {"loaded": False} if monitor is None else card_payload(monitor, language, area_name, msg["limit"])
        connection.send_message(websocket_api.event_message(msg["id"], payload))

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(hass, SIGNAL_UPDATE, send)
    connection.send_result(msg["id"])
    send()


# Lesen dürfen alle angemeldeten Nutzer (Mitbewohner tippen auf die Mitteilung), Ändern nur Admins
@websocket_api.websocket_command(
    {vol.Required("type"): "pulse/subscribe", vol.Optional("language"): vol.All(str, vol.Length(max=35))}
)
@websocket_api.async_response
async def ws_subscribe(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    # Begründungen in der Sprache des Nutzers (das Panel schickt sie mit), sonst in der des Servers
    language = msg.get("language")

    @callback
    def send(fresh: bool = False) -> None:
        monitor = _monitor(hass)
        payload: dict[str, Any] = {"loaded": False}
        if monitor is not None:
            # Gleicher Stand für alle offenen Panels: einmal je Update gebaut (Kopie oben, Geräte geteilt)
            payload = dict(monitor.snapshot(language) if fresh else monitor.snapshot_cached(language))
            if not connection.user.is_admin:
                payload = _without_recipients(payload)
        payload["battery_types"] = list(BATTERY_TYPES)
        payload["chemistries"] = list(CHEMISTRIES)
        # HA labels for "ignore" and "seasonal" (#20); Pulse's own fixed labels are not offered
        payload["labels"] = sorted(
            (
                {"id": label.label_id, "name": label.name}
                for label in lr.async_get(hass).async_list_labels()
                if label.label_id not in (LABEL_IGNORE, LABEL_IMPORTANT)
            ),
            key=lambda x: x["name"].lower(),
        )
        # HA areas, for "seasonal" per area
        payload["areas"] = sorted(
            ({"id": area.id, "name": area.name} for area in ar.async_get(hass).async_list_areas()),
            key=lambda x: x["name"].lower(),
        )
        connection.send_message(websocket_api.event_message(msg["id"], payload))

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(hass, SIGNAL_UPDATE, send)
    connection.send_result(msg["id"])
    send(fresh=True)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "pulse/device",
        vol.Required("device_id"): str,
        vol.Optional("ignored"): bool,
        vol.Optional("critical"): vol.Any(None, bool),
        vol.Optional("battery_type"): vol.Any(None, str),
        vol.Optional("battery_count"): vol.Any(None, vol.All(int, vol.Range(min=1, max=12))),
        vol.Optional("chemistry"): vol.Any(None, vol.In(CHEMISTRIES)),
        vol.Optional("partner"): vol.Any(None, str),
        vol.Optional("battery_entity"): vol.Any(None, str),
        # Polling cloud device or not; None = as its integration says
        vol.Optional("cloud"): vol.Any(None, bool),
    }
)
@websocket_api.require_admin
@callback
def ws_device_update(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (monitor := _need_device(hass, connection, msg)) is None:
        return
    device_id = msg["device_id"]
    if msg.get("partner") == device_id:
        connection.send_error(msg["id"], "invalid_partner", "A device cannot be its own partner")
        return
    if "battery_entity" in msg and not monitor.battery_entity_allowed(device_id, msg["battery_entity"]):
        # Only devices added by hand, only one of their battery sensors (#9)
        connection.send_error(msg["id"], "invalid_battery_entity", "Not a battery sensor of a device added by hand")
        return
    changes = {k: v for k, v in msg.items() if k not in ("id", "type", "device_id")}
    monitor.update_device(device_id, changes)
    connection.send_result(msg["id"])


# When a battery change happened, if not now (#13): a time in seconds, at most a year back
WHEN = vol.All(vol.Coerce(float), vol.Range(min=0))
BATTERY_SETTINGS: dict[vol.Marker | str, Any] = {
    vol.Optional("battery_type"): vol.Any(None, vol.All(str, vol.Strip, vol.Length(max=24))),
    vol.Optional("battery_count"): vol.Any(None, vol.All(int, vol.Range(min=1, max=12))),
    vol.Optional("chemistry"): vol.Any(None, vol.In(CHEMISTRIES)),
}
MANY = vol.All([str], vol.Length(min=1, max=500))


def _when(connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> tuple[bool, float | None]:
    """(valid, time): no `at` = now; in the future or more than a year back is refused."""
    at = msg.get("at")
    if at is None:
        return True, None
    now = time.time()
    if at > now + 60 or at < now - WHEN_MAX_DAYS * 86400:
        connection.send_error(msg["id"], "invalid_date", "The date must lie within the last year")
        return False, None
    return True, min(at, now)


@websocket_api.websocket_command(
    {vol.Required("type"): "pulse/replaced", vol.Required("device_id"): str, vol.Optional("at"): WHEN}
)
@websocket_api.require_admin
@callback
def ws_replaced(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (monitor := _need_device(hass, connection, msg)) is None:
        return
    valid, at = _when(connection, msg)
    if not valid:
        return
    monitor.mark_replaced(msg["device_id"], "manual", at)
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {vol.Required("type"): "pulse/replaced_many", vol.Required("device_ids"): MANY, vol.Optional("at"): WHEN}
)
@websocket_api.require_admin
@callback
def ws_replaced_many(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """One battery round for several devices at once (#13); mains devices have no battery and are skipped."""
    if (monitor := _need(hass, connection, msg)) is None:
        return
    valid, at = _when(connection, msg)
    if not valid:
        return
    done = monitor.mark_replaced_many(msg["device_ids"], at)
    connection.send_result(msg["id"], {"count": len(done)})


@websocket_api.websocket_command(
    {vol.Required("type"): "pulse/season", vol.Required("device_id"): str, vol.Required("off"): bool}
)
@websocket_api.require_admin
@callback
def ws_season(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """ "Off for the season" on or off for a device with a seasonal label (#20)."""
    if (monitor := _need_device(hass, connection, msg)) is None:
        return
    if not monitor.devices[msg["device_id"]].spec.seasonal:
        connection.send_error(msg["id"], "not_seasonal", "The device has no seasonal label")
        return
    monitor.set_season_off(msg["device_id"], msg["off"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "pulse/power_switch",
        vol.Required("device_id"): str,
        vol.Required("entity_id"): vol.Any(None, str),
    }
)
@websocket_api.require_admin
@callback
def ws_power_switch(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The switch or plug that powers a device (#16), None to remove it."""
    if (monitor := _need_device(hass, connection, msg)) is None:
        return
    if not monitor.power_switch_allowed(msg["device_id"], msg["entity_id"]):
        connection.send_error(msg["id"], "invalid_switch", "Not a switch, light or helper that could power it")
        return
    monitor.set_power_switch(msg["device_id"], msg["entity_id"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): "pulse/power_switch_choices"})
@websocket_api.require_admin
@callback
def ws_power_switch_choices(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    if (monitor := _need(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], {"choices": monitor.power_switch_choices()})


@websocket_api.websocket_command(
    {vol.Required("type"): "pulse/battery_notes_import", vol.Optional("overwrite", default=False): bool}
)
@websocket_api.require_admin
@callback
def ws_battery_notes_import(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Battery type, count and last change from Battery Notes (#15)."""
    if (monitor := _need(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], monitor.import_battery_notes(msg["overwrite"]))


@websocket_api.websocket_command(
    {vol.Required("type"): "pulse/devices_battery", vol.Required("device_ids"): MANY, **BATTERY_SETTINGS}
)
@websocket_api.require_admin
@callback
def ws_devices_battery(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The same battery settings for several identical devices (#13); only the keys sent change."""
    if (monitor := _need(hass, connection, msg)) is None:
        return
    changes = {k: v for k, v in msg.items() if k in ("battery_type", "battery_count", "chemistry")}
    done = monitor.update_battery_many(msg["device_ids"], changes)
    connection.send_result(msg["id"], {"count": len(done)})


@websocket_api.websocket_command(
    {vol.Required("type"): "pulse/replaced_remove", vol.Required("device_id"): str, vol.Required("at"): WHEN}
)
@websocket_api.require_admin
@callback
def ws_replaced_remove(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Delete one recorded battery change of a device (#31)."""
    if (monitor := _need_device(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], {"removed": monitor.remove_replaced(msg["device_id"], msg["at"])})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "pulse/replaced_move",
        vol.Required("device_id"): str,
        vol.Required("from"): WHEN,
        vol.Optional("at"): WHEN,
    }
)
@websocket_api.require_admin
@callback
def ws_replaced_move(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Correct the date of one recorded battery change (#31); without `at` it is now."""
    if (monitor := _need_device(hass, connection, msg)) is None:
        return
    valid, at = _when(connection, msg)
    if not valid:
        return
    connection.send_result(msg["id"], {"moved": monitor.move_replaced(msg["device_id"], msg["from"], at)})


@websocket_api.websocket_command({vol.Required("type"): "pulse/replaced_undo", vol.Required("device_id"): str})
@websocket_api.require_admin
@callback
def ws_replaced_undo(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """„Rückgängig“ im Hinweis nach „Batterie gewechselt“."""
    if (monitor := _need(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], {"undone": monitor.undo_replaced(msg["device_id"])})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "pulse/snooze",
        vol.Required("device_id"): str,
        vol.Required("hours"): vol.All(vol.Coerce(float), vol.Range(min=0, max=SNOOZE_MAX_HOURS)),
    }
)
@websocket_api.require_admin
@callback
def ws_snooze(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (monitor := _need_device(hass, connection, msg)) is None:
        return
    monitor.snooze(msg["device_id"], msg["hours"])
    connection.send_result(msg["id"])


SETTINGS_SCHEMA = vol.Schema(
    {
        vol.Optional("targets"): vol.Any(None, [str]),
        vol.Optional("levels"): {
            vol.Optional("failed"): LEVEL,
            vol.Optional("check"): LEVEL,
            vol.Optional("battery"): LEVEL,
        },
        vol.Optional("summary_time"): TIME,
        vol.Optional("quiet"): {
            vol.Optional("enabled"): bool,
            vol.Optional("start"): TIME,
            vol.Optional("end"): TIME,
        },
        vol.Optional("critical_alerts"): bool,
        vol.Optional("arrive_home"): {vol.Optional("enabled"): bool, vol.Optional("persons"): [str]},
        vol.Optional("recovered"): bool,
        vol.Optional("important_unreachable_minutes"): vol.In(IMPORTANT_UNREACHABLE_CHOICES),
        vol.Optional("often_calm_hours"): vol.In(OFTEN_CALM_CHOICES),
        vol.Optional("z2m_base"): TOPIC,
        vol.Optional("mains_beta"): bool,
        vol.Optional("ignore_labels"): vol.All([str], vol.Length(max=100)),
        vol.Optional("seasonal_labels"): vol.All([str], vol.Length(max=100)),
        vol.Optional("seasonal_areas"): vol.All([str], vol.Length(max=200)),
        vol.Optional("weekly_summary"): bool,
        vol.Optional("weekly_day"): vol.All(int, vol.Range(min=0, max=6)),
        vol.Optional("battery_notes_follow"): bool,
        vol.Optional("templates"): {vol.Optional(key): vol.Any(None, TEMPLATE) for key in TEMPLATE_KEYS},
    }
)


@websocket_api.websocket_command({vol.Required("type"): "pulse/settings", vol.Required("settings"): SETTINGS_SCHEMA})
@websocket_api.require_admin
@callback
def ws_settings(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (monitor := _need(hass, connection, msg)) is None:
        return
    base = monitor.store.settings.get("z2m_base")
    rediscover_keys = ("mains_beta", "ignore_labels", "seasonal_labels", "seasonal_areas")
    before = {k: monitor.store.settings.get(k) for k in rediscover_keys}
    settings = merge_settings(monitor.store.settings, msg["settings"])
    # One meaning per label: seasonal wins over ignore (#20)
    settings["seasonal_labels"] = sorted(set(settings.get("seasonal_labels") or ()))
    settings["ignore_labels"] = sorted(set(settings.get("ignore_labels") or ()) - set(settings["seasonal_labels"]))
    settings["seasonal_areas"] = sorted(set(settings.get("seasonal_areas") or ()))
    monitor.store.settings = settings
    monitor.store.async_delay_save()
    if any(monitor.store.settings.get(k) != v for k, v in before.items()):
        monitor.async_rediscover()
    if monitor.store.settings.get("z2m_base") != base:
        # Im Hintergrund: ohne Broker wartet das Abonnieren bis zu 30 s
        hass.async_create_task(monitor.async_restart_z2m(), eager_start=True)
    monitor.async_update()
    connection.send_result(msg["id"], {"settings": monitor.store.settings})


@websocket_api.websocket_command({vol.Required("type"): "pulse/enable_z2m"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_enable_z2m(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (monitor := _need(hass, connection, msg)) is None:
        return
    if monitor.z2m is None:
        connection.send_error(msg["id"], "no_z2m", "Zigbee2MQTT not found")
        return
    await monitor.async_enable_z2m()
    connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): "pulse/enable_z2m_health"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_enable_z2m_health(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Health-Prüfung (Funk-Zähler) in Zigbee2MQTT einschalten – das Panel fragt vorher nach."""
    if (monitor := _need(hass, connection, msg)) is None:
        return
    if monitor.z2m is None:
        connection.send_error(msg["id"], "no_z2m", "Zigbee2MQTT not found")
        return
    await monitor.async_enable_z2m_health()
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "pulse/partner_suggestion_dismiss",
        vol.Required("device_id"): str,
        vol.Required("partner_id"): str,
    }
)
@websocket_api.require_admin
@callback
def ws_partner_dismiss(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Partner-Vorschlag dauerhaft verwerfen."""
    if (monitor := _need_device(hass, connection, msg)) is None:
        return
    monitor.dismiss_suggestion(msg["device_id"], msg["partner_id"])
    connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): "pulse/test"})
@websocket_api.require_admin
@callback
def ws_test(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (monitor := _need(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], {"targets": monitor.notifier.send_test()})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "pulse/pause",
        # hours: None until resumed; resume: end the pause
        vol.Optional("hours"): vol.Any(None, vol.All(vol.Coerce(float), vol.Range(min=0.25, max=24 * 30))),
        vol.Optional("resume", default=False): bool,
    }
)
@websocket_api.require_admin
@callback
def ws_pause(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    if (monitor := _need(hass, connection, msg)) is None:
        return
    if msg["resume"]:
        monitor.resume()
    else:
        monitor.pause(msg.get("hours"))
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "pulse/stock",
        vol.Required("battery_type"): vol.All(str, vol.Strip, vol.Length(min=1, max=32)),
        vol.Optional("count"): vol.All(int, vol.Range(min=0, max=STOCK_MAX)),
        # Present: set the reserve (None or 0 = none); missing: keep it
        vol.Optional("minimum"): vol.Any(None, vol.All(int, vol.Range(min=0, max=STOCK_MAX))),
        vol.Optional("remove", default=False): bool,
    }
)
@websocket_api.require_admin
@callback
def ws_stock(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Battery stock of one type (#25): set count and reserve, or stop tracking it."""
    if (monitor := _need(hass, connection, msg)) is None:
        return
    if msg["remove"]:
        monitor.remove_stock(msg["battery_type"])
    else:
        monitor.set_stock(msg["battery_type"], msg.get("count"), msg.get("minimum"), keep_min="minimum" not in msg)
    connection.send_result(msg["id"])


@websocket_api.websocket_command({vol.Required("type"): "pulse/summary"})
@websocket_api.require_admin
@callback
def ws_summary(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Zusammenfassung jetzt schicken (Vorschau in den Einstellungen)."""
    if (monitor := _need(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], {"sent": monitor.notifier.send_summary()})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "pulse/heartbeat",
        vol.Required("device_ids"): vol.All([str], vol.Length(max=8)),
        vol.Optional("days", default=STRIP_DAYS): vol.In(HEARTBEAT_RANGES),
    }
)
@callback
def ws_heartbeat(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Herzschlag-Kalender fürs Gerätedetail – auf Anfrage, aus dem Zwischenspeicher."""
    if (monitor := _need(hass, connection, msg)) is None:
        return
    connection.send_result(msg["id"], monitor.heartbeats(msg["device_ids"], msg["days"]))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "pulse/report_times",
        vol.Required("device_id"): str,
        vol.Required("day_start"): vol.Coerce(float),
    }
)
@callback
def ws_report_times(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """When a device reported on one day of the calendar (on request, read only)."""
    if (monitor := _need(hass, connection, msg)) is None:
        return
    result = monitor.report_times(msg["device_id"], msg["day_start"])
    if result is None:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "Unknown device or day")
        return
    connection.send_result(msg["id"], result)


@websocket_api.websocket_command({vol.Required("type"): "pulse/manual_candidates"})
@websocket_api.require_admin
@callback
def ws_manual_candidates(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Devices that can be added by hand: everything Pulse does not watch yet (on request, for the picker)."""
    if (monitor := _need(hass, connection, msg)) is None:
        return
    names: dict[str, str] = {}
    devices = [
        {
            "id": spec.device_id,
            "name": spec.name,
            "area": spec.area,
            "manufacturer": spec.manufacturer,
            "model": spec.model,
            "integration": spec.integration,
            "integration_name": names.setdefault(spec.integration, monitor.integration_name(spec.integration)),
            "icon": spec.icon,
        }
        for spec in monitor.candidates()
    ]
    devices.sort(key=lambda d: (str(d["area"] or "~").lower(), str(d["name"]).lower()))
    connection.send_result(msg["id"], {"devices": devices})


@websocket_api.websocket_command(
    {vol.Required("type"): "pulse/manual_device", vol.Required("device_id"): str, vol.Required("add"): bool}
)
@websocket_api.require_admin
@callback
def ws_manual_device(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Add a device by hand or remove it again (only devices that exist; removing always works)."""
    if (monitor := _need(hass, connection, msg)) is None:
        return
    device_id = msg["device_id"]
    if msg["add"] and dr.async_get(hass).async_get(device_id) is None:
        connection.send_error(msg["id"], "unknown_device", "Unknown device")
        return
    monitor.set_manual(device_id, msg["add"])
    connection.send_result(msg["id"], {"watched": device_id in monitor.devices})
