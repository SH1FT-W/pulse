/** Was der Server über `pulse/subscribe` schickt (siehe monitor.py → snapshot()). */

export type Status = 'ok' | 'learning' | 'watch' | 'check' | 'failed';
export type Level = 'now' | 'daily' | 'off';

export interface Battery {
  level: number | null;
  /** Nur ein Warn-Sensor („Batterie schwach“ an/aus) – `low` ist sein Zustand */
  flag: boolean;
  low: boolean;
  /** in mV (der Server rechnet V → mV um) */
  voltage: number | null;
  type: string | null;
  count: number | null;
  chemistry: string | null;
  trusted: boolean;
  replaced: number[];
  entity: string | null;
  /** Laufzeit-Vorhersage (1.1); null/fehlend = keine möglich */
  forecast?: Forecast | null;
  /** Warum keine Vorhersage (nur wenn forecast null und das Gerät Prozent meldet) */
  forecast_reason?: ForecastReason | null;
  /** Batterie-Entität seit … dauerhaft nicht verfügbar, der Rest meldet (Grund `battery_missing`) */
  missing_since?: number | null;
  /** Gerät meldet „schwach“, der Prozentwert widerspricht */
  flag_conflict?: boolean;
}

export interface BatteryChoice {
  entity_id: string;
  name: string;
  /** Chosen earlier, no longer offered (removed): shown so "None" can be picked */
  gone?: boolean;
}

export interface Forecast {
  days_min: number;
  days_max: number;
  /** Mitte des Bereichs (Zeitstempel) */
  until: number;
  /** Verbrauch in Prozentpunkten je Woche */
  rate_per_week: number;
  threshold: number;
}

export type ForecastReason = 'too_short' | 'flat' | 'coarse' | 'untrusted' | 'noisy';

export interface PartnerSuggestion {
  id: string;
  name: string;
  /** 0..1 */
  score: number;
  /** gemeinsame Ereignisse */
  together: number;
}

export interface DueBattery {
  id: string;
  name: string;
  type: string | null;
  count: number | null;
  until: number | null;
}

export interface CloudOutage {
  /** Display name of the integration (the server resolves it, e.g. "myStrom") */
  integration: string;
  count: number;
  since: number | null;
}

export interface Device {
  id: string;
  name: string;
  area: string | null;
  manufacturer: string | null;
  model: string | null;
  integration: string;
  icon: string;
  status: Status;
  reason: string;
  reason_key: string | null;
  critical: boolean;
  critical_auto: boolean;
  critical_manual: boolean | null;
  ignored: boolean;
  /** Set by an HA label (pulse_important / pulse_ignore); the panel switch is locked then */
  label: 'important' | 'ignore' | null;
  /** Beta: mains-powered, no battery (only with the setting `mains_beta`) */
  mains?: boolean;
  /** Added by hand in Settings (watched like a mains device, only whether it is reachable) */
  manual?: boolean;
  /** Added by hand: the sensor chosen as its battery (#9), only shown; it changes nothing else (`mains` stays) */
  battery_entity?: string | null;
  /** Added by hand: the sensors that can be chosen as its battery (voltage or percentage) */
  battery_choices?: BatteryChoice[];
  /** Added by hand: value of the chosen sensor (percent, or voltage in mV); null without a valid choice */
  manual_battery?: { level: number | null; voltage: number | null } | null;
  last_activity: number | null;
  /**
   * Ab hier zählt die Stille: letzte Meldung oder ein späterer manueller Wechsel. Fehlt bei älteren
   * Servern – dann gilt last_activity (siehe silenceStart() in logic.ts).
   */
  silence_from?: number | null;
  typical: number | null;
  samples: number;
  unavailable_since: number | null;
  battery: Battery;
  partner: string | null;
  partner_name: string | null;
  snooze_until: number | null;
  /** The switch or plug that powers it (#16), its name, and since when it is off (null while on) */
  power_switch?: string | null;
  power_switch_name?: string | null;
  powered_off?: number | null;
  /** Carries a seasonal label (#20); since when it is off for the season (null while in use) */
  seasonal?: boolean;
  season_off?: number | null;
  /** Genau 12 Fenster je Kalendertag (Fensterlänge = Tageslänge / 12); Tag i = strip[12i : 12i + 12] */
  strip: (number | null)[];
  /** Windows of `strip` in which its integration vouched for the device, as ranges [from, to) (#32) */
  reached?: [number, number][];
  zigbee: boolean;
  exact: boolean;
  /** Beginn der Stille nach der Ausreißer-Regel (letzte regelmäßige Meldung, 1.1) */
  silence_start?: number | null;
  /** Vereinzelte Meldungen seit `silence_start` (0 = echte Stille) */
  strays?: number;
  /** Cloud-Gerät (Takt = Abfragetakt der Cloud) */
  cloud?: boolean;
  /** What its integration says (the owner can set `cloud` by hand); older servers: missing */
  cloud_auto?: boolean;
  /** "Why?" in the device detail: how many values Pulse listens to, who vouches for it being reachable */
  why?: DeviceWhy;
  /** Funkt (Z2M-Health-Zähler steigt), schickt aber keine Werte */
  radio_only?: boolean;
  /** Höchstens 3, nur ohne gesetzten Partner */
  partner_suggestions?: PartnerSuggestion[];
}

