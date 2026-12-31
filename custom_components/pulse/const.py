"""Constants for Pulse."""

from __future__ import annotations

from datetime import timedelta
from typing import Any, Final

from homeassistant.const import Platform

DOMAIN: Final = "pulse"
PLATFORMS: Final = [Platform.BINARY_SENSOR, Platform.SENSOR]

STORE_KEY: Final = "pulse.devices"
STORE_VERSION: Final = 1
# 2: uptime, 3: source per battery change, false changes dropped, 4: volts → mV, arrive home as a list,
# 5: summary day (summary_sent/summary_pending), 6: dismissed partner suggestions, battery missing since,
# cloud outage reported, Z2M health requested, 7: restart echoes dropped, cloud reports rebuilt, 8: outages,
# 9: registry changes (`registry_changes`), 10: entity ID changes (`entity_id_changes`), 11/12: pending battery
# jumps/falls, 13: battery history (`battery_history`, replaces the pending pairs)
STORE_MINOR: Final = 13

# Dispatcher: something changed (resend the panel, update entities)
SIGNAL_UPDATE: Final = "pulse_update"
# Newly monitored devices (platforms create their entities)
SIGNAL_NEW_DEVICES: Final = "pulse_new_devices"
# Devices no longer monitored (platforms forget them so they are recreated when they return)
SIGNAL_REMOVED_DEVICES: Final = "pulse_removed_devices"

EVENT_STATUS_CHANGED: Final = "pulse_device_status_changed"
EVENT_BATTERY_REPLACED: Final = "pulse_battery_replaced"

# Status, sorted by severity
STATUS_OK: Final = "ok"
STATUS_LEARNING: Final = "learning"
STATUS_WATCH: Final = "watch"
STATUS_CHECK: Final = "check"
STATUS_FAILED: Final = "failed"
STATUSES: Final = [STATUS_OK, STATUS_LEARNING, STATUS_WATCH, STATUS_CHECK, STATUS_FAILED]
SEVERITY: Final = {STATUS_OK: 0, STATUS_LEARNING: 0, STATUS_WATCH: 1, STATUS_CHECK: 2, STATUS_FAILED: 3}

# How far back Pulse looks (learning) and what the rhythm bar shows
HISTORY_DAYS: Final = 10
# HA rewrites an entity's state right after its registry entry or its device's name changed (rename, icon, area,
# unit, new entity ID); a row this close after such a change is that rewrite, not a report of the device
REGISTRY_ECHO: Final = 2.0
# A new entity ID: up to HA 2026.10 (and for custom entity classes not switched over since) HA removes the entity
# and adds it again under the new ID; its first row comes once the integration's `async_added_to_hass` is done
# (seconds on a slow host or with many renames at once). From 2026.11 HA changes the ID of core entities in place
# (states.async_remove(old), async_entity_id_changed) and writes the new row at once, well within REGISTRY_ECHO.
# Either way nothing can be written under the new ID before, so the first row after the change is that rewrite, as
# long as it comes this soon (later, the re-add failed and the row is the integration's next start)
ENTITY_ID_ECHO: Final = 300.0
# Remembered registry changes per entity (older than HISTORY_DAYS are dropped anyway)
REGISTRY_CHANGES_MAX: Final = 50
KEEP_DAYS: Final = 14
STRIP_DAYS: Final = 7
STRIP_BUCKET_HOURS: Final = 2
# Heartbeat calendar in the device detail: reports per 15 minutes (on request only, cached)
HEARTBEAT_MINUTES: Final = 15
# How many days the calendar can show (#35); never more than KEEP_DAYS, older reports are not stored
HEARTBEAT_RANGES: Final = (STRIP_DAYS, KEEP_DAYS)
# Reports this close together count as one (one radio message changes several entities)
MERGE_SECONDS: Final = 5.0
# Stored reports per device; chatty devices are thinned to one per THIN_SECONDS (7 days fit)
MAX_EVENTS: Final = 6000
THIN_SECONDS: Final = 120.0
# Rhythm bar: windows per calendar day (2 hours, slightly more/less on DST change days)
STRIP_PER_DAY: Final = 12

TICK: Final = timedelta(seconds=60)
# After a restart the Zigbee2MQTT bridge resends old values; those do not count.
# In prod the second echo came up to 142 s after "unknown", hence generous.
ECHO_WINDOW: Final = timedelta(seconds=180)

Z2M_BASE: Final = "zigbee2mqtt"

