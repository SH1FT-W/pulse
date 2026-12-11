"""Learn the rhythm of work and judge it: pure calculation logic without HA dependency.

Pulse's second axis next to the reporting rhythm (`rhythm.py`). There, silence is the question ("did the
device speak?"); here it is the work itself: a sump pump runs twelve seconds every few hours, a freezer
compressor an eighth of the day. From the runs of the last weeks Pulse learns how long one normally takes
and how often one comes, and says when that drifts away.

A run is one span in the chosen state ("on", or a power above a threshold), as a pair (start, duration).
The user picks device, entity and that state, because what counts as "running" cannot be guessed: a plug's
switch is driven by its float, a lamp's by its owner.

Judged against the device itself only, never against a shipped number: "a sump pump runs twelve seconds"
is nobody's universal fact. The recent runs (RECENT_WINDOW) are compared with the ones before them
(BASELINE_WINDOW), so a step ("yesterday 12 s, today 25 s") and a drift ("+0.3 s a day for three weeks")
end up as the same finding, which is what the owner cares about.

Why duration and spread carry the findings and the count barely does: how long a pump runs and how evenly
is the pump; how often it runs is mostly the weather. A sump running four times an hour in a storm is not
sick, so `health_frequent` stays "im Blick" (watch) and needs a doubling.
"""

from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass
import itertools
from typing import Any

from .const import (
    HEALTH_MODE_ABOVE,
    HEALTH_MODE_STATE,
    SEVERITY,
    STATUS_CHECK,
    STATUS_FAILED,
    STATUS_LEARNING,
    STATUS_OK,
    STATUS_WATCH,
)
from .rhythm import DAY, HOUR, Verdict, percentile

NOT_REAL = {"unavailable", "unknown", "none", ""}

# A span shorter than this is a glitch, not a run: HA writes two rows in the same second (a switch
# turning on and its power sensor following), Zigbee2MQTT repeats a state with every message
MIN_RUN = 1.0
# An open span longer than this is no run any more: the entity simply stayed on (someone left the pool
# pump on, the switch is used as a mains switch). It is still judged while it runs (`health_running`),
# but it never becomes a learned run and must not raise the baseline.
MAX_RUN = 12 * HOUR

# Recent runs against the ones before them
RECENT_WINDOW = 3 * DAY
BASELINE_WINDOW = 21 * DAY
# Fewer than this and there is nothing to compare: "lernt noch" (learning)
MIN_RECENT = 3
MIN_BASELINE = 8
# Runs are kept this long (the baseline window plus air, so a quiet week does not empty it)
RUNS_KEEP_DAYS = 30.0
MAX_RUNS = 600

# Duration: recent median against the baseline median
LONGER_WATCH = 1.3
LONGER_CHECK = 1.6
SHORTER_WATCH = 0.75
SHORTER_CHECK = 0.55
# … and at least this much in seconds: 2 s → 3 s is a sampling artefact, not a pump going bad. A switch
# reports its transitions exactly, but a run is only ever as sharp as the rows HA wrote.
MIN_SHIFT = 2.0

# Spread: (p90 − p10) / median of the recent runs, against the baseline's. A float switch starting to
# stick makes a pump erratic (5–40 s) long before its median moves, so this finding stands on its own.
ERRATIC_SPREAD = 0.8
ERRATIC_FACTOR = 2.5

# Runs per day, recent against baseline. Needs a doubling and a baseline worth doubling: with one run a
# day, a second one is a storm, not a fault.
FREQUENT_FACTOR = 2.0
FREQUENT_MIN = 2.0

# Nothing ran for this many times the normal gap between runs
IDLE_WATCH = 2.5
IDLE_CHECK = 5.0

# Running right now and longer than any normal run: the urgent one (a pump that cannot keep up, a stuck
# relay). Two times the longest normal run, and at least a minute past it, so a twelve-second pump raises
# it after 72 s instead of 24 s.
OVERRUN_FACTOR = 2.0
OVERRUN_MIN = 60.0


def is_active(value: str | None, mode: str, active: str | None, threshold: float | None) -> bool | None:
    """Is the entity running? None = nothing to tell (unavailable, unknown, not a number).

    None is not "stopped": an entity that goes unavailable mid-run says nothing about the device, and a run
    whose end nobody saw must not become a (truncated) learned run.
    """
    if value is None or value.lower() in NOT_REAL:
        return None
    if mode == HEALTH_MODE_ABOVE:
        if threshold is None:
            return None
        try:
            return float(value) > threshold
        except ValueError:
            return None
    if mode != HEALTH_MODE_STATE:
        return None
    return value == (active or "on")


# Two runs this close together are one (a power draw dipping below the threshold for a moment, a relay
# chattering); without it a hovering power sensor would invent dozens of micro-runs
MIN_GAP = 5.0


