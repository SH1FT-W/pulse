import { css, html, LitElement, nothing, type PropertyValues } from 'lit';
import { search } from './facets';
import { defineOnce } from './ha';
import {
  batchDevices,
  changeTime,
  dateInputValue,
  flagDevices,
  formatDate,
  matchingModels,
} from './logic';
import type { Choice } from './pulse-picker';
import { type StringKey, t } from './strings';
import { shared, tokens } from './styles';
import type { Device } from './types';
import './pulse-picker';
import './pulse-sheet';

export type BatchMode = 'replaced' | 'battery' | 'flags';

const CHEM_KEYS: Record<string, StringKey> = {
  nimh: 'chem_nimh',
  alkaline: 'chem_alkaline',
  lithium: 'chem_lithium',
  builtin: 'chem_builtin',
  none: 'chem_none',
};

/** "Leave as is" in the battery pickers: nothing is sent for that setting. */
const KEEP = '\u0000keep';

/**
 * Several devices at once (#13): one battery round with its real date, or the same battery settings for
 * identical devices. Pick devices (search, "all of this model"), then a confirmation that lists them.
 * Sends `replaced-many` {ids, at} or `battery-many` {ids, changes}; the panel saves and closes.
 */
export class PulseBatchSheet extends LitElement {
  static properties = {
    open: { type: Boolean },
    mode: { type: String },
    devices: { attribute: false },
    preselect: { attribute: false },
    language: { type: String },
    timeZone: { attribute: false },
    now: { type: Number },
    batteryTypes: { attribute: false },
    chemistries: { attribute: false },
    selected: { state: true },
    query: { state: true },
    day: { state: true },
    type: { state: true },
    count: { state: true },
    chemistry: { state: true },
    confirming: { state: true },
    important: { state: true },
    watch: { state: true },
  };

  declare open: boolean;
  declare mode: BatchMode;
  declare devices: Device[];
  /** Devices already chosen when the sheet opens (from the device detail: just that one) */
  declare preselect: string[];
  declare language: string;
  declare timeZone: string | undefined;
  declare now: number;
  declare batteryTypes: string[];
  declare chemistries: string[];
  declare selected: Set<string>;
  declare query: string;
  declare day: string;
  declare type: string;
  declare count: string;
  declare chemistry: string;
  declare confirming: boolean;
  /** Mode "flags": important yes/no and watched/ignored, or KEEP */
  declare important: string;
  declare watch: string;

  constructor() {
    super();
    this.open = false;
    this.mode = 'replaced';
    this.devices = [];
    this.preselect = [];
    this.language = 'en';
    this.timeZone = undefined;
    this.now = 0;
    this.batteryTypes = [];
    this.chemistries = [];
    this.selected = new Set();
    this.query = '';
    this.day = '';
    this.type = KEEP;
    this.count = KEEP;
    this.chemistry = KEEP;
    this.confirming = false;
    this.important = KEEP;
    this.watch = KEEP;
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    // Fresh every time it opens
    if (changed.has('open') && this.open) {
      this.selected = new Set(this.preselect);
      this.query = '';
      this.day = dateInputValue(this.now, this.timeZone);
      this.type = KEEP;
      this.count = KEEP;
      this.chemistry = KEEP;
      this.important = KEEP;
      this.watch = KEEP;
      this.confirming = false;
    }
  }

  private get today(): string {
    return dateInputValue(this.now, this.timeZone);
  }

