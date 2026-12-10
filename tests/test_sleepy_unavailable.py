"""#11: a sleepy battery device that its integration marks unavailable between two reports.

ZHA calls a battery device unavailable 6 hours after its last message. A sensor that wakes up every 12 hours
(Shelly Flood) is therefore unavailable for half of every day while it reports exactly in its rhythm.
"""

from custom_components.pulse.const import STATUS_CHECK, STATUS_FAILED, STATUS_OK, STATUS_WATCH
from custom_components.pulse.rhythm import DAY, HOUR, MINUTE, Facts, Rhythm, evaluate, learn

NOW = 1_800_000_000.0
EVERY = 12 * HOUR
# The integration's timeout: unavailable this long after the last message
TIMEOUT = 6 * HOUR


def sleepy(silent_for: float, **kwargs: object) -> Facts:
    """Reported every 12 hours for a week, last `silent_for` ago, unavailable since the timeout ran out."""
    last = NOW - silent_for
    rhythm = learn([last - EVERY * i for i in range(14, -1, -1)])
    assert rhythm.known
    values: dict[str, object] = {
        "now": NOW,
        "last_activity": last,
        "last_report": last,
        "rhythm": rhythm,
        "observed_since": last - 14 * EVERY,
        "unavailable_since": last + TIMEOUT if silent_for > TIMEOUT else None,
    }
    return Facts(**(values | kwargs))  # type: ignore[arg-type]


def test_unavailable_between_reports_in_rhythm_is_ok():
    for silent_for in (7 * HOUR, 9 * HOUR, 11.9 * HOUR):
        verdict = evaluate(sleepy(silent_for))
        assert (verdict.status, verdict.reason["key"]) == (STATUS_OK, "ok_rhythm"), silent_for
    # A report that is a little late is still its rhythm
    assert evaluate(sleepy(13 * HOUR)).status == STATUS_OK
    # Also for an important device: the 10 minutes are for a device that is really gone
    assert evaluate(sleepy(9 * HOUR, critical=True)).status == STATUS_OK


def test_unavailable_counts_once_the_own_rhythm_is_over():
    """Two reports missed: now the device is silent by its own rhythm, and unreachable is the reason shown."""
    verdict = evaluate(sleepy(31 * HOUR))
    assert verdict.status == STATUS_FAILED
    assert verdict.reason == {"key": "unavailable", "params": {"since": 25 * HOUR}}


def test_unavailable_soon_after_a_report_still_counts():
    """Gone a few minutes after its last report is no timeout of the integration: judged as before."""
    last = NOW - 3 * HOUR
    facts = sleepy(3 * HOUR, unavailable_since=last + 5 * MINUTE)
    assert evaluate(facts).status == STATUS_FAILED
    facts = sleepy(40 * MINUTE, unavailable_since=NOW - 30 * MINUTE)
    assert evaluate(facts).status == STATUS_CHECK


def test_chatty_device_unavailable_is_judged_as_before():
    """A device that reports every few minutes never fits the exception."""
    rhythm = Rhythm(5 * MINUTE, 20 * MINUTE, 500)
    base = {"now": NOW, "rhythm": rhythm, "observed_since": NOW - 30 * DAY}
    gone = Facts(last_activity=NOW - 35 * MINUTE, unavailable_since=NOW - 30 * MINUTE, **base)  # type: ignore[arg-type]
    assert evaluate(gone).status == STATUS_CHECK
    gone = Facts(  # type: ignore[arg-type]
        last_activity=NOW - 15 * MINUTE, unavailable_since=NOW - 12 * MINUTE, critical=True, **base
    )
    assert evaluate(gone).status == STATUS_CHECK


def test_devices_judged_by_reachability_only_are_unchanged():
    """Mains devices and devices their integration lists as reachable: silence is no finding there, so being
    unavailable is all Pulse has."""
    assert evaluate(sleepy(9 * HOUR, mains=True)).status == STATUS_FAILED
    assert evaluate(sleepy(9 * HOUR, mains=True, usual_outage=5 * HOUR)).status == STATUS_WATCH
