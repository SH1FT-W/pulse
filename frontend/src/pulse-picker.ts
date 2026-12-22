import { css, html, LitElement, nothing } from 'lit';
import { defineOnce, dropdownValue, inputValue } from './ha';
import { t } from './strings';
import { shared, tokens } from './styles';
import './pulse-sheet';

export interface Choice {
  value: string;
  label: string;
  /** How many devices the choice stands for, shown behind the name */
  count?: number;
}

/** Longer lists open a sheet instead of the menu (e.g. 48 times of day). */
const LONG_LIST = 12;

/** With `searchable`, sheets longer than this get a search field (device models, partner devices). */
const SEARCH_FROM = 20;

/**
 * Choice like an iOS menu: the value stands at the end of the row, a tap opens HA's own menu (`ha-dropdown`)
 * with a check mark at the chosen entry. Long lists open a sheet scrolled to the chosen value (with
 * `searchable` and many entries also with a search field). Sends `change` with `detail.value`.
 */
export class PulsePicker extends LitElement {
  static properties = {
    options: { attribute: false },
    value: { type: String },
    label: { type: String },
    language: { type: String },
    searchable: { type: Boolean },
    sheetOpen: { state: true },
    query: { state: true },
  };

  declare options: Choice[];
  declare value: string;
  declare label: string;
  declare language: string;
  declare searchable: boolean;
  declare sheetOpen: boolean;
  declare query: string;

  constructor() {
    super();
    this.options = [];
    this.value = '';
    this.label = '';
    this.language = 'en';
    this.searchable = false;
    this.sheetOpen = false;
    this.query = '';
  }

  /**
   * '' is a valid value ("No partner"), null means nothing was picked. The value is not set locally: it comes
   * back from the server; if that refuses, the stored value stays on display.
   */
  private pick(value: string | null): void {
    this.sheetOpen = false;
    if (value === null || value === this.value) return;
    this.dispatchEvent(new CustomEvent('change', { detail: { value } }));
  }

  private async openSheet(): Promise<void> {
    this.query = '';
    this.sheetOpen = true;
    await this.updateComplete;
    const selected = this.renderRoot.querySelector('.choice[aria-checked="true"]');
    if (selected instanceof HTMLElement) {
      selected.scrollIntoView({ block: 'center' });
      selected.focus({ preventScroll: true });
    }
    // With a mouse or keyboard, type right away; on touch the keyboard would cover the list
    const search = this.renderRoot.querySelector('.search');
    if (search instanceof HTMLElement && window.matchMedia('(pointer: fine)').matches)
      search.focus({ preventScroll: true });
  }

  private trigger(slot: boolean) {
    const current = this.options.find((o) => o.value === this.value);
    const shown = current?.label ?? this.value;
    return html`<button
      slot=${slot ? 'trigger' : nothing}
      class="trigger"
      type="button"
      aria-label=${shown ? `${this.label}: ${shown}` : this.label}
      aria-haspopup=${slot ? 'menu' : 'dialog'}
      @click=${slot ? nothing : () => void this.openSheet()}
    >
      <span>${shown}</span>
      <ha-icon icon="mdi:unfold-more-horizontal"></ha-icon>
    </button>`;
  }

