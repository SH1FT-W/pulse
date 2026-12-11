import { css, html, LitElement, nothing, type PropertyValues } from 'lit';
import { defineOnce } from './ha';
import { matchRunCandidates, suggestThreshold } from './logic';
import { t } from './strings';
import { shared, tokens } from './styles';
import type { RunCandidate, RunChoice } from './types';
import './pulse-sheet';

/**
 * „Gerät überwachen“: erst die Entität wählen (Geräte mit Schalter, Ventil, Lüfter oder Leistungssensor),
 * dann sagen, was „läuft“ heißt – ein Zustand oder eine Schwelle. Das Panel schickt `add`.
 *
 * Geraten wird hier nichts: ob ein Schalter von einem Schwimmer oder von seinem Besitzer kommt, steht in
 * keiner Registry (siehe `health.py`). Darum zwei Schritte statt eines Vorschlags.
 */
export class PulseRunsSheet extends LitElement {
  static properties = {
    open: { type: Boolean },
    language: { type: String },
    candidates: { attribute: false },
    query: { state: true },
    picked: { state: true },
    active: { state: true },
    threshold: { state: true },
    name: { state: true },
  };

  declare open: boolean;
  declare language: string;
  declare candidates: RunCandidate[] | null;
  declare query: string;
  /** Gewählte Entität samt ihrem Gerät (zweiter Schritt) */
  declare picked: { device: RunCandidate; choice: RunChoice } | null;
  declare active: string;
  declare threshold: string;
  declare name: string;

  constructor() {
    super();
    this.open = false;
    this.language = 'en';
    this.candidates = null;
    this.query = '';
    this.picked = null;
    this.active = 'on';
    this.threshold = '5';
    this.name = '';
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    // Jedes Öffnen fängt von vorn an
    if (changed.has('open') && this.open) {
      this.query = '';
      this.picked = null;
      this.name = '';
    }
  }

  private pick(device: RunCandidate, choice: RunChoice): void {
    this.picked = { device, choice };
    this.active = choice.mode === 'state' ? (choice.state ?? 'on') : 'on';
    this.threshold = String(suggestThreshold(choice));
    this.name = '';
  }

  private save(): void {
    const picked = this.picked;
    if (!picked) return;
    const mode = picked.choice.mode;
    const threshold = Number(this.threshold);
    if (mode === 'above' && !Number.isFinite(threshold)) return;
    this.dispatchEvent(
      new CustomEvent('add', {
        detail: {
          device_id: picked.device.id,
          entity_id: picked.choice.entity_id,
          mode,
          active: mode === 'state' ? this.active.trim() || 'on' : null,
          threshold: mode === 'above' ? threshold : null,
          name: this.name.trim() || null,
          label: this.name.trim() || picked.choice.name,
        },
      })
    );
  }

  private renderChoices(device: RunCandidate) {
    const lang = this.language;
    return device.entities.map((choice) =>
      choice.watched
        ? html`<div class="row has-icon sub">
            <ha-icon class="ico" icon="mdi:check-circle-outline"></ha-icon>
            <span class="label">${choice.name}<small>${t(lang, 'runs_watched')}</small></span>
          </div>`
        : html`<button
            class="row has-icon sub"
            type="button"
            @click=${() => this.pick(device, choice)}
          >
            <ha-icon
              class="ico"
              icon=${choice.mode === 'above' ? 'mdi:flash-outline' : 'mdi:toggle-switch-outline'}
            ></ha-icon>
            <span class="label"
              >${choice.name}<small
                >${[choice.state, choice.unit].filter(Boolean).join(' ') || choice.entity_id}</small
              ></span
            >
            <ha-icon class="plus" icon="mdi:plus-circle-outline"></ha-icon>
          </button>`
    );
  }

  private renderList() {
    const lang = this.language;
    if (this.candidates === null)
      return html`<p class="empty muted">${t(lang, 'runs_loading')}</p>`;
    if (!this.candidates.length) return html`<p class="empty muted">${t(lang, 'runs_none')}</p>`;
    const shown = matchRunCandidates(this.candidates, this.query);
    if (!shown.length) return html`<p class="empty muted">${t(lang, 'runs_no_match')}</p>`;
    return html`${shown.map(
      (device) => html`<section class="section">
        <h3 class="section-title">${[device.name, device.area].filter(Boolean).join(' · ')}</h3>
        <div class="list">${this.renderChoices(device)}</div>
      </section>`
    )}`;
  }

