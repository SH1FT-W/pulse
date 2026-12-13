import { css, html, LitElement, nothing } from 'lit';
import { defineOnce } from './ha';
import { stockDevices } from './logic';
import type { Choice } from './pulse-picker';
import { t } from './strings';
import { shared, tokens } from './styles';
import './pulse-picker';
import type { Device, StockRow } from './types';
import './pulse-sheet';

/** Picker value for 'Other …' (no battery type is called this) */
const OTHER = '\u0000other';

export interface StockChange {
  battery_type: string;
  count?: number;
  minimum?: number | null;
  remove?: boolean;
}

/**
 * Battery stock (#25): one row per battery type in use or in stock. A counted type has steppers for the count
 * and the reserve; the others a "Count" button. Every change sends `stock` with a `StockChange`; the panel saves
 * it, and the new snapshot brings the rows back. Tapping "13 in devices" unfolds these devices (#29); tapping one
 * sends `device` with its ID.
 */
export class PulseStockSheet extends LitElement {
  static properties = {
    open: { type: Boolean },
    language: { type: String },
    rows: { attribute: false },
    types: { attribute: false },
    devices: { attribute: false },
    shown: { state: true },
    other: { state: true },
    typing: { state: true },
  };

  declare open: boolean;
  declare language: string;
  declare rows: StockRow[];
  /** Known battery types, for the "Another type" field */
  declare types: string[];
  declare devices: Device[];
  /** Battery type whose devices are unfolded */
  declare shown: string | null;
  declare other: string;
  /** 'Other …' chosen: the text field shows */
  declare typing: boolean;

  constructor() {
    super();
    this.open = false;
    this.language = 'en';
    this.rows = [];
    this.types = [];
    this.devices = [];
    this.shown = null;
    this.other = '';
    this.typing = false;
  }

  private send(change: StockChange): void {
    this.dispatchEvent(new CustomEvent('stock', { detail: change }));
  }

  private stepper(value: number, label: string, set: (next: number) => void) {
    const lang = this.language;
    return html`<span class="stepper" role="group" aria-label=${label}>
      <button type="button" class="step" aria-label=${t(lang, 'stock_fewer')} ?disabled=${value <= 0} @click=${() => set(value - 1)}>
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <input
        class="num"
        type="number"
        inputmode="numeric"
        min="0"
        max="9999"
        aria-label=${label}
        .value=${String(value)}
        @change=${(e: Event) => {
          const raw = (e.target as HTMLInputElement).value;
          const next = Math.max(0, Math.min(9999, Math.round(Number(raw) || 0)));
          set(next);
        }}
      />
      <button type="button" class="step" aria-label=${t(lang, 'stock_more')} ?disabled=${value >= 9999} @click=${() => set(value + 1)}>
        <ha-icon icon="mdi:plus"></ha-icon>
      </button>
    </span>`;
  }

  /** Battery type with "13 in devices · 2 needed": tappable when the server names the devices. */
  private renderType(row: StockRow) {
    const lang = this.language;
    const info = t(lang, 'stock_info', { installed: row.installed, need: row.need });
    if (!row.devices?.length)
      return html`<span class="label">${row.type}<small>${info}</small></span>`;
    const open = this.shown === row.type;
    return html`<button
      type="button"
      class="label unfold"
      aria-expanded=${open ? 'true' : 'false'}
      aria-label=${`${t(lang, 'stock_devices', { type: row.type })}, ${info}`}
      @click=${() => {
        this.shown = open ? null : row.type;
      }}
    >
      ${row.type}<small>${info}<ha-icon class=${open ? 'open' : ''} icon="mdi:chevron-down"></ha-icon></small>
    </button>`;
  }

  private renderDevices(row: StockRow) {
    if (this.shown !== row.type) return nothing;
    const lang = this.language;
    return stockDevices(row, this.devices).map(
      (d) => html`<button
        type="button"
        class="row device"
        @click=${() => this.dispatchEvent(new CustomEvent('device', { detail: { id: d.id } }))}
      >
        <span class="label">${d.name}${d.area ? html`<small>${d.area}</small>` : nothing}</span>
        <span class="value">${d.count === 1 ? t(lang, 'stock_batteries_one') : t(lang, 'stock_batteries', { count: d.count })}</span>
        <ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>
      </button>`
    );
  }

  private renderRow(row: StockRow) {
    const lang = this.language;
    if (!row.tracked) {
      return html`<div class="row">
        ${this.renderType(row)}
        <button type="button" class="pbtn" @click=${() => this.send({ battery_type: row.type, count: 0 })}>
          ${t(lang, 'stock_count')}
        </button>
      </div>${this.renderDevices(row)}`;
    }
    const count = row.count ?? 0;
    const reserve = row.min ?? 0;
    return html`<div class="row tracked">
      <div class="head">
        ${this.renderType(row)}
        ${row.buy ? html`<span class="buy t-warn">${t(lang, 'stock_to_buy', { count: row.buy })}</span>` : nothing}
        ${this.stepper(count, `${row.type} ${t(lang, 'stock_count')}`, (next) =>
          this.send({ battery_type: row.type, count: next })
        )}
      </div>
      <div class="head sub">
        <span class="label"><span class="muted">${t(lang, 'stock_reserve')}</span><small>${t(lang, 'stock_reserve_hint')}</small></span>
        ${this.stepper(reserve, `${row.type} ${t(lang, 'stock_reserve')}`, (next) =>
          this.send({ battery_type: row.type, minimum: next || null })
        )}
      </div>
      <button type="button" class="stop" @click=${() => this.send({ battery_type: row.type, remove: true })}>
        ${t(lang, 'stock_stop')}
      </button>
    </div>${this.renderDevices(row)}`;
  }

