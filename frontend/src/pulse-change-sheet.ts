import { css, html, LitElement, type PropertyValues } from 'lit';
import { defineOnce } from './ha';
import { changeMovable, changeTime, dateInputValue, formatDate } from './logic';
import { t } from './strings';
import { shared, tokens } from './styles';
import './pulse-sheet';

/** A date may be corrected as far back as a new change may be dated (`WHEN_MAX_DAYS` on the server). */
const BACK_DAYS = 365;

/**
 * One recorded battery change of a device (#31): correct its date, or delete it after a confirmation.
 * Sends `change-move` {at} (undefined = today, the server takes its time) or `change-remove`; the panel saves.
 */
export class PulseChangeSheet extends LitElement {
  static properties = {
    open: { type: Boolean },
    name: { type: String },
    at: { type: Number },
    language: { type: String },
    timeZone: { attribute: false },
    now: { type: Number },
    day: { state: true },
    confirming: { state: true },
  };

  declare open: boolean;
  /** Name of the device the change belongs to */
  declare name: string;
  /** The recorded change, in seconds */
  declare at: number;
  declare language: string;
  declare timeZone: string | undefined;
  declare now: number;
  declare day: string;
  declare confirming: boolean;

  constructor() {
    super();
    this.open = false;
    this.name = '';
    this.at = 0;
    this.language = 'en';
    this.timeZone = undefined;
    this.now = 0;
    this.day = '';
    this.confirming = false;
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    // Fresh every time it opens
    if (changed.has('open') && this.open) {
      this.day = this.recorded;
      this.confirming = false;
    }
  }

  private get today(): string {
    return dateInputValue(this.now, this.timeZone);
  }

  private get recorded(): string {
    return dateInputValue(this.at, this.timeZone);
  }

  private get earliest(): string {
    return dateInputValue(this.now - BACK_DAYS * 86400, this.timeZone);
  }

  private ready(): boolean {
    return changeMovable(this.day, this.recorded, this.today, this.earliest);
  }

  private save(): void {
    if (!this.ready()) return;
    const at = changeTime(this.day, this.today);
    if (at === null) return;
    this.dispatchEvent(new CustomEvent('change-move', { detail: { at } }));
  }

  render() {
    const lang = this.language;
    const day = formatDate(lang, this.at, this.timeZone);
    return html`<pulse-sheet
      .open=${this.open}
      .heading=${t(lang, 'change_title')}
      .language=${lang}
      @closed=${() => this.dispatchEvent(new CustomEvent('closed'))}
    >
      ${
        this.confirming
          ? html`<p class="confirm">${t(lang, 'change_delete_confirm', { day, name: this.name })}</p>
              <button slot="footer" class="pbtn" type="button" @click=${() => {
                this.confirming = false;
              }}>${t(lang, 'batch_back')}</button>
              <button slot="footer" class="pbtn danger" type="button" @click=${() => this.dispatchEvent(new CustomEvent('change-remove'))}>
                <ha-icon icon="mdi:trash-can-outline"></ha-icon>${t(lang, 'change_delete_go')}
              </button>`
          : html`<div class="body">
                <p class="who muted">${this.name}</p>
                <div class="list">
                  <label class="row">
                    <span class="label">${t(lang, 'batch_day')}</span>
                    <input
                      class="date"
                      type="date"
                      .value=${this.day}
                      min=${this.earliest}
                      max=${this.today}
                      @input=${(e: Event) => {
                        if (e.target instanceof HTMLInputElement) this.day = e.target.value;
                      }}
                    />
                  </label>
                  <button class="row action danger" type="button" @click=${() => {
                    this.confirming = true;
                  }}>
                    <span class="label">${t(lang, 'change_delete')}</span>
                  </button>
                </div>
              </div>
              <button slot="footer" class="pbtn primary" type="button" ?disabled=${!this.ready()} @click=${() => this.save()}>
                ${t(lang, 'tpl_save')}
              </button>`
      }
    </pulse-sheet>`;
  }

  static styles = [
    tokens,
    shared,
    css`
      .body {
        display: grid;
        gap: 12px;
      }
      .who {
        margin: 0 2px;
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
      .confirm {
        margin: 0 0 12px;
        font-weight: 600;
        line-height: 1.5;
      }
      .row.action.danger,
      .pbtn.danger {
        color: var(--pu-crit);
      }
      .pbtn[disabled] {
        opacity: 0.45;
        cursor: default;
      }
    `,
  ];
}

defineOnce('pulse-change-sheet', PulseChangeSheet);

declare global {
  interface HTMLElementTagNameMap {
    'pulse-change-sheet': PulseChangeSheet;
  }
}
