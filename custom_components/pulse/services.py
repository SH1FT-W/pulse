"""Aktionen: Wechsel eintragen, später erinnern, ignorieren, Testmitteilung, Zusammenfassung."""

from __future__ import annotations

from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.service import async_register_admin_service
import voluptuous as vol

from .const import DOMAIN, SNOOZE_MAX_HOURS

if TYPE_CHECKING:
    from .monitor import PulseMonitor

DEVICE_SCHEMA = vol.Schema({vol.Required("device_id"): cv.string})
SNOOZE_SCHEMA = DEVICE_SCHEMA.extend(
    {vol.Optional("hours", default=24): vol.All(vol.Coerce(float), vol.Range(min=0, max=SNOOZE_MAX_HOURS))}
)
IGNORE_SCHEMA = DEVICE_SCHEMA.extend({vol.Optional("ignored", default=True): cv.boolean})
# Überwachte Arbeit: benannt über die beobachtete Entität
LOAD_SCHEMA = vol.Schema({vol.Required("entity_id"): cv.entity_id})
LOAD_SNOOZE_SCHEMA = LOAD_SCHEMA.extend(
    {vol.Optional("hours", default=24): vol.All(vol.Coerce(float), vol.Range(min=0, max=SNOOZE_MAX_HOURS))}
)


def get_monitor(hass: HomeAssistant) -> PulseMonitor:
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    if not entries:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_loaded")
    monitor: PulseMonitor = entries[0].runtime_data
    return monitor


def _device(hass: HomeAssistant, call: ServiceCall) -> tuple[PulseMonitor, str]:
    monitor = get_monitor(hass)
    device_id = call.data["device_id"]
    if device_id not in monitor.devices:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="unknown_device")
    return monitor, device_id


def _load(hass: HomeAssistant, call: ServiceCall) -> tuple[PulseMonitor, str]:
    """Die überwachte Arbeit zu einer Entität (so nennt der Nutzer sie, nicht über eine interne ID)."""
    monitor = get_monitor(hass)
    load = monitor.health.by_entity(call.data["entity_id"])
    if load is None:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="unknown_load")
    return monitor, load.load_id


@callback
def async_register_services(hass: HomeAssistant) -> None:
    async def mark_replaced(call: ServiceCall) -> None:
        monitor, device_id = _device(hass, call)
        monitor.mark_replaced(device_id, "manual")

    async def snooze(call: ServiceCall) -> None:
        monitor, device_id = _device(hass, call)
        monitor.snooze(device_id, call.data["hours"])

    async def ignore(call: ServiceCall) -> None:
        monitor, device_id = _device(hass, call)
        monitor.set_ignored(device_id, call.data["ignored"])

    async def send_test(call: ServiceCall) -> ServiceResponse:
        targets: list[Any] = list(get_monitor(hass).notifier.send_test())
        return {"targets": targets}

    async def send_summary(call: ServiceCall) -> ServiceResponse:
        return {"sent": get_monitor(hass).notifier.send_summary()}

    async def health_serviced(call: ServiceCall) -> None:
        monitor, health_id = _load(hass, call)
        monitor.health.reset(health_id)

    async def health_snooze(call: ServiceCall) -> None:
        monitor, health_id = _load(hass, call)
        monitor.health.snooze(health_id, call.data["hours"])

    # Open to everyone, like the notification actions: housemates swap batteries (Casora's popup calls it)
    hass.services.async_register(DOMAIN, "mark_replaced", mark_replaced, schema=DEVICE_SCHEMA)
    hass.services.async_register(DOMAIN, "snooze", snooze, schema=SNOOZE_SCHEMA)
    # … and they service pumps and filters, which is the same kind of chore
    hass.services.async_register(DOMAIN, "health_serviced", health_serviced, schema=LOAD_SCHEMA)
    hass.services.async_register(DOMAIN, "health_snooze", health_snooze, schema=LOAD_SNOOZE_SCHEMA)
    # Admins only, like the panel (ws.py); automations and scripts run without a user and may still call them
    async_register_admin_service(hass, DOMAIN, "ignore", ignore, schema=IGNORE_SCHEMA)
    async_register_admin_service(
        hass, DOMAIN, "send_test", send_test, schema=vol.Schema({}), supports_response=SupportsResponse.OPTIONAL
    )
    async_register_admin_service(
        hass, DOMAIN, "send_summary", send_summary, schema=vol.Schema({}), supports_response=SupportsResponse.OPTIONAL
    )
