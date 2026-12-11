import { css, html, LitElement, nothing, type PropertyValues } from 'lit';
import { defineOnce } from './ha';
import { matchSwitches } from './logic';
import { t } from './strings';
import { shared, tokens } from './styles';
import type { PowerSwitchChoice } from './types';
import './pulse-sheet';

/**
 * Which switch or plug powers a device (#16): a sheet with a search field, every switch, light and helper
 * (`choices`, null = still loading), and "None" when one is set. A tap sends `pick` with `detail.entity`
 * (null = none); the panel saves it and closes the sheet.
 */
export class PulseSwitchSheet extends LitElement {
  static properties = {
    open: { type: Boolean },
    language: { type: String },
    current: { attribute: false },
    choices: { attribute: false },
    query: { state: true },
  };

  declare open: boolean;
  declare language: string;
  declare current: string | null;
  declare choices: PowerSwitchChoice[] | null;
  declare query: string;

  constructor() {
    super();
    this.open = false;
    this.language = 'en';
    this.current = null;
    this.choices = null;
    this.query = '';
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('open') && this.open) this.query = '';
  }

  private pick(entity: string | null): void {
    this.dispatchEvent(new CustomEvent('pick', { detail: { entity } }));
  }

  private renderList() {
    const lang = this.language;
    if (this.choices === null) return html`<p class="empty muted">${t(lang, 'manual_loading')}</p>`;
    const shown = matchSwitches(this.choices, this.query);
    if (!shown.length) return html`<p class="empty muted">${t(lang, 'manual_no_match')}</p>`;
    return html`<div class="list">
      ${shown.map(
        (
          c
        ) => html`<button class="row" type="button" aria-pressed=${c.entity_id === this.current ? 'true' : 'false'} @click=${() => this.pick(c.entity_id)}>
          <span class="label">${c.name}<small>${[c.device, c.area].filter(Boolean).join(' · ') || c.entity_id}</small></span>
          ${c.entity_id === this.current ? html`<ha-icon class="check" icon="mdi:check"></ha-icon>` : nothing}
        </button>`
      )}
    </div>`;
  }

  render() {
    const lang = this.language;
    return html`<pulse-sheet
      .open=${this.open}
      .heading=${t(lang, 'power_switch')}
      .language=${lang}
      @closed=${() => this.dispatchEvent(new CustomEvent('closed'))}
    >
      <p class="intro muted">${t(lang, 'power_switch_intro')}</p>
      <input
        class="search"
        type="search"
        autocomplete="off"
        spellcheck="false"
        .placeholder=${t(lang, 'manual_search')}
        aria-label=${t(lang, 'manual_search')}
        .value=${this.query}
        @input=${(e: Event) => {
          if (e.target instanceof HTMLInputElement) this.query = e.target.value;
        }}
      />
      ${
        this.current
          ? html`<div class="list none">
              <button class="row action" type="button" @click=${() => this.pick(null)}>
                <span class="label">${t(lang, 'power_switch_remove')}</span>
              </button>
            </div>`
          : nothing
      }
      ${this.renderList()}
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
      .search {
        display: block;
        width: 100%;
        min-height: var(--pu-hit);
        margin-bottom: 12px;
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
      }
      .none {
        margin-bottom: 12px;
      }
      .check {
        flex: none;
        color: var(--pu-accent);
      }
      .empty {
        margin: 8px 2px;
        font-size: var(--pu-fs-15);
      }
    `,
  ];
}

defineOnce('pulse-switch-sheet', PulseSwitchSheet);

declare global {
  interface HTMLElementTagNameMap {
    'pulse-switch-sheet': PulseSwitchSheet;
  }
}
