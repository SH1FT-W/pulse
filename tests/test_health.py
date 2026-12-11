"""Überwachte Arbeit im echten HA: auswählen, Läufe mitschreiben, Befund, Mitteilung, Wartung."""

from __future__ import annotations

from datetime import timedelta
import time

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er, issue_registry as ir
import pytest
from pytest_homeassistant_custom_component.common import async_capture_events

from common import add_device, tick
from custom_components.pulse import cycles
from custom_components.pulse.const import (
    DOMAIN,
    EVENT_HEALTH_CHANGED,
    EVENT_HEALTH_RUN,
    HEALTH_MODE_ABOVE,
    HEALTH_MODE_STATE,
    STATUS_CHECK,
    STATUS_FAILED,
    STATUS_LEARNING,
    STATUS_OK,
)
from custom_components.pulse.health import load_id_for

HOUR = 3600.0
DAY = 86400.0


def pump(hass: HomeAssistant):
    """Eine Sumpfpumpe: ein Schalter (vom Schwimmer geschaltet) und ihre Leistung."""
    return add_device(
        hass,
        "pump",
        "Sumpfpumpe",
        [("switch", "power", None), ("sensor", "watt", "power")],
        manufacturer="Zoeller",
        model="M53",
    )


async def enable(monitor) -> None:
    monitor.store.settings["health_beta"] = True
    monitor.health.async_refresh()


async def add_load(hass: HomeAssistant, monitor, device, key: str = "power", **kwargs) -> str:
    await enable(monitor)
    health_id = monitor.health.add(device.device_id, device.entities[key], **kwargs)
    assert health_id is not None
    await hass.async_block_till_done()
    return health_id


async def run_once(hass: HomeAssistant, freezer, entity_id: str, seconds: float) -> None:
    """Ein Lauf: an, `seconds` später aus."""
    hass.states.async_set(entity_id, "on")
    await hass.async_block_till_done()
    freezer.tick(timedelta(seconds=seconds))
    hass.states.async_set(entity_id, "off")
    await hass.async_block_till_done()


async def seed_runs(hass: HomeAssistant, freezer, entity_id: str, count: int, seconds: float, every: float) -> None:
    for _ in range(count):
        await run_once(hass, freezer, entity_id, seconds)
        freezer.tick(timedelta(seconds=every - seconds))


# ── Einschalten und auswählen ────────────────────────────────────────────


async def test_off_until_switched_on(hass: HomeAssistant, setup):
    """Nichts passiert, solange die Beta aus ist – und nichts, bis etwas ausgewählt wurde."""
    monitor = setup["monitor"]
    device = pump(hass)
    hass.states.async_set(device.entities["power"], "off")
    await hass.async_block_till_done()
    assert monitor.health.enabled is False
    assert monitor.health.loads == {}
    # Ausgewählt, aber die Beta ist aus: der Wächter beobachtet nichts
    monitor.health.add(device.device_id, device.entities["power"])
    assert monitor.health.loads == {}
    await enable(monitor)
    assert list(monitor.health.loads) == [load_id_for(device.entities["power"])]
    snapshot = monitor.snapshot()
    assert snapshot["health"]["enabled"] is True
    assert snapshot["health"]["loads"][0]["name"] == "pump power"


