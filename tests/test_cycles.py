"""Reine Logik der überwachten Arbeit: Läufe lernen, Befunde begründen (ohne Home Assistant)."""

from __future__ import annotations

from custom_components.pulse import cycles
from custom_components.pulse.const import (
    HEALTH_MODE_ABOVE,
    HEALTH_MODE_STATE,
    STATUS_CHECK,
    STATUS_FAILED,
    STATUS_LEARNING,
    STATUS_OK,
    STATUS_WATCH,
)
from custom_components.pulse.texts import reason_text

NOW = 1_800_000_000.0
HOUR = 3600.0
DAY = 86400.0


def runs(count: int, duration: float, end: float = NOW, every: float = 4 * HOUR) -> list[list[float]]:
    """`count` Läufe von je `duration`, im Abstand `every`, der letzte bei `end`."""
    return [[end - every * i, duration] for i in range(count - 1, -1, -1)]


def judge(runs_list: list[list[float]], **kwargs: object) -> tuple[str, str]:
    facts = cycles.CycleFacts(now=NOW, runs=cycles.runs_in(runs_list, 0.0, NOW + DAY), **kwargs)  # type: ignore[arg-type]
    verdict = cycles.judge(facts)
    return verdict.status, str(verdict.reason["key"])


# ── Was „läuft“ heißt ────────────────────────────────────────────────────


def test_is_active_state_and_threshold():
    assert cycles.is_active("on", HEALTH_MODE_STATE, "on", None) is True
    assert cycles.is_active("off", HEALTH_MODE_STATE, "on", None) is False
    assert cycles.is_active("open", HEALTH_MODE_STATE, "open", None) is True
    # Unerreichbar/unbekannt heißt nicht „aus“, sondern „weiß ich nicht“
    assert cycles.is_active("unavailable", HEALTH_MODE_STATE, "on", None) is None
    assert cycles.is_active("unknown", HEALTH_MODE_STATE, "on", None) is None
    assert cycles.is_active(None, HEALTH_MODE_STATE, "on", None) is None
    assert cycles.is_active("42.0", HEALTH_MODE_ABOVE, None, 20.0) is True
    assert cycles.is_active("12.0", HEALTH_MODE_ABOVE, None, 20.0) is False
    assert cycles.is_active("keine Zahl", HEALTH_MODE_ABOVE, None, 20.0) is None
    assert cycles.is_active("42.0", HEALTH_MODE_ABOVE, None, None) is None
    assert cycles.is_active("on", "quatsch", "on", None) is None


def test_merge_spans_joins_a_dip_below_the_threshold():
    spans = [(0.0, 10.0), (12.0, 20.0), (100.0, 110.0)]
    assert cycles.merge_spans(spans) == [(0.0, 20.0), (100.0, 110.0)]
    assert cycles.merge_spans([]) == []


def test_add_run_keeps_them_sorted_and_drops_the_old_ones():
    stored: list[list[float]] = []
    assert cycles.add_run(stored, NOW - DAY, 12.0, NOW - 30 * DAY)
    assert cycles.add_run(stored, NOW - 2 * DAY, 11.0, NOW - 30 * DAY)
    assert [run[0] for run in stored] == [NOW - 2 * DAY, NOW - DAY]
    # Zu kurz, zu lang, oder derselbe Lauf noch einmal
    assert not cycles.add_run(stored, NOW, 0.4, NOW - 30 * DAY)
    assert not cycles.add_run(stored, NOW, 13 * HOUR, NOW - 30 * DAY)
    assert not cycles.add_run(stored, NOW - DAY + 0.5, 12.0, NOW - 30 * DAY)
    # Ältere als das Fenster fallen heraus
    assert cycles.add_run(stored, NOW, 12.0, NOW - DAY - 1)
    assert [run[0] for run in stored] == [NOW - DAY, NOW]


# ── Befunde ──────────────────────────────────────────────────────────────


def test_learning_until_there_is_a_baseline():
    assert judge([]) == (STATUS_LEARNING, "health_learning")
    # Läufe nur aus den letzten drei Tagen: noch kein Vergleich möglich
    assert judge(runs(10, 12.0, every=2 * HOUR)) == (STATUS_LEARNING, "health_learning")


def test_ok_when_it_runs_as_it_always_did():
    stored = runs(40, 12.0, end=NOW - DAY, every=4 * HOUR) + runs(6, 12.0, end=NOW, every=4 * HOUR)
    assert judge(stored) == (STATUS_OK, "health_ok")


def test_runs_clearly_longer_is_a_finding():
    base = runs(40, 12.0, end=NOW - 4 * DAY, every=4 * HOUR)
    recent = runs(6, 25.0, end=NOW, every=4 * HOUR)
    status, key = judge(base + recent)
    assert (status, key) == (STATUS_CHECK, "health_longer")
    # Ein Drittel länger: erst „im Blick“
    assert judge(base + runs(6, 16.0, end=NOW, every=4 * HOUR)) == (STATUS_WATCH, "health_longer")


def test_a_drift_ends_up_as_the_same_finding():
    """+0,4 s am Tag über drei Wochen – kein Sprung, aber am Ende derselbe Befund."""
    stored = [[NOW - 24 * DAY + i * 4 * HOUR, 12.0 + i * 0.07] for i in range(144)]
    status, key = judge(stored)
    assert (status, key) in ((STATUS_WATCH, "health_longer"), (STATUS_CHECK, "health_longer"))


def test_tiny_devices_do_not_trip_on_noise():
    """2 s → 3 s ist ein Messartefakt, kein Befund (MIN_SHIFT)."""
    base = runs(40, 2.0, end=NOW - 4 * DAY, every=4 * HOUR)
    assert judge(base + runs(6, 3.0, end=NOW, every=4 * HOUR)) == (STATUS_OK, "health_ok")


