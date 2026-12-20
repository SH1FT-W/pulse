/**
 * Dashboard card `custom:pulse-card`: Pulse on any dashboard, in three variants the user picks in the card
 * editor (tile, overview, batteries). Its own small module (not the panel): HA loads it on every dashboard.
 * Data comes from `pulse/card`, a small read-only subscription, never the panel snapshot.
 */
import { css, html, LitElement, nothing, type PropertyValues } from 'lit';
import {
  agoLabel,
  batteryFooter,
  batteryState,
  type CardConfig,
  type CardDevice,
  type CardPayload,
  cardMessage,
  cardSize,
  deviceLabel,
  dueLabel,
  gridOptions,
  headline,
  hiddenCount,
  normalizeConfig,
  tileNames,
  VARIANTS,
  visibleRows,
} from './card-logic';
import { ct } from './card-strings';
import { defineOnce, type HomeAssistant, navigateTo, type Unsubscribe } from './ha';
import { tokens } from './styles';

const PANEL = '/pulse';

function language(hass: HomeAssistant | undefined): string {
  return hass?.language ?? 'en';
}

const PULSE_MARK = html`<span class="logo" aria-hidden="true"
  ><svg viewBox="0 0 16 16">
    <polyline
      points="1,9 5,9 7,4 9,13 11,7 15,7"
      fill="none"
      stroke="#a99fff"
      stroke-width="1.6"
      stroke-linejoin="round"
    /></svg
></span>`;