# Integrations and device kinds that are not battery sensors in Pulse's sense
EXCLUDED_PLATFORMS: Final = {"mobile_app", DOMAIN}
# Integrations that add notes about a device to it, not the device itself (#15): Battery Notes adds a battery type,
# last replaced, its own battery and battery low entities, often more than the device's own integration has
NOTE_PLATFORMS: Final = frozenset({"battery_notes"})
BATTERY_NOTES: Final = "battery_notes"
# Fired by Battery Notes when its "battery replaced" button or action is used; data: device_id, battery_type …
EVENT_BATTERY_NOTES_REPLACED: Final = "battery_notes_battery_replaced"
EXCLUDED_DOMAINS: Final = {"vacuum", "media_player", "lawn_mower", "device_tracker"}
EXCLUDED_SENSOR_CLASSES: Final = {"power", "energy", "energy_storage"}
# Radio bridges with many unrelated devices in one entry: a media player there says nothing about the other devices
HUB_PLATFORMS: Final = {
    "mqtt",
    "zha",
    "matter",
    "zwave_js",
    "deconz",
    "hue",
    "homekit_controller",
    "esphome",
    "tuya",
    "tuya_local",
    "shelly",
    "switchbot",
    "bthome",
    "xiaomi_ble",
    "knx",
    "homematicip_cloud",
    "fritz",
    "fritzbox",
}
# Polling cloud integrations: their rhythm is the cloud's, not the device's. If several devices of the
# same cloud drop out at once, it is the cloud (one collective reason instead of many outages).
CLOUD_INTEGRATIONS: Final = frozenset(
    {
        "netatmo",
        "ring",
        "nest",
        "ecobee",
        "tado",
        "blink",
        "august",
        "yale",
        "ezviz",
        "simplisafe",
        "smartthings",
        "tuya",
        "airthings",
        "switchbot_cloud",
        "sensibo",
        "withings",
        "honeywell",
        "lyric",
        "totalconnect",
        "home_connect",
        "miele",
        "eufy",
        "wyze",
        "myq",
        "hydrawise",
        "rachio",
        "awair",
        "mill",
        "plugwise_cloud",
    }
)
# These domains say nothing about whether the device is transmitting
INACTIVE_DOMAINS: Final = {"update", "button", "scene", "text", "image"}
# Important devices: stricter limits, immediate (optionally critical) notification
CRITICAL_BINARY_CLASSES: Final = {"moisture", "smoke", "gas", "carbon_monoxide", "safety"}
# Beta "mains-powered devices": recognised by what they are (lamp, plug, cover …), from any integration.
# A device counts if its own integration gives it one of these (not as a config/diagnostic entity) ...
MAINS_DOMAINS: Final = frozenset(
    {"light", "switch", "fan", "cover", "climate", "valve", "humidifier", "water_heater", "siren", "lock"}
)
# Devices added by hand: what the device is decides whether it is there (an Echo's media player, not its
# do-not-disturb switch of the Alexa cloud); without one of these its lamp/plug/remote (MAINS_DOMAINS), else all
MANUAL_DOMAINS: Final = frozenset({"camera", "media_player", "vacuum", "lawn_mower", "alarm_control_panel"})
# Integrations whose own availability of a device's entities says whether the device is reachable (#33): Matter
# (subscription) and ZHA (a message within its timeout, 6 hours for battery devices). ZHA forwards only changed
# values to HA, a dry leak sensor at 100 % shows nothing else for days although it checks in all the time.
AVAILABILITY_INTEGRATIONS: Final = frozenset({"matter", "zha"})
# A router's device tracker (UniFi, FRITZ!Box, Nmap …) as the reachability of a device added by hand: "not_home" is
# offline. A GPS tracker's "not_home" only means away (`monitor._offline` checks the source type)
OFFLINE_TRACKER: Final = "not_home"
# ... or if it comes from a local integration whose devices are always hardware, also without a lamp or plug
# (Zigbee router, ESPHome Bluetooth proxy, Shelly input). Zigbee2MQTT devices come through "mqtt" with an
# IEEE address.
MAINS_INTEGRATIONS: Final = frozenset(
    {
        "zha",
        "mqtt",
        "zwave_js",
        "matter",
        "hue",
        "deconz",
        "tradfri",
        "esphome",
        "shelly",
        "tasmota",
        "tplink",
        "wled",
        "homekit_controller",
        "lifx",
        "nanoleaf",
        "yeelight",
        "wiz",
        "govee_light_local",
        "twinkly",
        "elgato",
        "fritzbox",
        "bond",
        "lutron_caseta",
        "insteon",
        "smlight",
    }
)
# Helpers built on top of other devices: never the device's own integration (Govee lamp + powercalc sensors)
HELPER_PLATFORMS: Final = frozenset(
    {
        "template",
        "group",
        "powercalc",
        "switch_as_x",
        "adaptive_lighting",
        "universal",
        "min_max",
        "utility_meter",
        "derivative",
        "integration",
        "threshold",
        "statistics",
        "filter",
        "trend",
        "generic_thermostat",
        "generic_hygrostat",
        "better_thermostat",
    }
)
# Learned availability (mains devices): a device that went unavailable by itself at least OUTAGE_HABIT times
# within KEEP_DAYS (each ≥ OUTAGE_MIN, HA pauses excluded) is often switched off (standby, plug); being gone is
# then its habit (at most "watch"), until it stays away for more than twice its longest outage (at least a day)
OUTAGE_MIN: Final = 20 * 60.0
OUTAGE_HABIT: Final = 3
OUTAGES_KEPT: Final = 100