def test_short_cycling_is_a_finding():
    base = runs(40, 20.0, end=NOW - 4 * DAY, every=4 * HOUR)
    assert judge(base + runs(6, 5.0, end=NOW, every=4 * HOUR)) == (STATUS_CHECK, "health_shorter")


def test_erratic_runs_are_caught_before_the_median_moves():
    """Ein hängender Schwimmerschalter: 12 ± 1 s wird 5–40 s, der Mittelwert bleibt."""
    base = runs(40, 12.0, end=NOW - 4 * DAY, every=4 * HOUR)
    for i, run in enumerate(base):
        run[1] = 11.0 + (i % 3)
    jumpy = [4.0, 40.0, 6.0, 30.0, 12.0, 5.0, 38.0, 12.0]
    recent = [[NOW - 4 * HOUR * i, jumpy[i]] for i in range(len(jumpy) - 1, -1, -1)]
    assert judge(base + recent) == (STATUS_WATCH, "health_erratic")


def test_more_often_than_before_is_only_watch():
    """Öfter laufen ist meistens das Wetter – darum nie mehr als „im Blick“."""
    base = [[NOW - 24 * DAY + i * 6 * HOUR, 12.0] for i in range(80)]  # 4× am Tag
    recent = [[NOW - 3 * DAY + i * 1800.0, 12.0] for i in range(140)]  # ~48× am Tag
    assert judge(base + recent) == (STATUS_WATCH, "health_frequent")


def test_nothing_ran_for_far_too_long():
    """Sonst alle vier Stunden – nach zwölf „im Blick“, nach drei Tagen „prüfen“."""
    assert judge(runs(40, 12.0, end=NOW - 12 * HOUR, every=4 * HOUR)) == (STATUS_WATCH, "health_idle")
    assert judge(runs(40, 12.0, end=NOW - 3 * DAY, every=4 * HOUR)) == (STATUS_CHECK, "health_idle")


def test_running_and_not_stopping_is_the_urgent_one():
    base = runs(40, 12.0, end=NOW - HOUR, every=4 * HOUR)
    assert judge(base, running_since=NOW - 30.0) == (STATUS_OK, "health_ok")
    assert judge(base, running_since=NOW - 300.0) == (STATUS_FAILED, "health_running")
    # Die Pause von Home Assistant zählt nicht mit
    assert judge(base, running_since=NOW - 300.0, downtime=280.0) == (STATUS_OK, "health_ok")


def test_without_a_baseline_only_the_absurd_open_run_counts():
    assert judge([], running_since=NOW - HOUR) == (STATUS_LEARNING, "health_learning")
    assert judge([], running_since=NOW - 13 * HOUR) == (STATUS_CHECK, "health_running")


def test_the_entity_is_gone():
    assert judge(runs(40, 12.0), missing=True) == (STATUS_CHECK, "health_gone")


# ── Sätze ────────────────────────────────────────────────────────────────


def test_the_reasons_read_as_sentences():
    base = runs(40, 12.0, end=NOW - 4 * DAY, every=4 * HOUR)
    facts = cycles.CycleFacts(now=NOW, runs=cycles.runs_in(base + runs(6, 25.0, end=NOW), 0.0, NOW + DAY))
    assert reason_text("de", cycles.judge(facts).reason) == (
        "Läuft 25 Sekunden statt 12 Sekunden – deutlich länger als sonst."
    )
    stored = runs(40, 12.0, end=NOW - HOUR, every=4 * HOUR)
    facts = cycles.CycleFacts(now=NOW, runs=cycles.runs_in(stored, 0.0, NOW + DAY), running_since=NOW - 600.0)
    assert reason_text("en", cycles.judge(facts).reason) == (
        "Running for 10 minutes and not stopping; the longest normal run is 12 seconds."
    )
    # Ohne Gelerntes gibt es kein „sonst längstens“
    facts = cycles.CycleFacts(now=NOW, runs=(), running_since=NOW - 13 * HOUR)
    assert reason_text("de", cycles.judge(facts).reason) == "Läuft seit 13 Stunden ohne Pause."
    # Zu wenige Läufe für einen Takt: dann nur, wie lange es läuft
    short = cycles.summary(runs(9, 12.0, every=4 * HOUR), NOW)
    assert short["every"] is not None
    plain = {"key": "health_ok", "params": {"typical": 12.0, "every": None}}
    assert reason_text("de", plain) == "Läuft wie gewohnt 12 Sekunden."


def test_summary_has_the_numbers_the_panel_shows():
    stored = runs(40, 12.0, end=NOW - 5 * DAY, every=4 * HOUR) + runs(6, 20.0, end=NOW, every=2 * HOUR)
    summary = cycles.summary(stored, NOW)
    assert summary["runs"] == 46
    assert summary["typical"] == 12.0
    assert summary["recent"] == 20.0
    assert summary["longest"] == 20.0
    assert summary["last_duration"] == 20.0
    assert summary["runs_day"] == 6
    assert summary["seconds_day"] == 120
    assert cycles.summary([], NOW)["runs"] == 0


def test_lasts_reads_in_seconds_minutes_hours_and_days():
    from custom_components.pulse.texts import lasts

    assert lasts("de", 1.0) == "eine Sekunde"
    assert lasts("de", 12.0) == "12 Sekunden"
    assert lasts("en", 95.0) == "2 minutes"
    assert lasts("en", 59.6) == "a minute"  # nicht „60 Sekunden“
    assert lasts("de", 2 * HOUR) == "2 Stunden"
    assert lasts("de", HOUR) == "eine Stunde"
    assert lasts("nl", 3 * DAY) == "3 dagen"
    assert lasts("fr", DAY) == "24 heures"  # Stunden bis 48, wie bei `since`/`every`