  private addOther(): void {
    const kind = this.other.trim();
    if (!kind) return;
    this.send({ battery_type: kind, count: 0 });
    this.other = '';
    this.typing = false;
  }

  /** "Add a type": the known types not listed yet, and "Other …" for a type of its own. */
  private renderAdd(shown: Set<string>) {
    const lang = this.language;
    const options: Choice[] = [
      { value: '', label: t(lang, 'stock_pick') },
      ...this.types.filter((k) => !shown.has(k)).map((k) => ({ value: k, label: k })),
      { value: OTHER, label: t(lang, 'stock_other_type') },
    ];
    return html`<div class="list add">
      <div class="row">
        <span class="label">${t(lang, 'stock_add_type')}</span>
        <pulse-picker
          .language=${lang}
          .label=${t(lang, 'stock_add_type')}
          .value=${this.typing ? OTHER : ''}
          .options=${options}
          @change=${(e: CustomEvent<{ value: string }>) => {
            const value = e.detail.value;
            if (value === OTHER) {
              this.typing = true;
              void this.updateComplete.then(() =>
                this.renderRoot.querySelector<HTMLInputElement>('.field')?.focus()
              );
            } else if (value) {
              this.typing = false;
              this.send({ battery_type: value, count: 0 });
            }
          }}
        ></pulse-picker>
      </div>
      ${
        this.typing
          ? html`<form
              class="row other"
              @submit=${(e: Event) => {
                e.preventDefault();
                this.addOther();
              }}
            >
              <input
                class="field"
                maxlength="32"
                autocomplete="off"
                .placeholder=${t(lang, 'stock_other')}
                aria-label=${t(lang, 'stock_other')}
                .value=${this.other}
                @input=${(e: Event) => {
                  this.other = (e.target as HTMLInputElement).value;
                }}
              />
              <button type="submit" class="pbtn primary" ?disabled=${!this.other.trim()}>${t(lang, 'stock_add')}</button>
            </form>`
          : nothing
      }
    </div>`;
  }

  render() {
    const lang = this.language;
    const shown = new Set(this.rows.map((r) => r.type));
    return html`<pulse-sheet
      .open=${this.open}
      .heading=${t(lang, 'stock')}
      .language=${lang}
      @closed=${() => {
        this.typing = false;
        this.other = '';
        this.shown = null;
        this.dispatchEvent(new CustomEvent('closed'));
      }}
    >
      <p class="intro muted">${t(lang, 'stock_intro')}</p>
      ${this.rows.length ? html`<div class="list">${this.rows.map((r) => this.renderRow(r))}</div>` : nothing}
      ${this.renderAdd(shown)}
    </pulse-sheet>`;
  }

  static styles = [
    tokens,
    shared,
    css`
      .intro {
        margin: 0 0 12px;
        line-height: 1.5;
      }
      .row.tracked {
        display: grid;
        gap: 4px;
        padding-block: 10px;
      }
      .head {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .head.sub .label {
        font-size: var(--pu-fs-13);
      }
      .unfold {
        min-height: var(--pu-hit);
        align-content: center;
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .unfold:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
        border-radius: 8px;
      }
      .unfold ha-icon {
        display: inline-flex;
        margin-inline-start: 2px;
        vertical-align: -3px;
        --mdc-icon-size: 16px;
      }
      .unfold ha-icon.open {
        transform: rotate(180deg);
      }
      .row.device {
        padding-inline-start: 32px;
        font-size: var(--pu-fs-15);
      }
      .buy {
        flex: none;
        font-size: var(--pu-fs-13);
        font-weight: 600;
      }
      .stepper {
        flex: none;
        display: inline-flex;
        align-items: center;
        border-radius: 12px;
        background: var(--pu-fill);
      }
      .step {
        display: grid;
        place-items: center;
        width: var(--pu-hit);
        height: var(--pu-hit);
        border: 0;
        background: none;
        color: var(--primary-text-color);
        cursor: pointer;
        --mdc-icon-size: 18px;
      }
      .step:disabled {
        opacity: 0.35;
        cursor: default;
      }
      .stepper .num {
        width: 3.2em;
        border: 0;
        background: none;
        color: var(--primary-text-color);
        font: inherit;
        font-variant-numeric: tabular-nums;
        text-align: center;
        -moz-appearance: textfield;
      }
      .stepper .num::-webkit-inner-spin-button,
      .stepper .num::-webkit-outer-spin-button {
        -webkit-appearance: none;
        margin: 0;
      }
      .stop {
        justify-self: start;
        padding: 4px 0;
        border: 0;
        background: none;
        color: var(--pu-muted);
        font: inherit;
        font-size: var(--pu-fs-13);
        cursor: pointer;
      }
      .add {
        margin-top: 12px;
      }
      .row.other {
        gap: 8px;
      }
      .field {
        flex: 1;
        min-width: 0;
        min-height: var(--pu-hit);
        padding: 0 14px;
        box-sizing: border-box;
        border: 1px solid transparent;
        border-radius: 12px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-15);
      }
      .field:focus,
      .stepper .num:focus {
        outline: none;
        border-color: var(--pu-accent);
      }
    `,
  ];
}

defineOnce('pulse-stock-sheet', PulseStockSheet);

declare global {
  interface HTMLElementTagNameMap {
    'pulse-stock-sheet': PulseStockSheet;
  }
}
