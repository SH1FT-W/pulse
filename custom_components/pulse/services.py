"""Aktionen: Wechsel eintragen, später erinnern, ignorieren, Testmitteilung, Zusammenfassung."""

from __future__ import annotations

from datetime import date, datetime, time
from typing import TYPE_CHECKING, Any

from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.service import async_register_admin_service
from homeassistant.util import dt as dt_util
import voluptuous as vol

from .const import DOMAIN, SNOOZE_MAX_HOURS, WHEN_MAX_DAYS
from .stock import STOCK_MAX

if TYPE_CHECKING:
    from .monitor import PulseMonitor

DEVICE_SCHEMA = vol.Schema({vol.Required("device_id"): cv.string})
# When the batteries were changed, if not now (#13); a date alone means that day at noon
REPLACED_SCHEMA = DEVICE_SCHEMA.extend({vol.Optional("when"): vol.Any(cv.datetime, cv.date)})
SNOOZE_SCHEMA = DEVICE_SCHEMA.extend(
    {vol.Optional("hours", default=24): vol.All(vol.Coerce(float), vol.Range(min=0, max=SNOOZE_MAX_HOURS))}
)
IGNORE_SCHEMA = DEVICE_SCHEMA.extend({vol.Optional("ignored", default=True): cv.boolean})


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


def _when(value: datetime | date | None) -> float | None:
    """A change date for `mark_replaced`: not in the future, at most a year back (`WHEN_MAX_DAYS`)."""
    if value is None:
        return None
    if not isinstance(value, datetime):
        value = datetime.combine(value, time(12, 0))
    if value.tzinfo is None:
        value = value.replace(tzinfo=dt_util.get_default_time_zone())
    at = value.timestamp()
    now = dt_util.utcnow().timestamp()
    if at > now + 60 or at < now - WHEN_MAX_DAYS * 86400:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="invalid_date")
    return min(at, now)


# Without hours: until pulse.resume
PAUSE_SCHEMA = vol.Schema({vol.Optional("hours"): vol.All(vol.Coerce(float), vol.Range(min=0.25, max=24 * 30))})

STOCK_TYPE = vol.All(cv.string, vol.Strip, vol.Length(min=1, max=32))
SET_STOCK_SCHEMA = vol.Schema(
    {
        vol.Required("battery_type"): STOCK_TYPE,
        vol.Optional("count"): vol.All(vol.Coerce(int), vol.Range(min=0, max=STOCK_MAX)),
        # 0 = no reserve
        vol.Optional("minimum"): vol.All(vol.Coerce(int), vol.Range(min=0, max=STOCK_MAX)),
    }
)
ADD_STOCK_SCHEMA = vol.Schema(
    {
        vol.Required("battery_type"): STOCK_TYPE,
        vol.Required("count"): vol.All(vol.Coerce(int), vol.Range(min=-STOCK_MAX, max=STOCK_MAX)),
    }
)


@callback
def async_register_services(hass: HomeAssistant) -> None:
    async def mark_replaced(call: ServiceCall) -> None:
        monitor, device_id = _device(hass, call)
        monitor.mark_replaced(device_id, "manual", _when(call.data.get("when")))

    async def snooze(call: ServiceCall) -> None:
        monitor, device_id = _device(hass, call)
        monitor.snooze(device_id, call.data["hours"])

    async def ignore(call: ServiceCall) -> None:
        monitor, device_id = _device(hass, call)
        monitor.set_ignored(device_id, call.data["ignored"])

    async def send_test(call: ServiceCall) -> ServiceResponse:
        targets: list[Any] = list(get_monitor(hass).notifier.send_test())
        return {"targets": targets}

    async def pause(call: ServiceCall) -> None:
        get_monitor(hass).pause(call.data.get("hours"))

    async def resume(call: ServiceCall) -> None:
        get_monitor(hass).resume()

    async def set_stock(call: ServiceCall) -> None:
        minimum = call.data.get("minimum")
        get_monitor(hass).set_stock(
            call.data["battery_type"], call.data.get("count"), minimum, keep_min="minimum" not in call.data
        )

    async def add_stock(call: ServiceCall) -> None:
        get_monitor(hass).add_stock(call.data["battery_type"], call.data["count"])

    async def send_summary(call: ServiceCall) -> ServiceResponse:
        return {"sent": get_monitor(hass).notifier.send_summary()}

    # Open to everyone, like the notification actions: housemates swap batteries (Casora's popup calls it)
    hass.services.async_register(DOMAIN, "mark_replaced", mark_replaced, schema=REPLACED_SCHEMA)
    hass.services.async_register(DOMAIN, "snooze", snooze, schema=SNOOZE_SCHEMA)
    # Admins only, like the panel (ws.py); automations and scripts run without a user and may still call them
    async_register_admin_service(hass, DOMAIN, "ignore", ignore, schema=IGNORE_SCHEMA)
    async_register_admin_service(
        hass, DOMAIN, "send_test", send_test, schema=vol.Schema({}), supports_response=SupportsResponse.OPTIONAL
    )
    async_register_admin_service(hass, DOMAIN, "pause", pause, schema=PAUSE_SCHEMA)
    async_register_admin_service(hass, DOMAIN, "resume", resume, schema=vol.Schema({}))
    async_register_admin_service(hass, DOMAIN, "set_stock", set_stock, schema=SET_STOCK_SCHEMA)
    async_register_admin_service(hass, DOMAIN, "add_stock", add_stock, schema=ADD_STOCK_SCHEMA)
    async_register_admin_service(
        hass, DOMAIN, "send_summary", send_summary, schema=vol.Schema({}), supports_response=SupportsResponse.OPTIONAL
    )
