"""#13: "Battery replaced, waiting for the first report" never ends for a device that has nothing to report.

A Tado thermostat valve shows up with one entity, a "battery low" warning sensor, and its cloud lists it as
reachable. Only a real change counts as a report there, and the next one is the battery running low again.
"""

from custom_components.pulse.const import STATUS_OK, STATUS_WATCH
from custom_components.pulse.rhythm import DAY, HOUR, MINUTE, Facts, Rhythm, evaluate

NOW = 1_800_000_000.0
UNKNOWN = Rhythm(None, None, 0)


def test_reachable_device_does_not_wait_for_a_first_report():
    """Reachable by its integration and without a rhythm: silence is no finding, so neither is the wait."""
    facts = Facts(
        now=NOW,
        last_activity=NOW - HOUR,  # the recorded change
        rhythm=UNKNOWN,
        observed_since=NOW - 2 * HOUR,
        waiting_first=True,
        reachable="Tado",
        cloud=True,
        battery_flag=True,
    )
    verdict = evaluate(facts)
    assert (verdict.status, verdict.reason["key"]) == (STATUS_OK, "ok_reachable")
    # Months later still nothing to report
    late = Facts(
        now=NOW,
        last_activity=NOW - 90 * DAY,
        rhythm=UNKNOWN,
        observed_since=NOW - 91 * DAY,
        waiting_first=True,
        reachable="Tado",
        cloud=True,
        battery_flag=True,
    )
    assert evaluate(late).status == STATUS_OK


def test_mains_device_reporting_only_on_use_does_not_wait():
    facts = Facts(now=NOW, last_activity=NOW - HOUR, rhythm=UNKNOWN, waiting_first=True, mains=True, manual=True)
    assert evaluate(facts).reason["key"] == "ok_manual"


def test_device_with_a_rhythm_still_waits():
    """A device that reports by itself is expected back after a change, reachable or not."""
    rhythm = Rhythm(10 * MINUTE, 30 * MINUTE, 300)
    for reachable in (None, "Matter"):
        facts = Facts(now=NOW, last_activity=NOW - 5 * MINUTE, rhythm=rhythm, waiting_first=True, reachable=reachable)
        verdict = evaluate(facts)
        assert (verdict.status, verdict.reason["key"]) == (STATUS_WATCH, "waiting_first")
    # Without a rhythm and without the integration vouching for it: waits as before
    facts = Facts(now=NOW, last_activity=NOW - HOUR, rhythm=UNKNOWN, waiting_first=True)
    assert evaluate(facts).reason["key"] == "waiting_first"