  private toggle(id: string): void {
    const next = new Set(this.selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    this.selected = next;
  }

  private addAll(ids: string[]): void {
    this.selected = new Set([...this.selected, ...ids]);
  }

  /** Mode "flags": what to set on every chosen device (`critical`, `ignored`). */
  private flags(): Record<string, boolean> {
    const changes: Record<string, boolean> = {};
    if (this.important !== KEEP) changes.critical = this.important === 'yes';
    if (this.watch !== KEEP) changes.ignored = this.watch === 'ignore';
    return changes;
  }

  private list(): Device[] {
    return this.mode === 'flags' ? flagDevices(this.devices) : batchDevices(this.devices);
  }

  private changes(): Record<string, string | number | null> {
    const changes: Record<string, string | number | null> = {};
    if (this.type !== KEEP) changes.battery_type = this.type || null;
    if (this.count !== KEEP) changes.battery_count = this.count ? Number(this.count) : null;
    if (this.chemistry !== KEEP) changes.chemistry = this.chemistry || null;
    return changes;
  }

  /** Ready to go on: devices chosen, and a valid day or at least one setting to change. */
  private ready(): boolean {
    if (!this.selected.size) return false;
    if (this.mode === 'replaced') return changeTime(this.day, this.today) !== null;
    if (this.mode === 'flags') return Object.keys(this.flags()).length > 0;
    return Object.keys(this.changes()).length > 0;
  }

  private apply(): void {
    const ids = this.list()
      .filter((d) => this.selected.has(d.id))
      .map((d) => d.id);
    if (!ids.length) return;
    if (this.mode === 'replaced') {
      const at = changeTime(this.day, this.today);
      if (at === null) return;
      this.dispatchEvent(new CustomEvent('replaced-many', { detail: { ids, at } }));
    } else if (this.mode === 'flags') {
      this.dispatchEvent(new CustomEvent('flags-many', { detail: { ids, changes: this.flags() } }));
    } else {
      this.dispatchEvent(
        new CustomEvent('battery-many', { detail: { ids, changes: this.changes() } })
      );
    }
  }

  private picker(label: string, value: string, options: Choice[], onPick: (v: string) => void) {
    return html`<div class="row">
      <span class="label">${label}</span>
      <pulse-picker
        .language=${this.language}
        .label=${label}
        .value=${value}
        .options=${options}
        @change=${(e: CustomEvent<{ value: string }>) => onPick(e.detail.value)}
      ></pulse-picker>
    </div>`;
  }

  private renderWhat() {
    const lang = this.language;
    if (this.mode === 'replaced')
      return html`<section class="section">
        <div class="list">
          <label class="row">
            <span class="label">${t(lang, 'batch_day')}</span>
            <input
              class="date"
              type="date"
              .value=${this.day}
              max=${this.today}
              @input=${(e: Event) => {
                if (e.target instanceof HTMLInputElement) this.day = e.target.value;
              }}
            />
          </label>
        </div>
        <p class="section-foot">${t(lang, 'batch_day_hint')}</p>
      </section>`;
    const keep: Choice = { value: KEEP, label: t(lang, 'batch_keep') };
    if (this.mode === 'flags')
      return html`<section class="section">
        <div class="list">
          ${this.picker(
            t(lang, 'batch_important'),
            this.important,
            [
              keep,
              { value: 'yes', label: t(lang, 'mark_important') },
              { value: 'no', label: t(lang, 'unmark_important') },
            ],
            (v) => {
              this.important = v;
            }
          )}
          ${this.picker(
            t(lang, 'batch_watch'),
            this.watch,
            [
              keep,
              { value: 'watch', label: t(lang, 'resume') },
              { value: 'ignore', label: t(lang, 'ignore_action') },
            ],
            (v) => {
              this.watch = v;
            }
          )}
        </div>
        <p class="section-foot">${t(lang, 'batch_flags_hint')}</p>
      </section>`;
    const types: Choice[] = [
      keep,
      { value: '', label: t(lang, 'type_unknown') },
      ...this.batteryTypes.map((x) => ({ value: x, label: x })),
    ];
    const counts: Choice[] = [
      keep,
      { value: '', label: t(lang, 'type_unknown') },
      ...Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) })),
    ];
    const chems: Choice[] = [
      keep,
      { value: '', label: t(lang, 'chem_unknown') },
      ...this.chemistries.map((c) => ({
        value: c,
        label: t(lang, CHEM_KEYS[c] ?? 'chem_unknown'),
      })),
    ];
    return html`<section class="section">
      <div class="list">
        ${this.picker(t(lang, 'battery_type'), this.type, types, (v) => {
          this.type = v;
        })}
        ${this.picker(t(lang, 'battery_count'), this.count, counts, (v) => {
          this.count = v;
        })}
        ${this.picker(t(lang, 'chemistry'), this.chemistry, chems, (v) => {
          this.chemistry = v;
        })}
      </div>
      <p class="section-foot">${t(lang, 'batch_settings_hint')}</p>
    </section>`;
  }

  private renderPick(list: Device[]) {
    const lang = this.language;
    const shown = search(list, this.query);
    const offers = matchingModels(list, this.selected);
    return html`<section class="section">
      <h4 class="section-title">${t(lang, 'batch_devices', { count: this.selected.size })}</h4>
      <input
        class="search"
        type="search"
        autocomplete="off"
        spellcheck="false"
        .placeholder=${t(lang, 'batch_search')}
        aria-label=${t(lang, 'batch_search')}
        .value=${this.query}
        @input=${(e: Event) => {
          if (e.target instanceof HTMLInputElement) this.query = e.target.value;
        }}
      />
      ${
        offers.length
          ? html`<div class="offers">
              ${offers.map(
                (o) => html`<button class="chip" type="button" @click=${() => this.addAll(o.ids)}>
                  <ha-icon icon="mdi:checkbox-multiple-marked-outline"></ha-icon>
                  ${t(lang, 'batch_all_model', { model: o.label, count: o.missing })}
                </button>`
              )}
            </div>`
          : nothing
      }
      ${
        shown.length
          ? html`<div class="list">
              ${shown.map((d) => {
                const on = this.selected.has(d.id);
                return html`<label class="row tappable has-icon">
                  <input class="pick" type="checkbox" .checked=${on} @change=${() => this.toggle(d.id)} />
                  <span class="label">${d.name}<small>${[d.model, d.area].filter(Boolean).join(' · ')}</small></span>
                </label>`;
              })}
            </div>`
          : html`<p class="empty muted">${list.length ? t(lang, 'no_results', { query: this.query }) : t(lang, 'batch_none')}</p>`
      }
    </section>`;
  }

  private renderConfirm(list: Device[]) {
    const lang = this.language;
    const chosen = list.filter((d) => this.selected.has(d.id));
    let what: string;
    if (this.mode === 'replaced') {
      const at = changeTime(this.day, this.today);
      what =
        at === undefined
          ? t(lang, 'batch_confirm_today')
          : t(lang, 'batch_confirm_day', { day: formatDate(lang, at ?? this.now, this.timeZone) });
    } else if (this.mode === 'flags') {
      const f = this.flags();
      const parts: string[] = [];
      if ('critical' in f) parts.push(t(lang, f.critical ? 'mark_important' : 'unmark_important'));
      if ('ignored' in f) parts.push(t(lang, f.ignored ? 'ignore_action' : 'resume'));
      what = parts.join(' · ');
    } else {
      const c = this.changes();
      const parts: string[] = [];
      if ('battery_type' in c)
        parts.push(`${t(lang, 'battery_type')}: ${c.battery_type ?? t(lang, 'type_unknown')}`);
      if ('battery_count' in c)
        parts.push(`${t(lang, 'battery_count')}: ${c.battery_count ?? t(lang, 'type_unknown')}`);
      if ('chemistry' in c)
        parts.push(
          `${t(lang, 'chemistry')}: ${c.chemistry ? t(lang, CHEM_KEYS[String(c.chemistry)] ?? 'chem_unknown') : t(lang, 'chem_unknown')}`
        );
      what = parts.join(' · ');
    }
    return html`<p class="confirm">${what}</p>
      <div class="list">
        ${chosen.map((d) => html`<div class="row"><span class="label">${d.name}<small>${[d.model, d.area].filter(Boolean).join(' · ')}</small></span></div>`)}
      </div>`;
  }

  render() {
    const lang = this.language;
    const list = this.list();
    const heading = t(
      lang,
      this.mode === 'replaced'
        ? 'batch_title_replaced'
        : this.mode === 'flags'
          ? 'batch_title_flags'
          : 'batch_title_battery'
    );
    const count = this.selected.size;
    return html`<pulse-sheet
      .open=${this.open}
      .heading=${heading}
      .language=${lang}
      @closed=${() => this.dispatchEvent(new CustomEvent('closed'))}
    >
      <div class="body">
        ${this.confirming ? this.renderConfirm(list) : html`${this.renderWhat()}${this.renderPick(list)}`}
      </div>
      ${
        this.confirming
          ? html`<button slot="footer" class="pbtn" type="button" @click=${() => {
              this.confirming = false;
            }}>${t(lang, 'batch_back')}</button>
              <button slot="footer" class="pbtn primary" type="button" @click=${() => this.apply()}>
                ${t(
                  lang,
                  this.mode === 'replaced'
                    ? 'batch_go_replaced'
                    : this.mode === 'flags'
                      ? 'batch_go_flags'
                      : 'batch_go_battery',
                  { count }
                )}
              </button>`
          : html`<button slot="footer" class="pbtn primary" type="button" ?disabled=${!this.ready()} @click=${() => {
              this.confirming = true;
            }}>${t(lang, 'batch_next', { count })}</button>`
      }
    </pulse-sheet>`;
  }

  static styles = [
    tokens,
    shared,
    css`
      .body {
        display: grid;
        gap: 20px;
      }
      .search {
        display: block;
        width: 100%;
        min-height: var(--pu-hit);
        margin-bottom: 10px;
        padding: 0 14px;
        box-sizing: border-box;
        border: 1px solid transparent;
        border-radius: 12px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-15);
      }
      .search:focus {
        outline: none;
        border-color: var(--pu-accent);
        /* A 2 px ring like the other focus rings, not only a thin border in another colour */
        box-shadow: 0 0 0 1px var(--pu-accent);
      }
      .date {
        min-height: 36px;
        padding: 0 8px;
        border: 0;
        border-radius: 8px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        color-scheme: light dark;
      }
      .pick {
        flex: none;
        width: 20px;
        height: 20px;
        margin: 0 12px 0 0;
        accent-color: var(--pu-accent);
      }
      .offers {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 10px;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 36px;
        padding: 0 14px;
        border: 0;
        border-radius: 99px;
        background: color-mix(in srgb, var(--pu-accent) 12%, transparent);
        color: var(--pu-accent);
        font: inherit;
        font-size: var(--pu-fs-13);
        font-weight: 600;
        cursor: pointer;
        --mdc-icon-size: 18px;
      }
      .chip:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
      }
      .confirm {
        margin: 0 0 12px;
        font-weight: 600;
        line-height: 1.5;
      }
      .empty {
        margin: 8px 2px;
      }
      .pbtn[disabled] {
        opacity: 0.45;
        cursor: default;
      }
    `,
  ];
}

defineOnce('pulse-batch-sheet', PulseBatchSheet);

declare global {
  interface HTMLElementTagNameMap {
    'pulse-batch-sheet': PulseBatchSheet;
  }
}
