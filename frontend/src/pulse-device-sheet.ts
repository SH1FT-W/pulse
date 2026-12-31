import { css, html, LitElement, nothing, type PropertyValues } from 'lit';
import { defineOnce, dropdownValue, navigateTo } from './ha';
import {
  ago,
  axisColumns,
  batteryFirst,
  criticalChange,
  dayLabels,
  detailHeadline,
  detailText,
  deviceNoData,
  forecastText,
  formatDate,
  formatVoltage,
  formatWhen,
  gapFractions,
  HEARTBEAT_RANGES,
  type HeartbeatData,
  type HeartbeatRange,
  heartbeatSilence,
  manualBatteryText,
  memoize,
  needsAction,
  parseHeartbeat,
  parseTimes,
  partnerLine,
  partnerOptions,
  partnerSuggestions,
  reachedRanges,
  rhythmTone,
  SNOOZE_CHOICES,
  shortDate,
  silentIndex,
  snoozeChoice,
  type TimeFormat,
  thinLabels,
  tone,
  whyLines,
} from './logic';
import type { Choice } from './pulse-picker';
import { type StringKey, t } from './strings';
import { puls, shared, tokens } from './styles';
import type { Device } from './types';
import './pulse-heartbeat';
import './pulse-picker';
import './pulse-rhythm';
import './pulse-sheet';

/** Length of the settings open animation (matches the CSS transition). */
const SETTINGS_ANIMATION_MS = 260;

const RANGE_KEY = 'pulse.heartbeatDays';

/** The chosen period, remembered per browser; anything unknown means seven days. */
function storedRange(): HeartbeatRange {
  try {
    const stored = Number(window.localStorage.getItem(RANGE_KEY));
    return HEARTBEAT_RANGES.find((n) => n === stored) ?? 7;
  } catch {
    return 7;
  }
}

/** Color of the silence in the calendar: orange when watching, otherwise red. */
function silenceTone(device: Device): 'warn' | 'crit' {
  return tone(device.status) === 'warn' ? 'warn' : 'crit';
}

/** Strokes in the calendar: problem devices neutral (color only on the silence), ignored ones gray. */
function heartbeatTone(device: Device): 'ok' | 'neutral' | 'muted' {
  if (device.ignored) return 'muted';
  return tone(device.status) === 'ok' ? 'ok' : 'neutral';
}

/** Batteries per device, as the server accepts them (1–12). */
const COUNT_OPTIONS: Choice[] = Array.from({ length: 12 }, (_, i) => ({
  value: String(i + 1),
  label: String(i + 1),
}));

const CHEM_KEYS: Record<string, StringKey> = {
  nimh: 'chem_nimh',
  alkaline: 'chem_alkaline',
  lithium: 'chem_lithium',
  builtin: 'chem_builtin',
  none: 'chem_none',
};

/**
 * Device detail "Puls": large headline ("Still seit 4 Tagen.", silent for 4 days), the coloured rhythm bar of
 * the device list (#35), heartbeat calendar (one stroke per report, 7 or 14 days, times per day), comparison with the partner
 * device, battery figures; the settings sit collapsed below.
 */
export class PulseDeviceSheet extends LitElement {
  static properties = {
    device: { attribute: false },
    devices: { attribute: false },
    language: { type: String },
    now: { type: Number },
    stripStart: { type: Number },
    stripDays: { type: Number },
    dayStarts: { attribute: false },
    timeZone: { attribute: false },
    timeFormat: { attribute: false },
    bucketHours: { type: Number },
    fetchHeartbeat: { attribute: false },
    fetchTimes: { attribute: false },
    beat: { state: true },
    range: { state: true },
    timesDay: { state: true },
    times: { state: true },
    timesError: { state: true },
    batteryTypes: { attribute: false },
    chemistries: { attribute: false },
    noData: { attribute: false },
    open: { type: Boolean },
    readonly: { type: Boolean },
    settingsOpen: { state: true },
    beatError: { state: true },
    allChanges: { state: true },
  };

  declare device: Device | null;
  declare devices: Device[];
  declare language: string;
  declare now: number;
  declare stripStart: number;
  declare stripDays: number;
  /** Real day boundaries (for the axis, until the calendar is loaded) */
  declare dayStarts: number[];
  /** Home Assistant time zone (already validated) */
  declare timeZone: string | undefined;
  declare timeFormat: TimeFormat;
  declare bucketHours: number;
  /** Fetches the heartbeat calendar (`pulse/heartbeat`), from the panel, which holds the connection */
  declare fetchHeartbeat: ((ids: string[], days: number) => Promise<unknown>) | null;
  /** Fetches the report times of one day (`pulse/report_times`) */
  declare fetchTimes: ((id: string, dayStart: number) => Promise<unknown>) | null;
  /** Days in the calendar; stays that way when switching devices */
  declare range: HeartbeatRange;
  /** Start of the day whose report times are open, otherwise null */
  declare timesDay: number | null;
  declare times: { times: number[]; mergeSeconds: number } | null;
  declare timesError: boolean;
  declare beat: HeartbeatData | null;
  declare batteryTypes: string[];
  declare chemistries: string[];
  /** Times without data from the snapshot (until the calendar is loaded) */
  declare noData: [number, number][];
  declare open: boolean;
  /** Non-admin: everything readable, nothing changeable */
  declare readonly: boolean;
  /** Settings expanded; stays that way when switching devices */
  declare settingsOpen: boolean;
  /** Heartbeat could not be loaded → notice + "Neu laden" (reload) */
  declare beatError: boolean;
  /** Battery changes: all of them listed, not only the last three */
  declare allChanges: boolean;