# HA labels on the device or one of its entities; they win over the panel switches, "ignore" over "important"
LABEL_IMPORTANT: Final = "pulse_important"
LABEL_IGNORE: Final = "pulse_ignore"

# Notification levels
NOTIFY_NOW: Final = "now"
NOTIFY_DAILY: Final = "daily"
NOTIFY_OFF: Final = "off"

ACTION_REPLACED: Final = "PULSE_REPLACED"
ACTION_LATER: Final = "PULSE_LATER"
ACTION_LATER_WEEK: Final = "PULSE_LATER_WEEK"  # "remind in a week" (#7)
ACTION_SEASON_OFF: Final = "PULSE_SEASON_OFF"  # "off for the season" (#20)
# Entities that can switch a device's power (#16): a plug, a wall switch, a light circuit, a helper
POWER_SWITCH_DOMAINS: Final = frozenset({"switch", "light", "input_boolean"})
SNOOZE_WEEK_HOURS: Final = 7 * 24

DEFAULT_SETTINGS: Final[dict[str, Any]] = {
    "targets": None,  # None = all mobile_app services
    "levels": {"failed": NOTIFY_NOW, "check": NOTIFY_DAILY, "battery": NOTIFY_DAILY},
    "summary_time": "18:00",
    "quiet": {"enabled": True, "start": "22:00", "end": "07:30"},
    "critical_alerts": True,
    "arrive_home": {"enabled": False, "persons": []},  # deliver only once one of the persons is home
    "recovered": True,
    # Important device unreachable: "Prüfen" (check) after this many minutes (IMPORTANT_UNREACHABLE_CHOICES)
    "important_unreachable_minutes": 10,
    # "Oft nicht erreichbar" ends once the device has been reachable this many hours (OFTEN_CALM_CHOICES, 0 = 7 days)
    "often_calm_hours": 24,
    "z2m_base": Z2M_BASE,
    "mains_beta": True,  # beta (on since 26.10.9): also watch mains-powered devices (see MAINS_DOMAINS)
    # Device IDs added by hand in the panel: always watched (`discovery._manual`), also with `mains_beta` off
    "manual_devices": [],
    # HA labels chosen in the panel (#20): devices with one of them are ignored like `pulse_ignore`, or are seasonal
    # (quiet while off for the season, watched again once they report)
    "ignore_labels": [],
    "seasonal_labels": [],
    # HA area IDs chosen in the panel: every device in them is seasonal, like with a seasonal label
    "seasonal_areas": [],
    # A short weekly overview as a notification, on this weekday (0 = Monday) at the summary time; off by default
    "weekly_summary": False,
    "weekly_day": 6,
    # A battery change recorded in Battery Notes is recorded in Pulse too (#15)
    "battery_notes_follow": True,
    # Own notification texts, None = Pulse's sentence in the user's language (texts.TEMPLATE_KEYS)
    "templates": {
        "failed_title": None,
        "failed_message": None,
        "check_title": None,
        "check_message": None,
        "battery_title": None,
        "battery_message": None,
        "recovered_title": None,
        "recovered_message": None,
    },
}

IMPORTANT_UNREACHABLE_CHOICES: Final = (2, 5, 10, 20)
# Integrations whose battery devices (doorbells, cameras, intercoms) have a rechargeable pack; any entity of the
# device from one of them counts: preset as "built-in rechargeable"
# while the owner has set neither a battery type nor a kind (they are charged, not bought)
BUILTIN_BATTERY_INTEGRATIONS: Final = frozenset({"ring", "ring_plus", "eufy", "eufy_security"})
# A pause without an end: a reminder at the summary time every this many days
PAUSE_REMIND_DAYS: Final = 7
# A pause with an end that lasted at least this long: one notification when Pulse watches again
PAUSE_OVER_NOTICE_HOURS: Final = 24
# "Oft nicht erreichbar" (unavailable often) ends after this many hours without an outage; 0 = after the 7-day window
OFTEN_CALM_CHOICES: Final = (0, 6, 12, 24, 72)

# Reasons reported by the "Batterie" (battery) level instead of "Prüfen" (check)
BATTERY_REASONS: Final = frozenset({"battery_low", "battery_low_flag"})
# Reasons that mean "silent/gone" (storm brake: bridge/hub; cloud collective reason)
SILENT_REASONS: Final = frozenset({"silent", "silent_new", "unavailable"})
# "Später" (later) at most one year (otherwise infinite timestamps end up in the entities)
SNOOZE_MAX_HOURS: Final = 8760
# A battery change recorded by hand may be dated back this far (#13)
WHEN_MAX_DAYS: Final = 366
