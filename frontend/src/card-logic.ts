/** Dashboard card (custom:pulse-card): config, labels and layout as pure functions (tested). */
import { type CardKey, ct } from './card-strings';

export type CardVariant = 'tile' | 'overview' | 'batteries';
export const VARIANTS: readonly CardVariant[] = ['tile', 'overview', 'batteries'];

export interface CardConfig {
  type: string;
  variant: CardVariant;
  area_id?: string;
  rows: number;
  show_watch: boolean;
}

export type DayMark = 'on' | 'off' | 'silent' | 'none';

export interface CardDevice {
  id: string;
  name: string;
  area: string | null;
  icon: string | null;
  status: string;
  reason_key: string | null;
  reason: string;
  silence_start: number | null;
  battery: number | null;
  days: DayMark[];
}

export interface CardBattery {
  id: string;
  name: string;
  level: number | null;
  until: number;
  type: string | null;
  count: number | null;
}

export interface CardPayload {
  loaded: boolean;
  now?: number;
  bootstrapped?: boolean;
  summary?: {
    total: number;
    ok: number;
    problems: number;
    watch: number;
    postponed: number;
    learning: number;
  };
  devices?: CardDevice[];
  more?: number;
  batteries?: CardBattery[];
  batteries_due_now?: number;
  shopping?: { type: string; count: number }[];
  last_replaced?: { id: string; name: string; at: number } | null;
}

const MAX_ROWS = 10;
const DEFAULT_ROWS = 5;
const DAY = 86400;

function isVariant(value: unknown): value is CardVariant {
  return typeof value === 'string' && VARIANTS.some((v) => v === value);
}

/** Whatever the YAML says, a usable config (unknown variant → overview, rows 1–10). */
export function normalizeConfig(raw: unknown): CardConfig {
  const source = Object(raw);
  const variant = Reflect.get(source, 'variant');
  const area = Reflect.get(source, 'area_id');
  const rows = Number(Reflect.get(source, 'rows'));
  const watch = Reflect.get(source, 'show_watch');
  return {
    type: 'custom:pulse-card',
    variant: isVariant(variant) ? variant : 'overview',
    ...(typeof area === 'string' && area ? { area_id: area } : {}),
    rows: Number.isFinite(rows) && rows >= 1 ? Math.min(MAX_ROWS, Math.round(rows)) : DEFAULT_ROWS,
    show_watch: watch !== false,
  };
}

/** The websocket subscription for a config: same message → no new subscription. */
export function cardMessage(
  config: CardConfig,
  language: string
): Record<string, unknown> & {
  type: string;
} {
  return {
    type: 'pulse/card',
    language,
    limit: config.variant === 'tile' ? 3 : config.rows,
    ...(config.area_id ? { area_id: config.area_id } : {}),
  };
}

/** "12 minutes", "5 hours", "4 days", rounded like the panel and the server. */
export function cardSpan(language: string, seconds: number): string {
  const s = Math.max(0, seconds);
  if (Math.round(s / 60) < 60)
    return ct(language, 'span_minutes', { n: Math.max(1, Math.round(s / 60)) });
  if (Math.round(s / 3600) < 48) {
    const h = Math.round(s / 3600);
    return h <= 1 ? ct(language, 'span_hour') : ct(language, 'span_hours', { n: h });
  }
  const d = Math.round(s / DAY);
  return d <= 1 ? ct(language, 'span_day') : ct(language, 'span_days', { n: d });
}

const STATUS_KEYS: Record<string, CardKey> = {
  failed: 'status_failed',
  check: 'status_check',
  watch: 'status_watch',
  learning: 'status_learning',
};

/** What a device row says on the right: silent since, a battery level or the status word. */
export function deviceLabel(device: CardDevice, now: number, language: string): string {
  if (device.silence_start !== null && (device.status === 'failed' || device.status === 'check'))
    return ct(language, 'flag_silent', { span: cardSpan(language, now - device.silence_start) });
  if (device.battery !== null && (device.reason_key ?? '').startsWith('battery'))
    return ct(language, 'status_battery', { level: Math.round(device.battery) });
  const key = STATUS_KEYS[device.status];
  return key ? ct(language, key) : device.reason;
}

/** "now", "tomorrow", "~ 5 days", "~ 3 weeks", "~ 2 months" until a battery is due. */
export function dueLabel(until: number, now: number, language: string): string {
  const days = (until - now) / DAY;
  if (days < 0.5) return ct(language, 'card_due_now');
  if (days < 1.5) return ct(language, 'card_due_tomorrow');
  if (days < 14) return ct(language, 'card_due_days', { n: Math.round(days) });
  if (days < 60) return ct(language, 'card_due_weeks', { n: Math.round(days / 7) });
  return ct(language, 'card_due_months', { n: Math.round(days / 30) });
}

export function agoLabel(at: number, now: number, language: string): string {
  const days = Math.floor((now - at) / DAY);
  if (days <= 0) return ct(language, 'today');
  if (days === 1) return ct(language, 'day_ago');
  return ct(language, 'days_ago', { n: days });
}

/** The big two lines of the overview, like the panel's headline. */
export function headline(payload: CardPayload, language: string): [string, string, boolean] {
  const summary = payload.summary;
  const problems = summary?.problems ?? 0;
  if (problems === 1) return [ct(language, 'hero_need1_one'), ct(language, 'hero_need_one'), true];
  if (problems > 1)
    return [ct(language, 'hero_need1', { count: problems }), ct(language, 'hero_need'), true];
  if (summary && summary.total > 0 && summary.learning === summary.total)
    return [ct(language, 'hero_learn1'), ct(language, 'hero_learn2'), false];
  return [ct(language, 'card_all_ok'), '', false];
}

export function visibleRows(payload: CardPayload, config: CardConfig): CardDevice[] {
  return (payload.devices ?? [])
    .filter((d) => config.show_watch || d.status !== 'watch')
    .slice(0, config.rows);
}

/** Devices that need you but do not fit, plus those cut by the server. */
export function hiddenCount(payload: CardPayload, config: CardConfig): number {
  const all = (payload.devices ?? []).filter((d) => config.show_watch || d.status !== 'watch');
  return Math.max(0, all.length - config.rows) + (payload.more ?? 0);
}

/** "Flurtür, Bad and 1 more" for the tile. */
export function tileNames(payload: CardPayload, language: string): string {
  const names = (payload.devices ?? []).filter((d) => d.status !== 'watch').map((d) => d.name);
  const problems = payload.summary?.problems ?? names.length;
  const shown = names.slice(0, 2).join(', ');
  const rest = problems - Math.min(2, names.length);
  return rest > 0 ? `${shown} ${ct(language, 'card_and_more', { n: rest })}` : shown;
}

export function gridOptions(config: CardConfig): Record<string, number> {
  return config.variant === 'tile'
    ? { columns: 6, rows: 2, min_columns: 6, min_rows: 2 }
    : { columns: 12, min_columns: 6 };
}

export function cardSize(config: CardConfig): number {
  if (config.variant === 'tile') return 2;
  return 3 + config.rows;
}

/** "Batteries are fine", "1 running low", "3 running low". */
export function batteryState(low: number, language: string): string {
  if (low <= 0) return ct(language, 'card_bat_ok');
  return low === 1 ? ct(language, 'card_bat_low_one') : ct(language, 'card_bat_low', { n: low });
}

/** Footer of the overview: "Batteries: 2 running low", or only "Batteries are fine". */
export function batteryFooter(low: number, language: string): string {
  return low <= 0
    ? ct(language, 'card_bat_ok')
    : `${ct(language, 'batteries')}: ${batteryState(low, language)}`;
}