export class PulseCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
    _data: { state: true },
  };

  declare hass: HomeAssistant | undefined;
  declare _config: CardConfig;
  declare _data: CardPayload | undefined;

  private unsubscribe: Promise<Unsubscribe> | undefined;
  private subscribedTo = '';

  constructor() {
    super();
    this._config = normalizeConfig({});
    this._data = undefined;
  }

  static getConfigElement(): HTMLElement {
    return document.createElement('pulse-card-editor');
  }

  static getStubConfig(): Record<string, unknown> {
    return { variant: 'overview' };
  }

  setConfig(config: unknown): void {
    this._config = normalizeConfig(config);
  }

  getCardSize(): number {
    return cardSize(this._config);
  }

  getGridOptions(): Record<string, number> {
    return gridOptions(this._config);
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.subscribe();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.drop();
  }

  protected updated(changed: PropertyValues): void {
    if (changed.has('hass') || changed.has('_config')) this.subscribe();
  }

  /** One subscription per config and language; a changed config replaces it. */
  private subscribe(): void {
    const hass = this.hass;
    if (!hass || !this.isConnected) return;
    const message = cardMessage(this._config, language(hass));
    const key = JSON.stringify(message);
    if (key === this.subscribedTo) return;
    this.drop();
    this.subscribedTo = key;
    this.unsubscribe = hass.connection.subscribeMessage<CardPayload>((payload) => {
      this._data = payload;
    }, message);
    this.unsubscribe.catch(() => {
      // Pulse not loaded (or an old version without the card): say so instead of staying empty
      this._data = { loaded: false };
      this.subscribedTo = '';
    });
  }

  private drop(): void {
    const pending = this.unsubscribe;
    this.unsubscribe = undefined;
    this.subscribedTo = '';
    pending?.then((stop) => stop()).catch(() => undefined);
  }

  private open(event: Event, device?: string): void {
    event.stopPropagation();
    navigateTo(device ? `${PANEL}?device=${encodeURIComponent(device)}` : PANEL);
  }

  protected render() {
    const lang = language(this.hass);
    const data = this._data;
    if (data === undefined) return html`<ha-card class="card loading"></ha-card>`;
    if (!data.loaded)
      return html`<ha-card class="card"
        ><div class="brand">${PULSE_MARK}${ct(lang, 'card_name')}</div>
        <p class="sub">${ct(lang, 'card_not_loaded')}</p></ha-card
      >`;
    switch (this._config.variant) {
      case 'tile':
        return this.renderTile(data, lang);
      case 'batteries':
        return this.renderBatteries(data, lang);
      default:
        return this.renderOverview(data, lang);
    }
  }

  /** A role="button" opens with Enter and Space, like a real button (screen readers announce it as one). */
  private onTileKey(event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    this.open(event);
  }

  private renderTile(data: CardPayload, lang: string) {
    const problems = data.summary?.problems ?? 0;
    const need = problems > 0;
    return html`<ha-card
      class="card tile ${need ? 'need' : 'ok'}"
      tabindex="0"
      role="button"
      @click=${(e: Event) => this.open(e)}
      @keydown=${(e: KeyboardEvent) => this.onTileKey(e)}
    >
      <div class="brand">${PULSE_MARK}${ct(lang, 'card_name')}</div>
      <div class="big">
        ${
          need
            ? html`<span class="crit"
                >${problems === 1 ? ct(lang, 'hero_need1_one') : ct(lang, 'hero_need1', { count: problems })}
                ${problems === 1 ? ct(lang, 'hero_need_one') : ct(lang, 'hero_need')}</span
              >`
            : html`<span class="grad">${ct(lang, 'card_all_ok')}</span>`
        }
      </div>
      <div class="sub">
        ${need ? tileNames(data, lang) : ct(lang, 'card_devices_n', { n: data.summary?.total ?? 0 })}
      </div>
      <svg class="ecg" viewBox="0 0 160 30" preserveAspectRatio="none" aria-hidden="true">
        <polyline
          points=${
            need
              ? '0,18 30,18 38,18 44,4 50,27 56,12 62,18 160,18'
              : '0,18 30,18 38,18 44,4 50,27 56,12 62,18 100,18 108,18 114,6 120,26 126,14 132,18 160,18'
          }
        />
      </svg>
    </ha-card>`;
  }

  private renderOverview(data: CardPayload, lang: string) {
    const [line1, line2, need] = headline(data, lang);
    const summary = data.summary;
    const rows = visibleRows(data, this._config);
    const hidden = hiddenCount(data, this._config);
    const now = data.now ?? Date.now() / 1000;
    const subParts = [
      summary
        ? ct(lang, 'hero_sub', { ok: summary.ok, total: summary.total }).replace(/\.$/, '')
        : '',
      summary?.postponed ? ct(lang, 'card_postponed', { n: summary.postponed }) : '',
    ].filter(Boolean);
    const last = data.last_replaced;
    return html`<ha-card class="card overview" @click=${(e: Event) => this.open(e)}>
      <div class="brand">
        ${PULSE_MARK}${ct(lang, 'card_name')}<span class="open">${ct(lang, 'card_open')} ›</span>
      </div>
      <div class="big">${line1}${line2 ? html`<br /><span class=${need ? 'crit' : 'grad'}>${line2}</span>` : nothing}</div>
      <div class="sub">${subParts.join(' · ')}</div>
      ${
        rows.length
          ? html`<div class="line"></div>
              ${rows.map((d) => this.renderRow(d, now, lang))}
              ${hidden > 0 ? html`<div class="more">${ct(lang, 'card_and_more', { n: hidden })}</div>` : nothing}`
          : nothing
      }
      <div class="line"></div>
      <div class="foot">
        <span><b>${batteryFooter(data.batteries_due_now ?? 0, lang)}</b></span>
        <span
          >${ct(lang, 'last_change')}:
          <b>${last ? `${last.name}, ${agoLabel(last.at, now, lang)}` : ct(lang, 'card_last_none')}</b></span
        >
      </div>
    </ha-card>`;
  }

  private renderRow(device: CardDevice, now: number, lang: string) {
    const tone = device.status === 'failed' || device.status === 'check' ? 'crit' : 'warn';
    return html`<button
      class="dev"
      type="button"
      @click=${(e: Event) => this.open(e, device.id)}
    >
      <ha-icon class="ico ${tone}" icon=${device.icon ?? 'mdi:help-circle-outline'}></ha-icon>
      <span class="name">${device.name}</span>
      <span class="state ${tone}">${deviceLabel(device, now, lang)}</span>
      <span class="days" aria-hidden="true">
        ${device.days.map((m) => html`<i class=${m === 'silent' ? tone : m}></i>`)}
      </span>
    </button>`;
  }

  private renderBatteries(data: CardPayload, lang: string) {
    const due = data.batteries ?? [];
    const now = data.now ?? Date.now() / 1000;
    const low = data.batteries_due_now ?? 0;
    const title = batteryState(low, lang);
    const shopping = data.shopping ?? [];
    return html`<ha-card class="card batteries" @click=${(e: Event) => this.open(e)}>
      <div class="brand">${PULSE_MARK}${ct(lang, 'batteries')}</div>
      <div class="big small">${title}</div>
      ${
        shopping.length
          ? html`<div class="sub">
              ${ct(lang, 'card_buy')}
              ${shopping.map((s) => html`<span class="chip">${s.count}× ${s.type}</span>`)}
            </div>`
          : nothing
      }
      ${
        due.length
          ? html`<div class="line"></div>
              <div class="hint">${ct(lang, 'card_bat_soon')}</div>
              ${due.map(
                (
                  b
                ) => html`<button class="bat" type="button" @click=${(e: Event) => this.open(e, b.id)}>
                  <span class="name">${b.name}</span>
                  <span class=${b.until <= now ? 'warn when' : 'when'}>${dueLabel(b.until, now, lang)}</span>
                  <span class="bar"
                    ><span
                      class=${b.until <= now ? 'warn-fill' : ''}
                      style="width:${Math.max(3, Math.min(100, b.level ?? 0))}%"
                    ></span
                  ></span>
                </button>`
              )}`
          : nothing
      }
    </ha-card>`;
  }

  static styles = [
    tokens,
    css`
      :host {
        display: block;
      }
      .card {
        padding: 16px;
        height: 100%;
        box-sizing: border-box;
        cursor: pointer;
        color: var(--pu-ink);
      }
      .loading {
        min-height: 96px;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
        font-size: 14px;
      }
      .logo {
        width: 22px;
        height: 22px;
        border-radius: 6px;
        background: #141218;
        display: grid;
        place-items: center;
        flex: none;
      }
      .logo svg {
        width: 16px;
        height: 16px;
      }
      .open {
        margin-left: auto;
        font-size: 12px;
        font-weight: 500;
        color: var(--pu-muted);
      }
      .big {
        font: 800 26px/1.08 var(--pu-display);
        letter-spacing: -0.01em;
        margin: 10px 0 4px;
      }
      .big.small {
        font-size: 22px;
      }
      .crit {
        color: var(--pu-crit-text);
      }
      .warn {
        color: var(--pu-warn-text);
      }
      .grad {
        background: var(--pu-grad-text);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
      .sub {
        font-size: 13px;
        line-height: 1.4;
        color: var(--pu-muted);
        display: flex;
        flex-wrap: wrap;
        gap: 4px 6px;
        align-items: center;
      }
      .line {
        height: 1px;
        background: var(--pu-line);
        margin: 12px 0;
      }
      .dev,
      .bat {
        all: unset;
        box-sizing: border-box;
        width: 100%;
        cursor: pointer;
        display: grid;
        align-items: center;
        border-radius: 8px;
      }
      .dev:focus-visible,
      .bat:focus-visible,
      .tile:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
      }
      .dev {
        grid-template-columns: 22px 1fr auto;
        gap: 2px 10px;
        padding: 6px 0;
        min-height: 44px;
      }
      .ico {
        --mdc-icon-size: 18px;
      }
      .name {
        font-size: 14px;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .state {
        font-size: 12px;
        font-weight: 600;
        white-space: nowrap;
      }
      .days {
        grid-column: 2 / 4;
        display: flex;
        gap: 2px;
        height: 5px;
      }
      .days i {
        flex: 1;
        border-radius: 2px;
        background: var(--pu-track);
      }
      .days i.on,
      .days i.off {
        background: var(--pu-neutral);
      }
      .days i.off {
        opacity: 0.45;
      }
      .days i.crit {
        background: var(--pu-crit);
        box-shadow: 0 0 6px color-mix(in srgb, var(--pu-crit) var(--pu-glow-strength), transparent);
      }
      .days i.warn {
        background: var(--pu-warn);
      }
      .more {
        font-size: 13px;
        color: var(--pu-muted);
        margin-top: 4px;
      }
      .foot {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 16px;
        font-size: 12px;
        color: var(--pu-muted);
      }
      .foot b {
        font-weight: 600;
        color: var(--pu-ink);
      }
      .chip {
        display: inline-block;
        padding: 2px 9px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 600;
        background: color-mix(in srgb, var(--pu-accent) 14%, transparent);
        color: var(--pu-accent);
      }
      .hint {
        font-size: 11px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--pu-muted);
        margin-bottom: 6px;
      }
      .bat {
        grid-template-columns: 1fr auto;
        gap: 4px 12px;
        padding: 6px 0;
      }
      .when {
        font-size: 12px;
        color: var(--pu-muted);
      }
      .when.warn {
        color: var(--pu-warn-text);
        font-weight: 600;
      }
      .bar {
        grid-column: 1 / 3;
        height: 5px;
        border-radius: 3px;
        background: var(--pu-track);
        overflow: hidden;
      }
      .bar span {
        display: block;
        height: 100%;
        border-radius: 3px;
        background: var(--pu-neutral);
      }
      .bar span.warn-fill {
        background: var(--pu-warn);
      }
      .tile .big {
        font-size: 22px;
        margin-top: 12px;
      }
      .ecg {
        display: block;
        width: 100%;
        height: 28px;
        margin-top: 8px;
      }
      .ecg polyline {
        fill: none;
        stroke-width: 2;
        stroke-linejoin: round;
        stroke: var(--pu-accent);
        filter: drop-shadow(0 0 4px color-mix(in srgb, var(--pu-accent) var(--pu-glow-strength), transparent));
      }
      .tile.need .ecg polyline {
        stroke: var(--pu-crit);
      }
    `,
  ];
}