export interface DeviceWhy {
  entities: number;
  /** Name of the integration or sensor that says whether it is reachable; null: none */
  via: string | null;
  /** Reachable right now according to `via`; null without one */
  reachable: boolean | null;
}

export interface Settings {
  targets: string[] | null;
  levels: { failed: Level; check: Level; battery: Level };
  summary_time: string;
  quiet: { enabled: boolean; start: string; end: string };
  critical_alerts: boolean;
  arrive_home: { enabled: boolean; persons: string[] };
  recovered: boolean;
  /** Important device unreachable: "Prüfen" (check) after this many minutes (2, 5, 10 or 20) */
  important_unreachable_minutes?: number;
  often_calm_hours?: number;
  z2m_base: string;
  /** Beta: also watch mains-powered devices */
  mains_beta?: boolean;
  /** Device IDs added by hand (changed only through `pulse/manual_device`) */
  manual_devices?: string[];
  /** Own notification texts; null = Pulse's sentence (`template_defaults`) */
  templates?: Partial<Record<TemplateKey, string | null>>;
  /** HA labels chosen to mean "ignore" or "seasonal" (#20) */
  ignore_labels?: string[];
  seasonal_labels?: string[];
  /** HA area IDs whose devices are all seasonal */
  seasonal_areas?: string[];
  /** Weekly overview as a notification (off by default), on `weekly_day` (0 = Monday) */
  weekly_summary?: boolean;
  weekly_day?: number;
  /** Record a battery change made in Battery Notes in Pulse too (#15) */
  battery_notes_follow?: boolean;
}

/** An HA label, offered for "ignore" and "seasonal" (#20). */
export interface HaLabel {
  id: string;
  name: string;
}

/** An entity that can power a device (#16). */
export interface PowerSwitchChoice {
  entity_id: string;
  name: string;
  area: string | null;
  device: string | null;
}

export type TemplateKind = 'failed' | 'check' | 'battery' | 'recovered';
export type TemplateKey = `${TemplateKind}_${'title' | 'message'}`;

/** Battery stock of one type (#25); untracked types only show what is installed and needed. */
export interface StockRow {
  type: string;
  tracked: boolean;
  count: number | null;
  min: number | null;
  installed: number;
  /** Devices using this type with their number of batteries (#29); older servers: missing */
  devices?: { id: string; count: number }[];
  need: number;
  buy: number | null;
}

export interface Snapshot {
  loaded?: true;
  /** Battery types in use or in stock; older servers: missing */
  stock?: StockRow[];
  /** Pulse paused (maintenance): since, until (null: until resumed); null when not paused */
  pause?: { since: number; until: number | null } | null;
  now: number;
  strip_start: number;
  /** Echte lokale Mitternächte (HA-Zeitzone), strip_days + 1 Einträge; der letzte = Ende von heute */
  day_starts?: number[];
  strip_days: number;
  bucket_hours: number;
  /** Zeiten ohne Daten (Pulse/HA lief nicht) im 7-Tage-Fenster: [von, bis] in Sekunden */
  no_data?: [number, number][];
  language: string;
  bootstrapped: boolean;
  devices: Device[];
  summary: {
    total: number;
    problems: number;
    /** Problems with a postponed reminder, not in `problems` (#18); missing on older servers */
    postponed?: number;
    /** Watched battery devices with a note in Battery Notes (#15) */
    battery_notes?: number;
    watch: number;
    learning: number;
    next_battery: string | null;
    low_batteries?: string[];
    /** Fällig in den nächsten 8 Wochen (Vorhersage + schwach) */
    due_batteries?: DueBattery[];
    cloud_outages?: CloudOutage[];
  };
  settings: Settings;
  targets: string[];
  /** Recipients while nobody has picked any: the phones */
  default_targets?: string[];
  persons: string[];
  /** Devices whose integration says by itself whether they are reachable (ZHA, Matter): nothing to switch on */
  builtin?: Record<string, number>;
  z2m: {
    present: boolean;
    last_seen: boolean;
    availability: boolean;
    version: string | null;
    devices: number;
    requested_at: number | null;
    /** Health-Prüfung in Zigbee2MQTT aktiv (Zähler kommen an) */
    health?: boolean;
    health_requested_at?: number | null;
  };
  battery_types: string[];
  chemistries: string[];
  /** HA labels (#20); missing on older servers */
  labels?: HaLabel[];
  /** HA areas, for "seasonal" per area; missing on older servers */
  areas?: HaLabel[];
  /** Pulse's own notification sentences as templates, in the language of the notifications */
  template_defaults?: Record<TemplateKey, string>;
  template_vars?: string[];
}

/** Antwort, solange der Pulse-Eintrag nicht geladen ist (z. B. beim Neuladen der Integration). */
export interface NotLoaded {
  loaded: false;
  battery_types: string[];
  chemistries: string[];
}

export type SnapshotMessage = Snapshot | NotLoaded;

/** A device that can be added by hand (`pulse/manual_candidates`). */
export interface ManualCandidate {
  id: string;
  name: string;
  area: string | null;
  manufacturer: string | null;
  model: string | null;
  integration: string;
  integration_name: string;
  icon: string;
}
