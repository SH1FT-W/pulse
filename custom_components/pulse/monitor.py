"""The watcher: listens to all battery devices, learns their rhythm and determines the status.

Purely passive: Pulse only reads state changes, "reported without change" (state_reported) and the
MQTT messages from Zigbee2MQTT. No device is ever polled.
"""

from __future__ import annotations

import asyncio
from bisect import bisect_left, bisect_right
from collections import deque
from collections.abc import Callable, Collection
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from functools import partial
import logging
import re
import time
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import (
    EVENT_STATE_CHANGED,
    EVENT_STATE_REPORTED,
    STATE_HOME,
    STATE_ON,
    STATE_UNAVAILABLE,
    STATE_UNKNOWN,
)
from homeassistant.core import (
    Event,
    EventStateChangedData,
    EventStateReportedData,
    HomeAssistant,
    State,
    callback,
)
from homeassistant.helpers import (
    area_registry as ar,
    device_registry as dr,
    entity_registry as er,
    issue_registry as ir,
)
from homeassistant.helpers.debounce import Debouncer
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.start import async_at_started
from homeassistant.util import dt as dt_util

from . import battery as batt, replacement, stock
from .const import (
    AVAILABILITY_INTEGRATIONS,
    BATTERY_NOTES,
    BUILTIN_BATTERY_INTEGRATIONS,
    DEFAULT_SETTINGS,
    DOMAIN,
    EVENT_BATTERY_NOTES_REPLACED,
    EVENT_BATTERY_REPLACED,
    EVENT_STATUS_CHANGED,
    HEARTBEAT_MINUTES,
    HISTORY_DAYS,
    IMPORTANT_UNREACHABLE_CHOICES,
    KEEP_DAYS,
    LABEL_IGNORE,
    MAX_EVENTS,
    OFTEN_CALM_CHOICES,
    OUTAGE_MIN,
    POWER_SWITCH_DOMAINS,
    SEVERITY,
    SIGNAL_NEW_DEVICES,
    SIGNAL_REMOVED_DEVICES,
    SIGNAL_UPDATE,
    SILENT_REASONS,
    STATUS_CHECK,
    STATUS_FAILED,
    STATUS_LEARNING,
    STATUS_WATCH,
    STRIP_BUCKET_HOURS,
    STRIP_DAYS,
    STRIP_PER_DAY,
    THIN_SECONDS,
    TICK,
    WHEN_MAX_DAYS,
)
from .discovery import DeviceSpec, candidates as discovery_candidates, discover
from .forecast import Forecast
from .history import async_load_history, async_load_outages, async_load_reached, load_forecasts, registry_rewrite
from .notifier import Notifier
from .partners import PartnerInput, Suggestion, suggest
from .rhythm import (
    RADIO_BUFFER,
    BinCache,
    Facts,
    Rhythm,
    RhythmCache,
    Verdict,
    device_outages,
    downtime_gaps,
    evaluate,
    heartbeat_days,
    merge_event,
    merge_outages,
    merge_reached,
    near_start,
    no_data,
    outages_worsening,
    overlap,
    reached_windows,
    silence_start,
    strip,
    usual_outage,
    without_spans,
)
from .snapshot import serialize, snapshot
from .store import SAVE_DELAY_EVENTS, PulseStore, default_record
from .texts import reason_text
from .z2m import Z2MListener

_LOGGER = logging.getLogger(__name__)
# Registry device IDs (32 hex chars); hub entities start with the entry ID and are thus left out.
_DEVICE_ID = re.compile(r"[0-9a-f]{32}")

HOUR_SECONDS = 3600
# After Home Assistant starts, battery values come in staggered and rounded; during that time
# no battery change is detected
STARTUP_GRACE = 5 * 60
# Diagnostics: this many of the latest stored signs of life keep their source (in memory only)
SIGNS_KEPT = 30
UPTIME_KEEP = 30 * 86400
UPTIME_MAX = 200
# The uptime stamp is only saved every 5 minutes (UPTIME_SLACK is 10 minutes), otherwise every
# tick would write the whole file with all reports
UPTIME_SAVE_EVERY = 5 * 60
# After a failed start (broker not there yet) retry Zigbee2MQTT every 5 minutes
Z2M_RETRY = 5 * 60

NOT_REAL = {STATE_UNAVAILABLE, STATE_UNKNOWN}
DAY = 86400.0
# Reading history: briefly yield the event loop after this many inserted reports
YIELD_EVERY = 2000
# Devices no longer monitored: this many reports stay in the record
TRIM_KEEP = 100
# A device that is still registered but no longer found is cleaned up only after this long: Zigbee2MQTT (renaming
# with new entity IDs, discovery switched off/on) and ESPHome remove and recreate all entities within seconds
CLEANUP_GRACE = 60 * 60
# Record of a device deleted from HA: kept this long, as HA keeps deleted devices and brings them back with the same
# ID when they are paired again (Z2M/ZHA re-pair, config entry removed and added again); settings survive that
GONE_KEEP = 30 * 86400
# What a device brought back after deletion keeps: only its settings. Everything else starts over (reports,
# problems, battery history and changes), as for a new device; `restored_at` keeps older recorder rows out
GONE_KEEP_SETTINGS = (
    "ignored",
    "critical",
    "battery_type",
    "battery_count",
    "chemistry",
    "partner",
    "partner_dismissed",
    "battery_entity",
    "cloud",
    "builtin_preset",
    "chemistry_preset",
)
# Cached snapshots: one per language of the open panels
SNAPSHOT_LANGUAGES = 8
# Cloud outage: at least this many devices of the same cloud whose silence began this close together
CLOUD_OUTAGE_MIN = 2
CLOUD_SPREAD = 2 * 3600.0
# Forecast: at most this far back (if no change is recorded)
FORECAST_LOOKBACK = 180 * 86400.0
# Registry changes that can affect the device list; an entity's name, icon or options do not
DEVICE_CHANGES = frozenset(
    {
        "name",
        "name_by_user",
        "area_id",
        "disabled_by",
        "identifiers",
        "manufacturer",
        "model",
        "via_device_id",
        "labels",
    }
)
ENTITY_CHANGES = frozenset(
    {
        "device_id",
        "disabled_by",
        "device_class",
        "original_device_class",
        "entity_category",
        "platform",
        "entity_id",
        "labels",
    }
)


def _import_notes_type(record: dict[str, Any], notes: dict[str, Any], overwrite: bool) -> bool:
    """Battery type and count from Battery Notes into a device record; True when that changed what Pulse shows.

    A kind of "built in" or "no battery" hides the type: one the owner chose stays, and no type is taken over then.
    One only the Ring/Eufy preset set goes back to unknown for a real type. Battery Notes' own words for a pack
    charged in the device ("Rechargeable", "Irreplaceable") become that kind, never a type to buy; "Manual" is its
    placeholder for an unknown type.
    """
    kind = str(notes["type"])
    word = kind.casefold()
    preset = record.get("chemistry") == batt.BUILTIN and bool(record.get("chemistry_preset"))
    if word == "manual":
        return False
    if "rechargeable" in word or word == "irreplaceable":
        if record.get("chemistry") is None and (overwrite or not record.get("battery_type")):
            record["chemistry"] = batt.BUILTIN
            return True
        if preset:
            record["chemistry_preset"] = False  # Battery Notes says the same: no longer only the preset
        return False
    if record.get("chemistry") in (batt.BUILTIN, batt.NONE) and not preset:
        return False
    if not overwrite and record.get("battery_type"):
        return False
    changed = (
        preset
        or record.get("battery_type") != kind
        or record.get("battery_count") != notes.get("count", record.get("battery_count"))
    )
    if preset:
        record["chemistry"] = None
        record["chemistry_preset"] = False
    record["battery_type"] = kind
    if "count" in notes:
        record["battery_count"] = notes["count"]
    return changed


def _online_state(entity_id: str) -> str:
    """The state in which a connectivity sensor or a router's tracker says "reachable"."""
    return STATE_HOME if entity_id.startswith("device_tracker.") else STATE_ON


@dataclass
class Device:
    spec: DeviceSpec
    record: dict[str, Any]
    status: str = STATUS_LEARNING
    reason: dict[str, Any] = field(default_factory=lambda: {"key": "learning", "params": {}})
    rhythm: Rhythm = field(default_factory=lambda: Rhythm(None, None, 0))
    unavailable_since: float | None = None
    evaluated: bool = False
    # The first evaluation after reading history is the baseline: only after it are there status events
    baseline: bool = False
    # Stray rule: start of the silence and sporadic reports since
    silence_start: float | None = None
    strays: int = 0
    # Zigbee2MQTT health: message counter last increased (in memory only)
    radio_last: float | None = None
    radio_rises: list[float] = field(default_factory=list)
    # Diagnostics only (in memory): what the latest stored signs of life came from, and how many came from what
    signs: deque[tuple[float, str, str]] = field(default_factory=lambda: deque(maxlen=SIGNS_KEPT))
    sign_counts: dict[str, int] = field(default_factory=dict)
    # Calculated once a day: runtime forecast and partner suggestions
    forecast: Forecast | None = None
    forecast_reason: str | None = None
    suggestions: list[Suggestion] = field(default_factory=list)

    @property
    def device_id(self) -> str:
        return self.spec.device_id

    @property
    def name(self) -> str:
        return self.spec.name

    @property
    def area_hint(self) -> str | None:
        """The area, unless the name already contains it ("Lecksensor Bad"): never twice."""
        area = self.spec.area
        return area if area and area.casefold() not in self.name.casefold() else None

    @property
    def full_name(self) -> str:
        """Name with area: device names need not be unique across rooms (#24)."""
        return f"{self.name} ({self.area_hint})" if self.area_hint else self.name

    @property
    def ignored(self) -> bool:
        if self.spec.label == "ignore":
            return True
        return bool(self.record.get("ignored"))

    @property
    def critical(self) -> bool:
        if self.spec.label == "important":
            return True
        manual = self.record.get("critical")
        return self.spec.critical if manual is None else bool(manual)

    @property
    def last_activity(self) -> float | None:
        events = self.record["events"]
        return events[-1] if events else None

    @property
    def no_battery(self) -> bool:
        """Set to "no battery" by the owner (#27): its battery entities say nothing, the device is watched as ever."""
        return self.record.get("chemistry") == batt.NONE

    @property
    def battery_changes(self) -> list[float]:
        """The recorded battery changes to show. Up to 26.12.14 a lamp or plug that joined its Zigbee network again
        after silence got one too (#36); those stay in the record but are no changes."""
        replaced: list[float] = self.record.get("replaced") or []
        if not self.spec.mains:
            return list(replaced)
        sources = self.record.get("replaced_source") or []
        offset = len(replaced) - len(sources)  # records from before the source was kept: the oldest have none
        return [at for i, at in enumerate(replaced) if i < offset or sources[i - offset] != "announce"]

    @property
    def battery_info(self) -> batt.BatteryInfo | None:
        kind = self.record.get("battery_type")
        if not kind or self.record.get("chemistry") in (batt.BUILTIN, batt.NONE):
            return None  # built in or none in it: no type to buy or change (a type set earlier is kept)
        return batt.BatteryInfo(kind, int(self.record.get("battery_count") or 1), self.record.get("chemistry"))

    @property
    def problem(self) -> bool:
        return SEVERITY[self.status] >= SEVERITY[STATUS_CHECK]

    @property
    def cloud(self) -> bool:
        """Polling cloud device: from its integration, unless the owner set it in the device detail."""
        chosen = self.record.get("cloud")
        return self.spec.cloud if chosen is None else bool(chosen)


def _entity_kind(state: State) -> str:
    """Kind of entity without its name, for the diagnostics download: "sensor/temperature", "binary_sensor"."""
    device_class = state.attributes.get("device_class")
    return f"{state.domain}/{device_class}" if device_class else state.domain


def _millivolts(state: State | None) -> float | None:
    """Voltage always in mV; ZHA and others report volts."""
    value = _float(state)
    if value is None or state is None:
        return None
    unit = state.attributes.get("unit_of_measurement")
    # Below 100 it cannot be a battery voltage in mV
    return value * 1000 if unit == "V" or (unit != "mV" and value < 100) else value


def _float(state: State | None) -> float | None:
    if state is None or state.state in NOT_REAL:
        return None
    try:
        return float(state.state)
    except ValueError:
        return None


def _restored_floor(record: dict[str, Any], keep_from: float) -> float:
    """Recorder rows before this are not read: the history window, for a device paired again after deletion its
    return (its entity IDs come back with their old rows; the time it was gone is no silence)."""
    restored = record.get("restored_at")
    return max(keep_from, restored) if isinstance(restored, int | float) else keep_from


