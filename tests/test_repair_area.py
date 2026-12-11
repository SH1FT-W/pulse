"""Repair notices name the area too: device names need not be unique (#24)."""

from __future__ import annotations

from datetime import timedelta
import time

from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar, device_registry as dr, issue_registry as ir

from common import seed, tick
from custom_components.pulse.const import DOMAIN


async def _fail(hass: HomeAssistant, setup, area: str) -> ir.IssueEntry:
    monitor = setup["monitor"]
    thermo_id = setup["devices"]["thermo"].device_id
    area_id = ar.async_get(hass).async_get_or_create(area).id
    dr.async_get(hass).async_update_device(thermo_id, area_id=area_id)
    await hass.async_block_till_done()
    seed(monitor, thermo_id, 1800, 200, time.time() - 7 * 3600)
    await tick(hass, setup["freezer"], timedelta(minutes=1))
    assert monitor.devices[thermo_id].status == "failed"
    issue = ir.async_get(hass).async_get_issue(DOMAIN, f"failed_{thermo_id}")
    assert issue is not None
    return issue


async def test_repair_notice_names_the_area(hass: HomeAssistant, setup):
    issue = await _fail(hass, setup, "Wohnzimmer")
    assert issue.translation_placeholders["name"] == "Aquarium Temperatur (Wohnzimmer)"


async def test_repair_notice_area_not_twice(hass: HomeAssistant, setup):
    issue = await _fail(hass, setup, "Aquarium")
    assert issue.translation_placeholders["name"] == "Aquarium Temperatur"
