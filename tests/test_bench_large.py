"""Load test with many devices (not part of the normal run): PULSE_BENCH=1 pytest tests/test_bench_large.py -s.

Prints how long the steps take that grow with the number of devices: setup, rediscovery, the minute tick,
the panel snapshot (and its size) and a burst of reports.
"""

from __future__ import annotations

import json
import os
import tracemalloc

from conftest import START
from freezegun.api import real_perf_counter
from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.helpers import label_registry as lr
import pytest

from common import add_device
from custom_components.pulse.const import DOMAIN, LABEL_IGNORE, LABEL_IMPORTANT
from custom_components.pulse.snapshot import snapshot

# freezegun replaces module attributes that are clock functions, not the contents of a dict
CLOCK = {"now": real_perf_counter}

pytestmark = pytest.mark.skipif(not os.environ.get("PULSE_BENCH"), reason="load test, PULSE_BENCH=1")

KINDS = [
    [("binary_sensor", "contact", "door"), ("sensor", "battery", "battery")],
    [("sensor", "temperature", "temperature"), ("sensor", "humidity", "humidity"), ("sensor", "battery", "battery")],
    [("binary_sensor", "motion", "motion"), ("sensor", "illuminance", "illuminance"), ("sensor", "battery", "battery")],
    [("light", "light", None)],
    [("switch", "plug", None), ("sensor", "power", "power"), ("sensor", "energy", "energy")],
]


def _ms(start: float) -> str:
    return f"{(CLOCK['now']() - start) * 1000:8.1f} ms"


@pytest.mark.parametrize("count", [100, 300, 600])
async def test_many_devices(hass: HomeAssistant, freezer, count: int) -> None:
    await hass.config.async_set_time_zone("Europe/Berlin")
    freezer.move_to(START)
    for label in (LABEL_IMPORTANT, LABEL_IGNORE):
        lr.async_get(hass).async_create(label)
    devices = []
    for i in range(count):
        kind = KINDS[i % len(KINDS)]
        d = add_device(hass, f"d{i}", f"Device {i}", kind, model=f"Model {i % 20}")
        for key, entity_id in d.entities.items():
            hass.states.async_set(entity_id, "on" if key in ("light", "plug") else "21.5")
        devices.append(d)
    tracemalloc.start()
    t = CLOCK["now"]()
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    await hass.config_entries.flow.async_configure(result["flow_id"], {})
    await hass.async_block_till_done()
    setup = _ms(t)
    monitor = hass.config_entries.async_entries(DOMAIN)[0].runtime_data
    t = CLOCK["now"]()
    monitor._rediscover()
    rediscover = _ms(t)
    t = CLOCK["now"]()
    monitor._tick(None)
    tick = _ms(t)
    t = CLOCK["now"]()
    snap = snapshot(monitor, "de")
    snap_time = _ms(t)
    size = len(json.dumps(snap, default=str)) / 1024
    t = CLOCK["now"]()
    for round_ in range(5):
        for d in devices:
            for key, entity_id in d.entities.items():
                if key in ("temperature", "humidity", "illuminance", "power"):
                    hass.states.async_set(entity_id, str(20 + round_))
        await hass.async_block_till_done()
    burst = _ms(t)
    t = CLOCK["now"]()
    for _ in range(10):
        await monitor._async_push_update()
    await hass.async_block_till_done()
    update = f"{(CLOCK['now']() - t) * 100:6.1f} ms"
    _, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    print(
        f"\n{count:4} devices ({len(monitor.devices)} watched): setup {setup}, rediscover {rediscover}, tick {tick},"
        f" snapshot {snap_time} ({size:.0f} KiB), 5 report rounds {burst},"
        f" one update {update}, peak memory {peak / 1e6:.1f} MB"
    )