class PulseMonitor:
    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, store: PulseStore) -> None:
        self.hass = hass
        self.entry = entry
        self.store = store
        self.devices: dict[str, Device] = {}
        # All observed entities → device; signs of life are only those in `spec.entities` (`_alive`),
        # battery/warning entities of other platforms are only included for battery values
        self._entity_map: dict[str, str] = {}
        # Power switch entity → the devices it powers (#16)
        self._power_map: dict[str, list[str]] = {}
        self._alive: set[str] = set()
        self._ieee_map: dict[str, str] = {}
        self._unsubs: list[Callable[[], None]] = []
        self.notifier = Notifier(hass, self)
        self.z2m: Z2MListener | None = None
        self.z2m_active = False
        self.bootstrapped = False
        # Bars and heartbeat calendar are only recalculated when something changed
        self.bins = BinCache()
        self.rhythms = RhythmCache()
        # After stopping (reload/unload) a still running start must not begin anything
        self._stopped = False
        self._z2m_lock = asyncio.Lock()
        # Per window length in days: the snapshot (7) and an open 14-day calendar must not push each other out
        self._no_data_cache: dict[int, tuple[tuple[float, int, int], list[list[float]]]] = {}
        self._no_data_events: dict[int, tuple[tuple[float, float, int, int], list[float]]] = {}
        self._past_reports = 0  # bumped whenever reports from before now are merged (history read, dated change)
        self._gaps_cache: tuple[tuple[int, float], list[tuple[float, float]]] | None = None
        # Cloud outages of the last tick: integration → {ids, since, count, name}
        self.cloud_outages: dict[str, dict[str, Any]] = {}
        # From the recorder at start: device ID → since when it has really been gone (outage running over the restart)
        self._gone_before: dict[str, float] = {}
        # Once a day: forecast + partner suggestions
        self._daily_at = 0.0
        self._daily_running = False
        # Snapshot per language once per update (several open panels)
        self._generation = 0
        self._snapshots: dict[str | None, tuple[int, dict[str, Any]]] = {}
        self.started_at = time.time()
        self._z2m_tried = self.started_at  # last attempt to subscribe to Zigbee2MQTT
        self._vanished_since: dict[str, float] = {}  # device_id → monotonic time first seen registered but not found
        self._uptime_saved = self.started_at  # uptime stamp last handed over for saving
        self._pause_over: tuple[float, float] | None = None  # a pause that just ran out: (since, until)
        self._rediscover_debouncer = Debouncer(
            hass, _LOGGER, cooldown=5, immediate=False, function=self._async_rediscover
        )
        self._update_debouncer = Debouncer(hass, _LOGGER, cooldown=1, immediate=True, function=self._async_push_update)

    # ── Start/stop ───────────────────────────────────────────────────────

    async def async_start(self) -> None:
        self.started_at = time.time()
        self._z2m_tried = self.started_at
        self._uptime_saved = self.started_at
        self._start_uptime(self.started_at)
        self._rediscover()
        self._unsubs.append(
            self.hass.bus.async_listen(EVENT_STATE_CHANGED, self._state_changed, event_filter=self._tracked)
        )
        self._unsubs.append(
            self.hass.bus.async_listen(EVENT_STATE_REPORTED, self._state_reported, event_filter=self._tracked)
        )
        self._unsubs.append(self.hass.bus.async_listen(EVENT_BATTERY_NOTES_REPLACED, self._battery_notes_replaced))
        self._unsubs.append(
            self.hass.bus.async_listen(
                dr.EVENT_DEVICE_REGISTRY_UPDATED, self._registry_changed, event_filter=self._device_relevant
            )
        )
        self._unsubs.append(
            self.hass.bus.async_listen(
                er.EVENT_ENTITY_REGISTRY_UPDATED, self._registry_changed, event_filter=self._entity_relevant
            )
        )
        self._unsubs.append(
            self.hass.bus.async_listen(
                er.EVENT_ENTITY_REGISTRY_UPDATED, self._remember_entity_change, event_filter=self._entity_rewritten
            )
        )
        self._unsubs.append(
            self.hass.bus.async_listen(
                dr.EVENT_DEVICE_REGISTRY_UPDATED, self._remember_device_change, event_filter=self._device_rewritten
            )
        )
        self._unsubs.append(async_track_time_interval(self.hass, self._tick, TICK))
        self._unsubs.append(async_at_started(self.hass, self._started))
        self.notifier.async_start()

    async def _started(self, _hass: HomeAssistant) -> None:
        await self._async_start_z2m()
        if not self._stopped:
            await self.async_bootstrap()

    async def _async_start_z2m(self) -> None:
        """(Re)subscribe to Zigbee2MQTT; never two listeners at once, even with quick changes."""
        async with self._z2m_lock:
            if self.z2m:
                self.z2m.async_stop()
                self.z2m, self.z2m_active = None, False
            if self._stopped:
                return
            base = str(self.store.settings.get("z2m_base") or "zigbee2mqtt")
            listener = Z2MListener(
                self.hass,
                base,
                self._z2m_seen,
                self._z2m_availability,
                self._z2m_announce,
                self.async_update,
                self._z2m_radio,
            )
            try:
                active = await listener.async_start()
            except Exception:  # MQTT is optional
                _LOGGER.exception("Could not subscribe to Zigbee2MQTT")
                active = False
            if not active or self._stopped:
                listener.async_stop()  # also unsubscribe half-started subscriptions
                return
            self.z2m, self.z2m_active = listener, True

    async def async_restart_z2m(self) -> None:
        """Different base topic: resubscribe."""
        await self._async_start_z2m()
        self.async_update()

    async def _async_retry_z2m(self) -> None:
        """MQTT was not there yet at start (broker took longer): subscribe again later."""
        await self._async_start_z2m()
        if self.z2m is not None:
            _LOGGER.info("Subscribed to Zigbee2MQTT after a delayed MQTT start")
            self.async_update()

    @callback
    def async_stop(self) -> None:
        self._stopped = True
        while self._unsubs:
            self._unsubs.pop()()
        if self.z2m:
            self.z2m.async_stop()
        self.notifier.async_stop()
        self._rediscover_debouncer.async_shutdown()
        self._update_debouncer.async_shutdown()

    # ── Find devices ─────────────────────────────────────────────────────

    @callback
    def _registry_changed(self, _event: Event[Any]) -> None:
        self.hass.async_create_task(self._rediscover_debouncer.async_call())

    @staticmethod
    @callback
    def _device_relevant(event_data: Any) -> bool:
        """Only device changes that affect discovery (not manufacturer URL, firmware); labels do (pulse_*)."""
        return event_data["action"] != "update" or bool(DEVICE_CHANGES & set(event_data.get("changes") or ()))

    @callback
    def _entity_relevant(self, event_data: Any) -> bool:
        """Own entities (three per device, except for labels) and cosmetic changes do not trigger a new discovery."""
        action = event_data["action"]
        if action == "remove":
            return True  # the entry is already gone, own entities can no longer be recognized here
        entry = er.async_get(self.hass).async_get(event_data["entity_id"])
        if entry is not None and entry.platform == DOMAIN:
            return action == "update" and "labels" in (event_data.get("changes") or ())
        return action != "update" or bool(ENTITY_CHANGES & set(event_data.get("changes") or ()))

    # ── Registry changes: HA rewrites the state, the device said nothing ──

    @callback
    def _entity_rewritten(self, event_data: Any) -> bool:
        """Every update of an entity's registry entry makes HA write its state again (helpers/entity.py
        `_async_process_registry_update_or_remove`); a new entity ID re-adds it under the new ID.

        Remembered for every entity with a device except Pulse's own, not only the watched ones: a device Pulse
        watches later (added by hand, mains devices beta, label, new battery) reads its history then, and an entity
        ID that changes twice before Pulse searches again (A → B → C within `_rediscover_debouncer`) must carry its
        changes along. Entities without a device are never watched."""
        if event_data["action"] != "update":
            return False
        entry = er.async_get(self.hass).async_get(event_data["entity_id"])
        return entry is not None and entry.device_id is not None and entry.platform != DOMAIN

    @staticmethod
    @callback
    def _device_rewritten(event_data: Any) -> bool:
        """Only a new device name makes HA write its entities again (helpers/entity.py
        `_async_device_registry_updated`)."""
        return event_data["action"] == "update" and bool(
            {"name", "name_by_user"} & set(event_data.get("changes") or ())
        )

    @callback
    def _remember_entity_change(self, event: Event[er.EventEntityRegistryUpdatedData]) -> None:
        """Remembered before HA's rewrite reaches Pulse: HA queues the state event fired while it hands the
        registry change to its listeners until all of them have it (core.py `async_fire_internal`).

        Also while HA starts (the frontend can be used then): an integration loading after Pulse that updates its
        entries right before its start row makes that row a rewrite too, `history.real_reports` lets it still be the
        restart echo."""
        data = event.data
        old = data.get("old_entity_id")
        moved = old if isinstance(old, str) else None
        self.store.remember_registry_change([data["entity_id"]], event.time_fired_timestamp, moved)
        if moved is not None:
            # A battery sensor chosen by hand (#9) stays chosen under its new entity ID
            for record in self.store.devices.values():
                if record.get("battery_entity") == moved:
                    record["battery_entity"] = data["entity_id"]
                    self.store.async_delay_save()

    @callback
    def _remember_device_change(self, event: Event[dr.EventDeviceRegistryUpdatedData]) -> None:
        entries = er.async_entries_for_device(er.async_get(self.hass), event.data["device_id"])
        if entity_ids := [e.entity_id for e in entries if e.platform != DOMAIN and e.disabled_by is None]:
            self.store.remember_registry_change(entity_ids, event.time_fired_timestamp)

    def _registry_rewrite(self, entity_id: str, written: float) -> bool:
        return registry_rewrite(written, self.store.registry_changes.get(entity_id, ()))

    @callback
    def async_rediscover(self) -> None:
        """Find devices again now (setting `mains_beta` switched): the mains devices go at once (user's choice)."""
        if not self._stopped:
            self._rediscover(at_once={d for d, device in self.devices.items() if device.spec.mains})

    async def _async_rediscover(self) -> None:
        if not self._stopped:
            self._rediscover()

    @callback
    def _rediscover(self, at_once: Collection[str] = ()) -> None:
        specs = discover(
            self.hass,
            mains=bool(self.store.settings.get("mains_beta")),
            manual=self.store.settings.get("manual_devices") or (),
            batteries=self._chosen_batteries(),
            ignore_labels=self.store.settings.get("ignore_labels") or (),
            seasonal_labels=self.store.settings.get("seasonal_labels") or (),
            seasonal_areas=self.store.settings.get("seasonal_areas") or (),
        )
        now = time.time()
        new: list[str] = []
        relabeled: list[str] = []
        for device_id, spec in specs.items():
            if device_id in self.devices:
                device = self.devices[device_id]
                was_ignored = device.ignored
                device.spec = spec
                if device.ignored != was_ignored:
                    relabeled.append(device_id)
                continue
            record = self.store.record(device_id)
            if record.pop("gone_since", None) is not None:
                # Deleted and brought back by HA with the same ID: its settings stay, its reports start over (the
                # time it was deleted is no silence; a problem it still has is reported again, as for a new device)
                kept = {key: record[key] for key in GONE_KEEP_SETTINGS if key in record}
                record.clear()
                record.update(default_record(), **kept, restored_at=now)
                self.store.async_delay_save()
            if record.get("first_seen") is None:
                record["first_seen"] = now
            if not record.get("battery_type") and (info := batt.lookup(spec.manufacturer, spec.model)):
                record["battery_type"] = info.type
                record["battery_count"] = info.count
                record["chemistry"] = record.get("chemistry") or info.chemistry
            if (
                self._builtin_battery_source(spec)
                and spec.battery
                and not spec.mains
                and not record.get("builtin_preset")
            ):
                # Ring/Eufy doorbells and cameras: a rechargeable pack, preset once while the owner has set
                # nothing; the flag keeps a kind chosen later (also "unknown") from being preset again
                record["builtin_preset"] = True
                if not record.get("battery_type") and not record.get("chemistry"):
                    record["chemistry"] = batt.BUILTIN
                    record["chemistry_preset"] = True
            if record.pop("rebuild_events", False) and spec.cloud:
                # Before 1.1 every cloud poll counted as a report: history refills them right away with value changes
                record["events"] = []
            device = Device(spec, record)
            if record.get("last_level") is None and spec.battery:
                record["last_level"] = self._battery_percent(spec)
            if record.get("last_voltage") is None and spec.voltage:
                record["last_voltage"] = _millivolts(self.hass.states.get(spec.voltage))
            # History for battery change detection, from what Pulse already knew (no-op once it has samples)
            replacement.seed(record, replacement.LEVEL, now, record.get("last_level"))
            replacement.seed(record, replacement.VOLTAGE, now, record.get("last_voltage"))
            self.devices[device_id] = device
            self._check_availability(device, now)
            new.append(device_id)
        for device_id in [d for d in self.devices if d not in specs]:
            self.devices.pop(device_id)
            self.bins.forget(device_id)
            self.rhythms.forget(device_id)
            self._gone_before.pop(device_id, None)  # if it comes back, an old outage start is no longer its own
            ir.async_delete_issue(self.hass, DOMAIN, f"failed_{device_id}")
        self._remove_vanished(specs, at_once)
        self._remove_ignored()
        self._entity_map = {e: d.device_id for d in self.devices.values() for e in d.spec.entities}
        self._alive = set(self._entity_map)
        for d in self.devices.values():
            for extra in (d.spec.battery, d.spec.battery_low, d.spec.connectivity):
                if extra:
                    self._entity_map.setdefault(extra, d.device_id)
        self._ieee_map = {d.spec.ieee: d.device_id for d in self.devices.values() if d.spec.ieee}
        self._build_power_map()
        for device_id in new:
            self._evaluate(self.devices[device_id], now, announce=False)
        for device_id in relabeled:
            self._reobserve(self.devices[device_id], now)
        if new or relabeled:
            async_dispatcher_send(self.hass, SIGNAL_NEW_DEVICES, new + relabeled)
        self.async_update()

    @callback
    def _remove_vanished(self, specs: dict[str, DeviceSpec], at_once: Collection[str] = ()) -> None:
        """Clean up devices that are no longer monitored.

        - Device gone for good (e.g. integration replaced): remove own entities at once, otherwise the Pulse
          entities stay orphaned and the successor device gets `_2` IDs. The record is kept for `GONE_KEEP`
          (`gone_since`): HA brings a deleted device back with the same ID when it is paired again.
        - Device disabled: touch nothing. HA disables our entities with it and only re-enables existing ones;
          removed ones would come back with `disabled_by=device` from `deleted_entities` and stay disabled.
        - Device still there but no longer monitored (battery entity gone, all its entities removed): after
          `CLEANUP_GRACE` (`_tick` looks again) remove own entities, keep the record (reports trimmed); if it comes
          back they are recreated (same unique_id, same entity ID). A device deleted in Zigbee2MQTT stays in the
          registry while any entity hangs on it (mqtt `async_cleanup_device_registry` counts ours too), so waiting
          for it to go would keep the Pulse entities orphaned forever. The grace period is there because Zigbee2MQTT
          and ESPHome remove and recreate all entities of a device within seconds. An integration that is merely not
          loaded keeps its registry entries; the device is then still discovered and never gets here. `at_once`:
          devices the user just changed (mains devices when the beta is switched, the device added/removed by hand),
          no grace period for them.
        """
        devices = dr.async_get(self.hass)
        entities = er.async_get(self.hass)
        gone: set[str] = set()
        unmonitored: set[str] = set()
        clock = time.monotonic()
        waiting: dict[str, float] = {}
        for entry in er.async_entries_for_config_entry(entities, self.entry.entry_id):
            device_id = entry.unique_id.split("_", 1)[0]
            if not _DEVICE_ID.fullmatch(device_id) or device_id in specs:
                continue
            if (device := devices.async_get(device_id)) is None:
                gone.add(device_id)
            elif device.disabled_by is not None:
                continue
            else:
                since = waiting.setdefault(device_id, self._vanished_since.get(device_id, clock))
                if device_id not in at_once and clock - since < CLEANUP_GRACE:
                    continue
                unmonitored.add(device_id)
            entities.async_remove(entry.entity_id)
        # Rebuilt on every pass: devices whose Pulse entities went another way leave no marker behind
        self._vanished_since = {d: t for d, t in waiting.items() if d not in unmonitored}
        gone |= {d for d in self.store.devices if d not in specs and devices.async_get(d) is None}
        now = time.time()
        for device_id in list(gone):
            if (record := self.store.devices.get(device_id)) is None:
                continue
            gone_at = record.get("gone_since")
            if not isinstance(gone_at, int | float):
                record["gone_since"] = now
                self.store.async_delay_save()
            elif now - gone_at >= GONE_KEEP:
                self.store.devices.pop(device_id)
                self.store.async_delay_save()
                gone.discard(device_id)  # announced when it went
            else:
                gone.discard(device_id)  # already gone and announced
        for device_id in unmonitored:
            if (record := self.store.devices.get(device_id)) is not None:
                del record["events"][:-TRIM_KEEP]
                del record["actions"][:-TRIM_KEEP]
                self.store.async_delay_save()
        if gone or unmonitored:
            _LOGGER.info("%s devices are no longer monitored, cleaned up", len(gone | unmonitored))
            async_dispatcher_send(self.hass, SIGNAL_REMOVED_DEVICES, sorted(gone | unmonitored))

    def keeps_entities(self, device_id: str) -> bool:
        """The device has Pulse entities: watched, or ignored by a `pulse_ignore` label on one of them.

        An ignored device would only show its entities as unavailable (#8). With the label on a Pulse entity,
        removing it would take the label along and end the ignore, so those stay.
        """
        device = self.devices.get(device_id)
        if device is None:
            return False
        if not device.ignored:
            return True
        return any(
            LABEL_IGNORE in e.labels
            for e in er.async_entries_for_device(er.async_get(self.hass), device_id, include_disabled_entities=True)
            if e.platform == DOMAIN
        )

    @callback
    def _remove_ignored(self) -> None:
        """Ignored devices lose their Pulse entities at once (user's choice); watched again they come back with
        the same unique_id and entity ID. The record stays untouched."""
        entities = er.async_get(self.hass)
        removed: set[str] = set()
        for entry in er.async_entries_for_config_entry(entities, self.entry.entry_id):
            device_id = entry.unique_id.split("_", 1)[0]
            if device_id in self.devices and not self.keeps_entities(device_id):
                entities.async_remove(entry.entity_id)
                removed.add(device_id)
        if removed:
            async_dispatcher_send(self.hass, SIGNAL_REMOVED_DEVICES, sorted(removed))

    def battery_level(self, device: Device) -> float | None:
        """Current battery value (percent, for warning sensors 5 = low); none for a device without a battery."""
        return None if device.no_battery else self._battery_level(device.spec)

    @staticmethod
    def _battery_flag(spec: DeviceSpec) -> bool:
        """Only a warning sensor ("battery low" on/off), no percentage."""
        return bool(spec.battery and spec.battery.startswith("binary_sensor."))

    def _battery_percent(self, spec: DeviceSpec) -> float | None:
        """Real percentage (warning sensors: None)."""
        return None if self._battery_flag(spec) else self._battery_level(spec)

    def voltage(self, device: Device) -> float | None:
        """Current voltage in mV."""
        return _millivolts(self.hass.states.get(device.spec.voltage)) if device.spec.voltage else None

    def battery_percent(self, device: Device) -> float | None:
        """Real percentage (warning sensors: None)."""
        return None if device.no_battery else self._battery_percent(device.spec)

    def battery_flag(self, device: Device) -> bool:
        return self._battery_flag(device.spec)

    def strip_of(self, device: Device, starts: list[float], now: float) -> list[int | None]:
        return self._strip(device, starts, now)

    def flag_on(self, device: Device) -> bool:
        """The device itself reports "battery low" (warning sensor on)."""
        spec = device.spec
        flag = spec.battery_low or (spec.battery if self._battery_flag(spec) else None)
        return bool(flag and not device.no_battery and self.hass.states.is_state(flag, STATE_ON))

    def _track_battery_missing(self, device: Device, now: float) -> None:
        """Since when the battery entity has had no value (stored, also across restarts)."""
        record = device.record
        if not device.spec.battery or device.no_battery:
            # No battery entity any more (disabled or removed, #12) or no battery in the device (#27): nothing
            # can be missing. An entity that is only not loaded yet (below) keeps its stamp.
            if record.get("battery_missing_since") is not None:
                record["battery_missing_since"] = None
                self.store.async_delay_save()
            return
        state = self.hass.states.get(device.spec.battery)
        if state is None:
            return
        if state.state in NOT_REAL:
            if record.get("battery_missing_since") is None:
                record["battery_missing_since"] = min(now, state.last_changed.timestamp())
                self.store.async_delay_save()
        elif record.get("battery_missing_since") is not None:
            record["battery_missing_since"] = None
            self.store.async_delay_save()

    def _battery_level(self, spec: DeviceSpec) -> float | None:
        if not spec.battery:
            return None
        state = self.hass.states.get(spec.battery)
        if spec.battery.startswith("binary_sensor."):
            if state is None or state.state in NOT_REAL:
                return None
            return 5.0 if state.state == STATE_ON else None
        return _float(state)

    # ── History ──────────────────────────────────────────────────────────

    async def async_bootstrap(self, only: set[str] | None = None) -> None:
        """Learn the last days from history; Pulse then knows the rhythm right away.

        `only`: just these devices (added by hand while running); the first full run still decides `bootstrapped`.
        """
        entity_ids = sorted(e for e in self._alive if only is None or self._entity_map.get(e) in only)
        starts = [float(span[0]) for span in self.store.uptime]
        # The executor gets copies; changes that come in while it reads are checked afterwards (their rewrite may
        # already be in the recorder rows it read)
        changes, moves = self.store.registry_snapshot()
        result = await async_load_history(self.hass, entity_ids, HISTORY_DAYS, starts, changes, moves)
        if self._stopped:
            return
        for entity_id, (reports, actions) in result.items():
            if late := sorted(set(self.store.registry_changes.get(entity_id, ())) - set(changes.get(entity_id, ()))):
                reports[:] = [ts for ts in reports if not registry_rewrite(ts, late)]
                actions[:] = [ts for ts in actions if not registry_rewrite(ts, late)]
        keep_from = time.time() - KEEP_DAYS * DAY
        merged = 0
        for entity_id, (reports, actions) in result.items():
            if merged >= YIELD_EVERY:
                merged = 0
                await asyncio.sleep(0)  # chatty devices: let the event loop breathe in between
                if self._stopped:
                    return
            device = self.devices.get(self._entity_map.get(entity_id, ""))
            if device is None:
                continue
            merged += len(reports) + len(actions)
            since = _restored_floor(device.record, keep_from)
            # Cloud devices: only real value changes; otherwise every cloud poll writes a row
            for ts in actions if device.cloud else reports:
                if ts >= since:
                    merge_event(device.record["events"], ts, since, MAX_EVENTS, THIN_SECONDS)
            if entity_id in device.spec.actions:
                for ts in actions:
                    if ts >= since:
                        merge_event(device.record["actions"], ts, since, MAX_EVENTS)
        self._past_reports += 1  # older reports came in: `no_data` merges them again
        for device in self.devices.values():
            if only is not None and device.device_id not in only:
                continue
            if device.record["events"] and (
                device.record.get("first_seen") is None or device.record["events"][0] < device.record["first_seen"]
            ):
                device.record["first_seen"] = device.record["events"][0]
        await self._async_learn_outages(only)
        await self._async_learn_reached(only)
        if self._stopped:
            return
        if only is not None:
            for device_id in only:
                if (device := self.devices.get(device_id)) is not None:
                    self._evaluate(device, time.time(), announce=False)
            self.async_update()
            return
        self.bootstrapped = True
        _LOGGER.debug("History read: %s entities", len(result))
        self._tick(dt_util.utcnow())

    async def _async_learn_outages(self, only: set[str] | None = None) -> None:
        """From the recorder: past outages of mains devices, and for every device that is gone right now since
        when it really is (after an HA start only "unavailable since the start" is known).

        A device counts as gone only while all of its deciding entities were unavailable at the same time
        (`device_outages`): the lamp/plug entities of a mains device, else the integration's reachability flag,
        else all its entities. One entity alone (a siren that is often unavailable) says nothing.
        """
        watch: dict[str, list[str]] = {}
        offline: dict[str, str] = {}
        for device in self.devices.values():
            spec = device.spec
            if only is not None and spec.device_id not in only:
                continue
            if not spec.mains and not self._gone_now(device):
                continue
            if spec.mains and spec.main_entities:
                entity_ids = list(spec.main_entities)
            elif spec.connectivity:
                entity_ids = [spec.connectivity]
                offline[spec.connectivity] = spec.offline_state
            else:
                entity_ids = list(spec.entities)
            if entity_ids:
                watch[spec.device_id] = entity_ids
        wanted = sorted({e for ids in watch.values() for e in ids})
        result = await async_load_outages(self.hass, wanted, HISTORY_DAYS, offline)
        now = time.time()
        keep_from = now - KEEP_DAYS * DAY
        starts = self._starts()
        for device_id, entity_ids in watch.items():
            owner = self.devices.get(device_id)
            if owner is None or any(e not in result for e in entity_ids):
                continue  # no history for one of them: unknown, so nothing is assumed
            spans, running = device_outages([result[e] for e in entity_ids], now)
            floor = _restored_floor(owner.record, keep_from)
            spans = [(a, b) for a, b in spans if b - a >= OUTAGE_MIN and not near_start(a, starts) and a >= floor]
            if running is not None and running < floor:
                running = None  # its rows from before it was deleted
            if running is not None and near_start(running, starts):
                running = None  # only gone since the integration was loading at this start
            gone_now = owner.unavailable_since is not None
            if owner.spec.mains:
                if spans:
                    owner.record["outages"] = merge_outages(owner.record.get("outages", []), spans, keep_from)
                # Reports stored while the device itself was gone were only its other entities being rewritten
                gone = [*spans, *([(running, now)] if running is not None and gone_now else [])]
                if gone:
                    owner.record["events"] = without_spans(owner.record["events"], gone)
                    self._past_reports += 1  # `no_data` merges the reports again
            # Gone since before the restart
            if running is not None:
                self._gone_before[device_id] = running
                if gone_now and owner.unavailable_since is not None and running < owner.unavailable_since:
                    owner.unavailable_since = running

    async def _async_learn_reached(self, only: set[str] | None = None) -> None:
        """Once per device: when its integration vouched for it, from the recorder (#32). Afterwards `_track_reached`
        goes on and the store keeps it: a sensor that is "on" for weeks leaves no rows to read again."""
        wanted: dict[str, list[str]] = {}
        online: dict[str, str] = {}
        for device in self.devices.values():
            via = device.spec.reachable_via
            if via is None or device.record.get("reached") is not None:
                continue
            if only is not None and device.device_id not in only:
                continue
            by_availability = via in AVAILABILITY_INTEGRATIONS
            wanted[device.device_id] = list(device.spec.entities) if by_availability else [via]
            if not by_availability:
                online[via] = _online_state(via)
        if not wanted:
            return
        ids = sorted({e for entity_ids in wanted.values() for e in entity_ids})
        result = await async_load_reached(self.hass, ids, HISTORY_DAYS, online)
        now = time.time()
        for device_id, entity_ids in wanted.items():
            owner = self.devices.get(device_id)
            if owner is None:
                continue
            spans: list[tuple[float, float]] = []
            for entity_id in entity_ids:
                finished, running = result.get(entity_id, ([], None))
                spans += finished
                if running is not None:
                    spans.append((running, now))
                # Unchanged for longer than the recorder keeps: no row, but the state itself says since when
                state = self.hass.states.get(entity_id)
                there = state is not None and (
                    state.state == online[entity_id] if entity_id in online else state.state not in NOT_REAL
                )
                if state is not None and there:
                    spans.append((state.last_changed.timestamp(), now))
            floor = _restored_floor(owner.record, now - KEEP_DAYS * DAY)
            owner.record["reached"] = merge_reached([(max(a, floor), b) for a, b in spans if b > floor], floor)
        self.store.async_delay_save()

    def _track_reached(self, device: Device, now: float) -> None:
        """Remember that the integration vouches for the device right now (saved along with the next save)."""
        spans = device.record.get("reached")
        if spans is None or self._reachable(device) is None:
            return
        if spans and now - spans[-1][1] < OUTAGE_MIN:
            spans[-1][1] = max(spans[-1][1], now)
        else:
            device.record["reached"] = merge_reached([*spans, (now, now)], now - KEEP_DAYS * DAY)

    def reached_of(self, device: Device, starts: list[float], now: float, days: int = STRIP_DAYS) -> list[list[int]]:
        """For the rhythm bar and the calendar: windows in which the device was reachable, reported or not (#32)."""
        spans = device.record.get("reached")
        if not spans or device.spec.reachable_via is None:
            return []
        return reached_windows(spans, self.no_data(starts[0], now, days), starts, STRIP_PER_DAY, now)

    def _gone_now(self, device: Device) -> bool:
        """Unreachable at the moment: marked so, or all its entities unavailable / the integration says offline."""
        if device.unavailable_since is not None:
            return True
        if self._offline(device.spec):
            return True
        states = [self.hass.states.get(e) for e in device.spec.entities]
        known = [s for s in states if s is not None]
        return bool(known) and all(s.state == STATE_UNAVAILABLE for s in known)

    def _offline(self, spec: DeviceSpec) -> bool:
        """The integration says the device is unreachable: connectivity "off", a router's tracker "not_home"."""
        via = spec.connectivity
        state = self.hass.states.get(via) if via is not None else None
        if state is None or state.state != spec.offline_state:
            return False
        # A GPS tracker's "not_home" only means away
        return state.domain != "device_tracker" or state.attributes.get("source_type") != "gps"

    def _mark_unavailable(self, device: Device, since: float) -> None:
        """Unreachable from `since` on; if the recorder knows it was gone already before the restart, from then."""
        if device.unavailable_since is not None:
            return
        before = self._gone_before.get(device.spec.device_id)
        device.unavailable_since = before if before is not None and before < since else since

    # ── Reports ──────────────────────────────────────────────────────────

    @callback
    def _tracked(self, event_data: Any) -> bool:
        entity_id = event_data.get("entity_id")
        return entity_id in self._entity_map or entity_id in self._power_map

    def _is_echo(self, device: Device) -> bool:
        ieee = device.spec.ieee
        return bool(self.z2m and ieee and (self.z2m.in_echo_window or self.z2m.echo_marked(ieee)))

    def _later(self, device: Device, handler: Callable[[Any], None], event: Any) -> bool:
        """Zigbee2MQTT devices: evaluate only after the MQTT message has been processed.

        HA's MQTT entities and Pulse's subscription get the same message in unknown order; only afterwards
        is it known whether it was an echo (`Z2MListener.echo_marked`).
        """
        if not (device.spec.ieee and self.z2m):
            return False
        self.hass.loop.call_soon(handler, event)
        return True

    @callback
    def _state_changed(self, event: Event[EventStateChangedData]) -> None:
        if event.data["entity_id"] in self._power_map:
            self._power_changed(event)
            if event.data["entity_id"] not in self._entity_map:
                return
        device = self.devices.get(self._entity_map.get(event.data["entity_id"], ""))
        if device is not None and not self._later(device, self._state_changed_now, event):
            self._state_changed_now(event)

    @callback
    def _state_changed_now(self, event: Event[EventStateChangedData]) -> None:
        entity_id = event.data["entity_id"]
        device = self.devices.get(self._entity_map.get(entity_id, ""))
        new = event.data["new_state"]
        if device is None or new is None or self._stopped:
            return
        old = event.data["old_state"]
        now = time.time()
        self._check_availability(device, now)
        if entity_id == device.spec.connectivity:
            self._evaluate(device, now)  # reachability changed, no sign of life
            return
        kind = self._battery_kind(device, entity_id)
        if kind is not None and new.state in NOT_REAL:
            # Zigbee2MQTT shows a cached old value first after "unavailable": the next values are provisional
            verdict = replacement.unavailable(
                device.record, kind, list(device.record["replaced"]), settled=self._settled(now)
            )
            if verdict is not None:
                self._battery_replaced(device, verdict)
            self.store.async_delay_save(SAVE_DELAY_EVENTS)
        if old is None or new.state in NOT_REAL or self._is_echo(device):
            return
        if old.state in NOT_REAL:
            # Back after unavailable/unknown: no sign of life, but the battery value is a report
            if kind is not None and not self._registry_rewrite(entity_id, new.last_updated.timestamp()):
                self._battery_report(device, kind, new)
            return
        if device.cloud and old.state == new.state:
            return  # Cloud: a new poll without a new value is no sign of life of the device
        if self._registry_rewrite(entity_id, new.last_updated.timestamp()):
            return  # Renamed, unit or entity ID changed: HA rewrote the state (a unit converted), no report
        if kind is not None:
            self._battery_report(device, kind, new)  # never from restart echoes (returned above)
        if entity_id not in self._alive:
            return  # Battery/warning entity of another platform: no sign of life of the device
        action = entity_id in device.spec.actions and old.state != new.state
        self._activity(device, new.last_updated.timestamp(), action, (_entity_kind(new), "changed"))

    @callback
    def _state_reported(self, event: Event[EventStateReportedData]) -> None:
        device = self.devices.get(self._entity_map.get(event.data["entity_id"], ""))
        if device is not None and not self._later(device, self._state_reported_now, event):
            self._state_reported_now(event)

    @callback
    def _state_reported_now(self, event: Event[EventStateReportedData]) -> None:
        entity_id = event.data["entity_id"]
        device = self.devices.get(self._entity_map.get(entity_id, ""))
        new = event.data["new_state"]
        if device is None or new is None or new.state in NOT_REAL or self._is_echo(device) or self._stopped:
            return
        if device.cloud:
            return  # Cloud: same value again = only the cloud's polling rhythm
        if self._registry_rewrite(entity_id, new.last_reported.timestamp()):
            return  # Registry changed without effect on the attributes: HA rewrote the same state
        # Same value reported again: one more sample for the battery change detection
        if (kind := self._battery_kind(device, entity_id)) is not None:
            self._battery_report(device, kind, new)
        if entity_id in self._alive and self._settled(time.time()):
            # Not right after the start: HA's Bluetooth replays the last stored advertisement to every integration
            # that registers (`_async_replay_history_for_callback`), the entity writes the same value again (#5).
            # The battery history above has its own start handling (`settled`).
            self._activity(device, new.last_reported.timestamp(), False, (_entity_kind(new), "reported"))

    def _activity(self, device: Device, ts: float, action: bool, source: tuple[str, str]) -> None:
        """One sign of life; `source` (kind of entity, trigger) is only kept for the diagnostics download."""
        if device.spec.mains and device.unavailable_since is not None:
            # The lamp/plug itself is gone: what its other entities still report (a diagnostic sensor rewritten on
            # every poll of the integration) is no sign of life of the device
            return
        keep_from = time.time() - KEEP_DAYS * DAY
        # Thin out very chatty devices (BLE every few seconds) so 7 days fit into the store
        added = merge_event(device.record["events"], ts, keep_from, MAX_EVENTS, THIN_SECONDS)
        key = ":".join(source)
        device.sign_counts[key] = device.sign_counts.get(key, 0) + 1
        if added:
            device.signs.append((ts, *source))
        back = bool(device.record.get("season_off")) and ts > device.record["season_off"]
        if back:
            # Off for the season and now it reports: back in use, watched again (#20)
            device.record["season_off"] = None
        if action:
            merge_event(device.record["actions"], ts, keep_from, MAX_EVENTS)
        if not device.spec.mains:
            # Mains devices: `_check_availability` decides from the lamp/plug itself
            self._reachable_again(device, ts)
        if added or action or back:
            self.store.async_delay_save(SAVE_DELAY_EVENTS)
            if device.problem or action or back:
                self._evaluate(device, time.time())
            self.async_update()

    def _check_availability(self, device: Device, now: float) -> None:
        if device.spec.ieee and self.z2m and self.z2m.availability_enabled:
            return  # Zigbee2MQTT reports availability itself
        states = [self.hass.states.get(e) for e in device.spec.entities]
        known = [s for s in states if s is not None]
        if device.spec.mains:
            # The lamp/plug itself counts, not its diagnostic sensors or config switches (they stay available while
            # the lamp is gone)
            known = [s for s in known if s.entity_id in device.spec.main_entities] or known
        offline = self._offline(device.spec)
        gone = bool(known) and all(s.state == STATE_UNAVAILABLE for s in known)
        if offline or gone:
            # Since the last of them went (after an HA restart: since the start, or earlier from the recorder)
            self._mark_unavailable(device, min(now, max(s.last_changed.timestamp() for s in known)) if gone else now)
        else:
            self._reachable_again(device, now)

    def _starts(self) -> list[float]:
        """Own HA starts (from `store.uptime`)."""
        return [float(span[0]) for span in self.store.uptime]

    def _reachable_again(self, device: Device, now: float) -> None:
        """Back after "unavailable": mains devices remember the outage (learned availability, `usual_outage`)."""
        self._gone_before.pop(device.spec.device_id, None)  # back: the outage before the restart is over
        since = device.unavailable_since
        if since is None:
            return
        device.unavailable_since = None
        if device.record.get("season_off"):
            # Back from storage (the Christmas plug is plugged in): watched again (#20)
            device.record["season_off"] = None
            self.store.async_delay_save()
        # Not when it was gone since an HA start: then the integration was loading (or the outage was already
        # running before the restart, which the recorder knows with its real start)
        if device.spec.mains and now - since >= OUTAGE_MIN and not near_start(since, self._starts()):
            outages = device.record.get("outages", [])
            device.record["outages"] = merge_outages(outages, [(since, now)], now - KEEP_DAYS * DAY)
            self.store.async_delay_save(SAVE_DELAY_EVENTS)

    def _settled(self, now: float) -> bool:
        """Home Assistant has been running long enough that battery values are no longer start echoes."""
        return now - self.started_at >= STARTUP_GRACE

    def _battery_kind(self, device: Device, entity_id: str) -> str | None:
        """Which battery quantity this entity reports (warning sensors without a percentage: none)."""
        spec = device.spec
        if spec.mains or device.no_battery:
            return None  # a plug's supply voltage is no battery, nor is what a device without one reports
        if entity_id == spec.battery and not self._battery_flag(spec):
            return replacement.LEVEL
        if entity_id == spec.voltage:
            return replacement.VOLTAGE
        return None

    def _battery_report(self, device: Device, kind: str, state: State) -> None:
        """One real report of the level or voltage (changed or reported again); see `replacement`."""
        value = _float(state) if kind == replacement.LEVEL else _millivolts(state)
        if value is None:
            return
        record = device.record
        record[f"last_{kind}"] = value  # latest raw value (seeds the history, read by older versions)
        now = time.time()
        ts = min(state.last_reported.timestamp(), now)
        verdict = replacement.report(record, kind, ts, value, list(record["replaced"]), settled=self._settled(now))
        if verdict is not None:
            self._battery_replaced(device, verdict)
        self.store.async_delay_save(SAVE_DELAY_EVENTS)

    def _battery_tick(self, device: Device, now: float) -> None:
        """Time passed: a new level held long enough without a report against it (devices that write on change)."""
        settled = self._settled(now)
        for kind in replacement.KINDS:
            verdict = replacement.tick(device.record, kind, now, list(device.record["replaced"]), settled)
            if verdict is not None:
                self._battery_replaced(device, verdict)

    def _battery_replaced(self, device: Device, verdict: replacement.Verdict) -> None:
        self.mark_replaced(device.device_id, "auto", at=verdict.at, level_before=verdict.level_before)

    # Zigbee2MQTT
    @callback
    def _z2m_seen(self, ieee: str, ts: float, _exact: bool) -> None:
        device = self.devices.get(self._ieee_map.get(ieee, ""))
        if device is not None:
            self._activity(device, min(ts, time.time()), False, ("zigbee2mqtt", "message"))

    @callback
    def _z2m_radio(self, ieee: str, ts: float) -> None:
        """Health counter increased: the device still transmits; no value, so no sign of life for the silence."""
        device = self.devices.get(self._ieee_map.get(ieee, ""))
        if device is None:
            return
        device.radio_last = ts
        device.radio_rises.append(ts)
        del device.radio_rises[:-50]
        if device.problem or device.reason.get("key") == "radio_only":
            self._evaluate(device, time.time())
            self.async_update()

    @callback
    def _z2m_availability(self, ieee: str, online: bool) -> None:
        device = self.devices.get(self._ieee_map.get(ieee, ""))
        if device is None:
            return
        if online:
            self._reachable_again(device, time.time())
        else:
            self._mark_unavailable(device, time.time())
        self._evaluate(device, time.time())
        self.async_update()

    @callback
    def _z2m_announce(self, ieee: str) -> None:
        device = self.devices.get(self._ieee_map.get(ieee, ""))
        if device is None or not device.problem or device.reason.get("key") not in SILENT_REASONS:
            return
        if device.spec.mains or device.no_battery:
            return  # a lamp back on the network has no new battery (#36)
        # A bridge restart or HA start makes many devices re-announce; that is no change
        if (self.z2m and self.z2m.in_echo_window) or not self._settled(time.time()):
            return
        # A device that lost its route re-announces too. If it reports a level or voltage, that decides (see
        # `replacement`); only without one the re-announce after real silence is the best sign of a new battery
        if any(replacement.current(device.record, kind) is not None for kind in replacement.KINDS):
            return
        self.mark_replaced(device.device_id, "announce")

    # ── Evaluate ─────────────────────────────────────────────────────────

    def _start_uptime(self, now: float) -> None:
        """New run: own uptime begins (runs older than 30 days are dropped)."""
        keep = now - UPTIME_KEEP
        self.store.uptime = [span for span in self.store.uptime if span[1] >= keep][-UPTIME_MAX:]
        self.store.uptime.append([now, now])
        self.store.async_delay_save()

    @callback
    def _tick(self, _now: datetime) -> None:
        now = time.time()
        if self.store.uptime:
            self.store.uptime[-1][1] = now  # always current in memory, every save takes it along
            if now - self._uptime_saved >= UPTIME_SAVE_EVERY:
                self._uptime_saved = now
                self.store.async_delay_save()
        if self.store.pause_until is not None and now >= self.store.pause_until:
            since, until = self.store.pause_since, self.store.pause_until
            self.resume()
            if since is not None:
                self._pause_over = (since, until)
        # Notifier first (expired "Später" (later), quiet time over), then evaluate; so a tick reports nothing twice
        self.notifier.async_tick(now)
        self._cloud_pass(now)
        self.notifier.async_begin_tick()
        try:
            for device in list(self.devices.values()):
                self._battery_tick(device, now)
                self._evaluate(device, now)
        finally:
            self.notifier.async_end_tick()
        self._announce_cloud_outages()
        if self._pause_over is not None:
            # After evaluating, so the notification can count who needs you now
            self.notifier.on_pause_over(*self._pause_over)
            self._pause_over = None
        self.notifier.async_tick_summary()
        if self._vanished_since and time.monotonic() - min(self._vanished_since.values()) >= CLEANUP_GRACE:
            self._rediscover()  # devices no longer found for long enough: clean up their Pulse entities
        if (
            self.z2m is None
            and "mqtt" in self.hass.config.components
            and now - self._z2m_tried >= Z2M_RETRY
            and not self._z2m_lock.locked()
        ):
            self._z2m_tried = now
            self.hass.async_create_task(self._async_retry_z2m())
        if self.bootstrapped and not self._daily_running and now - self._daily_at >= DAY and not self._stopped:
            self._daily_at = now
            self._daily_running = True
            self.hass.async_create_task(self._async_daily(), "pulse daily")
        self.async_update()

    @staticmethod
    def silence_from(device: Device) -> float | None:
        """When silence starts counting: last report, or a later "Batterie gewechselt" (battery changed) (otherwise
        "antwortet nicht" (not responding) would return at once; until the first report "wartet auf die erste
        Meldung" (waiting for the first report))."""
        last = device.last_activity
        replaced = device.record["replaced"]
        if replaced and (last is None or replaced[-1] > last):
            return float(replaced[-1])
        return last

    def silence_start(self, device: Device) -> float | None:
        """Start of the silence by the stray rule (one reference point for status, panel, `silent_since`)."""
        return device.silence_start if device.evaluated else self.silence_from(device)

    def silent_since(self, device: Device) -> float | None:
        """`silent_since` of the status sensor: start of the silence, for "unreachable" the start of the outage.

        A Govee lamp's diagnostic sensors keep reporting while the lamp is gone, so the problem began when the
        device went, not with its last report.
        """
        gone = device.unavailable_since
        if gone is not None and device.reason.get("key") in ("unavailable", "unavailable_usual"):
            return gone
        return self.silence_start(device)

    def _track_problem(self, device: Device, now: float, observed: bool) -> None:
        """`record["problem_since"]`: since when Pulse reports the current problem (status + reason).

        Kept across restarts (a dashboard must not show it as new after each restart); a problem Pulse did not see
        begin (first evaluation after start or update) keeps the start of the silence/outage instead of "now".
        """
        record = device.record
        if not device.problem:
            if record.get("problem_since") is not None or record.get("problem_of") is not None:
                record["problem_since"] = record["problem_of"] = None
                self.store.async_delay_save()
            return
        key = f"{device.status}|{device.reason.get('key')}"
        if record.get("problem_of") == key and record.get("problem_since") is not None:
            return
        since = now
        if not observed:
            start = self.silent_since(device)
            since = min(start, now) if start is not None else now
        record["problem_of"], record["problem_since"] = key, since
        self.store.async_delay_save()

    def downtime_gaps(self) -> list[tuple[float, float]]:
        """Times when HA was not running (from the own uptime); they do not count toward the silence."""
        uptime = self.store.uptime
        key = (len(uptime), float(uptime[0][0]) if uptime else 0.0)
        if self._gaps_cache is None or self._gaps_cache[0] != key:
            self._gaps_cache = (key, downtime_gaps(uptime))
        return self._gaps_cache[1]

    def facts(self, device: Device, now: float) -> Facts:
        record = device.record
        partner = self.devices.get(record.get("partner") or "")
        own_actions = record["actions"]
        own_last_action = own_actions[-1] if own_actions else device.last_activity
        partner_actions = 0
        if partner is not None:
            since = own_last_action or (now - 2 * DAY)
            actions = partner.record["actions"]
            partner_actions = len(actions) - bisect_right(actions, since)
        level = self.battery_level(device)
        silence_from = self.silence_from(device)
        replaced = record["replaced"]
        # Times HA was not running, and times its power switch was off (#16): neither is silence
        gaps = [*self.downtime_gaps(), *self._power_pauses(device)]
        start, strays = silence_start(
            record["events"], device.rhythm, replaced[-1] if replaced else None, gaps, record["actions"]
        )
        power_on = record.get("power_on_at")
        if isinstance(power_on, int | float) and start is not None and power_on > start:
            start = float(power_on)  # switched on again: silence counts from then (#16)
        device.silence_start, device.strays = start, strays
        ref = start if start is not None else record.get("first_seen")
        return Facts(
            now=now,
            last_activity=start,
            waiting_first=silence_from is not None and silence_from != device.last_activity,
            rhythm=device.rhythm,
            critical=device.critical,
            observed_since=record.get("first_seen"),
            unavailable_since=device.unavailable_since,
            battery_level=level,
            battery_trusted=batt.level_trusted(record.get("chemistry")),
            battery_flag=self._battery_flag(device.spec),
            partner_name=partner.name if partner else None,
            partner_actions=partner_actions,
            own_last_action=own_last_action,
            name=device.name,
            downtime=overlap(gaps, ref, now) if ref is not None and gaps else 0.0,
            after_pause=ref is not None and overlap(self.pause_spans(), ref, now) > 0,
            strays=strays,
            last_report=device.last_activity,
            cloud=device.cloud,
            radio_last=device.radio_last,
            radio_rises=self._radio_rises(device),
            flag_on=bool(device.spec.battery_low) and self.flag_on(device),
            battery_missing_since=record.get("battery_missing_since"),
            reachable=self._reachable(device),
            mains=device.spec.mains,
            manual=device.spec.manual,
            critical_unreachable=self.critical_unreachable(),
            usual_outage=usual_outage(record.get("outages", ()), now, gaps, KEEP_DAYS, self._starts())
            if device.spec.mains
            else None,
            worsening=outages_worsening(
                record.get("outages", ()), now, gaps, self._starts(), record.get("first_seen"), self.often_calm()
            )
            if device.spec.mains
            else None,
        )

    def often_calm(self) -> float:
        """Seconds without an outage until "oft nicht erreichbar" ends, from the settings (0 = 7-day window)."""
        hours = self.store.settings.get("often_calm_hours")
        if hours not in OFTEN_CALM_CHOICES:
            hours = DEFAULT_SETTINGS["often_calm_hours"]
        return float(hours) * 3600

    def critical_unreachable(self) -> float:
        """Seconds an important device may be unreachable before "prüfen" (check), from the settings."""
        minutes = self.store.settings.get("important_unreachable_minutes")
        if minutes not in IMPORTANT_UNREACHABLE_CHOICES:
            minutes = DEFAULT_SETTINGS["important_unreachable_minutes"]
        return float(minutes) * 60

    def reachable(self, device: Device) -> str | None:
        """For the diagnostics: the integration that currently vouches for the device, if any."""
        return self._reachable(device)

    def _reachable(self, device: Device) -> str | None:
        """Name of the integration if it currently lists the device as reachable itself (Matter sub, ZHA within its
        timeout, cloud flag)."""
        via = device.spec.reachable_via
        if via is None or device.unavailable_since is not None:
            return None
        if via in AVAILABILITY_INTEGRATIONS:
            states = [self.hass.states.get(e) for e in device.spec.entities]
            reachable = any(s is not None and s.state not in NOT_REAL for s in states)
        else:
            reachable = self.hass.states.is_state(via, _online_state(via))
        return self.integration_name(device.spec.integration) if reachable else None

    def _builtin_battery_source(self, spec: DeviceSpec) -> bool:
        """Ring/Eufy device: one of its entities comes from such an integration. Not only the main integration: a
        Ring intercom may have more entities from Ring Plus (`ring_plus`) than from Ring."""
        if spec.integration in BUILTIN_BATTERY_INTEGRATIONS:
            return True
        registry = er.async_get(self.hass)
        return any(
            entry.platform in BUILTIN_BATTERY_INTEGRATIONS
            for entry in er.async_entries_for_device(registry, spec.device_id, include_disabled_entities=True)
        )

    @staticmethod
    def _radio_rises(device: Device) -> int:
        """Health counter increases clearly after the last report (the own message counts too)."""
        last = device.last_activity
        return len([ts for ts in device.radio_rises if last is None or ts > last + RADIO_BUFFER])

    # ── Cloud ────────────────────────────────────────────────────────────

    def _cloud_pass(self, now: float) -> None:
        """If several devices of the same cloud integration drop out at once, it is the cloud."""
        groups: dict[str, list[tuple[Device, float]]] = {}
        for device in self.monitored():
            if not device.cloud:
                continue
            device.rhythm = self.rhythms.get(device.device_id, device.record["events"])
            raw = evaluate(self.facts(device, now))
            key = raw.reason.get("key")
            if key not in SILENT_REASONS or SEVERITY[raw.status] < SEVERITY[STATUS_WATCH]:
                continue
            since = device.unavailable_since if key == "unavailable" else device.silence_start
            groups.setdefault(device.spec.integration, []).append((device, since or now))
        outages: dict[str, dict[str, Any]] = {}
        for integration, members in groups.items():
            since_of = {d.device_id: since for d, since in members}
            held = self.cloud_outages.get(integration)
            # Largest group whose silence began within CLOUD_SPREAD
            ordered = sorted(since_of.values())
            best: set[str] = set()
            for i, first in enumerate(ordered):
                window = {d for d, since in since_of.items() if first <= since <= first + CLOUD_SPREAD}
                if len(window) > len(best):
                    best = window
                if len(ordered) - i <= len(best):
                    break
            ids = best if len(best) >= CLOUD_OUTAGE_MIN else set()
            if held is not None:
                # A reported outage holds as long as its devices are silent (no second notification, no breaking apart)
                ids |= {d for d in held["ids"] if d in since_of}
            if ids:
                outages[integration] = {
                    "ids": ids,
                    "since": min(since_of[d] for d in ids),
                    "count": len(ids),
                    "name": self.integration_name(integration),
                }
        self.cloud_outages = outages

    def integration_name(self, domain: str) -> str:
        from homeassistant.loader import async_get_loaded_integration

        try:
            return async_get_loaded_integration(self.hass, domain).name
        except Exception:  # noqa: BLE001 - only for the sentence; not loaded → domain
            return domain

    def _cloud_verdict(self, device: Device, verdict: Verdict) -> Verdict:
        outage = self.cloud_outages.get(device.spec.integration) if device.cloud else None
        if (
            outage is None
            or device.device_id not in outage["ids"]
            or verdict.reason.get("key") not in SILENT_REASONS
            or SEVERITY[verdict.status] < SEVERITY[STATUS_WATCH]
        ):
            return verdict
        # One collective reason instead of many outages; the device itself is probably fine
        params = {"integration": outage["name"], "count": outage["count"]}
        return Verdict(STATUS_WATCH, {"key": "cloud_outage", "params": params})

    def _announce_cloud_outages(self) -> None:
        """One muted notification per cloud outage (remembered in the store, also across restarts)."""
        notified = self.store.cloud_notified
        for integration in [i for i in notified if i not in self.cloud_outages]:
            notified.pop(integration)
            self.store.async_delay_save()
        if not self.bootstrapped:
            return
        for integration, outage in self.cloud_outages.items():
            if integration not in notified:
                notified[integration] = outage["since"]
                self.store.async_delay_save()
                self.notifier.on_cloud_outage(outage["name"], outage["count"])

    # ── Evaluate ─────────────────────────────────────────────────────────

    def _evaluate(self, device: Device, now: float, announce: bool = True) -> None:
        self._track_reached(device, now)
        if device.ignored:
            device.status, device.reason = STATUS_LEARNING, {"key": "learning", "params": {}}
            ir.async_delete_issue(self.hass, DOMAIN, f"failed_{device.device_id}")
            self._track_problem(device, now, False)
            return
        device.rhythm = self.rhythms.get(device.device_id, device.record["events"], self._power_pauses(device))
        if (quiet := self._quiet_reason(device, now)) is not None:
            # Switched off on purpose (#16) or off for the season (#20): no problem, not counted, still listed
            device.status, device.reason = STATUS_LEARNING, quiet
            device.evaluated = True
            if self.bootstrapped:
                device.baseline = True
            ir.async_delete_issue(self.hass, DOMAIN, f"failed_{device.device_id}")
            self._track_problem(device, now, False)
            return
        self._track_battery_missing(device, now)
        if device.no_battery and device.forecast is not None:
            # set to "no battery" (#27): the forecast from its made-up level goes at once, not with the daily run
            device.forecast, device.forecast_reason = None, None
        verdict = self._cloud_verdict(device, evaluate(self.facts(device, now)))
        previous = device.status
        was_cloud = device.reason.get("key") == "cloud_outage"
        cloud = verdict.reason.get("key") == "cloud_outage"
        changed = verdict.status != previous or verdict.reason.get("key") != device.reason.get("key")
        device.status, device.reason = verdict.status, verdict.reason
        device.evaluated = True
        # Before history the status is provisional; the first evaluation afterwards sets the baseline
        first = not device.baseline
        if self.bootstrapped:
            device.baseline = True
        self._track_problem(device, now, announce and self.bootstrapped and not first)
        if device.status == STATUS_FAILED:
            ir.async_create_issue(
                self.hass,
                DOMAIN,
                f"failed_{device.device_id}",
                is_fixable=False,
                is_persistent=False,
                severity=ir.IssueSeverity.WARNING,
                translation_key="device_failed_mains" if device.spec.mains else "device_failed",
                translation_placeholders={"name": device.full_name, "reason": self.reason(device)},
            )
        else:
            ir.async_delete_issue(self.hass, DOMAIN, f"failed_{device.device_id}")
        if self.bootstrapped and device.problem:
            # Report known issues once (the notifier remembers what was said, also across restarts)
            self.notifier.maybe_notify(device)
        observed = announce and self.bootstrapped and changed and verdict.status != previous
        if (
            not device.problem
            and not cloud
            and (not observed or was_cloud)
            and (device.record.get("notified") or device.record.get("told"))
        ):
            # Recovered without Pulse seeing the transition (restart, ignore lifted, cloud back): clear the flag,
            # otherwise the next outage would stay silent. "Läuft wieder" (running again) only on a seen transition.
            self.notifier.forget(device)
        if not changed or verdict.status == previous:
            if changed:
                self.async_update()
            return
        if not first:
            self.hass.bus.async_fire(
                EVENT_STATUS_CHANGED,
                {
                    "device_id": device.device_id,
                    "name": device.name,
                    "status": device.status,
                    "previous": previous,
                    "reason": self.reason(device),
                    "reason_key": device.reason.get("key"),
                },
            )
        # First evaluation after start: no notification for known issues (the notifier remembers what was reported)
        # Cloud outage: one collective notification instead of one per device (`_announce_cloud_outages`)
        if announce and self.bootstrapped and not cloud and not was_cloud:
            self.notifier.on_status(device, previous)
        self.async_update()

    # ── Once a day: forecast and partner suggestions ─────────────────────

    async def _async_daily(self) -> None:
        try:
            await self._async_forecasts()
            if not self._stopped:
                await self._async_partners()
        except Exception:
            _LOGGER.exception("Forecast/partner suggestions failed")
        finally:
            self._daily_running = False
        # New forecasts change what the next weeks need: is a stock running short now?
        self.check_stock()
        self.async_update()

    async def _async_forecasts(self) -> None:
        """Runtime from long-term statistics (recorder), in the executor so the event loop stays free."""
        if "recorder" not in self.hass.config.components:
            return
        from homeassistant.components.recorder import get_instance

        now = time.time()
        jobs: list[tuple[str, str, float, bool]] = []
        for device in self.monitored():
            spec = device.spec
            if not spec.battery or self._battery_flag(spec) or device.no_battery:
                device.forecast, device.forecast_reason = None, None
                continue
            replaced = device.record["replaced"]
            start = max(float(replaced[-1]) if replaced else 0.0, now - FORECAST_LOOKBACK)
            jobs.append((device.device_id, spec.battery, start, batt.level_trusted(device.record.get("chemistry"))))
        if not jobs:
            return
        results = await get_instance(self.hass).async_add_executor_job(load_forecasts, self.hass, jobs, now)
        for device_id, (forecast, reason) in results.items():
            if (target := self.devices.get(device_id)) is not None:
                target.forecast, target.forecast_reason = forecast, reason

    async def _async_partners(self) -> None:
        inputs = {
            d.device_id: PartnerInput(
                actions=tuple(d.record["actions"]),
                area=d.spec.area,
                wants=not d.record.get("partner"),
                dismissed=frozenset(d.record.get("partner_dismissed") or ()),
            )
            for d in self.monitored()
        }
        result = await self.hass.async_add_executor_job(suggest, inputs)
        for device in self.devices.values():
            device.suggestions = result.get(device.device_id, [])

    def dismiss_suggestion(self, device_id: str, partner_id: str) -> None:
        """Permanently dismiss a partner suggestion."""
        device = self.devices.get(device_id)
        if device is None:
            return
        dismissed: list[str] = device.record.setdefault("partner_dismissed", [])
        if partner_id not in dismissed:
            dismissed.append(partner_id)
            del dismissed[:-50]
        device.suggestions = [s for s in device.suggestions if s.id != partner_id]
        self.store.async_delay_save()
        self.async_update()

    def reason(self, device: Device, language: str | None = None) -> str:
        return reason_text(language or self.hass.config.language, device.reason)

    # ── Actions ──────────────────────────────────────────────────────────

    def mark_replaced(
        self, device_id: str, source: str = "manual", at: float | None = None, level_before: float | None = None
    ) -> None:
        """Record a battery change. `at`: when it happened (automatic: the step, which may lie hours back);
        `level_before`: the level before it (automatic: the robust low level before the step)."""
        device = self.devices.get(device_id)
        if device is None:
            return
        now = time.time()
        at = now if at is None else min(at, now)
        record = device.record
        replaced: list[float] = record["replaced"]
        if source != "manual" and any(abs(at - ts) < 6 * 3600 for ts in replaced):
            return  # the same change reports through several values
        # Notification only if the change fixed something: problem or low battery before
        if level_before is None:
            level_before = replacement.current(record)  # manual/announce: the robust current level
        worth_push = device.problem or (level_before is not None and level_before <= batt.LEVEL_SOON)
        sources: list[str] = record.setdefault("replaced_source", [])
        while len(sources) < len(replaced):
            sources.insert(0, "manual")
        # Sorted by time (an automatic change is recorded at its step, possibly before a later manual one)
        idx = bisect_right(replaced, at)
        replaced.insert(idx, at)
        sources.insert(idx, source)
        del replaced[:-20]
        del sources[:-20]
        if source == "manual":
            # For "Undo": which entry, and when it was recorded (a change dated back lies anywhere in the list)
            record["undo_replaced"] = [at, now]
        device.record["snooze_until"] = None
        # New battery: the old forecast no longer applies (off the shopping list), new from the next daily run
        device.forecast, device.forecast_reason = None, "too_short"
        # For "Rückgängig" (undo): what was already reported, otherwise undoing would bring the same notification
        record["notified_before_replace"] = record.get("notified")
        if source != "manual":
            merge_event(device.record["events"], at, None, MAX_EVENTS)
            self._past_reports += 1
        device.unavailable_since = None
        self._gone_before.pop(device_id, None)
        self.hass.bus.async_fire(
            EVENT_BATTERY_REPLACED, {"device_id": device_id, "name": device.name, "source": source}
        )
        self.notifier.on_replaced(device, worth_push, source)
        self._take_from_stock(device, at, now)
        self._evaluate(device, now)
        self.store.async_delay_save()
        self.async_update()

    # ── Battery stock (#25) ───────────────────────────────────────────────

    def stock_need(self) -> dict[str, int]:
        """Batteries per type the next weeks need: due now or by forecast (the shopping list's devices)."""
        infos = [d.battery_info for d, _ in self.notifier.due_soon()]
        return stock.totals((i.type, i.count) for i in infos if i is not None and i.stocked)

    def stock_devices(self) -> dict[str, list[tuple[str, int]]]:
        """Per type the watched devices using it, as (device, number of batteries) (#29)."""
        result: dict[str, list[tuple[str, int]]] = {}
        for device in self.monitored():
            info = device.battery_info
            if info is not None and info.stocked and not device.spec.mains:
                result.setdefault(info.type, []).append((device.device_id, info.count))
        return result

    def stock_rows(self) -> list[dict[str, Any]]:
        """For the panel: every type in use or in stock, with stock, reserve, installed, needed and to buy."""
        need, users, kept = self.stock_need(), self.stock_devices(), self.store.stock
        installed = {kind: sum(count for _, count in used) for kind, used in users.items()}
        rows = []
        for kind in sorted(set(installed) | set(kept), key=lambda k: (-installed.get(k, 0), k.casefold())):
            entry = kept.get(kind)
            rows.append(
                {
                    "type": kind,
                    "tracked": entry is not None,
                    "count": entry["count"] if entry else None,
                    "min": entry["min"] if entry else None,
                    "installed": installed.get(kind, 0),
                    "devices": [{"id": i, "count": count} for i, count in users.get(kind, [])],
                    "need": need.get(kind, 0),
                    "buy": stock.to_buy(entry, need.get(kind, 0)) if entry else None,
                }
            )
        return rows

    def set_stock(
        self, kind: str, count: int | None = None, minimum: int | None = None, *, keep_min: bool = True
    ) -> None:
        """Set the stock of a type (starts tracking it); `count` None keeps it, `keep_min` False sets the reserve."""
        kind = kind.strip()
        entry = self.store.stock.get(kind) or {"count": 0, "min": None, "warned": False}
        if count is not None:
            entry["count"] = max(0, min(stock.STOCK_MAX, count))
        if not keep_min:
            entry["min"] = minimum if minimum else None
        self.store.stock[kind] = entry
        self._stock_changed()

    def add_stock(self, kind: str, amount: int) -> None:
        """Bought (positive) or taken out (negative) batteries of a type."""
        current = (self.store.stock.get(kind.strip()) or {}).get("count", 0)
        self.set_stock(kind, int(current) + amount)

    def remove_stock(self, kind: str) -> None:
        """Stop tracking a type."""
        if self.store.stock.pop(kind.strip(), None) is not None:
            self._stock_changed()

    def _take_from_stock(self, device: Device, at: float, now: float) -> None:
        """A battery change takes the batteries from the stock, if that type is tracked."""
        info = device.battery_info
        entry = self.store.stock.get(info.type) if info is not None and info.stocked else None
        if info is None or entry is None or now - at > stock.DEDUCT_WITHIN:
            return
        taken = min(info.count, int(entry["count"]))
        entry["count"] -= taken
        # For "Rückgängig" (undo): which change, and how many went back
        device.record["stock_taken"] = [at, info.type, taken]
        self._stock_changed()

    def _return_to_stock(self, device: Device, ts: float) -> None:
        taken = device.record.pop("stock_taken", None)
        if not (isinstance(taken, list) and len(taken) == 3 and taken[0] == ts):
            return
        if (entry := self.store.stock.get(taken[1])) is not None:
            entry["count"] = min(stock.STOCK_MAX, int(entry["count"]) + int(taken[2]))
            self._stock_changed()

    def _stock_changed(self) -> None:
        self.check_stock()
        self.store.async_delay_save()
        self.async_update()

    def check_stock(self) -> None:
        """Tell once when a tracked type runs short; once enough is back, the next shortage is told again."""
        if not self.bootstrapped:
            return  # before history the forecasts and levels are not known yet
        need = self.stock_need()
        short: dict[str, int] = {}
        changed = False
        for kind, entry in self.store.stock.items():
            buy = stock.to_buy(entry, need.get(kind, 0))
            if buy and not entry["warned"]:
                short[kind] = buy
            if entry["warned"] != bool(buy):
                entry["warned"], changed = bool(buy), True
        if short:
            self.notifier.on_stock_short(short)
        if changed:
            self.store.async_delay_save()

    # ── Off on purpose: power switch (#16), season (#20) ──────────────────

    def _build_power_map(self) -> None:
        power: dict[str, list[str]] = {}
        for device in self.devices.values():
            if isinstance(switch := device.record.get("power_switch"), str):
                power.setdefault(switch, []).append(device.device_id)
        self._power_map = power

    def powered_off(self, device: Device) -> float | None:
        """Since when the device's power switch is off (#16); None without one, or while it is on or unknown."""
        switch = device.record.get("power_switch")
        state = self.hass.states.get(switch) if isinstance(switch, str) else None
        if state is None or state.state != "off":
            return None
        return state.last_changed.timestamp()

    def _power_pauses(self, device: Device) -> list[tuple[float, float]]:
        """Times its power switch was off (#16) and times Pulse was paused: no gap of the rhythm and no silence."""
        spans = [(float(a), float(b)) for a, b in device.record.get("power_off") or ()]
        if (off := self.powered_off(device)) is not None:
            spans.append((off, time.time()))
        return spans + self.pause_spans()

    # ── Pause (maintenance) ───────────────────────────────────────────────

    def paused(self) -> bool:
        return self.store.pause_since is not None

    def pause_spans(self) -> list[tuple[float, float]]:
        spans = [(float(a), float(b)) for a, b in self.store.pauses]
        if self.store.pause_since is not None:
            spans.append((float(self.store.pause_since), time.time()))
        return spans

    def pause(self, hours: float | None) -> None:
        """Pause Pulse: no notifications (critical ones neither) and the time does not count as silence.
        `hours` None: until `resume`. A pause while paused only moves its end."""
        now = time.time()
        if self.store.pause_since is None:
            self.store.pause_since = now
        self.store.pause_until = now + hours * 3600 if hours else None
        self.store.async_delay_save()
        self.async_update()

    def resume(self) -> None:
        """End the pause: messages held back go out now, unless their device recovered meanwhile."""
        since = self.store.pause_since
        if since is None:
            return
        now = time.time()
        spans = [*self.store.pauses, [since, now]]
        self.store.pauses = [s for s in spans if s[1] >= now - KEEP_DAYS * DAY][-50:]
        self.store.pause_since = self.store.pause_until = None
        self.store.async_delay_save()
        self.rhythms = RhythmCache()  # learnt without this pause: learn again with it
        self.async_update()

    def _power_changed(self, event: Event[EventStateChangedData]) -> None:
        """A power switch went off or on: remember the off time, judge its devices at once (#16)."""
        old, new = event.data["old_state"], event.data["new_state"]
        if old is None or new is None or old.state == new.state:
            return
        now = time.time()
        for device_id in self._power_map.get(event.data["entity_id"], ()):
            device = self.devices.get(device_id)
            if device is None:
                continue
            record = device.record
            if old.state == "off" and new.state != "off":
                # Back on: the off time is no gap, silence counts from now
                spans = [*(record.get("power_off") or ()), [old.last_changed.timestamp(), now]]
                record["power_off"] = [s for s in spans if s[1] >= now - KEEP_DAYS * DAY][-50:]
                record["power_on_at"] = now
                self.rhythms.forget(device_id)
            self.store.async_delay_save()
            self._evaluate(device, now)
        self.async_update()

    def season_off(self, device: Device) -> float | None:
        """Since when a seasonal device is off for the season (#20); None while in use or without the label."""
        record = device.record
        if not device.spec.seasonal:
            if record.get("season_seen") or record.get("season_off"):
                record["season_seen"] = False
                record["season_off"] = None
                self.store.async_delay_save()
            return None
        if not record.get("season_seen"):
            # Labelled while it is gone (in storage): that is its season, no question asked
            record["season_seen"] = True
            if self._gone_now(device) or (device.problem and device.reason.get("key") in SILENT_REASONS):
                record["season_off"] = time.time()
            self.store.async_delay_save()
        since = record.get("season_off")
        return float(since) if isinstance(since, int | float) else None

    def _quiet_reason(self, device: Device, now: float) -> dict[str, Any] | None:
        if (off := self.powered_off(device)) is not None:
            switch = self.hass.states.get(str(device.record.get("power_switch")))
            name = switch.name if switch is not None else str(device.record.get("power_switch"))
            return {"key": "powered_off", "params": {"since": now - off, "switch": name}}
        if (season := self.season_off(device)) is not None:
            return {"key": "season_off", "params": {"since": now - season}}
        return None

    def set_season_off(self, device_id: str, off: bool) -> None:
        """ "Off for the season" (#20): from the notification or the panel; back in use when it reports again."""
        device = self.devices.get(device_id)
        if device is None or not device.spec.seasonal:
            return
        device.record["season_seen"] = True
        device.record["season_off"] = time.time() if off else None
        device.record["snooze_until"] = None
        self._reobserve(device, time.time())
        self.store.async_delay_save()
        self.async_update()

    def power_switch_allowed(self, device_id: str, entity_id: str | None) -> bool:
        if device_id not in self.devices:
            return False
        if entity_id is None:
            return True
        state = self.hass.states.get(entity_id)
        return (
            state is not None
            and state.domain in POWER_SWITCH_DOMAINS
            and entity_id not in self.devices[device_id].spec.entities
        )

    def set_power_switch(self, device_id: str, entity_id: str | None) -> None:
        """The switch or plug that powers a device (#16); None removes it."""
        device = self.devices.get(device_id)
        if device is None:
            return
        record = device.record
        if record.get("power_switch") != entity_id:
            record["power_switch"] = entity_id
            record["power_off"] = []
            record["power_on_at"] = None
        self._build_power_map()
        self._reobserve(device, time.time())
        self.store.async_delay_save()
        self.async_update()

    def power_switch_choices(self) -> list[dict[str, Any]]:
        """Entities that can power a device (#16): switches, lights, helpers; name, room, device name."""
        entities = er.async_get(self.hass)
        devices = dr.async_get(self.hass)
        areas = ar.async_get(self.hass)
        result: list[dict[str, Any]] = []
        for state in self.hass.states.async_all(POWER_SWITCH_DOMAINS):
            entry = entities.async_get(state.entity_id)
            if entry is not None and (entry.platform == DOMAIN or entry.disabled_by is not None):
                continue
            device = devices.async_get(entry.device_id) if entry is not None and entry.device_id else None
            area_id = (entry.area_id if entry is not None else None) or (device.area_id if device else None)
            area = areas.async_get_area(area_id) if area_id else None
            result.append(
                {
                    "entity_id": state.entity_id,
                    "name": state.name,
                    "area": area.name if area else None,
                    "device": (device.name_by_user or device.name) if device else None,
                }
            )
        return sorted(result, key=lambda x: str(x["name"]).lower())

    # ── Battery Notes (#15) ──────────────────────────────────────────────

    def battery_notes(self, device: Device) -> dict[str, Any] | None:
        """What Battery Notes knows about a device: type, count, last replaced; None without a note."""
        registry = er.async_get(self.hass)
        found: dict[str, Any] = {}
        for entry in er.async_entries_for_device(registry, device.device_id):
            if entry.platform != BATTERY_NOTES or entry.disabled_by is not None:
                continue
            state = self.hass.states.get(entry.entity_id)
            if state is None or state.state in NOT_REAL:
                continue
            if entry.translation_key == "battery_type":
                kind = state.attributes.get("battery_type")
                count = state.attributes.get("battery_quantity")
                if isinstance(kind, str) and kind.strip():
                    found["type"] = kind.strip()[:24]
                if isinstance(count, int | float | str) and str(count).isdigit() and 1 <= int(count) <= 12:
                    found["count"] = int(count)
            elif entry.translation_key == "battery_last_replaced":
                when = dt_util.parse_datetime(state.state)
                if when is not None:
                    found["replaced"] = when.timestamp()
        return found or None

    def import_battery_notes(self, overwrite: bool = False) -> dict[str, int]:
        """Take type, count and the last change over from Battery Notes (#15). Without `overwrite` only where
        Pulse knows nothing yet; a last change only when it is newer than Pulse's and within the last year."""
        now = time.time()
        types = changes = 0
        for device in self.devices.values():
            if device.spec.mains or (notes := self.battery_notes(device)) is None:
                continue
            record = device.record
            if "type" in notes and _import_notes_type(record, notes, overwrite):
                types += 1
            at = notes.get("replaced")
            replaced = record["replaced"]
            if (
                isinstance(at, float)
                and now - WHEN_MAX_DAYS * DAY <= at <= now
                and (not replaced or at > replaced[-1] + DAY)
            ):
                self.mark_replaced(device.device_id, "manual", at)
                record.pop("undo_replaced", None)  # an import is no single change to undo
                changes += 1
        self.store.async_delay_save()
        self.async_update()
        return {"types": types, "changes": changes}

    def notes_count(self) -> int:
        """Watched battery devices with a note in Battery Notes (the panel offers the import only then)."""
        return sum(1 for d in self.devices.values() if not d.spec.mains and self.battery_notes(d) is not None)

    @callback
    def _battery_notes_replaced(self, event: Event[Any]) -> None:
        """Battery replaced in Battery Notes: the same change in Pulse (#15), if the owner wants that."""
        if self._stopped or not self.store.settings.get("battery_notes_follow", True):
            return
        device = self.devices.get(str(event.data.get("device_id") or ""))
        if device is None or device.spec.mains:
            return
        self.mark_replaced(device.device_id, "manual")

    def mark_replaced_many(self, device_ids: list[str], at: float | None = None) -> list[str]:
        """One battery round for several devices (#13): each gets its own entry; mains devices are skipped."""
        done = [i for i in dict.fromkeys(device_ids) if (d := self.devices.get(i)) is not None and not d.spec.mains]
        for device_id in done:
            self.mark_replaced(device_id, "manual", at)
        return done

    def update_battery_many(self, device_ids: list[str], changes: dict[str, Any]) -> list[str]:
        """The same battery settings for several devices (#13); mains devices have none and are skipped."""
        keys = ("battery_type", "battery_count", "chemistry")
        wanted = {k: v for k, v in changes.items() if k in keys}
        done = [i for i in dict.fromkeys(device_ids) if (d := self.devices.get(i)) is not None and not d.spec.mains]
        if not wanted or not done:
            return []
        now = time.time()
        for device_id in done:
            device = self.devices[device_id]
            device.record.update(wanted)
            if "chemistry" in wanted:
                device.record["chemistry_preset"] = False  # the owner's kind now
            self._evaluate(device, now)
        self.store.async_delay_save()
        self.async_update()
        return done

    def undo_replaced(self, device_id: str) -> bool:
        """Undo the last change ("Rückgängig" in the panel); only a recent one (< 1 h)."""
        device = self.devices.get(device_id)
        if device is None:
            return False
        replaced: list[float] = device.record["replaced"]
        sources: list[str] = device.record.get("replaced_source") or []
        now = time.time()
        entry = device.record.pop("undo_replaced", None)
        if isinstance(entry, list) and len(entry) == 2 and now - entry[1] <= 3600 and entry[0] in replaced:
            # A manual change, possibly dated back (#13): remove exactly that entry
            idx = replaced.index(entry[0])
            ts = replaced.pop(idx)
            source = sources.pop(idx) if idx < len(sources) else "manual"
        else:
            if not replaced or now - replaced[-1] > 3600:
                return False
            ts = replaced.pop()
            source = sources.pop() if sources else "manual"
        if source != "manual":
            # Automatically detected changes recorded the time as a report (`mark_replaced`); remove that too
            events: list[float] = device.record["events"]
            idx = bisect_left(events, ts)
            if idx < len(events) and events[idx] == ts:
                del events[idx]
        device.record["notified"] = device.record.get("notified_before_replace")
        self._return_to_stock(device, ts)
        self._evaluate(device, time.time(), announce=False)
        self.store.async_delay_save()
        self.async_update()
        return True

    def _change_index(self, device_id: str, at: float) -> tuple[Device, int] | None:
        """The device and the position of its recorded change at `at` (as the panel got it), if there is one."""
        device = self.devices.get(device_id)
        if device is None:
            return None
        replaced: list[float] = device.record["replaced"]
        sources: list[str] = device.record.setdefault("replaced_source", [])
        while len(sources) < len(replaced):
            sources.insert(0, "manual")  # records from before the source was kept
        # Exactly that entry (the panel sends the time it got); only without one the nearest within half a second
        if at in replaced:
            return device, replaced.index(at)
        near = [i for i, ts in enumerate(replaced) if abs(ts - at) < 0.5]
        return (device, min(near, key=lambda i: abs(replaced[i] - at))) if near else None

    def _changes_edited(self, device: Device, newest: bool) -> None:
        """After a recorded change was deleted or moved (#31): judge again, save, tell the panels."""
        if newest:
            # The forecast counts from the last change: that start is another one now, new from the next daily run
            device.forecast, device.forecast_reason = None, "too_short"
        self._evaluate(device, time.time(), announce=False)
        self.store.async_delay_save()
        self.async_update()

    def remove_replaced(self, device_id: str, at: float) -> bool:
        """Delete one recorded battery change (#31: a test entry, a wrong one); all others stay as they are."""
        found = self._change_index(device_id, at)
        if found is None:
            return False
        device, idx = found
        record = device.record
        newest = idx == len(record["replaced"]) - 1
        ts = record["replaced"].pop(idx)
        record["replaced_source"].pop(idx)
        undo = record.get("undo_replaced")
        if isinstance(undo, list) and undo and undo[0] == ts:
            record.pop("undo_replaced")
        taken = record.get("stock_taken")
        if isinstance(taken, list) and taken and taken[0] == ts:
            self._return_to_stock(device, ts)  # only its own batteries: another change's note stays for "Undo"
        replacement.forget_absorbed(record, ts, pending=True)
        if newest:
            # As with "Undo": what was reported before the change still counts, no second message for it
            record["notified"] = record.get("notified_before_replace")
        self._changes_edited(device, newest)
        return True

    def move_replaced(self, device_id: str, at: float, to: float | None = None) -> bool:
        """Correct the date of one recorded battery change (#31); `to` None = now. Its source stays."""
        found = self._change_index(device_id, at)
        if found is None:
            return False
        device, idx = found
        record = device.record
        replaced: list[float] = record["replaced"]
        sources: list[str] = record["replaced_source"]
        now = time.time()
        to = now if to is None else min(to, now)
        newest = idx == len(replaced) - 1
        ts = replaced.pop(idx)
        source = sources.pop(idx)
        while to in replaced:
            to -= 1.0  # two changes on the same day (the panel sends noon): each keeps a time of its own
        replacement.forget_absorbed(record, ts)
        idx = bisect_right(replaced, to)
        replaced.insert(idx, to)
        sources.insert(idx, source)
        # What points at this change by its time follows it ("Undo", the batteries taken from the stock)
        for key in ("undo_replaced", "stock_taken"):
            entry = record.get(key)
            if isinstance(entry, list) and entry and entry[0] == ts:
                entry[0] = to
        self._changes_edited(device, newest or idx == len(replaced) - 1)
        return True

    def snooze(self, device_id: str, hours: float) -> None:
        device = self.devices.get(device_id)
        if device is None:
            return
        device.record["snooze_until"] = time.time() + hours * 3600 if hours > 0 else None
        self.store.async_delay_save()
        self.async_update()

    def set_ignored(self, device_id: str, ignored: bool) -> None:
        device = self.devices.get(device_id)
        if device is None:
            return
        device.record["ignored"] = ignored
        self._reobserve(device, time.time())
        self.store.async_delay_save()
        self._remove_ignored()
        async_dispatcher_send(self.hass, SIGNAL_NEW_DEVICES, [device_id])
        self.async_update()

    def manual_devices(self) -> list[str]:
        return list(self.store.settings.get("manual_devices") or [])

    def set_manual(self, device_id: str, add: bool) -> None:
        """Add a device by hand (always watched, like a mains device) or remove it again."""
        manual = [d for d in self.manual_devices() if d != device_id]
        if add:
            manual.append(device_id)
        self.store.settings = {**self.store.settings, "manual_devices": manual}
        self.store.async_delay_save()
        was = device_id in self.devices
        self._rediscover(at_once={device_id})
        if add and not was and device_id in self.devices and self.bootstrapped:
            # Learn its rhythm and past outages from the recorder right away, as after a start
            self.hass.async_create_task(self.async_bootstrap({device_id}), eager_start=False)

    def _chosen_batteries(self) -> dict[str, str]:
        """Battery sensors chosen by hand for devices added by hand (device ID → entity ID, #9)."""
        return {
            device_id: entity_id
            for device_id, record in self.store.devices.items()
            if isinstance(entity_id := record.get("battery_entity"), str)
        }

    def battery_entity_allowed(self, device_id: str, entity_id: str | None) -> bool:
        """Only devices added by hand get a battery sensor by hand, and only one of their `battery_choices`."""
        device = self.devices.get(device_id)
        if device is None or not device.spec.manual:
            return False
        return entity_id is None or entity_id in device.spec.battery_choices

    def manual_battery(self, device: Device) -> dict[str, float | None] | None:
        """Value of the battery sensor chosen for a device added by hand (#9), only for the panel: percent, or
        voltage in mV. It never decides anything."""
        spec = device.spec
        if not spec.manual_battery:
            return None
        state = self.hass.states.get(spec.manual_battery)
        if spec.manual_battery_kind == "voltage":
            return {"level": None, "voltage": _millivolts(state)}
        return {"level": _float(state), "voltage": None}

    def candidates(self) -> list[DeviceSpec]:
        """Devices that can be added by hand (not watched yet)."""
        return discovery_candidates(self.hass, self.devices)

    def _reobserve(self, device: Device, now: float) -> None:
        """Ignored or watched again (switch or label): the first status after that is no transition."""
        device.evaluated = False
        device.baseline = False
        self._evaluate(device, now, announce=False)

    def update_device(self, device_id: str, changes: dict[str, Any]) -> None:
        device = self.devices.get(device_id)
        if device is None:
            return
        for key in ("critical", "battery_type", "battery_count", "chemistry", "partner"):
            if key in changes:
                device.record[key] = changes[key]
        if "chemistry" in changes:
            device.record["chemistry_preset"] = False  # the owner's kind now
        if "battery_entity" in changes and self.battery_entity_allowed(device_id, changes["battery_entity"]):
            # Battery sensor of a device added by hand (#9): only shown, so nothing else to reset
            device.record["battery_entity"] = changes["battery_entity"]
            self._rediscover()
        if "cloud" in changes and changes["cloud"] != device.record.get("cloud"):
            # Cloud or not (None = from the integration): which reports count changes, so learn the rhythm again
            device.record["cloud"] = changes["cloud"]
            self.rhythms.forget(device_id)
        if "ignored" in changes:
            self.set_ignored(device_id, bool(changes["ignored"]))
            return
        self._evaluate(device, time.time())
        self.store.async_delay_save()
        self.async_update()

    # ── For panel and entities ───────────────────────────────────────────

    @callback
    def async_update(self) -> None:
        self.hass.async_create_task(self._update_debouncer.async_call())

    async def _async_push_update(self) -> None:
        if not self._stopped:
            self._generation += 1
            async_dispatcher_send(self.hass, SIGNAL_UPDATE)

    def monitored(self) -> list[Device]:
        return [d for d in self.devices.values() if not d.ignored]

    def problems(self) -> list[Device]:
        """Problems that need someone now: a postponed reminder (`snooze_until`) is left out until it is due (#18)."""
        return [d for d in self.monitored() if d.problem and not d.record.get("snooze_until")]

    def postponed(self) -> list[Device]:
        """Problems whose reminder is postponed: still watched and still a problem, only not counted (#18)."""
        return [d for d in self.monitored() if d.problem and d.record.get("snooze_until")]

    @staticmethod
    def day_starts(days: int = STRIP_DAYS) -> list[float]:
        """Local midnights of the window plus end of today (days with a DST change are shorter/longer)."""
        today = dt_util.now().date()
        return [dt_util.start_of_local_day(today - timedelta(days=days - 1 - i)).timestamp() for i in range(days + 1)]

    def _strip(self, device: Device, starts: list[float], now: float) -> list[int | None]:
        events = device.record["events"]
        return self.bins.get(
            "strip",
            device.device_id,
            events,
            starts[0],
            STRIP_BUCKET_HOURS * 3600,
            now,
            partial(strip, events, starts, STRIP_PER_DAY, now),
        )

    def heartbeats(self, device_ids: list[str], days: int = STRIP_DAYS) -> dict[str, Any]:
        """Heartbeat calendar (reports per 15 min over `days` days) for the requested devices, with the rhythm bar
        and the reachable windows of the same days (#35)."""
        now = time.time()
        starts = self.day_starts(days)
        day_start = starts[0]
        result: dict[str, list[list[int | None]]] = {}
        strips: dict[str, list[int | None]] = {}
        reached: dict[str, list[list[int]]] = {}
        known_from: dict[str, float] = {}
        for device_id in device_ids:
            device = self.devices.get(device_id)
            if device is None:
                continue
            events = device.record["events"]
            result[device_id] = self.bins.get(
                f"heartbeat{days}",
                device_id,
                events,
                day_start,
                HEARTBEAT_MINUTES * 60,
                now,
                partial(heartbeat_days, events, starts, HEARTBEAT_MINUTES, now),
            )
            strips[device_id] = strip(events, starts, STRIP_PER_DAY, now)
            reached[device_id] = self.reached_of(device, starts, now, days)
            # A very chatty device fills its storage in less than the window: before that it was not silent
            if len(events) >= MAX_EVENTS and events[0] > day_start:
                known_from[device_id] = events[0]
        return {
            "start": day_start,
            "days": days,
            "day_starts": starts,
            "bin_minutes": HEARTBEAT_MINUTES,
            "devices": result,
            "strips": strips,
            "reached": reached,
            "known_from": known_from,
            "no_data": self.no_data(day_start, now, days),
        }

    def report_times(self, device_id: str, day_start: float) -> dict[str, Any] | None:
        """When a device reported on one calendar day (#35); None for an unknown device or a day not kept."""
        device = self.devices.get(device_id)
        starts = self.day_starts(KEEP_DAYS)
        if device is None or day_start not in starts[:-1]:
            return None
        events = device.record["events"]
        end = starts[starts.index(day_start) + 1]
        # Reports closer together than `merge_seconds` were stored as one
        return {
            "times": events[bisect_left(events, day_start) : bisect_left(events, end)],
            "merge_seconds": THIN_SECONDS,
        }

    def no_data(self, day_start: float, now: float, days: int = STRIP_DAYS) -> list[list[float]]:
        """Times in the window of `days` days when Pulse had no data (HA was not running).

        Calculated at most once per minute; the snapshot asks on every change. The reports are only
        needed for the time before the first own uptime (the first days after setup).
        """
        key = (day_start, int(now // 60), len(self.store.uptime))
        known = self._no_data_cache.get(days)
        if known is not None and known[0] == key:
            return known[1]
        uptime = self.store.uptime
        first = min((float(span[0]) for span in uptime), default=now)
        chatty = any(d.rhythm.typical is not None and d.rhythm.typical <= HOUR_SECONDS for d in self.monitored())
        events: list[float] = []
        if chatty and first > day_start:
            # Reports before the first own uptime no longer change (new ones come after it): merged once per day
            # window and device set, not every minute (sorting every report of every device was the cost)
            watched = self.monitored()
            merged_key = (day_start, first, len(watched), self._past_reports)
            merged = self._no_data_events.get(days)
            if merged is not None and merged[0] == merged_key:
                events = merged[1]
            else:
                for device in watched:
                    own = device.record["events"]
                    events += own[bisect_left(own, day_start) : bisect_left(own, first)]
                events.sort()
                self._no_data_events[days] = (merged_key, events)
        value = no_data(uptime, events, day_start, now, chatty)
        self._no_data_cache[days] = (key, value)
        return value

    def serialize(
        self, device: Device, now: float, starts: list[float] | None = None, language: str | None = None
    ) -> dict[str, Any]:
        return serialize(self, device, now, starts, language)

    def snapshot(self, language: str | None = None) -> dict[str, Any]:
        return snapshot(self, language)

    def snapshot_cached(self, language: str | None = None) -> dict[str, Any]:
        """Snapshot once per update and language, so several open panels do not build it repeatedly."""
        cached = self._snapshots.get(language)
        if cached is not None and cached[0] == self._generation:
            return cached[1]
        value = snapshot(self, language)
        # Bounded: the language is whatever a client sends (en-GB stays en-GB for the panel's date formats)
        self._snapshots = {k: v for k, v in self._snapshots.items() if v[0] == self._generation}
        if len(self._snapshots) >= SNAPSHOT_LANGUAGES:
            self._snapshots.clear()
        self._snapshots[language] = (self._generation, value)
        return value

    async def async_enable_z2m(self) -> None:
        if self.z2m is None:
            raise ValueError("no_z2m")
        await self.z2m.async_enable_options()
        self.store.z2m_enabled_at = time.time()
        self.store.async_delay_save()
        self.async_update()

    async def async_enable_z2m_health(self) -> None:
        """Enable the bridge health check (only after confirmation in the panel)."""
        if self.z2m is None:
            raise ValueError("no_z2m")
        await self.z2m.async_enable_health()
        self.store.z2m_health_at = time.time()
        self.store.async_delay_save()
        self.async_update()
