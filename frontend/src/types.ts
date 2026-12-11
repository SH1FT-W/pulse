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
  /** Genau 12 Fenster je Kalendertag (Fensterlänge = Tageslänge / 12); Tag i = strip[12i : 12i + 12] */
  strip: (number | null)[];
  zigbee: boolean;
  exact: boolean;
  /** Beginn der Stille nach der Ausreißer-Regel (letzte regelmäßige Meldung, 1.1) */
  silence_start?: number | null;
  /** Vereinzelte Meldungen seit `silence_start` (0 = echte Stille) */
  strays?: number;
  /** Cloud-Gerät (Takt = Abfragetakt der Cloud) */
  cloud?: boolean;
  /** Funkt (Z2M-Health-Zähler steigt), schickt aber keine Werte */
  radio_only?: boolean;
  /** Höchstens 3, nur ohne gesetzten Partner */
  partner_suggestions?: PartnerSuggestion[];
}

/** Was „läuft“ heißt: ein Zustand („on“) oder eine Zahl über einer Schwelle (Leistung). */
export type RunMode = 'state' | 'above';

/** Eine überwachte Arbeit – die zweite Kategorie neben den Batteriegeräten (`health.py`). */
export interface HealthLoad {
  id: string;
  device_id: string;
  entity_id: string;
  name: string;
  /** Selbst vergebener Name (sonst der der Entität) */
  own_name: string | null;
  mode: RunMode;
  active: string | null;
  threshold: number | null;
  status: Status;
  reason: string;
  reason_key: string | null;
  ignored: boolean;
  /** Die beobachtete Entität gibt es nicht mehr */
  missing: boolean;
  running_since: number | null;
  problem_since: number | null;
  snooze_until: number | null;
  /** Lebenslauf seit dem letzten „gewartet“: Starts und Sekunden */
  runs_total: number;
  seconds_total: number;
  serviced: number[];
  created: number | null;
  /** Die letzten Läufe als [Beginn, Dauer] – das Panel zeichnet sie als Balken */
  recent_runs: [number, number][];
  /** Zahlen aus `cycles.summary` */
  runs: number;
  /** Wie lange ein Lauf normalerweise dauert (Sekunden) */
  typical: number | null;
  /** … und in den letzten drei Tagen */
  recent: number | null;
  longest: number | null;
  spread: number | null;
  /** Üblicher Abstand zwischen zwei Läufen (Sekunden) */
  every: number | null;
  per_day: number | null;
  runs_day: number;
  seconds_day: number;
  last: number | null;
  last_duration: number | null;
}

/** Eine Entität, auf die sich eine Arbeit legen lässt (`pulse/health_candidates`). */
export interface RunChoice {
  entity_id: string;
  name: string;
  state: string | null;
  unit: string | null;
  mode: RunMode;
  watched: boolean;
}

export interface RunCandidate {
  id: string;
  name: string;
  area: string | null;
  manufacturer: string | null;
  model: string | null;
  entities: RunChoice[];
}

export interface Settings {
  targets: string[] | null;
  levels: { failed: Level; check: Level; battery: Level; health?: Level };
  summary_time: string;
  quiet: { enabled: boolean; start: string; end: string };
  critical_alerts: boolean;
  arrive_home: { enabled: boolean; persons: string[] };
  recovered: boolean;
  /** Important device unreachable: "Prüfen" (check) after this many minutes (2, 5, 10 or 20) */
  important_unreachable_minutes?: number;
  z2m_base: string;
  /** Beta: also watch mains-powered devices */
  mains_beta?: boolean;
  /** Beta: watch what devices *do* (run times) – the second category */
  health_beta?: boolean;
  /** Device IDs added by hand (changed only through `pulse/manual_device`) */
  manual_devices?: string[];
  /** Own notification texts; null = Pulse's sentence (`template_defaults`) */
  templates?: Partial<Record<TemplateKey, string | null>>;
}

export type TemplateKind = 'failed' | 'check' | 'battery' | 'recovered';
export type TemplateKey = `${TemplateKind}_${'title' | 'message'}`;

export interface Snapshot {
  loaded?: true;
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
  persons: string[];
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
  /** Zweite Kategorie: überwachte Arbeit (leer, solange die Beta aus ist) */
  health?: {
    enabled: boolean;
    bootstrapped: boolean;
    max: number;
    problems: number;
    loads: HealthLoad[];
  };
  battery_types: string[];
  chemistries: string[];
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
