"""Battery knowledge: types of known models and status thresholds, without Home Assistant."""

from __future__ import annotations

from dataclasses import dataclass

NIMH = "nimh"
ALKALINE = "alkaline"
LITHIUM = "lithium"
# A rechargeable battery that is part of the device (#29): charged in the device, never bought or changed
BUILTIN = "builtin"
# No battery in it (#27): a device that could run on batteries but is powered by USB or a wall adapter. Its battery
# entities stay, without a value or with a made-up one; Pulse watches the device and expects nothing from them.
NONE = "none"
CHEMISTRIES = (NIMH, ALKALINE, LITHIUM, BUILTIN, NONE)

BATTERY_TYPES = (
    "AAA",
    "AA",
    "CR2032",
    "CR2025",
    "CR2016",
    "CR2430",
    "CR2450",
    "CR2477",
    "CR1632",
    "CR123A",
    "CR2",
    "9V",
    "LR44",
)


@dataclass(frozen=True)
class BatteryInfo:
    type: str
    count: int
    chemistry: str | None = None

    @property
    def stocked(self) -> bool:
        """Bought and used up: rechargeables are charged instead and stay out of stock and shopping list (#29)."""
        return self.chemistry not in (NIMH, BUILTIN)


def battery_label(info: BatteryInfo | None) -> str | None:
    """What to buy, as in notifications: "CR2032" or "2× AAA"; None when unknown, built in or none."""
    if info is None:
        return None
    return info.type if info.count <= 1 else f"{info.count}× {info.type}"


# Nur Modelle, deren Batterie sicher bekannt ist. Schlüssel: Hersteller-Teil, Modell-Teil (klein geschrieben).
# IKEA liefert diese Sensoren für die LADDA-Akkus (NiMH) aus.
LIBRARY: tuple[tuple[str, str, BatteryInfo], ...] = (
    ("ikea", "parasoll", BatteryInfo("AAA", 1, NIMH)),
    ("ikea", "badring", BatteryInfo("AAA", 1, NIMH)),
    ("ikea", "vallhorn", BatteryInfo("AAA", 3, NIMH)),
    ("eve", "eve motion", BatteryInfo("AA", 2, ALKALINE)),
)


def lookup(manufacturer: str | None, model: str | None) -> BatteryInfo | None:
    maker = (manufacturer or "").lower()
    name = (model or "").lower()
    for maker_part, model_part, info in LIBRARY:
        if maker_part in maker and model_part in name:
            return info
        # Matter-Geräte melden den Hersteller manchmal nur im Modellnamen
        if not maker and model_part in name:
            return info
    return None


def level_trusted(chemistry: str | None) -> bool:
    """NiMH hält die Spannung bis kurz vor leer – der Prozentwert sagt dann nichts."""
    return chemistry != NIMH


def shopping_list(items: list[BatteryInfo]) -> str:
    """„2× AAA, 1× CR2032“ – gleiche Typen zusammengezählt."""
    totals: dict[str, int] = {}
    for info in items:
        totals[info.type] = totals.get(info.type, 0) + info.count
    return ", ".join(f"{count}× {kind}" for kind, count in sorted(totals.items(), key=lambda kv: (-kv[1], kv[0])))


# Schwellen der Statuslogik – Übersicht, Mitteilung und Status sagen dasselbe
LEVEL_LOW = 10  # Prüfen
LEVEL_SOON = 20  # Beobachten / „bald fällig“