/** Card editor: pick the variant (and area, rows, "watching" devices) without YAML. */
export class PulseCardEditor extends LitElement {
  static properties = {
    hass: { attribute: false },
    _config: { state: true },
  };

  declare hass: HomeAssistant | undefined;
  declare _config: CardConfig;

  constructor() {
    super();
    this._config = normalizeConfig({});
  }

  setConfig(config: unknown): void {
    this._config = normalizeConfig(config);
  }

  private schema(lang: string) {
    const variant = this._config.variant;
    return [
      {
        name: 'variant',
        selector: {
          select: {
            mode: 'list',
            options: VARIANTS.map((v) => ({
              value: v,
              label: ct(
                lang,
                v === 'tile'
                  ? 'card_variant_tile'
                  : v === 'batteries'
                    ? 'card_variant_batteries'
                    : 'card_variant_overview'
              ),
            })),
          },
        },
      },
      { name: 'area_id', selector: { area: {} } },
      ...(variant === 'tile'
        ? []
        : [{ name: 'rows', selector: { number: { min: 1, max: 10, mode: 'slider' } } }]),
      ...(variant === 'overview' ? [{ name: 'show_watch', selector: { boolean: {} } }] : []),
    ];
  }

  private label = (field: { name: string }): string => {
    const lang = language(this.hass);
    switch (field.name) {
      case 'variant':
        return ct(lang, 'card_variant');
      case 'area_id':
        return ct(lang, 'card_area');
      case 'rows':
        return ct(lang, 'card_rows');
      default:
        return ct(lang, 'card_watch');
    }
  };

