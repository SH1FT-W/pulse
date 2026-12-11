"""Battery stock (#25): spare batteries per type, what the next weeks need, what to buy.

Only types with an entry are tracked: for the others Pulse does not know the stock and suggests nothing.
An entry is `{"count": int, "min": int | None, "warned": bool}`; `min` is the reserve to keep after the
replacements of the next weeks.
"""

from __future__ import annotations

from collections.abc import Iterable, Mapping
from typing import Any

STOCK_MAX = 9999
# A change dated back further was taken from an older stock (catching up history): nothing is deducted
DEDUCT_WITHIN = 7 * 86400


def clean(raw: Any) -> dict[str, dict[str, Any]]:
    """The stock as read from the store: broken entries dropped."""
    result: dict[str, dict[str, Any]] = {}
    if not isinstance(raw, dict):
        return result
    for kind, entry in raw.items():
        if not isinstance(kind, str) or not kind or not isinstance(entry, dict):
            continue
        count = entry.get("count")
        low = entry.get("min")
        if not isinstance(count, int) or isinstance(count, bool):
            continue
        result[kind] = {
            "count": max(0, min(STOCK_MAX, count)),
            "min": low if isinstance(low, int) and not isinstance(low, bool) and low > 0 else None,
            "warned": bool(entry.get("warned")),
        }
    return result


def totals(pairs: Iterable[tuple[str, int]]) -> dict[str, int]:
    """(type, count) pairs summed per type."""
    result: dict[str, int] = {}
    for kind, count in pairs:
        result[kind] = result.get(kind, 0) + count
    return result


def to_buy(entry: Mapping[str, Any], need: int) -> int:
    """How many to buy so the stock covers the coming changes and still keeps the reserve."""
    return max(0, need + (entry.get("min") or 0) - int(entry["count"]))


def shopping(stock: Mapping[str, Mapping[str, Any]], need: Mapping[str, int]) -> dict[str, int]:
    """Buying list per type: tracked types only what is missing, untracked ones everything needed."""
    result: dict[str, int] = {}
    for kind in set(need) | set(stock):
        entry = stock.get(kind)
        amount = to_buy(entry, need.get(kind, 0)) if entry is not None else need.get(kind, 0)
        if amount > 0:
            result[kind] = amount
    return result


def sorted_items(amounts: Mapping[str, int]) -> list[tuple[str, int]]:
    return sorted(amounts.items(), key=lambda kv: (-kv[1], kv[0]))


def text(amounts: Mapping[str, int]) -> str:
    """„3× CR2032, 2× AAA“."""
    return ", ".join(f"{count}× {kind}" for kind, count in sorted_items(amounts))
