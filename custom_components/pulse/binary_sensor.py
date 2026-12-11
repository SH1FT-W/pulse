"""Pro Gerät: „Pulse-Problem“ (an = prüfen oder ausgefallen)."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from homeassistant.components.binary_sensor import BinarySensorDeviceClass, BinarySensorEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import SIGNAL_NEW_DEVICES, SIGNAL_NEW_HEALTH, SIGNAL_REMOVED_DEVICES, SIGNAL_REMOVED_HEALTH
from .entity import PulseDeviceEntity, PulseLoadEntity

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
        async_add_entities(ProblemSensor(monitor, d) for d in fresh)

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
        async_add_entities(LoadProblemSensor(monitor, h) for h in fresh)

    add_loads(list(monitor.health.loads))

    @callback
    def removed_loads(health_ids: list[str]) -> None:
        known_loads.difference_update(health_ids)

    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_NEW_HEALTH, add_loads))
    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_REMOVED_HEALTH, removed_loads))


class ProblemSensor(PulseDeviceEntity, BinarySensorEntity):
    _unrecorded_attributes = frozenset({"reason_key"})
    _attr_device_class = BinarySensorDeviceClass.PROBLEM
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, monitor: Any, device_id: str) -> None:
        super().__init__(monitor, device_id, "problem")

    @property
    def is_on(self) -> bool | None:
        device = self.device
        return None if device is None else device.problem

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        device = self.device
        if device is None:
            return {}
        return {"status": device.status, "reason_key": device.reason.get("key")}


class LoadProblemSensor(PulseLoadEntity, BinarySensorEntity):
    """Überwachte Arbeit: an = der Lauf ist auffällig („prüfen“ oder dringend)."""

    _unrecorded_attributes = frozenset({"reason_key"})
    _attr_device_class = BinarySensorDeviceClass.PROBLEM
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, monitor: Any, health_id: str) -> None:
        super().__init__(monitor, health_id, "problem")

    @property
    def is_on(self) -> bool | None:
        load = self.load
        return None if load is None else load.problem

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        load = self.load
        if load is None:
            return {}
        return {"status": load.status, "reason_key": load.reason.get("key")}