  constructor() {
    super();
    this.device = null;
    this.devices = [];
    this.language = 'en';
    this.now = 0;
    this.stripStart = 0;
    this.stripDays = 7;
    this.dayStarts = [];
    this.timeZone = undefined;
    this.timeFormat = undefined;
    this.bucketHours = 2;
    this.fetchHeartbeat = null;
    this.fetchTimes = null;
    this.range = storedRange();
    this.timesDay = null;
    this.times = null;
    this.timesError = false;
    this.beat = null;
    this.batteryTypes = [];
    this.chemistries = [];
    this.noData = [];
    this.open = false;
    this.readonly = false;
    this.settingsOpen = false;
    this.beatError = false;
    this.allChanges = false;
  }

  private readonly gapsOf = memoize(gapFractions);
  private changesFor = '';

  /** What changes the calendar: device, last report, day. Refetch only then. */
  private beatKey = '';

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('device') && this.device && this.device.id !== this.changesFor) {
      // Another device: its battery changes start with the last three again
      this.changesFor = this.device.id;
      this.allChanges = false;
      this.timesDay = null;
    }
    if (
      !changed.has('device') &&
      !changed.has('open') &&
      !changed.has('stripStart') &&
      !changed.has('range')
    )
      return;
    const d = this.device;
    if (!this.open || !d) {
      this.beatKey = '';
      this.timesDay = null;
      return;
    }
    const key = `${d.id}|${d.last_activity ?? ''}|${this.dayStarts[0] ?? this.stripStart}|${this.range}`;
    if (key === this.beatKey) return;
    if (!this.beat || !(d.id in this.beat.devices) || this.beat.days !== this.range)
      this.beat = null;
    this.beatKey = key;
    this.beatError = false;
    void this.loadBeat(d.id, key);
  }

  private async loadBeat(id: string, key: string): Promise<void> {
    if (!this.fetchHeartbeat) return;
    let data: HeartbeatData | null = null;
    try {
      data = parseHeartbeat(await this.fetchHeartbeat([id], this.range));
    } catch {
      data = null;
    }
    if (key !== this.beatKey) return;
    if (data) {
      this.beat = data;
      // A new report, midnight or a shorter period: the open day follows or closes
      if (this.timesDay !== null) {
        if (data.dayStarts.slice(0, -1).includes(this.timesDay))
          void this.loadTimes(id, this.timesDay);
        else this.timesDay = null;
      }
    }
    // If the old calendar stays, it is enough; otherwise a notice with "Neu laden" (reload)
    else if (!this.beat) this.beatError = true;
  }

  private async loadTimes(id: string, day: number): Promise<void> {
    if (!this.fetchTimes) return;
    let data: ReturnType<typeof parseTimes> = null;
    try {
      data = parseTimes(await this.fetchTimes(id, day));
    } catch {
      data = null;
    }
    if (this.device?.id !== id || this.timesDay !== day) return;
    if (data) this.times = data;
    this.timesError = !data && !this.times;
  }

  private pickRange(days: HeartbeatRange): void {
    this.range = days;
    try {
      window.localStorage.setItem(RANGE_KEY, String(days));
    } catch {
      // Storage blocked: the choice lasts until the page is reloaded
    }
  }

  private showTimes(id: string, day: number | null): void {
    if (day === this.timesDay) return;
    this.timesDay = day;
    this.times = null;
    this.timesError = false;
    if (day !== null) void this.loadTimes(id, day);
  }

  private reloadBeat(id: string): void {
    this.beatError = false;
    void this.loadBeat(id, this.beatKey);
  }

  private fire(name: string, detail: object): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  private change(changes: Record<string, string | number | boolean | null>): void {
    if (this.device) this.fire('device-change', { id: this.device.id, changes });
  }

  private picker(
    label: string,
    value: string,
    options: Choice[],
    onPick: (value: string) => void,
    hint?: string
  ) {
    if (this.readonly) {
      const chosen = options.find((o) => o.value === value)?.label ?? value;
      return html`<div class="row">
        <span class="label">${label}${hint ? html`<small>${hint}</small>` : nothing}</span>
        <span class="value">${chosen}</span>
      </div>`;
    }
    return html`<div class="row">
      <span class="label">${label}${hint ? html`<small>${hint}</small>` : nothing}</span>
      <pulse-picker
        .language=${this.language}
        .label=${label}
        .value=${value}
        .options=${options}
        searchable
        @change=${(e: CustomEvent<{ value: string }>) => onPick(e.detail.value)}
      ></pulse-picker>
    </div>`;
  }

  /** The whole row toggles (≥ 44 px target); the switch only shows the state. */
  private switchRow(
    label: string,
    hint: string,
    checked: boolean,
    onToggle: (on: boolean) => void,
    locked?: string
  ) {
    // locked: set by an HA label – shown like read-only, with where it comes from
    if (this.readonly || locked)
      return html`<div class="row">
        <span class="label">${label}<small>${locked ?? hint}</small></span>
        <span class="value">${t(this.language, checked ? 'on' : 'off')}</span>
      </div>`;
    return html`<div
      class="row tappable"
      role="switch"
      tabindex="0"
      aria-checked=${checked ? 'true' : 'false'}
      @click=${() => onToggle(!checked)}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle(!checked);
        }
      }}
    >
      <span class="label">${label}<small>${hint}</small></span>
      <ha-switch tabindex="-1" aria-hidden="true" .checked=${checked}></ha-switch>
    </div>`;
  }

  private onLater(d: Device, event: Event): void {
    const value = dropdownValue(event);
    if (snoozeChoice(value)) this.fire('later', { id: d.id, choice: value });
  }

  private renderBody(d: Device) {
    const lang = this.language;
    const b = d.battery;
    const snoozed = d.snooze_until !== null && d.snooze_until > this.now;
    const level = b.flag
      ? t(lang, b.low ? 'battery_flag_low' : 'battery_flag_ok')
      : b.level === null
        ? t(lang, 'unknown')
        : t(lang, 'unit_percent', { value: Math.round(b.level) });
    const typeText = b.type
      ? (b.count ?? 1) > 1
        ? t(lang, 'battery_count_type', { count: b.count ?? 1, type: b.type })
        : b.type
      : t(lang, b.chemistry === 'builtin' ? 'stat_builtin' : 'unknown');
    const zone = this.timeZone;
    const head = detailHeadline(lang, d, this.now);
    const partner = d.partner ? (this.devices.find((p) => p.id === d.partner) ?? null) : null;
    const lastChange = b.replaced.at(-1);
    const beat = this.beat;
    const bins = beat?.devices[d.id] ?? null;
    const noData = beat ? deviceNoData(beat, d.id) : this.noData;
    const gaps = this.gapsOf(noData, this.dayStarts);
    const days = Math.max(1, this.dayStarts.length - 1);
    // 14 days: the bar above the calendar covers the same days; until they are loaded it shows its seven
    const long = beat && beat.days !== days && beat.strips[d.id] ? beat : null;
    const barStarts = long?.dayStarts ?? this.dayStarts;
    // Colour only while the device is fine, as in the bar (reachedRanges)
    const reached = rhythmTone(d) === 'ok' ? (beat?.reached[d.id] ?? []) : [];
    const longBar = (from: HeartbeatData) =>
      html`<pulse-rhythm .buckets=${from.strips[d.id] ?? []} tone=${rhythmTone(d)} ?learning=${d.status === 'learning' && !d.ignored} .reached=${reached} .gaps=${gapFractions(noData, from.dayStarts)} .days=${from.days} .silentFrom=${silentIndex(d, from.dayStarts)}></pulse-rhythm>`;
    const rhythm = (x: Device) =>
      html`<pulse-rhythm .buckets=${x.strip} tone=${rhythmTone(x)} ?learning=${x.status === 'learning' && !x.ignored} .reached=${reachedRanges(x)} .gaps=${gaps} .days=${days} .silentFrom=${silentIndex(x, this.dayStarts)}></pulse-rhythm>`;
    const pairLine = partner ? partnerLine(lang, d, partner) : '';
    const meta = [d.area, d.model].filter(Boolean).join(' · ');
    // "Akku-Prozent sagt zu wenig" (percentage says too little) is already under the value (Akku · ungenau); not twice
    const forecast = forecastText(
      lang,
      b.forecast,
      b.forecast_reason === 'untrusted' && !b.trusted ? null : b.forecast_reason
    );
    const replaceButton = (primary: boolean) =>
      html`<button class=${primary ? 'pbtn primary' : 'pbtn'} type="button" @click=${() => this.fire('replaced', { id: d.id })}>
        <ha-icon icon="mdi:battery-sync-outline"></ha-icon>${t(lang, 'replaced')}
      </button>`;
    const laterButton = (primary: boolean) =>
      snoozed && d.snooze_until !== null
        ? html`<span class="snoozed">
            <span class="muted small">${t(lang, 'snoozed_until', { when: formatWhen(lang, d.snooze_until, this.now, zone, this.timeFormat) })}</span>
            <button class="pbtn" type="button" @click=${() => this.fire('snooze-cancel', { id: d.id })}>${t(lang, 'snooze_cancel')}</button>
          </span>`
        : html`<ha-dropdown placement="bottom-start" @wa-select=${(e: Event) => this.onLater(d, e)}>
            <button slot="trigger" class=${primary ? 'pbtn primary' : 'pbtn'} type="button">
              <ha-icon icon="mdi:bell-sleep-outline"></ha-icon>${t(lang, 'later')}
            </button>
            ${SNOOZE_CHOICES.map((c) => html`<ha-dropdown-item value=${c.value}>${t(lang, c.value)}</ha-dropdown-item>`)}
          </ha-dropdown>`;
    // Battery reason: "Batterie gewechselt" (battery changed) first; otherwise remind is the sensible main action
    const battery = batteryFirst(d);
    const mains = d.mains === true;
    const manualText = manualBatteryText(lang, d);
    return html`
      <header class="hero">
        ${
          meta || d.cloud || mains
            ? html`<p class="dname"><ha-icon .icon=${d.icon}></ha-icon><span>${meta}</span>${
                d.cloud
                  ? html`<span class="chip-cloud"><ha-icon icon="mdi:cloud-outline"></ha-icon>${t(lang, 'cloud_device')}</span>`
                  : nothing
              }${
                d.manual
                  ? html`<span class="chip-cloud"><ha-icon icon="mdi:plus-circle-outline"></ha-icon>${t(lang, 'manual_chip')}</span>`
                  : mains
                    ? html`<span class="chip-cloud"><ha-icon icon="mdi:power-plug-outline"></ha-icon>${t(lang, 'mains_chip')}</span>`
                    : nothing
              }</p>`
            : nothing
        }
        <h3 class=${`dhl ${head.tone === 'accent' ? 'grad' : `t-${head.tone}`}`}>${head.text}</h3>
        <p class="dtx">${detailText(lang, d, this.now, zone, this.timeFormat)}</p>
      </header>

      ${this.readonly ? html`<p class="ro muted small"><ha-icon icon="mdi:lock-outline"></ha-icon>${t(lang, 'read_only')}</p>` : nothing}
      ${
        needsAction(d) && !this.readonly
          ? html`<div class="buttons">
              ${
                mains
                  ? laterButton(!snoozed)
                  : battery
                    ? html`${replaceButton(true)}${laterButton(false)}`
                    : html`${laterButton(!snoozed)}${replaceButton(false)}`
              }
            </div>`
          : nothing
      }

      <section class="cal">
        <div class="hd">
          <span class="cap">${t(lang, 'heartbeat_title')}</span>
          <span class="range" role="group" aria-label=${t(lang, 'heartbeat_range')}>${HEARTBEAT_RANGES.map(
            (n) =>
              html`<button type="button" aria-pressed=${n === this.range ? 'true' : 'false'} @click=${() => this.pickRange(n)}>${t(lang, 'heartbeat_days', { days: n })}</button>`
          )}</span>
          <span class="legend">
            <span>${t(lang, 'heartbeat_legend')}</span>
            ${reached.length ? html`<span>${t(lang, 'heartbeat_reach_legend')}</span>` : nothing}
            ${noData.length ? html`<span class="lg-gap"><i aria-hidden="true"></i>${t(lang, beat?.knownFrom[d.id] === undefined ? 'no_data_legend' : 'heartbeat_hatch_legend')}</span>` : nothing}
          </span>
        </div>
        <div class="bar">
          ${long ? longBar(long) : rhythm(d)}
          <div class="axis mono" aria-hidden="true" style=${`grid-template-columns: ${axisColumns(barStarts)}`}>${thinLabels(dayLabels(lang, barStarts, zone)).map((l) => html`<span>${l}</span>`)}</div>
        </div>
        ${
          bins && beat
            ? html`<pulse-heartbeat
                .bins=${bins}
                .dayStarts=${beat.dayStarts}
                .binMinutes=${beat.binMinutes}
                .timeZone=${zone}
                .now=${this.now}
                .silentSince=${heartbeatSilence(d, bins, beat.dayStarts, beat.binMinutes)}
                .noData=${noData}
                .reached=${reached}
                .selected=${this.timesDay ?? -1}
                @pick-day=${(e: CustomEvent<{ start: number }>) =>
                  this.showTimes(d.id, e.detail.start === this.timesDay ? null : e.detail.start)}
                silence=${silenceTone(d)}
                .language=${lang}
                tone=${heartbeatTone(d)}
              ></pulse-heartbeat>${this.renderTimes(d, beat)}`
            : this.beatError
              ? html`<div class="cal-err">
                  <span class="muted">${t(lang, 'heartbeat_failed')}</span>
                  <button class="pbtn" type="button" @click=${() => this.reloadBeat(d.id)}>${t(lang, 'reload')}</button>
                </div>`
              : html`<div class="cal-wait" style=${`--days: ${this.range}`} aria-hidden="true"></div>`
        }
      </section>

      ${
        partner
          ? html`<section class="pair">
              <span class="cap">${t(lang, 'with_partner')}</span>
              <div class="l"><span>${partner.name}</span>${rhythm(partner)}</div>
              <div class="l"><span>${d.name}</span>${rhythm(d)}</div>
              ${pairLine ? html`<p>${pairLine}</p>` : nothing}
            </section>`
          : nothing
      }

      ${
        mains
          ? html`<p class="fc muted"><ha-icon icon=${d.manual ? 'mdi:plus-circle-outline' : 'mdi:power-plug-outline'}></ha-icon><span>${t(lang, d.manual ? 'manual_note' : 'mains_note')}</span></p>${
              manualText !== null
                ? html`<p class="fc"><ha-icon icon="mdi:battery-outline"></ha-icon><span>${t(lang, 'battery')}: ${manualText}</span></p>`
                : nothing
            }`
          : b.chemistry === 'none'
            ? // No battery in it (#27): nothing to show of one, the device is watched as ever
              html`<p class="fc muted"><ha-icon icon="mdi:power-plug-outline"></ha-icon><span>${t(lang, 'no_battery_note')}</span></p>`
            : html`<section class="stats">
        <div>
          <span>${t(lang, 'battery')}</span>
          <b class=${b.trusted ? '' : 'faint'}>${level}</b>
          ${b.trusted ? nothing : html`<small>${t(lang, 'stat_rechargeable')}</small>`}
        </div>
        <div><span>${t(lang, 'battery_type')}</span><b>${typeText}</b></div>
        <div><span>${t(lang, 'stat_changed')}</span><b>${lastChange !== undefined ? shortDate(lang, lastChange, this.now, zone) : t(lang, 'unknown')}</b></div>
      </section>
      ${forecast ? html`<p class=${b.forecast ? 'fc' : 'fc muted'}><ha-icon icon=${b.forecast ? 'mdi:battery-clock-outline' : 'mdi:battery-unknown'}></ha-icon><span>${forecast}</span></p>` : nothing}`
      }

      ${this.renderSuggestions(d)}

      <div class="list quick">
        ${
          needsAction(d) || this.readonly || mains
            ? nothing
            : html`<button class="row action" type="button" @click=${() => this.fire('replaced', { id: d.id })}>
                <span class="label">${t(lang, 'replaced_now')}</span>
              </button>`
        }
        ${
          this.readonly || mains
            ? nothing
            : html`<button class="row action" type="button" @click=${() => this.fire('batch-open', { mode: 'replaced', ids: [d.id] })}>
                <span class="label">${t(lang, 'replaced_earlier')}</span>
              </button>`
        }
        ${this.switchRow(
          t(lang, 'important'),
          t(lang, 'important_hint'),
          d.critical,
          (on) => this.change({ critical: criticalChange(d, on) }),
          d.label === 'important' ? t(lang, 'label_set', { label: 'pulse_important' }) : undefined
        )}
      </div>

      <details class="more why">
        <summary>
          <span>${t(lang, 'why_title')}</span>
          <ha-icon icon="mdi:chevron-down"></ha-icon>
        </summary>
        <ol class="why-list">
          ${whyLines(lang, d).map((line) => html`<li>${line}</li>`)}
        </ol>
      </details>

      <details class="more" ?open=${this.settingsOpen} @toggle=${this.onSettingsToggle}>
        <summary>
          <span>${t(lang, 'device_settings')}</span>
          <ha-icon icon="mdi:chevron-down"></ha-icon>
        </summary>
        ${this.renderSettings(d)}
      </details>
    `;
  }

  /**
   * Settings opened: the sheet grows with them up to its maximum height; anything beyond that lies below the
   * visible area, so scroll it into view once the opening animation (where supported) is done.
   */
  private onSettingsToggle = (event: Event): void => {
    const el = event.currentTarget;
    if (!(el instanceof HTMLDetailsElement)) return;
    this.settingsOpen = el.open;
    if (!el.open) return;
    const animated = CSS.supports('interpolate-size', 'allow-keywords');
    window.setTimeout(
      () => el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }),
      animated ? SETTINGS_ANIMATION_MS : 0
    );
  };

  /** Partner suggestions from the server (admins only, only without a partner): accept or dismiss. */
  private renderSuggestions(d: Device) {
    const lang = this.language;
    const list = this.readonly ? [] : partnerSuggestions(d);
    if (!list.length) return nothing;
    return html`<section class="suggest">
      <span class="cap">${t(lang, 'partner')}</span>
      ${list.map(
        (p) => html`<div class="sg">
          <span class="sg-t"><b>${t(lang, 'partner_suggest', { name: p.name })}</b><small>${t(lang, 'partner_suggest_why')}</small></span>
          <span class="sg-b">
            <button class="pbtn" type="button" @click=${() => this.fire('partner-dismiss', { id: d.id, partner: p.id })}>${t(lang, 'partner_dismiss')}</button>
            <button class="pbtn primary" type="button" @click=${() => this.change({ partner: p.id })}>${t(lang, 'partner_accept')}</button>
          </span>
        </div>`
      )}
    </section>`;
  }

  /**
   * Device added by hand: which of its sensors to show as its battery (#9). Only shown, it changes nothing else.
   * A choice no longer offered stays in the list, so "None" can be picked.
   */
  private renderBatteryEntity(d: Device) {
    const choices = d.battery_choices ?? [];
    if (!d.manual || !choices.length) return nothing;
    const lang = this.language;
    const options: Choice[] = [
      { value: '', label: t(lang, 'battery_entity_none') },
      ...choices.map((c) => ({
        value: c.entity_id,
        label: c.gone ? t(lang, 'battery_entity_gone', { name: c.name }) : c.name,
      })),
    ];
    const value = manualBatteryText(lang, d);
    return html`<section class="section">
      <h4 class="section-title">${t(lang, 'battery')}</h4>
      <div class="list">
        ${this.picker(t(lang, 'battery_entity'), d.battery_entity ?? '', options, (v) => this.change({ battery_entity: v || null }))}
        ${value !== null ? html`<div class="row"><span class="label">${t(lang, 'battery')}</span><span class="value">${value}</span></div>` : nothing}
      </div>
      <p class="section-foot">${t(lang, 'battery_entity_hint')}</p>
    </section>`;
  }

  private renderBatterySettings(d: Device, typeOptions: Choice[], chemOptions: Choice[]) {
    const lang = this.language;
    const b = d.battery;
    return html`<section class="section">
        <h4 class="section-title">${t(lang, 'battery')}</h4>
        <div class="list">
          ${
            b.chemistry === 'builtin' || b.chemistry === 'none'
              ? nothing // part of the device (#29) or none in it (#27): no type to buy, nothing to count
              : html`${this.picker(t(lang, 'battery_type'), b.type ?? '', typeOptions, (v) => this.change({ battery_type: v || null }))}
                ${this.picker(t(lang, 'battery_count'), String(b.count ?? 1), COUNT_OPTIONS, (v) => this.change({ battery_count: Number(v) }))}`
          }
          ${this.picker(t(lang, 'chemistry'), b.chemistry ?? '', chemOptions, (v) => this.change({ chemistry: v || null }), b.trusted ? undefined : t(lang, 'level_unreliable'))}
          ${b.voltage !== null ? html`<div class="row"><span class="label">${t(lang, 'voltage')}</span><span class="value">${formatVoltage(lang, b.voltage)}</span></div>` : nothing}
        </div>
      </section>

      <section class="section">
        <h4 class="section-title">${t(lang, 'replaced_history')}</h4>
        <div class="list">
          ${
            b.replaced.length
              ? [...b.replaced]
                  .reverse()
                  .slice(0, this.allChanges ? undefined : 3)
                  .map((ts) =>
                    this.readonly
                      ? html`<div class="row"><span class="label">${formatDate(lang, ts, this.timeZone)}</span><span class="value">${ago(lang, ts, this.now, this.timeZone)}</span></div>`
                      : html`<button class="row" type="button" @click=${() => this.fire('change-open', { id: d.id, at: ts })}>
                          <span class="label">${formatDate(lang, ts, this.timeZone)}</span><span class="value">${ago(lang, ts, this.now, this.timeZone)}</span><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>
                        </button>`
                  )
              : html`<div class="row"><span class="label muted">${t(lang, 'never_replaced')}</span></div>`
          }
          ${
            b.replaced.length > 3 && !this.allChanges
              ? html`<button class="row action" type="button" @click=${() => {
                  this.allChanges = true;
                }}>
                  <span class="label">${t(lang, 'changes_all', { count: b.replaced.length })}</span>
                </button>`
              : nothing
          }
        </div>
        ${b.replaced.length && !this.readonly ? html`<p class="section-foot">${t(lang, 'changes_hint')}</p>` : nothing}
      </section>`;
  }

  /** Report times of one day (#35): closed it is one row, open it steps from day to day. */
  private renderTimes(d: Device, beat: HeartbeatData) {
    if (!this.fetchTimes) return nothing;
    const lang = this.language;
    const starts = beat.dayStarts.slice(0, -1);
    const day = this.timesDay;
    if (day === null)
      return html`<button class="times-open" type="button" aria-expanded="false" @click=${() => this.showTimes(d.id, starts.at(-1) ?? null)}>
        <span>${t(lang, 'times_title')}</span><ha-icon icon="mdi:chevron-down"></ha-icon>
      </button>`;
    const at = starts.indexOf(day);
    const step = (to: number, icon: string, key: StringKey) => {
      const target = starts[to];
      return html`<button class="step" type="button" aria-label=${t(lang, key)} ?disabled=${target === undefined} @click=${() => {
        if (target !== undefined) this.showTimes(d.id, target);
      }}><ha-icon .icon=${icon}></ha-icon></button>`;
    };
    // Noon: the right calendar day also on days with a clock change
    const name = new Intl.DateTimeFormat(lang, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      ...(this.timeZone ? { timeZone: this.timeZone } : {}),
    }).format(new Date((day + 43200) * 1000));
    const found = this.times;
    return html`<div class="times">
      <button class="times-open" type="button" aria-expanded="true" @click=${() => this.showTimes(d.id, null)}>
        <span>${t(lang, 'times_title')}</span><ha-icon icon="mdi:chevron-up"></ha-icon>
      </button>
      <div class="times-day">
        ${step(at - 1, 'mdi:chevron-left', 'times_prev')}
        <b aria-live="polite">${found ? t(lang, 'times_day', { day: name, count: found.times.length }) : name}</b>
        ${step(at + 1, 'mdi:chevron-right', 'times_next')}
      </div>
      ${
        this.timesError
          ? html`<p class="muted small">${t(lang, 'heartbeat_failed')}</p>`
          : !found
            ? nothing
            : found.times.length
              ? html`<div class="times-list" tabindex="0" role="group" aria-label=${t(lang, 'times_title')}>${found.times.map((ts) => html`<span>${formatWhen(lang, ts, ts, this.timeZone, this.timeFormat)}</span>`)}</div>
                <p class="muted small">${t(lang, 'times_note', { minutes: Math.round(found.mergeSeconds / 60) })}</p>`
              : html`<p class="muted small">${t(lang, 'times_none')}</p>`
      }
    </div>`;
  }

  /** Device settings: collapsed under the heartbeat, calm and without heavy surfaces. */
  private renderSettings(d: Device) {
    const lang = this.language;
    const typeOptions: Choice[] = [
      { value: '', label: t(lang, 'type_unknown') },
      ...this.batteryTypes.map((type) => ({ value: type, label: type })),
    ];
    // A type from elsewhere (Battery Notes, an older list) still shows as itself
    const current = d.battery.type;
    if (current && !typeOptions.some((o) => o.value === current))
      typeOptions.push({ value: current, label: current });
    const chemOptions: Choice[] = [
      { value: '', label: t(lang, 'chem_unknown') },
      ...this.chemistries.map((c) => ({
        value: c,
        label: t(lang, CHEM_KEYS[c] ?? 'chem_unknown'),
      })),
    ];
    const partners: Choice[] = [
      { value: '', label: t(lang, 'partner_none') },
      ...partnerOptions(this.devices, d).map((p) => ({ value: p.id, label: p.name })),
    ];
    // A partner that is no longer monitored still shows its name, not the raw device id
    if (d.partner && !partners.some((p) => p.value === d.partner))
      partners.push({ value: d.partner, label: d.partner_name ?? t(lang, 'partner_gone') });
    const mains = d.mains === true;
    return html`<div class="settings">
      ${mains ? this.renderBatteryEntity(d) : this.renderBatterySettings(d, typeOptions, chemOptions)}
      <section class="section">
        <h4 class="section-title">${t(lang, 'partner')}</h4>
        <div class="list">
          ${this.picker(t(lang, 'partner'), d.partner ?? '', partners, (v) => this.change({ partner: v || null }))}
        </div>
        <p class="section-foot">${t(lang, 'partner_hint')}</p>
      </section>

      <section class="section">
        <h4 class="section-title">${t(lang, 'monitoring')}</h4>
        <div class="list">
          ${this.switchRow(
            t(lang, 'ignore'),
            t(lang, 'ignore_hint'),
            d.ignored,
            (on) => this.change({ ignored: on }),
            d.label === 'ignore' ? t(lang, 'label_set', { label: 'pulse_ignore' }) : undefined
          )}
          ${
            d.manual
              ? nothing
              : this.switchRow(
                  t(lang, 'cloud_switch'),
                  t(lang, 'cloud_switch_hint'),
                  d.cloud === true,
                  // Back to what the integration says when that is what is picked
                  (on) => this.change({ cloud: on === (d.cloud_auto ?? false) ? null : on })
                )
          }
          ${
            d.seasonal
              ? this.switchRow(
                  t(lang, 'season_off'),
                  t(lang, 'season_off_hint'),
                  d.season_off !== null && d.season_off !== undefined,
                  (on) => this.fire('season', { id: d.id, off: on })
                )
              : nothing
          }
          ${
            this.readonly
              ? d.power_switch
                ? html`<div class="row"><span class="label">${t(lang, 'power_switch')}</span><span class="value">${d.power_switch_name ?? d.power_switch}</span></div>`
                : nothing
              : html`<button class="row action" type="button" @click=${() => this.fire('power-switch-open', { id: d.id })}>
                  <span class="label">${t(lang, 'power_switch')}<small>${t(lang, 'power_switch_hint')}</small></span>
                  <span class="value">${d.power_switch ? (d.power_switch_name ?? d.power_switch) : t(lang, 'power_switch_none')}</span>
                  <ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>
                </button>`
          }
          ${
            this.readonly
              ? nothing
              : html`<button class="row action" type="button" @click=${() => navigateTo(`/config/devices/device/${d.id}`)}>
                  <span class="label">${t(lang, 'open_device')}</span>
                  <ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>
                </button>`
          }
        </div>
      </section>
    </div>`;
  }

  render() {
    const d = this.device;
    return html`<pulse-sheet
      .open=${this.open && d !== null}
      .heading=${d?.name ?? ''}
      .language=${this.language}
      @closed=${() => this.fire('sheet-closed', {})}
    >
      ${d ? html`<div class="body">${this.renderBody(d)}</div>` : nothing}
    </pulse-sheet>`;
  }

  static styles = [
    tokens,
    shared,
    puls,
    css`
      .why-list {
        margin: 0;
        padding: 4px 16px 4px 32px;
        display: grid;
        gap: 8px;
        line-height: 1.45;
        color: var(--pu-muted);
      }
      .body {
        display: grid;
        gap: 24px;
        padding-bottom: 8px;
      }
      .hero {
        display: grid;
        gap: 6px;
      }
      .dname {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        margin: 0;
        font-size: 14px;
        color: var(--pu-muted);
        --mdc-icon-size: 18px;
      }
      .dname ha-icon {
        flex: none;
      }
      .dname span {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .dhl {
        margin: 2px 0 4px;
        font-family: var(--pu-display);
        font-size: clamp(32px, 9vw, var(--pu-fs-42));
        font-weight: 800;
        letter-spacing: -0.025em;
        line-height: 1.02;
        text-wrap: balance;
      }
      .dhl.t-muted {
        color: var(--pu-ink);
      }
      .dtx {
        margin: 0;
        font-size: var(--pu-fs-15);
        line-height: 1.45;
        text-wrap: pretty;
      }
      .buttons {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .small {
        font-size: var(--pu-fs-13);
      }
      .snoozed {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--pu-sp-8);
      }
      .ro {
        display: flex;
        align-items: center;
        gap: var(--pu-sp-8);
        margin: 0;
        --mdc-icon-size: 16px;
      }
      .cal .hd {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: baseline;
        gap: 4px 12px;
        margin-bottom: 10px;
      }
      .range {
        display: inline-flex;
        margin: -12px 0;
      }
      .range button {
        min-height: var(--pu-hit);
        min-width: var(--pu-hit);
        padding: 0 8px;
        border: 0;
        font: inherit;
        font-size: var(--pu-fs-13);
        font-weight: 600;
        color: var(--pu-muted);
        background: transparent;
        cursor: pointer;
      }
      .range button[aria-pressed='true'] {
        color: var(--pu-ink);
        text-decoration: underline 2px;
        text-underline-offset: 6px;
      }
      .range button:focus-visible,
      .times-open:focus-visible,
      .times-list:focus-visible,
      .step:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: -2px;
        border-radius: 8px;
      }
      .times-open {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        min-height: var(--pu-hit);
        margin-top: 8px;
        padding: 0;
        border: 0;
        font: inherit;
        font-size: var(--pu-fs-15);
        color: var(--pu-ink);
        background: transparent;
        cursor: pointer;
        --mdc-icon-size: 20px;
      }
      .times-day {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: var(--pu-fs-15);
        text-align: center;
      }
      .step {
        flex: none;
        width: var(--pu-hit);
        height: var(--pu-hit);
        padding: 0;
        border: 0;
        color: var(--pu-ink);
        background: transparent;
        cursor: pointer;
      }
      .step:disabled {
        opacity: 0.3;
        cursor: default;
      }
      .times-list {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(68px, 1fr));
        gap: 6px 8px;
        max-height: 240px;
        overflow-y: auto;
        font-size: var(--pu-fs-13);
        font-variant-numeric: tabular-nums;
      }
      .times p {
        margin: 8px 0 0;
      }
      .legend {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 12px;
        font-size: var(--pu-fs-11);
        color: var(--pu-faint);
      }
      .lg-gap {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .lg-gap i {
        width: 18px;
        height: 10px;
        border-radius: 3px;
        background: repeating-linear-gradient(
          -45deg,
          color-mix(in srgb, var(--pu-ink) 22%, transparent) 0 1.5px,
          transparent 1.5px 5px
        );
      }
      .bar {
        display: grid;
        gap: 6px;
        margin-bottom: 16px;
      }
      /* As high as the calendar that is loading: nothing jumps when it arrives */
      .cal-wait {
        height: calc(var(--days) * 28px + 19px);
      }
      .cal-err {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px 12px;
        min-height: 64px;
        font-size: var(--pu-fs-15);
      }
      .chip-cloud {
        display: inline-flex;
        flex: none;
        align-items: center;
        gap: 4px;
        padding: 1px 8px;
        border-radius: var(--pu-r-full);
        background: var(--pu-fill);
        font-size: 12px;
        --mdc-icon-size: 14px;
      }
      /* Battery forecast below the battery figures */
      .fc {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        margin: -12px 0 0;
        font-size: var(--pu-fs-15);
        line-height: 1.4;
        --mdc-icon-size: 18px;
      }
      .fc ha-icon {
        flex: none;
        margin-top: 1px;
        color: var(--pu-muted);
      }
      .fc.muted {
        font-size: var(--pu-fs-13);
      }
      .suggest {
        display: grid;
        gap: 8px;
        padding-top: 14px;
        border-top: 1px solid var(--pu-line);
      }
      .sg {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px 12px;
      }
      .sg-t {
        display: grid;
        min-width: 0;
      }
      .sg-t small {
        font-size: var(--pu-fs-13);
        color: var(--pu-muted);
      }
      .sg-b {
        display: flex;
        gap: 8px;
      }
      .quick {
        --pu-card: transparent;
      }
      .axis {
        display: grid;
        justify-items: center;
        white-space: nowrap;
        font-size: var(--pu-fs-11);
        color: var(--pu-faint);
      }
      /* Partner comparison: hairline instead of a surface, no grey tile in dark mode */
      .pair {
        display: grid;
        gap: 6px;
        padding: 14px 0 0;
        border-top: 1px solid var(--pu-line);
      }
      .pair .cap {
        margin-bottom: 4px;
      }
      .pair .l {
        display: grid;
        grid-template-columns: minmax(80px, 32%) minmax(0, 1fr);
        gap: 12px;
        align-items: center;
        font-size: var(--pu-fs-13);
        font-weight: 600;
        --rhythm-height: 22px;
      }
      .pair .l span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .pair p {
        margin: 6px 0 0;
        font-size: 14px;
        line-height: 1.4;
        color: var(--pu-muted);
        text-wrap: pretty;
      }
      .stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        border-top: 1px solid var(--pu-line);
      }
      .stats div {
        display: grid;
        align-content: start;
        min-width: 0;
        padding-top: 12px;
      }
      .stats div + div {
        padding-inline-start: 14px;
        border-inline-start: 1px solid var(--pu-line);
      }
      .stats span {
        font-size: 12px;
        color: var(--pu-muted);
      }
      .stats b {
        font-size: 20px;
        font-weight: 700;
        letter-spacing: -0.015em;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .stats small {
        font-size: var(--pu-fs-11);
        line-height: 1.3;
        color: var(--pu-faint);
      }
      .faint,
      .value.faint {
        opacity: 0.7;
      }

      /* Settings collapsed: one calm row; open: light lists without a surface */
      .more {
        border-top: 1px solid var(--pu-line);
        interpolate-size: allow-keywords;
      }
      /* Open and close smoothly where the browser can animate to auto height (elsewhere it simply jumps) */
      .more::details-content {
        block-size: 0;
        overflow: clip;
        transition:
          block-size 240ms cubic-bezier(0.2, 0.8, 0.2, 1),
          content-visibility 240ms allow-discrete;
      }
      .more[open]::details-content {
        block-size: auto;
      }
      @media (prefers-reduced-motion: reduce) {
        .more::details-content {
          transition: none;
        }
      }
      summary {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        min-height: max(48px, var(--pu-hit));
        list-style: none;
        cursor: pointer;
        font-size: 16px;
        font-weight: 600;
        -webkit-tap-highlight-color: transparent;
      }
      summary::-webkit-details-marker {
        display: none;
      }
      summary ha-icon {
        color: var(--pu-muted);
        transition: transform 0.2s;
      }
      .more[open] summary ha-icon {
        transform: rotate(180deg);
      }
      summary:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 4px;
        border-radius: 8px;
      }
      summary:focus:not(:focus-visible) {
        outline: none;
      }
      .settings {
        display: grid;
        gap: 20px;
        padding: 4px 0 8px;
        --pu-card: transparent;
      }
      .settings .list {
        border-color: var(--pu-line);
      }
      .row .label {
        text-wrap: pretty;
      }
    `,
  ];
}

defineOnce('pulse-device-sheet', PulseDeviceSheet);

declare global {
  interface HTMLElementTagNameMap {
    'pulse-device-sheet': PulseDeviceSheet;
  }
}