  private renderForm(picked: { device: RunCandidate; choice: RunChoice }) {
    const lang = this.language;
    const choice = picked.choice;
    return html`<section class="section">
        <h3 class="section-title">${[picked.device.name, choice.name].filter(Boolean).join(' · ')}</h3>
        <div class="list">
          ${
            choice.mode === 'above'
              ? html`<label class="row">
                <span class="label">${t(lang, 'runs_threshold')}</span>
                <input
                  class="field num"
                  type="number"
                  inputmode="decimal"
                  min="0"
                  step="any"
                  .value=${this.threshold}
                  @input=${(e: Event) => {
                    if (e.target instanceof HTMLInputElement) this.threshold = e.target.value;
                  }}
                />
                ${choice.unit ? html`<span class="unit muted">${choice.unit}</span>` : nothing}
              </label>`
              : html`<label class="row">
                <span class="label">${t(lang, 'runs_pick_state')}</span>
                <input
                  class="field"
                  type="text"
                  autocomplete="off"
                  spellcheck="false"
                  .value=${this.active}
                  @input=${(e: Event) => {
                    if (e.target instanceof HTMLInputElement) this.active = e.target.value;
                  }}
                />
              </label>`
          }
          <label class="row">
            <span class="label">${t(lang, 'runs_name')}</span>
            <input
              class="field"
              type="text"
              autocomplete="off"
              .placeholder=${choice.name}
              .value=${this.name}
              @input=${(e: Event) => {
                if (e.target instanceof HTMLInputElement) this.name = e.target.value;
              }}
            />
          </label>
        </div>
        <p class="section-foot">
          ${choice.mode === 'above' ? t(lang, 'runs_threshold_hint') : t(lang, 'runs_name_hint')}
        </p>
      </section>
      <button slot="footer" class="pbtn" type="button" @click=${() => {
        this.picked = null;
      }}>
        ${t(lang, 'runs_back')}
      </button>
      <button slot="footer" class="pbtn primary" type="button" @click=${() => this.save()}>
        ${t(lang, 'runs_save')}
      </button>`;
  }

  render() {
    const lang = this.language;
    const picked = this.picked;
    return html`<pulse-sheet
      .open=${this.open}
      .heading=${t(lang, picked ? 'runs_pick_state' : 'runs_add')}
      .language=${lang}
      @closed=${() => this.dispatchEvent(new CustomEvent('closed'))}
    >
      ${
        picked
          ? this.renderForm(picked)
          : html`${
              this.candidates?.length
                ? html`<input
                class="search"
                type="search"
                enterkeyhint="search"
                autocomplete="off"
                spellcheck="false"
                .placeholder=${t(lang, 'runs_search')}
                aria-label=${t(lang, 'runs_search')}
                .value=${this.query}
                @input=${(e: Event) => {
                  if (e.target instanceof HTMLInputElement) this.query = e.target.value;
                }}
              />`
                : nothing
            }
          <p class="intro muted">${t(lang, 'runs_pick_entity')}</p>
          ${this.renderList()}`
      }
    </pulse-sheet>`;
  }

  static styles = [
    tokens,
    shared,
    css`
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
      .search:focus,
      .field:focus {
        outline: none;
        border-color: var(--pu-accent);
      }
      .field {
        flex: none;
        width: 9ch;
        min-height: 36px;
        padding: 0 10px;
        box-sizing: border-box;
        border: 1px solid var(--pu-line);
        border-radius: 10px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-15);
        text-align: end;
      }
      .field.num {
        font-variant-numeric: tabular-nums;
      }
      .unit {
        flex: none;
        font-size: var(--pu-fs-13);
      }
      .intro {
        margin: 0 2px 10px;
        font-size: var(--pu-fs-13);
        line-height: 1.4;
      }
      .section + .section {
        margin-top: 12px;
      }
      .plus {
        flex: none;
        color: var(--pu-accent);
        --mdc-icon-size: 22px;
      }
      .empty {
        margin: 8px 2px;
        font-size: var(--pu-fs-15);
      }
    `,
  ];
}

defineOnce('pulse-runs-sheet', PulseRunsSheet);

declare global {
  interface HTMLElementTagNameMap {
    'pulse-runs-sheet': PulseRunsSheet;
  }
}