async def test_the_candidates_are_switches_and_power_sensors(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    device = pump(hass)
    await enable(monitor)
    devices = {d["id"]: d for d in monitor.health.candidates()}
    offered = devices[device.device_id]
    assert offered["name"] == "Sumpfpumpe"
    assert offered["model"] == "M53"
    modes = {e["entity_id"]: e["mode"] for e in offered["entities"]}
    assert modes == {
        device.entities["power"]: HEALTH_MODE_STATE,
        device.entities["watt"]: HEALTH_MODE_ABOVE,  # eine Zahl braucht eine Schwelle
    }
    # Ein Batteriegerät hat nichts, worauf sich eine Arbeit legen ließe
    assert setup["devices"]["thermo"].device_id not in devices


async def test_entities_come_and_go_with_the_selection(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    device = pump(hass)
    hass.states.async_set(device.entities["power"], "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    reg = er.async_get(hass)
    own = {e.translation_key: e.entity_id for e in reg.entities.values() if e.device_id == device.device_id}
    assert own["health_problem"] == "binary_sensor.sumpfpumpe_pulse_laufzeit_problem"
    assert own["health_status"] == "sensor.sumpfpumpe_pulse_laufzeit_status"
    assert own["health_runtime"] == "sensor.sumpfpumpe_pulse_letzter_lauf"
    assert hass.states.get(own["health_status"]).state == STATUS_LEARNING
    # Die unique_id hängt an der Arbeit, nicht nur am Gerät (ein Gerät kann zwei haben)
    problem = reg.async_get(own["health_problem"])
    assert problem.unique_id == f"{device.device_id}_health_{health_id}_problem"
    assert monitor.health.remove(health_id)
    await hass.async_block_till_done()
    assert monitor.health.loads == {}


# ── Läufe mitschreiben ───────────────────────────────────────────────────


async def test_a_run_is_written_down_with_its_length(hass: HomeAssistant, setup):
    monitor, freezer = setup["monitor"], setup["freezer"]
    device = pump(hass)
    hass.states.async_set(device.entities["power"], "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    load = monitor.health.loads[health_id]
    runs = async_capture_events(hass, EVENT_HEALTH_RUN)
    await run_once(hass, freezer, device.entities["power"], 12.0)
    assert len(load.runs) == 1
    assert load.runs[0][1] == pytest.approx(12.0, abs=0.5)
    assert load.record["runs_total"] == 1
    assert load.record["seconds_total"] == pytest.approx(12.0, abs=0.5)
    assert runs[0].data["duration"] == pytest.approx(12.0, abs=0.5)
    assert runs[0].data["name"] == "pump power"
    await tick(hass, freezer, timedelta(seconds=2))  # das Panel-Update ist entprellt
    runtime = hass.states.get("sensor.sumpfpumpe_pulse_letzter_lauf")
    assert float(runtime.state) == pytest.approx(12.0, abs=0.5)
    assert runtime.attributes["runs_total"] == 1


async def test_a_power_threshold_makes_the_runs(hass: HomeAssistant, setup):
    monitor, freezer = setup["monitor"], setup["freezer"]
    device = pump(hass)
    watt = device.entities["watt"]
    hass.states.async_set(watt, "0.4")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device, key="watt", mode=HEALTH_MODE_ABOVE, threshold=20.0)
    load = monitor.health.loads[health_id]
    hass.states.async_set(watt, "480")
    await hass.async_block_till_done()
    freezer.tick(timedelta(seconds=10))
    # Kurz unter die Schwelle und gleich wieder darüber: derselbe Lauf, nicht zwei
    hass.states.async_set(watt, "1.0")
    await hass.async_block_till_done()
    freezer.tick(timedelta(seconds=2))
    hass.states.async_set(watt, "470")
    await hass.async_block_till_done()
    freezer.tick(timedelta(seconds=8))
    hass.states.async_set(watt, "0.4")
    await hass.async_block_till_done()
    assert len(load.runs) == 1
    assert load.runs[0][1] == pytest.approx(20.0, abs=1.0)


async def test_unavailable_mid_run_drops_the_run(hass: HomeAssistant, setup):
    """Niemand hat das Ende gesehen – dann wird kein verkürzter Lauf erfunden."""
    monitor, freezer = setup["monitor"], setup["freezer"]
    device = pump(hass)
    switch = device.entities["power"]
    hass.states.async_set(switch, "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    load = monitor.health.loads[health_id]
    hass.states.async_set(switch, "on")
    await hass.async_block_till_done()
    freezer.tick(timedelta(seconds=5))
    hass.states.async_set(switch, "unavailable")
    await hass.async_block_till_done()
    assert load.runs == []
    assert load.record["running_since"] is None
    # Zurück als „an“: läuft, aber seit wann weiß niemand – erst das nächste echte An zählt
    freezer.tick(timedelta(seconds=5))
    hass.states.async_set(switch, "on")
    await hass.async_block_till_done()
    freezer.tick(timedelta(seconds=5))
    hass.states.async_set(switch, "off")
    await hass.async_block_till_done()
    assert load.runs == []
    await run_once(hass, freezer, switch, 9.0)
    assert len(load.runs) == 1


async def test_a_deleted_entity_is_a_finding(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    device = pump(hass)
    switch = device.entities["power"]
    hass.states.async_set(switch, "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    hass.states.async_remove(switch)
    await hass.async_block_till_done()
    load = monitor.health.loads[health_id]
    assert load.missing
    monitor.health._evaluate(load, time.time())
    assert (load.status, load.reason["key"]) == (STATUS_CHECK, "health_gone")


# ── Befunde, Mitteilungen, Wartung ───────────────────────────────────────


async def test_longer_runs_are_reported_and_recover(hass: HomeAssistant, setup):
    monitor, freezer, pushes = setup["monitor"], setup["freezer"], setup["pushes"]
    device = pump(hass)
    switch = device.entities["power"]
    hass.states.async_set(switch, "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    load = monitor.health.loads[health_id]
    monitor.health.bootstrapped = True
    load.baseline = True
    # Drei Wochen „zwölf Sekunden alle vier Stunden“, direkt in den Datensatz (schneller als 120 Läufe)
    now = time.time()
    older = [[now - 4 * HOUR * i, 12.0] for i in range(144, 18, -1)]
    load.record["runs"] = [*older, *([now - 4 * HOUR * i, 12.0] for i in range(17, 0, -1))]
    load.record["runs_total"] = len(load.record["runs"])
    monitor.health._evaluate(load, now)
    assert (load.status, load.reason["key"]) == (STATUS_OK, "health_ok")
    changes = async_capture_events(hass, EVENT_HEALTH_CHANGED)
    # Und jetzt: die letzten drei Tage deutlich länger
    load.record["runs"] = [*older, *([now - 4 * HOUR * i, 26.0] for i in range(17, 0, -1))]
    monitor.store.settings["levels"]["health"] = "now"
    monitor.health._evaluate(load, now)
    assert (load.status, load.reason["key"]) == (STATUS_CHECK, "health_longer")
    assert changes[-1].data["status"] == STATUS_CHECK
    assert changes[-1].data["entity_id"] == switch
    await hass.async_block_till_done()
    assert pushes[-1].data["title"] == "pump power prüfen"
    assert "26 Sekunden statt 12 Sekunden" in pushes[-1].data["message"]
    await tick(hass, freezer, timedelta(seconds=2))  # das Panel-Update ist entprellt
    assert hass.states.get("binary_sensor.sumpfpumpe_pulse_laufzeit_problem").state == "on"
    # Nicht zweimal dasselbe
    before = len(pushes)
    monitor.health._evaluate(load, now)
    assert len(pushes) == before
    # Wieder normal: „läuft wieder normal“
    load.record["runs"] = [*older, *([now - 4 * HOUR * i, 12.0] for i in range(17, 0, -1))]
    monitor.health._evaluate(load, now)
    await hass.async_block_till_done()
    assert load.status == STATUS_OK
    assert pushes[-1].data["title"] == "pump power läuft wieder normal"


async def test_running_and_not_stopping_is_urgent(hass: HomeAssistant, setup):
    monitor, freezer, pushes = setup["monitor"], setup["freezer"], setup["pushes"]
    device = pump(hass)
    switch = device.entities["power"]
    hass.states.async_set(switch, "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    load = monitor.health.loads[health_id]
    monitor.health.bootstrapped = True
    load.baseline = True
    now = time.time()
    load.record["runs"] = [[now - 4 * HOUR * i, 12.0] for i in range(40, 0, -1)]
    # Läuft los und hört nicht auf
    hass.states.async_set(switch, "on")
    await hass.async_block_till_done()
    await tick(hass, freezer, timedelta(minutes=5))
    assert (load.status, load.reason["key"]) == (STATUS_FAILED, "health_running")
    await tick(hass, freezer, timedelta(seconds=2))  # das Panel-Update ist entprellt
    assert hass.states.get("sensor.sumpfpumpe_pulse_laufzeit_status").state == STATUS_FAILED
    # Dringend heißt: sofort, über die Stufe „failed“ (nicht die Tagesmeldung)
    assert pushes[-1].data["title"] == "pump power läuft und hört nicht auf"
    assert pushes[-1].data["data"]["priority"] == "high"
    # Und als Reparatur-Hinweis in Home Assistant
    issues = ir.async_get(hass)
    assert issues.async_get_issue(DOMAIN, f"health_{health_id}") is not None
    # Hört es auf, ist der Hinweis weg
    hass.states.async_set(switch, "off")
    await hass.async_block_till_done()
    await tick(hass, freezer, timedelta(minutes=1))
    assert issues.async_get_issue(DOMAIN, f"health_{health_id}") is None


async def test_serviced_starts_the_ledger_and_the_baseline_over(hass: HomeAssistant, setup):
    monitor, freezer = setup["monitor"], setup["freezer"]
    device = pump(hass)
    switch = device.entities["power"]
    hass.states.async_set(switch, "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    load = monitor.health.loads[health_id]
    await seed_runs(hass, freezer, switch, 3, 12.0, 600.0)
    assert load.record["runs_total"] == 3
    assert len(load.runs) == 3
    await hass.services.async_call(DOMAIN, "health_serviced", {"entity_id": switch}, blocking=True)
    assert load.record["runs_total"] == 0
    assert load.record["seconds_total"] == 0.0
    assert load.runs == []
    assert len(load.record["serviced"]) == 1
    # Eine Entität, die Pulse nicht beobachtet, kennt der Dienst nicht
    with pytest.raises(Exception, match="doesn't watch the runs"):
        await hass.services.async_call(DOMAIN, "health_serviced", {"entity_id": device.entities["watt"]}, blocking=True)


async def test_snooze_keeps_it_quiet(hass: HomeAssistant, setup):
    monitor, freezer, pushes = setup["monitor"], setup["freezer"], setup["pushes"]
    device = pump(hass)
    switch = device.entities["power"]
    hass.states.async_set(switch, "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    load = monitor.health.loads[health_id]
    monitor.health.bootstrapped = True
    load.baseline = True
    monitor.store.settings["levels"]["health"] = "now"
    now = time.time()
    load.record["runs"] = [[now - 4 * HOUR * i, 12.0] for i in range(40, 0, -1)]
    await hass.services.async_call(DOMAIN, "health_snooze", {"entity_id": switch, "hours": 6}, blocking=True)
    hass.states.async_set(switch, "on")
    await hass.async_block_till_done()
    before = len(pushes)
    await tick(hass, freezer, timedelta(minutes=5))
    assert load.status == STATUS_FAILED
    assert len(pushes) == before  # verschoben
    await tick(hass, freezer, timedelta(hours=7))
    assert len(pushes) > before


async def test_ignored_loads_say_nothing(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    device = pump(hass)
    switch = device.entities["power"]
    hass.states.async_set(switch, "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    load = monitor.health.loads[health_id]
    monitor.health.bootstrapped = True
    now = time.time()
    load.record["runs"] = [[now - 4 * HOUR * i, 12.0] for i in range(40, 0, -1)]
    monitor.health.update(health_id, {"ignored": True})
    monitor.health._evaluate(load, now)
    assert load.status == STATUS_LEARNING
    assert monitor.health.problems() == []


async def test_a_new_threshold_forgets_the_old_runs(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    device = pump(hass)
    watt = device.entities["watt"]
    hass.states.async_set(watt, "0.4")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device, key="watt", mode=HEALTH_MODE_ABOVE, threshold=20.0)
    load = monitor.health.loads[health_id]
    load.record["runs"] = [[time.time() - 600, 12.0]]
    monitor.health.update(health_id, {"threshold": 100.0})
    assert load.runs == []  # andere Schwelle, andere Läufe
    assert load.threshold == 100.0
    # Ein neuer Name wirft nichts weg
    load.record["runs"] = [[time.time() - 600, 12.0]]
    monitor.health.update(health_id, {"name": "Sumpfpumpe Keller"})
    assert len(load.runs) == 1
    assert load.name(hass) == "Sumpfpumpe Keller"


async def test_the_summary_has_its_own_lines(hass: HomeAssistant, setup):
    monitor, pushes = setup["monitor"], setup["pushes"]
    device = pump(hass)
    hass.states.async_set(device.entities["power"], "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    load = monitor.health.loads[health_id]
    monitor.health.bootstrapped = True
    now = time.time()
    load.record["runs"] = [[now - 4 * HOUR * i, 12.0] for i in range(100, 18, -1)]
    for i in range(4, 0, -1):
        load.record["runs"].append([now - 2 * HOUR * i, 26.0])
    monitor.health._evaluate(load, now)
    assert load.problem
    assert monitor.notifier.send_summary() is True
    assert pushes[-1].data["title"] == "Laufzeiten prüfen"
    assert "pump power" in pushes[-1].data["message"]


# ── Aus dem Recorder ─────────────────────────────────────────────────────


async def test_the_first_baseline_comes_from_the_recorder(hass: HomeAssistant, setup, recorder_mock):
    """Gleich am ersten Tag ein Takt statt wochenlang „lernt noch“."""
    from homeassistant.core import State
    from homeassistant.util import dt as dt_util

    from custom_components.pulse.history import run_spans

    def Row(state: str, at: float) -> State:
        when = dt_util.utc_from_timestamp(at)
        return State("switch.pump_power", state, last_updated=when, last_changed=when)

    base = time.time() - DAY
    rows = []
    for i in range(10):
        rows.append(Row("off", base + i * HOUR))
        rows.append(Row("on", base + i * HOUR + 60))
        rows.append(Row("off", base + i * HOUR + 72))
    spans, open_since = run_spans(rows, HEALTH_MODE_STATE, "on", None)
    assert len(spans) == 10
    assert spans[0][1] - spans[0][0] == pytest.approx(12.0)
    assert open_since is None
    # Ein Lauf, der am Ende noch läuft, ist kein fertiger
    rows.append(Row("on", base + 11 * HOUR))
    spans, open_since = run_spans(rows, HEALTH_MODE_STATE, "on", None)
    assert len(spans) == 10
    assert open_since == pytest.approx(base + 11 * HOUR)
    # „unavailable“ mittendrin: der offene Lauf fällt weg, nicht gekürzt
    rows.append(Row("unavailable", base + 11 * HOUR + 30))
    spans, open_since = run_spans(rows, HEALTH_MODE_STATE, "on", None)
    assert len(spans) == 10
    assert open_since is None
    # Nach „unavailable“ als „an“ zurück: läuft, aber seit wann weiß niemand
    rows.append(Row("on", base + 12 * HOUR))
    rows.append(Row("off", base + 12 * HOUR + 12))
    spans, _ = run_spans(rows, HEALTH_MODE_STATE, "on", None)
    assert len(spans) == 10


async def test_bootstrap_fills_the_runs(hass: HomeAssistant, setup, monkeypatch):
    monitor = setup["monitor"]
    device = pump(hass)
    switch = device.entities["power"]
    hass.states.async_set(switch, "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    load = monitor.health.loads[health_id]
    load.record["bootstrapped"] = False
    now = time.time()
    spans = [(now - 4 * HOUR * i, now - 4 * HOUR * i + 12.0) for i in range(40, 0, -1)]

    async def fake_runs(hass_in, specs, days):
        assert specs == {switch: (HEALTH_MODE_STATE, "on", None)}
        return {switch: (spans, None)}

    monkeypatch.setattr("custom_components.pulse.health.async_load_runs", fake_runs)
    await monitor.health.async_bootstrap()
    assert len(load.runs) == 40
    assert load.record["bootstrapped"] is True
    assert (load.status, load.reason["key"]) == (STATUS_OK, "health_ok")
    assert monitor.health.bootstrapped


async def test_an_ha_pause_is_no_part_of_a_run(hass: HomeAssistant, setup):
    monitor, freezer = setup["monitor"], setup["freezer"]
    device = pump(hass)
    switch = device.entities["power"]
    hass.states.async_set(switch, "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    load = monitor.health.loads[health_id]
    hass.states.async_set(switch, "on")
    await hass.async_block_till_done()
    started = load.running_since
    # Eine Stunde Pause von Home Assistant mitten im Lauf
    monitor.store.uptime = [[started - 10, started + 10], [started + 3610, started + 3700]]
    monitor._gaps_cache = None
    freezer.tick(timedelta(seconds=3700))
    hass.states.async_set(switch, "off")
    await hass.async_block_till_done()
    assert len(load.runs) == 1
    assert load.runs[0][1] == pytest.approx(100.0, abs=5.0)


async def test_the_store_keeps_the_runs(hass: HomeAssistant, setup):
    monitor, freezer = setup["monitor"], setup["freezer"]
    device = pump(hass)
    switch = device.entities["power"]
    hass.states.async_set(switch, "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    await run_once(hass, freezer, switch, 12.0)
    await monitor.store.async_save()
    data = monitor.store._data()
    assert health_id in data["health"]
    assert len(data["health"][health_id]["runs"]) == 1
    # Ein Datensatz ohne Entität oder Modus ist nicht benutzbar und wird beim Laden übergangen
    from custom_components.pulse.store import PulseStore

    fresh = PulseStore(hass)
    await fresh.async_load()
    assert health_id in fresh.health
    assert fresh.health[health_id]["entity_id"] == switch


async def test_the_panel_picks_and_changes_a_workload(hass: HomeAssistant, setup, hass_ws_client):
    """Der Weg, den das Panel geht: einschalten, auswählen, ändern, warten, entfernen."""
    monitor = setup["monitor"]
    device = pump(hass)
    switch, watt = device.entities["power"], device.entities["watt"]
    hass.states.async_set(switch, "off")
    hass.states.async_set(watt, "0.4")
    await hass.async_block_till_done()
    client = await hass_ws_client(hass)

    async def call(message: dict) -> dict:
        await client.send_json_auto_id(message)
        response = await client.receive_json()
        while response.get("type") == "event":
            response = await client.receive_json()
        return response

    assert (await call({"type": "pulse/settings", "settings": {"health_beta": True}}))["result"]["settings"][
        "health_beta"
    ]
    assert monitor.health.enabled
    found = (await call({"type": "pulse/health_candidates"}))["result"]["devices"]
    offered = next(d for d in found if d["id"] == device.device_id)
    assert {e["entity_id"] for e in offered["entities"]} == {switch, watt}
    # Auswählen – und was nicht geht
    assert (await call({"type": "pulse/health_add", "device_id": "quatsch", "entity_id": switch}))["error"][
        "code"
    ] == "unknown_device"
    wrong = await call({"type": "pulse/health_add", "device_id": device.device_id, "entity_id": "switch.gibtsnicht"})
    assert wrong["error"]["code"] == "invalid_entity"
    missing = await call(
        {"type": "pulse/health_add", "device_id": device.device_id, "entity_id": watt, "mode": HEALTH_MODE_ABOVE}
    )
    assert missing["error"]["code"] == "missing_threshold"
    added = await call(
        {"type": "pulse/health_add", "device_id": device.device_id, "entity_id": switch, "name": "Sumpfpumpe Keller"}
    )
    health_id = added["result"]["health_id"]
    assert health_id == load_id_for(switch)
    # Zweimal dasselbe geht nicht
    again = await call({"type": "pulse/health_add", "device_id": device.device_id, "entity_id": switch})
    assert again["error"]["code"] == "health_full"
    # Ändern, warten, verschieben – und je mit unbekannter ID
    for message, code in (
        ({"type": "pulse/health_update", "health_id": "nix", "name": "x"}, "unknown_load"),
        ({"type": "pulse/health_serviced", "health_id": "nix"}, "unknown_load"),
        ({"type": "pulse/health_snooze", "health_id": "nix", "hours": 1}, "unknown_load"),
    ):
        assert (await call(message))["error"]["code"] == code
    assert (await call({"type": "pulse/health_update", "health_id": health_id, "ignored": True}))["success"]
    assert monitor.health.loads[health_id].ignored
    assert (await call({"type": "pulse/health_snooze", "health_id": health_id, "hours": 2}))["success"]
    assert monitor.health.loads[health_id].record["snooze_until"] is not None
    assert (await call({"type": "pulse/health_serviced", "health_id": health_id}))["result"] == {"reset": True}
    assert (await call({"type": "pulse/health_remove", "health_id": health_id}))["result"] == {"removed": True}
    assert (await call({"type": "pulse/health_remove", "health_id": health_id}))["result"] == {"removed": False}
    assert monitor.health.loads == {}


async def test_switching_the_beta_off_stops_watching(hass: HomeAssistant, setup, hass_ws_client):
    monitor = setup["monitor"]
    device = pump(hass)
    hass.states.async_set(device.entities["power"], "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "pulse/settings", "settings": {"health_beta": False}})
    response = await client.receive_json()
    while response.get("type") == "event":
        response = await client.receive_json()
    assert response["success"]
    # Der Datensatz bleibt, beobachtet wird nichts mehr
    assert monitor.health.loads == {}
    assert health_id in monitor.store.health
    assert monitor.snapshot()["health"]["loads"] == []


async def test_the_battery_cleanup_leaves_the_workload_alone(hass: HomeAssistant, setup):
    """Eine Pumpe, die nur wegen ihrer Laufzeit überwacht wird, behält ihre Entitäten (Kategorien trennen)."""
    monitor = setup["monitor"]
    device = pump(hass)
    hass.states.async_set(device.entities["power"], "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    # Netzgeräte aus: als Batteriegerät überwacht Pulse die Pumpe jetzt nicht mehr
    monitor.store.settings["mains_beta"] = False
    monitor.async_rediscover()
    await hass.async_block_till_done()
    assert device.device_id not in monitor.devices
    reg = er.async_get(hass)
    own = {e.translation_key for e in reg.entities.values() if e.platform == DOMAIN and e.device_id == device.device_id}
    assert own == {"health_problem", "health_status", "health_runtime"}
    # Nicht mehr überwacht: dann gehen auch die Entitäten (sonst käme die unique_id doppelt zurück)
    assert monitor.health.remove(health_id)
    await hass.async_block_till_done()
    assert not [e for e in reg.entities.values() if e.device_id == device.device_id and e.platform == DOMAIN]
    # Und wieder ausgewählt entstehen sie neu
    again = monitor.health.add(device.device_id, device.entities["power"])
    await hass.async_block_till_done()
    assert again == health_id
    assert len([e for e in reg.entities.values() if e.device_id == device.device_id and e.platform == DOMAIN]) == 3


async def test_switching_the_beta_off_takes_the_entities_with_it(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    device = pump(hass)
    hass.states.async_set(device.entities["power"], "off")
    await hass.async_block_till_done()
    await add_load(hass, monitor, device)
    reg = er.async_get(hass)
    assert len([e for e in reg.entities.values() if e.translation_key == "health_status"]) == 1
    monitor.store.settings["health_beta"] = False
    monitor.health.async_refresh()
    await hass.async_block_till_done()
    assert not [e for e in reg.entities.values() if e.translation_key == "health_status"]
    # Wieder an: dieselben Entitäten, nicht ein zweites Paar
    monitor.store.settings["health_beta"] = True
    monitor.health.async_refresh()
    await hass.async_block_till_done()
    assert len([e for e in reg.entities.values() if e.translation_key == "health_status"]) == 1


async def test_a_reload_keeps_the_entities_and_the_runs(hass: HomeAssistant, setup):
    """Neu laden darf die Entitäten nicht abräumen und neu anlegen (die Gerätesuche läuft zuerst)."""
    monitor, freezer = setup["monitor"], setup["freezer"]
    device = pump(hass)
    switch = device.entities["power"]
    hass.states.async_set(switch, "off")
    await hass.async_block_till_done()
    health_id = await add_load(hass, monitor, device)
    await run_once(hass, freezer, switch, 12.0)
    await monitor.store.async_save()
    reg = er.async_get(hass)

    def own() -> set[str]:
        return {
            e.entity_id
            for e in reg.entities.values()
            if e.platform == DOMAIN and (e.translation_key or "").startswith("health_")
        }

    before = own()
    assert await hass.config_entries.async_reload(setup["entry"].entry_id)
    await hass.async_block_till_done()
    fresh = setup["entry"].runtime_data
    assert own() == before
    assert health_id in fresh.health.loads
    assert len(fresh.health.loads[health_id].runs) == 1


async def test_too_many_workloads_are_refused(hass: HomeAssistant, setup):
    monitor = setup["monitor"]
    await enable(monitor)
    device = pump(hass)
    first = monitor.health.add(device.device_id, device.entities["power"])
    assert first is not None
    # Dieselbe Entität nicht zweimal
    assert monitor.health.add(device.device_id, device.entities["power"]) is None
    monitor.store.settings["health_beta"] = True
    for i in range(cycles.MIN_BASELINE):
        monitor.store.health[f"platzhalter{i}"] = {"entity_id": f"switch.x{i}", "mode": HEALTH_MODE_STATE}
    from custom_components.pulse.const import HEALTH_MAX

    while len(monitor.store.health) < HEALTH_MAX:
        monitor.store.health[f"mehr{len(monitor.store.health)}"] = {"entity_id": "switch.y", "mode": "state"}
    assert monitor.health.add(device.device_id, device.entities["watt"]) is None
