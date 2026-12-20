import { css, html, LitElement, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineOnce } from './ha';
import {
  axisColumns,
  batteryDevices,
  batteryLine,
  cloudLines,
  type DeviceFilter,
  dayLabels,
  dueLine,
  gapFractions,
  groups,
  hero,
  heroSentences,
  integrationLabel,
  lastReplaced,
  type MonitorKey,
  massOutage,
  memoize,
  monitorGroups,
  monitorTitle,
  ROOMS_FROM,
  reachedRanges,
  rhythmPill,
  rhythmTone,
  rowTime,
  shortDate,
  silentIndex,
  statusWord,
  stockTile,
  type TimeFormat,
} from './logic';
import { t } from './strings';
import { monitor, puls, shared, tokens } from './styles';
import type { Device, Snapshot } from './types';
import './pulse-dayband';
import './pulse-rhythm';

const ROOMS_KEY = 'pulse.closedRooms';

function loadClosed(): Set<string> {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(ROOMS_KEY) ?? '[]');
    return new Set(Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

/** Key in the remembered set: the "Postponed" section is open (it starts folded). */
const SNOOZED_OPEN = '\u0000snoozed-open';

function saveClosed(closed: Set<string>): void {
  try {
    window.localStorage.setItem(ROOMS_KEY, JSON.stringify([...closed]));
  } catch {
    // Ohne Speicher bleibt es für diese Sitzung
  }
}

/**
 * Übersicht „Puls“: große Schlagzeile, „Dein Tag mit Pulse“, darunter der Monitor – eine
 * Rhythmusleiste je Gerät, gruppiert nach Braucht dich / Im Blick / Im Takt (ab 12 Geräten nach Raum,
 * einklappbar). Unten Batterien, letzter Wechsel und Zigbee-Lebenszeichen.
 */
export class PulseOverview extends LitElement {
  static properties = {
    snapshot: { attribute: false },
    language: { type: String },
    now: { type: Number },
    recipients: { type: String },
    timeZone: { attribute: false },
    timeFormat: { attribute: false },
    dayStarts: { attribute: false },
    noData: { attribute: false },
    readonly: { type: Boolean },
    closed: { state: true },
  };

  declare snapshot: Snapshot;
  declare language: string;
  declare now: number;
  declare recipients: string;
  /** Zeitzone von Home Assistant (schon geprüft) */
  declare timeZone: string | undefined;
  declare timeFormat: TimeFormat;
  /** Echte Tagesgrenzen für die Achse */
  declare dayStarts: number[];
  /** Zeiten ohne Daten: [von, bis] in Sekunden */
  declare noData: [number, number][];
  /** Nicht-Admin: nur lesen (kein Zigbee-Schalter, kein Sprung zu den Mitteilungen) */
  declare readonly: boolean;
  declare closed: Set<string>;

  constructor() {
    super();
    this.language = 'en';
    this.now = 0;
    this.recipients = '';
    this.timeZone = undefined;
    this.timeFormat = undefined;
    this.dayStarts = [];
    this.noData = [];
    this.readonly = false;
    this.closed = loadClosed();
  }

  private fire(name: string, detail: object = {}): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  private show(filter: DeviceFilter | null): void {
    this.fire('show-devices', { filter });
  }

  private toggleRoom(room: string): void {
    const next = new Set(this.closed);
    if (next.has(room)) next.delete(room);
    else next.add(room);
    this.closed = next;
    saveClosed(next);
  }

  /** Zeiten ohne Daten als Anteile der Leisten – nur neu, wenn sich die Eingaben ändern */
  private readonly gapsOf = memoize(gapFractions);
  private gaps: [number, number][] = [];

  private renderRow(d: Device, showRoom = true) {
    const lang = this.language;
    const word = statusWord(lang, d, this.now);
    const time = rowTime(lang, d, this.now, this.timeZone, this.timeFormat);
    const symbol = d.ignored ? 'ok' : rhythmTone(d);
    return html`<button class="mrow rowgrid" type="button" @click=${() => this.fire('open', { id: d.id })}>
      <span class="nm">
        <ha-icon class=${`t-${symbol}`} .icon=${d.icon}></ha-icon>
        <span class="who">
          <span class="title"><b>${d.name}</b>${
            d.critical && !d.ignored
              ? html`<span class="star" role="img" aria-label=${t(lang, 'important_badge')} title=${t(lang, 'important_badge')}><ha-icon icon="mdi:star"></ha-icon></span>`
              : nothing
          }</span>
          ${showRoom && d.area ? html`<span class="room">${d.area}</span>` : nothing}
        </span>
      </span>
      <pulse-rhythm
        .buckets=${d.strip}
        tone=${rhythmTone(d)}
        ?learning=${d.status === 'learning' && !d.ignored}
        .reached=${reachedRanges(d)}
        .gaps=${this.gaps}
        .days=${Math.max(1, this.dayStarts.length - 1)}
        .silentFrom=${silentIndex(d, this.dayStarts)}
        .flag=${rhythmPill(lang, d, this.now)}
      ></pulse-rhythm>
      <span class="st">
        ${word ? html`<b class=${`t-${word.tone}`}>${word.text}</b><span class="sep"> · </span>` : nothing}<span class="num time">${time}</span>
      </span>
    </button>`;
  }

  private renderSection(key: MonitorKey, devices: Device[]) {
    const lang = this.language;
    if (key === 'snoozed') {
      // Postponed problems (#18): folded away by default, remembered like the rooms
      const open = this.closed.has(SNOOZED_OPEN);
      return html`<button class="grp grp-toggle" type="button" aria-expanded=${open ? 'true' : 'false'} @click=${() => this.toggleRoom(SNOOZED_OPEN)}>
          <ha-icon icon=${open ? 'mdi:chevron-down' : 'mdi:chevron-right'}></ha-icon>
          <span>${t(lang, monitorTitle(key))}</span><span class="count">${devices.length}</span>
        </button>
        ${
          open
            ? repeat(
                devices,
                (d) => d.id,
                (d) => this.renderRow(d)
              )
            : nothing
        }`;
    }
    const title = html`<div class="grp">
      <span>${t(lang, monitorTitle(key))}</span><span class="count">${devices.length}</span>
    </div>`;
    if (key !== 'rhythm' || devices.length < ROOMS_FROM)
      return html`${title}${repeat(
        devices,
        (d) => d.id,
        (d) => this.renderRow(d)
      )}`;
    // Viele Geräte im Takt: nach Raum, jeder Raum einklappbar
    return html`${title}${repeat(
      groups(devices, t(lang, 'no_area')),
      (g) => g.area,
      (g) => {
        const closed = this.closed.has(g.area);
        return html`<button class="room-head" type="button" aria-expanded=${closed ? 'false' : 'true'} @click=${() => this.toggleRoom(g.area)}>
          <ha-icon icon=${closed ? 'mdi:chevron-right' : 'mdi:chevron-down'}></ha-icon>
          <span>${g.area}</span><span class="count">${g.devices.length}</span>
        </button>
        ${
          closed
            ? nothing
            : repeat(
                g.devices,
                (d) => d.id,
                (d) => this.renderRow(d, false)
              )
        }`;
      }
    )}`;
  }

  /** Zigbee-Lebenszeichen: an = „Aktiv ✓“, sonst tippbar → Rückfrage im Panel. */
  private renderZigbee() {
    const lang = this.language;
    const z = this.snapshot.z2m;
    const head = html`<span class="cap">${t(lang, 'welcome_zigbee_title')}</span>`;
    // Ohne Zigbee2MQTT keine Kachel
    if (!z.present) return nothing;
    if (z.last_seen && z.availability)
      return html`<div class="fact zig">${head}<b class="t-ok on"><ha-icon icon="mdi:check-circle"></ha-icon>${t(lang, 'zigbee_active')}</b><span class="sub">${t(lang, 'zigbee_devices')}: ${z.devices}</span></div>`;
    const requested = z.requested_at !== null && this.now - z.requested_at < 120;
    if (this.readonly)
      return html`<div class="fact zig">${head}<b>${requested ? t(lang, 'zigbee_requested') : t(lang, 'off')}</b><span class="sub">${t(lang, 'zigbee_hint')}</span></div>`;
    return html`<div
      class="fact zig tappable"
      role="switch"
      aria-checked="false"
      tabindex="0"
      @click=${() => this.fire('enable-z2m')}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.fire('enable-z2m');
        }
      }}
    >
      ${head}
      <span class="line">
        <b>${requested ? t(lang, 'zigbee_requested') : t(lang, 'off')}</b>
        ${requested ? nothing : html`<ha-switch tabindex="-1" aria-hidden="true"></ha-switch>`}
      </span>
      <span class="sub">${t(lang, 'zigbee_hint')}</span>
    </div>`;
  }

  /** Batterie-Kachel: schwache Batterien, Einkaufsliste der nächsten 8 Wochen; antippbar. */
  private renderBattery() {
    const lang = this.language;
    const snap = this.snapshot;
    const due = snap.summary.due_batteries;
    const line = batteryLine(lang, snap.summary.low_batteries ?? []);
    // Ältere Server: nur der nächste Einkauf; neue: Liste nach Typ
    // Schon als „schwach“ genannte nicht doppelt in der Einkaufsliste
    const low = snap.summary.low_batteries ?? [];
    const shop =
      due === undefined
        ? (snap.summary.next_battery ?? '')
        : dueLine(
            lang,
            due.filter((x) => !low.includes(x.name))
          );
    const label =
      line.tone === 'ok' && due?.length
        ? t(lang, due.length === 1 ? 'battery_due_one' : 'battery_due_many', { count: due.length })
        : line.label;
    const targets = batteryDevices(
      snap.devices,
      (due ?? []).map((x) => x.id)
    );
    const body = html`<span class="cap">${t(lang, 'batteries')}</span>
      <b class=${line.tone === 'warn' ? 't-warn' : ''}>${label}</b>
      ${line.value ? html`<span class="sub">${line.value}</span>` : nothing}
      <span class="sub">${shop || (line.value ? '' : t(lang, 'nothing_due'))}</span>`;
    if (!targets.length) return html`<div class="fact">${body}</div>`;
    const go = () => {
      const [only] = targets;
      if (targets.length === 1 && only) this.fire('open', { id: only.id });
      else this.show('battery');
    };
    return html`<button class="fact tappable" type="button" @click=${go}>${body}</button>`;
  }

  /** Battery stock tile (#25): only with battery types; admins tap it to count their spare batteries. */
  private renderStock() {
    const lang = this.language;
    const rows = this.snapshot.stock ?? [];
    if (!rows.length) return nothing;
    const tile = stockTile(rows);
    const sub =
      tile.key === 'stock_buy'
        ? tile.buy
        : tile.key === 'stock_ok'
          ? t(lang, 'stock_spare', { count: tile.spare })
          : this.readonly
            ? ''
            : t(lang, 'stock_tap');
    const body = html`<span class="cap">${t(lang, 'stock')}</span>
      <b class=${tile.key === 'stock_buy' ? 't-warn' : ''}>${t(lang, tile.key)}</b>
      <span class="sub">${sub}</span>`;
    if (this.readonly) return html`<div class="fact">${body}</div>`;
    return html`<button class="fact tappable" type="button" @click=${() => this.fire('stock-open')}>${body}</button>`;
  }

  private renderFacts() {
    const lang = this.language;
    const snap = this.snapshot;
    const last = lastReplaced(snap.devices);
    const ignored = snap.devices.filter((d) => d.ignored).length;
    return html`<section class="facts">
      ${this.renderBattery()}
      ${this.renderStock()}
      ${
        last
          ? html`<button class="fact tappable" type="button" @click=${() => this.fire('open', { id: last.device.id })}>
              <span class="cap">${t(lang, 'last_change')}</span>
              <b>${shortDate(lang, last.at, this.now, this.timeZone)}</b>
              <span class="sub">${last.device.name}</span>
            </button>`
          : html`<div class="fact"><span class="cap">${t(lang, 'last_change')}</span><b>${t(lang, 'unknown')}</b><span class="sub">${t(lang, 'never_replaced')}</span></div>`
      }
      ${this.renderZigbee()}
      ${
        ignored
          ? html`<button class="fact tappable" type="button" @click=${() => this.show('ignored')}>
              <span class="cap">${t(lang, 'ignored')}</span>
              <b>${t(lang, 'ignored_count', { count: ignored })}</b>
              <span class="sub">${t(lang, 'show_list')}</span>
            </button>`
          : nothing
      }
    </section>`;
  }

  render() {
    const lang = this.language;
    const snap = this.snapshot;
    const head = hero(lang, snap.devices);
    const clouds = cloudLines(lang, snap.summary.cloud_outages);
    const outage = massOutage(snap.devices);
    const line2Class = { accent: 'grad', warn: 't-warn', crit: 't-crit', plain: '' }[head.tone];
    const said = heroSentences(lang, snap.devices, this.now, this.timeZone);
    const sections = monitorGroups(snap.devices);
    this.gaps = this.gapsOf(this.noData, this.dayStarts);
    const watched = snap.devices.filter((d) => !d.ignored).length;
    const monitorHead =
      watched === 1 ? t(lang, 'monitor_head_one') : t(lang, 'monitor_head', { count: watched });
    // Achse wie überall: der letzte Tag heißt „heute“
    const days = dayLabels(lang, this.dayStarts, this.timeZone);
    return html`<div class="page">
      <section class="hero">
        <div class="words">
          <h2 class="hl">
            <span class="long">${head.line1}</span><span class="short">${head.line1Short}</span><br />
            <span class=${`l2 long ${line2Class}`}>${head.line2}</span><span class=${`l2 short ${line2Class}`}>${head.line2Short}</span>
          </h2>
          <p class="hsub">
            ${head.sub ? html`<span class="ok-line">${head.sub}</span>` : nothing}
            ${said.mentions.map(
              (m) => html`${m.before}<b class=${`t-${m.tone}`}>${m.name}</b>${m.after} `
            )}${said.text}
          </p>
          ${clouds.map((c) => html`<p class="cloud"><ha-icon icon="mdi:cloud-off-outline"></ha-icon><span>${c}</span></p>`)}
          ${
            outage
              ? html`<p class="cloud" role="status"><ha-icon icon="mdi:lan-disconnect"></ha-icon><span><b>${t(lang, 'mass_outage_title', { count: outage.count, integration: integrationLabel(outage.integration) })}</b> ${t(lang, 'mass_outage_text')}</span></p>`
              : nothing
          }
        </div>
        ${
          this.readonly
            ? html`<pulse-dayband
                .settings=${snap.settings}
                .language=${lang}
                .timeZone=${this.timeZone}
                .now=${this.now}
                .recipients=${this.recipients}
              ></pulse-dayband>`
            : html`<pulse-dayband
                class="tappable"
                role="button"
                tabindex="0"
                .settings=${snap.settings}
                .language=${lang}
                .timeZone=${this.timeZone}
                .now=${this.now}
                .recipients=${this.recipients}
                @click=${() => this.fire('show-settings')}
                @keydown=${(e: KeyboardEvent) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.fire('show-settings');
                  }
                }}
              ></pulse-dayband>`
        }
      </section>

      <section class="monitor" aria-label=${monitorHead}>
        <div class="axis">
          <span>${monitorHead}</span>
          <div class="days mono" style=${`grid-template-columns: ${axisColumns(this.dayStarts)}`}>${days.map((d) => html`<span>${d.replace('.', '')}</span>`)}</div>
          <span class="right">${t(lang, 'col_last')}</span>
        </div>
        ${repeat(
          sections,
          (sec) => sec.key,
          (sec) => this.renderSection(sec.key, sec.devices)
        )}
      </section>

      ${this.renderFacts()}
    </div>`;
  }

  static styles = [
    tokens,
    shared,
    puls,
    monitor,
    css`
      :host {
        display: block;
        container-type: inline-size;
      }
      .grp-toggle {
        width: 100%;
        align-items: center;
        border: 0;
        background: none;
        font-family: inherit;
        text-align: start;
        cursor: pointer;
        --mdc-icon-size: 16px;
      }
      .grp-toggle:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
        border-radius: var(--pu-r-8);
      }
      /* ── Schlagzeile ── */
      .hero {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(360px, 470px);
        gap: var(--pu-sp-24) var(--pu-sp-48);
        align-items: end;
      }
      .hl {
        margin: 0;
        font-family: var(--pu-display);
        font-size: clamp(34px, 4.6cqi, var(--pu-fs-56));
        line-height: 1.02;
        font-weight: 800;
        letter-spacing: -0.025em;
        text-wrap: balance;
      }
      .short {
        display: none;
      }
      .hsub {
        margin: var(--pu-sp-16) 0 0;
        max-width: 46ch;
        font-size: clamp(var(--pu-fs-15), 1.7cqi, var(--pu-fs-20));
        line-height: 1.42;
        letter-spacing: -0.01em;
        color: var(--pu-muted);
        text-wrap: pretty;
      }
      .hsub b {
        font-weight: 600;
        white-space: nowrap;
      }
      .hsub b.t-ok {
        color: var(--pu-ink);
      }
      /* „2 von 10 im Takt.“ – eigene Zeile über den Sätzen */
      .ok-line {
        display: block;
        margin-bottom: var(--pu-sp-4);
        color: var(--pu-ink);
        font-weight: 600;
      }
      /* Ruhiger Sammelhinweis bei Cloud-Ausfall: grau, kein Alarm */
      .cloud {
        display: flex;
        align-items: flex-start;
        gap: var(--pu-sp-8);
        margin: var(--pu-sp-12) 0 0;
        max-width: 46ch;
        font-size: var(--pu-fs-15);
        line-height: 1.4;
        color: var(--pu-muted);
        --mdc-icon-size: 18px;
      }
      .cloud ha-icon {
        flex: none;
        margin-top: 1px;
      }
      pulse-dayband.tappable {
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      pulse-dayband:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
      }

      /* ── Monitor ── */
      .monitor {
        margin-top: var(--pu-sp-32);
        border-top: 1px solid var(--pu-line);
      }
      .mrow {
        width: 100%;
        min-height: max(44px, var(--pu-hit));
        padding: 0;
        border: 0;
        border-bottom: 1px solid var(--pu-line);
        background: none;
        color: var(--pu-ink);
        font: inherit;
        text-align: start;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        transition: background 0.15s;
      }
      @media (hover: hover) {
        .mrow:hover,
        .fact.tappable:hover {
          background: color-mix(in srgb, var(--pu-ink) 3%, transparent);
        }
        .room-head:hover {
          background: color-mix(in srgb, var(--pu-ink) 8%, transparent);
        }
      }
      .mrow:active {
        background: color-mix(in srgb, var(--pu-ink) 6%, transparent);
      }
      /* Fokusring mit Luft zum Text (nur Tastatur) */
      .mrow:focus-visible,
      .room-head:focus-visible,
      .fact.tappable:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 3px;
        border-radius: var(--pu-r-8);
      }
      /* Raum-Überschrift: eigene Leiste mit Abstand, nicht wie eine Gerätezeile */
      .room-head {
        display: flex;
        align-items: center;
        gap: var(--pu-sp-8);
        width: 100%;
        min-height: max(40px, var(--pu-hit));
        margin-top: var(--pu-sp-16);
        padding: 0 var(--pu-sp-12);
        border: 0;
        border-radius: var(--pu-r-8);
        background: color-mix(in srgb, var(--pu-ink) 5%, transparent);
        color: var(--pu-ink);
        font: inherit;
        font-size: var(--pu-fs-15);
        font-weight: 700;
        text-align: start;
        cursor: pointer;
        --mdc-icon-size: 18px;
      }
      .room-head ha-icon {
        color: var(--pu-muted);
      }
      .room-head .count {
        padding: 0 8px;
        border-radius: 99px;
        background: color-mix(in srgb, var(--pu-ink) 8%, transparent);
        color: var(--pu-muted);
        font-size: 12px;
        font-weight: 600;
        line-height: 20px;
      }

      /* ── Fakten unten ── */
      .facts {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        margin-top: var(--pu-sp-32);
        border-top: 1px solid var(--pu-line);
      }
      .fact {
        display: grid;
        align-content: start;
        gap: var(--pu-sp-4);
        min-width: 0;
        padding: var(--pu-sp-16);
        border: 0;
        border-inline-start: 1px solid var(--pu-line);
        background: none;
        color: var(--pu-ink);
        font: inherit;
        text-align: start;
      }
      .fact:first-child {
        border-inline-start: 0;
        padding-inline-start: 0;
      }
      .fact.tappable {
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .fact b {
        font-size: var(--pu-fs-17);
        font-weight: 700;
        letter-spacing: -0.01em;
      }
      /* Hinweise höchstens zweizeilig statt abgeschnitten */
      .fact .sub {
        font-size: var(--pu-fs-13);
        line-height: 1.35;
        color: var(--pu-muted);
        overflow: hidden;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
      .fact .sub:empty {
        display: none;
      }
      .fact .line {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--pu-sp-12);
      }
      .fact ha-switch {
        pointer-events: none;
      }
      .on {
        display: inline-flex;
        align-items: center;
        gap: var(--pu-sp-4);
        --mdc-icon-size: 18px;
      }

      /* Schmaleres Panel (z. B. 1024 mit Seitenleiste): Tagesband unter die Schlagzeile */
      @container (max-width: 1000px) {
        .hero {
          grid-template-columns: minmax(0, 1fr);
        }
        pulse-dayband {
          max-width: 560px;
        }
      }
      /* Handy: Name und Status oben, Leiste darunter; Tagesband unter den Monitor */
      @container (max-width: 600px) {
        .page {
          display: flex;
          flex-direction: column;
        }
        .hero {
          display: contents;
        }
        .words {
          order: 1;
        }
        .monitor {
          order: 2;
          margin-top: var(--pu-sp-24);
        }
        pulse-dayband {
          order: 3;
          max-width: none;
          margin-top: var(--pu-sp-32);
        }
        .facts {
          order: 4;
          grid-template-columns: 1fr 1fr;
        }
        .long {
          display: none;
        }
        .short {
          display: inline;
        }
        .hl {
          font-size: clamp(34px, 10.5cqi, var(--pu-fs-42));
        }
        .hsub {
          font-size: var(--pu-fs-15);
        }
        /* Luft unter jeder Zeile (die Leiste klebt sonst an der nächsten) */
        .mrow.rowgrid {
          padding: var(--pu-sp-12) 0 18px;
        }
        .fact {
          border-inline-start: 0;
          padding-inline: 0;
          border-bottom: 1px solid var(--pu-line);
        }
        .fact:nth-child(even) {
          padding-inline-start: var(--pu-sp-16);
          border-inline-start: 1px solid var(--pu-line);
        }
        /* Zigbee-Lebenszeichen: Schalter + zweizeiliger Hinweis brauchen die ganze Breite */
        .fact.zig {
          grid-column: 1 / -1;
          padding-inline-start: 0;
          border-inline-start: 0;
        }
        .fact.zig .sub {
          -webkit-line-clamp: 3;
        }
        .fact.zig ~ .fact {
          padding-inline-start: 0;
          border-inline-start: 0;
        }
      }
    `,
  ];
}

defineOnce('pulse-overview', PulseOverview);

declare global {
  interface HTMLElementTagNameMap {
    'pulse-overview': PulseOverview;
  }
}
