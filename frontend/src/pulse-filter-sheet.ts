import { css, html, LitElement, nothing } from 'lit';
import { FACETS, type Facet, type Facets, facetChoices, NO_FACETS } from './facets';
import { defineOnce } from './ha';
import { applyFilter, type DeviceFilter, filterChoices, filterName } from './logic';
import type { Choice } from './pulse-picker';
import { type StringKey, t } from './strings';
import { shared, tokens } from './styles';
import type { Device } from './types';
import './pulse-picker';
import './pulse-sheet';

/** "No choice" in the pickers; a real key is never empty. */
const ANY = '';

export const FACET_NAMES: Record<Facet, StringKey> = {
  type: 'sort_type',
  maker: 'facet_maker',
  model: 'sort_model',
};

/**
 * Filters of the device list (#34): status, battery type, manufacturer and model, all of them combine. Each
 * row offers only what the other rows leave, with the number of devices; long lists open a sheet of their
 * own with a search. Every choice takes effect at once (`pick-filter`, `pick-facet`, `reset`); the button
 * below says how many devices are left and only closes.
 */
export class PulseFilterSheet extends LitElement {
  static properties = {
    open: { type: Boolean },
    devices: { attribute: false },
    language: { type: String },
    filter: { attribute: false },
    facets: { attribute: false },
    dueIds: { attribute: false },
    count: { type: Number },
  };

  declare open: boolean;
  declare devices: Device[];
  declare language: string;
  declare filter: DeviceFilter | null;
  declare facets: Facets;
  declare dueIds: string[];
  /** Devices left by filters and search */
  declare count: number;

  constructor() {
    super();
    this.open = false;
    this.devices = [];
    this.language = 'en';
    this.filter = null;
    this.facets = NO_FACETS;
    this.dueIds = [];
    this.count = 0;
  }

  private fire(name: string, detail: object = {}): void {
    this.dispatchEvent(new CustomEvent(name, { detail }));
  }

  private row(label: string, value: string, options: Choice[], onPick: (value: string) => void) {
    return html`<div class="row">
      <span class="label">${label}</span>
      <pulse-picker
        searchable
        .language=${this.language}
        .label=${label}
        .value=${value}
        .options=${options}
        @change=${(e: CustomEvent<{ value: string }>) => onPick(e.detail.value)}
      ></pulse-picker>
    </div>`;
  }

  private renderRows() {
    const lang = this.language;
    const any: Choice = { value: ANY, label: t(lang, 'facet_any') };
    const shown = applyFilter(this.devices, this.filter, this.dueIds);
    return html`<div class="list">
        ${this.row(
          t(lang, 'facet_status'),
          this.filter ?? ANY,
          [
            any,
            ...filterChoices(this.devices).map((f) => ({ value: f, label: filterName(lang, f) })),
          ],
          (v) => this.fire('pick-filter', { filter: v })
        )}
        ${FACETS.map((facet) =>
          this.row(
            t(lang, FACET_NAMES[facet]),
            this.facets[facet] ?? ANY,
            [
              any,
              ...facetChoices(lang, shown, this.facets, facet).map((c) => ({
                value: c.key,
                label: c.label,
                count: c.count,
              })),
            ],
            (v) => this.fire('pick-facet', { facet, key: v === ANY ? null : v })
          )
        )}
      </div>
      <p class="section-foot">${t(lang, 'filter_hint')}</p>`;
  }

  render() {
    const lang = this.language;
    const active = this.filter !== null || FACETS.some((f) => this.facets[f] !== null);
    return html`<pulse-sheet
      .open=${this.open}
      .heading=${t(lang, 'filter_title')}
      .language=${lang}
      @closed=${() => this.fire('closed')}
    >
      ${this.open ? html`<div class="body">${this.renderRows()}</div>` : nothing}
      <button slot="footer" class="pbtn" type="button" ?disabled=${!active} @click=${() => this.fire('reset')}>
        ${t(lang, 'filter_reset_short')}
      </button>
      <button slot="footer" class="pbtn primary" type="button" @click=${() => this.fire('closed')}>
        ${this.count === 1 ? t(lang, 'filter_show_one') : t(lang, 'filter_show', { count: this.count })}
      </button>
    </pulse-sheet>`;
  }

  static styles = [
    tokens,
    shared,
    css`
      .body {
        display: grid;
        gap: 8px;
      }
      /* The value may take what the short label leaves (long model names) */
      .row .label {
        flex: 1 0 auto;
      }
      pulse-picker {
        flex: 0 1 auto;
        min-width: 0;
        max-width: none;
      }
      .pbtn[disabled] {
        opacity: 0.45;
        cursor: default;
      }
    `,
  ];
}

defineOnce('pulse-filter-sheet', PulseFilterSheet);

declare global {
  interface HTMLElementTagNameMap {
    'pulse-filter-sheet': PulseFilterSheet;
  }
}