  private changed(event: CustomEvent<{ value: unknown }>): void {
    event.stopPropagation();
    const value = Object(event.detail.value);
    const config: Record<string, unknown> = {
      type: 'custom:pulse-card',
      variant: Reflect.get(value, 'variant'),
    };
    const area = Reflect.get(value, 'area_id');
    if (typeof area === 'string' && area) config.area_id = area;
    const rows = Reflect.get(value, 'rows');
    if (rows !== undefined) config.rows = rows;
    const watch = Reflect.get(value, 'show_watch');
    if (watch === false) config.show_watch = false;
    this._config = normalizeConfig(config);
    this.dispatchEvent(
      new CustomEvent('config-changed', { detail: { config }, bubbles: true, composed: true })
    );
  }

  protected render() {
    if (!this.hass) return nothing;
    return html`<ha-form
      .hass=${this.hass}
      .data=${this._config}
      .schema=${this.schema(language(this.hass))}
      .computeLabel=${this.label}
      @value-changed=${this.changed}
    ></ha-form>`;
  }
}

defineOnce('pulse-card', PulseCard);
defineOnce('pulse-card-editor', PulseCardEditor);

declare global {
  interface Window {
    /** HA's list of custom cards for the card picker */
    customCards?: {
      type: string;
      name: string;
      description: string;
      preview: boolean;
      documentationURL: string;
    }[];
  }
}

window.customCards = window.customCards ?? [];
if (!window.customCards.some((c) => c.type === 'pulse-card'))
  window.customCards.push({
    type: 'pulse-card',
    name: 'Pulse',
    description: ct(navigator.language || 'en', 'card_desc'),
    preview: true,
    documentationURL: 'https://github.com/SH1FT-W/pulse#dashboard-card',
  });