  /** Arrow keys move through the list as in any radio group; Enter or space picks. */
  private onKey(event: KeyboardEvent): void {
    const steps: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 };
    const step = steps[event.key];
    if (!step) return;
    const rows = [...this.renderRoot.querySelectorAll<HTMLElement>('.choice')];
    const at = event.target instanceof HTMLElement ? rows.indexOf(event.target) : -1;
    // From the search field, down goes to the first hit
    const next = at < 0 ? (step > 0 ? rows[0] : undefined) : rows[at + step];
    if (!next) return;
    event.preventDefault();
    next.focus();
  }

  /** Options matching every word of the search. */
  private found(): Choice[] {
    const words = this.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return this.options;
    return this.options.filter((o) => words.every((w) => o.label.toLowerCase().includes(w)));
  }

  private renderSheet() {
    const found = this.found();
    return html`${this.trigger(false)}
      <pulse-sheet
        .open=${this.sheetOpen}
        .heading=${this.label}
        .language=${this.language}
        @closed=${() => {
          this.sheetOpen = false;
        }}
      >
        ${
          this.searchable && this.options.length > SEARCH_FROM
            ? html`<div class="find"><input
                class="search"
                type="search"
                enterkeyhint="search"
                autocomplete="off"
                spellcheck="false"
                .placeholder=${t(this.language, 'picker_search')}
                aria-label=${`${this.label}: ${t(this.language, 'picker_search')}`}
                .value=${this.query}
                @keydown=${(e: KeyboardEvent) => this.onKey(e)}
                @input=${(e: Event) => {
                  this.query = inputValue(e);
                }}
              /></div>`
            : nothing
        }
        ${found.length ? nothing : html`<p class="empty muted" role="status">${t(this.language, 'picker_none', { query: this.query })}</p>`}
        <div class="list" role="radiogroup" aria-label=${this.label} ?hidden=${!found.length} @keydown=${(e: KeyboardEvent) => this.onKey(e)}>
          ${found.map(
            (o) => html`<button
              class="row choice"
              type="button"
              role="radio"
              aria-checked=${o.value === this.value ? 'true' : 'false'}
              @click=${() => this.pick(o.value)}
            >
              <span class="label">${o.label}</span>
              ${o.count === undefined ? nothing : html`<span class="count">${o.count}</span>`}
              ${o.value === this.value ? html`<ha-icon class="check" icon="mdi:check"></ha-icon>` : nothing}
            </button>`
          )}
        </div>
      </pulse-sheet>`;
  }

  render() {
    if (this.options.length > LONG_LIST) return this.renderSheet();
    return html`<ha-dropdown placement="bottom-end" @wa-select=${(e: Event) => this.pick(dropdownValue(e))}>
      ${this.trigger(true)}
      ${this.options.map(
        (o) => html`<ha-dropdown-item .value=${o.value}>
          <ha-icon
            slot="icon"
            class=${o.value === this.value ? 'check' : 'check hidden'}
            icon="mdi:check"
          ></ha-icon>
          ${o.count === undefined ? o.label : `${o.label} (${o.count})`}
        </ha-dropdown-item>`
      )}
    </ha-dropdown>`;
  }

  static styles = [
    tokens,
    shared,
    css`
      :host {
        display: inline-block;
        flex: none;
        max-width: 62%;
        /* On the host, not on the button: inside, its 6 px would cut off the end of every value */
        margin-inline-end: -6px;
      }
      .trigger {
        display: inline-flex;
        width: max-content;
        align-items: center;
        gap: 2px;
        max-width: 100%;
        min-height: var(--pu-hit);
        min-width: var(--pu-hit);
        justify-content: flex-end;
        padding: 0 4px 0 10px;
        border: 0;
        border-radius: 8px;
        background: none;
        color: var(--pu-muted);
        font: inherit;
        font-size: 15px;
        font-variant-numeric: tabular-nums;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      @media (hover: hover) {
        .trigger:hover {
          background: var(--pu-fill);
        }
      }
      .trigger:focus-visible {
        outline: 2px solid var(--pu-accent);
      }
      .trigger span {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .trigger ha-icon {
        flex: none;
        --mdc-icon-size: 18px;
      }
      .check {
        color: var(--pu-accent);
        --mdc-icon-size: 20px;
      }
      .check.hidden {
        visibility: hidden;
      }
      .choice {
        font-variant-numeric: tabular-nums;
      }
      .count {
        flex: none;
        color: var(--pu-muted);
      }
      /* Stays in view while the list scrolls */
      .find {
        position: sticky;
        top: -12px;
        z-index: 1;
        margin: -12px 0 0;
        padding: 12px 0;
        background: var(--pulse-sheet-bg, var(--primary-background-color, #fafafa));
      }
      .search {
        display: block;
        width: 100%;
        min-height: max(40px, var(--pu-hit));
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
        box-shadow: 0 0 0 1px var(--pu-accent);
      }
      .empty {
        margin: 8px 2px;
      }
      .choice[aria-checked='true'] {
        color: var(--pu-accent);
        font-weight: 600;
      }
    `,
  ];
}

defineOnce('pulse-picker', PulsePicker);

declare global {
  interface HTMLElementTagNameMap {
    'pulse-picker': PulsePicker;
  }
}