def merge_spans(spans: Sequence[tuple[float, float]], min_gap: float = MIN_GAP) -> list[tuple[float, float]]:
    """[start, end] spans with the ones closer than `min_gap` joined into one."""
    merged: list[tuple[float, float]] = []
    for start, end in sorted(spans):
        if merged and start - merged[-1][1] < min_gap:
            merged[-1] = (merged[-1][0], max(merged[-1][1], end))
        else:
            merged.append((start, end))
    return merged


@dataclass(frozen=True)
class Profile:
    """What a set of runs looks like."""

    count: int
    median: float
    longest: float
    # (p90 − p10) / median: how unevenly the device runs, comparable between a 12 s pump and a 2 h one
    spread: float
    # Runs per day over the span they cover (None when they cover less than a day)
    per_day: float | None

    @property
    def known(self) -> bool:
        return self.count >= MIN_BASELINE


def runs_in(runs: Sequence[Sequence[float]], start: float, end: float) -> list[tuple[float, float]]:
    """The runs that began in [start, end), as (start, duration)."""
    return [(float(run[0]), float(run[1])) for run in runs if len(run) >= 2 and start <= float(run[0]) < end]


def profile(runs: Sequence[tuple[float, float]]) -> Profile | None:
    """Median, longest, spread and runs per day of these runs (None without any)."""
    if not runs:
        return None
    durations = sorted(duration for _, duration in runs)
    median = percentile(durations, 0.5, presorted=True)
    low = percentile(durations, 0.1, presorted=True)
    high = percentile(durations, 0.9, presorted=True)
    spread = (high - low) / median if median > 0 else 0.0
    span = runs[-1][0] - runs[0][0]
    # Over one run the span is 0: that says nothing about a daily rate
    per_day = len(runs) / (span / DAY) if span >= DAY else None
    return Profile(len(runs), median, durations[-1], spread, per_day)


def typical_gap(runs: Sequence[tuple[float, float]]) -> float | None:
    """The gap between two runs that still counts as normal (90th percentile), as in `rhythm.learn`."""
    gaps = sorted(b[0] - a[0] for a, b in itertools.pairwise(runs) if b[0] > a[0])
    if len(gaps) < MIN_BASELINE - 1:
        return None
    return percentile(gaps, 0.9, presorted=True)


def add_run(runs: list[list[float]], start: float, duration: float, keep_from: float) -> bool:
    """Record one finished run (sorted by start, old ones dropped). False = too short or already there."""
    if duration < MIN_RUN or duration > MAX_RUN:
        return False
    if any(abs(float(run[0]) - start) < MIN_RUN for run in runs[-4:]):
        return False  # the same run again (a replayed state, history read over live data)
    runs.append([start, duration])
    runs.sort(key=lambda run: run[0])
    drop = next((i for i, run in enumerate(runs) if float(run[0]) >= keep_from), len(runs))
    if drop:
        del runs[:drop]
    if len(runs) > MAX_RUNS:
        del runs[: len(runs) - MAX_RUNS]
    return True


@dataclass(frozen=True)
class CycleFacts:
    """What Pulse currently knows about one watched workload."""

    now: float
    # Finished runs as (start, duration), sorted by start
    runs: Sequence[tuple[float, float]] = ()
    # A run that is open right now began then
    running_since: float | None = None
    # Since when Pulse watches this at all (so "nothing happened yet" reads as learning, not as idle)
    watched_since: float | None = None
    # The entity is gone from HA (deleted, integration removed)
    missing: bool = False
    # Time within the open run during which HA was not running (it does not count toward the duration)
    downtime: float = 0.0


def _worse(a: Verdict, b: Verdict) -> Verdict:
    return b if SEVERITY[b.status] > SEVERITY[a.status] else a


def _duration_verdict(recent: Profile, base: Profile) -> Verdict | None:
    """Recent runs clearly longer or shorter than they used to be (step and drift alike)."""
    if base.median <= 0 or abs(recent.median - base.median) < MIN_SHIFT:
        return None
    ratio = recent.median / base.median
    params = {"typical": recent.median, "before": base.median}
    if ratio >= LONGER_CHECK:
        return Verdict(STATUS_CHECK, {"key": "health_longer", "params": params})
    if ratio >= LONGER_WATCH:
        return Verdict(STATUS_WATCH, {"key": "health_longer", "params": params})
    if ratio <= SHORTER_CHECK:
        return Verdict(STATUS_CHECK, {"key": "health_shorter", "params": params})
    if ratio <= SHORTER_WATCH:
        return Verdict(STATUS_WATCH, {"key": "health_shorter", "params": params})
    return None


def _erratic_verdict(recent: Profile, base: Profile) -> Verdict | None:
    """The runs became uneven: a pump that ran 12 ± 1 s now runs 5–40 s."""
    if recent.spread < ERRATIC_SPREAD or base.spread <= 0:
        return None
    if recent.spread < base.spread * ERRATIC_FACTOR:
        return None
    return Verdict(STATUS_WATCH, {"key": "health_erratic", "params": {"typical": recent.median}})


def _frequent_verdict(recent: Profile, base: Profile) -> Verdict | None:
    """Clearly more runs a day than before. Only "im Blick" (watch): mostly the world, not the device."""
    if recent.per_day is None or base.per_day is None or base.per_day < FREQUENT_MIN:
        return None
    if recent.per_day < base.per_day * FREQUENT_FACTOR:
        return None
    # Not called "before": that name always means a duration in a reason (`texts.reason_text`)
    params = {"per_day": round(recent.per_day, 1), "before_per_day": round(base.per_day, 1)}
    return Verdict(STATUS_WATCH, {"key": "health_frequent", "params": params})


def _idle_verdict(facts: CycleFacts, gap: float | None, last_start: float | None) -> Verdict | None:
    """Nothing ran for much longer than the normal gap between runs (stuck float, frozen discharge)."""
    if gap is None or gap <= 0 or last_start is None or facts.running_since is not None:
        return None
    silence = facts.now - last_start
    params = {"since": silence, "every": gap}
    if silence >= gap * IDLE_CHECK:
        return Verdict(STATUS_CHECK, {"key": "health_idle", "params": params})
    if silence >= gap * IDLE_WATCH:
        return Verdict(STATUS_WATCH, {"key": "health_idle", "params": params})
    return None


def _overrun_verdict(facts: CycleFacts, base: Profile | None) -> Verdict | None:
    """Running right now and longer than any normal run – the one finding that cannot wait."""
    if facts.running_since is None:
        return None
    running = facts.now - facts.running_since - facts.downtime
    longest = base.longest if base is not None and base.known else None
    if longest is None:
        # Without a baseline only the absurd case: the entity has been on for half a day
        return (
            Verdict(STATUS_CHECK, {"key": "health_running", "params": {"since": running}})
            if running >= MAX_RUN
            else None
        )
    if running < max(longest * OVERRUN_FACTOR, longest + OVERRUN_MIN):
        return None
    return Verdict(STATUS_FAILED, {"key": "health_running", "params": {"since": running, "before": longest}})


def judge(facts: CycleFacts) -> Verdict:
    """Status with a reason for one watched workload. The worst finding wins."""
    if facts.missing:
        return Verdict(STATUS_CHECK, {"key": "health_gone", "params": {}})
    now = facts.now
    runs = list(facts.runs)
    recent_runs = runs_in(runs, now - RECENT_WINDOW, now + MAX_RUN)
    base_runs = runs_in(runs, now - RECENT_WINDOW - BASELINE_WINDOW, now - RECENT_WINDOW)
    recent = profile(recent_runs)
    base = profile(base_runs)
    gap = typical_gap(runs)
    last_start = runs[-1][0] if runs else None

    overrun = _overrun_verdict(facts, base)
    if base is None or not base.known:
        # Still learning what normal is; an absurd open run is reported anyway
        needed = max(0, MIN_BASELINE - (base.count if base else 0))
        params = {"count": len(runs), "needed": needed}
        learning = Verdict(STATUS_LEARNING, {"key": "health_learning", "params": params})
        return overrun if overrun is not None else learning

    verdict = Verdict(STATUS_OK, {"key": "health_ok", "params": {"typical": base.median, "every": gap}})
    for finding in (
        overrun,
        _idle_verdict(facts, gap, last_start),
        _duration_verdict(recent, base) if recent is not None and recent.count >= MIN_RECENT else None,
        _erratic_verdict(recent, base) if recent is not None and recent.count >= MIN_RECENT else None,
        _frequent_verdict(recent, base) if recent is not None and recent.count >= MIN_RECENT else None,
    ):
        if finding is not None:
            verdict = _worse(verdict, finding)
    return verdict


def summary(runs: Sequence[Sequence[float]], now: float) -> dict[str, Any]:
    """Numbers for the panel and the entities: what normal looks like and what it looks like lately."""
    pairs = runs_in(runs, 0.0, now + MAX_RUN)
    recent = profile(runs_in(runs, now - RECENT_WINDOW, now + MAX_RUN))
    base = profile(runs_in(runs, now - RECENT_WINDOW - BASELINE_WINDOW, now - RECENT_WINDOW))
    whole = profile(pairs)
    day = [duration for start, duration in pairs if start >= now - DAY]
    return {
        "runs": len(pairs),
        "typical": base.median if base is not None and base.known else (whole.median if whole else None),
        "recent": recent.median if recent is not None else None,
        "longest": whole.longest if whole else None,
        "spread": round(recent.spread, 2) if recent is not None else None,
        "every": typical_gap(pairs),
        "per_day": round(whole.per_day, 1) if whole is not None and whole.per_day is not None else None,
        "runs_day": len(day),
        "seconds_day": round(sum(day)),
        "last": pairs[-1][0] if pairs else None,
        "last_duration": pairs[-1][1] if pairs else None,
    }
