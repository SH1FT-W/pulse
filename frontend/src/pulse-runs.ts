import { css, html, LitElement, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineOnce, dropdownValue } from './ha';
import {
  every,
  formatWhen,
  isRunning,
  lasts,
  ledgerLine,
  runHeights,
  runLine,
  SNOOZE_CHOICES,
  span,
  statusKey,
  type TimeFormat,
  tone,
} from './logic';
import { t } from './strings';
import { puls, shared, tokens } from './styles';
import type { HealthLoad } from './types';

/**
 * Reiter „Laufzeiten“ – die zweite Kategorie neben den Geräten: was ein Gerät tut, nicht ob es sich
 * meldet. Je überwachte Arbeit eine Zeile mit Befund, den gelernten Zahlen und den letzten Läufen als
 * Balken. Ausgewählt wird im Blatt (`pulse-runs-sheet`), hier stehen nur die Aktionen dazu.
 */
export class PulseRuns extends LitElement {
  static properties = {
    loads: { attribute: false },
    enabled: { type: Boolean },
    max: { type: Number },
    language: { type: String },
    timeZone: { attribute: false },
    timeFormat: { attribute: false },
    now: { type: Number },
    readonly: { type: Boolean },
  };

  declare loads: HealthLoad[];
  declare enabled: boolean;
  declare max: number;
  declare language: string;
  declare timeZone: string | undefined;
  declare timeFormat: TimeFormat;
  declare now: number;
  declare readonly: boolean;

  constructor() {
    super();
    this.loads = [];
    this.enabled = false;
    this.max = 25;
    this.language = 'en';
    this.now = Date.now() / 1000;
    this.readonly = false;
  }

  private fire(name: string, detail?: Record<string, unknown>): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  private onMenu(load: HealthLoad, event: Event): void {
    const value = dropdownValue(event);
    if (this.readonly || value === null) return;
    if (value === 'serviced') this.fire('run-serviced', { id: load.id, name: load.name });
    else if (value === 'remove') this.fire('run-remove', { id: load.id, name: load.name });
    else if (value === 'pause')
      this.fire('run-change', { id: load.id, changes: { ignored: true } });
    else if (value === 'resume')
      this.fire('run-change', { id: load.id, changes: { ignored: false } });
    else if (value.startsWith('later_')) this.fire('run-later', { id: load.id, choice: value });
  }

  /** „Läuft seit 4 Minuten“, sonst der letzte Lauf mit seiner Dauer. */
  private rightSide(load: HealthLoad): string {
    const lang = this.language;
    if (isRunning(load) && load.running_since !== null)
      return t(lang, 'run_now', { since: span(lang, this.now - load.running_since) });
    if (load.last_duration !== null) return lasts(lang, load.last_duration);
    return '';
  }

  private renderBars(load: HealthLoad) {
    const heights = runHeights(load);
    if (!heights.length) return nothing;
    return html`<span class="bars" aria-hidden="true">
      ${heights.map((h) => html`<span class="bar" style=${`height:${Math.round(h * 100)}%`}></span>`)}
    </span>`;
  }

  private renderStats(load: HealthLoad) {
    const lang = this.language;
    const items: [string, string][] = [];
    if (load.typical !== null) items.push([t(lang, 'run_typical'), lasts(lang, load.typical)]);
    if (load.recent !== null) items.push([t(lang, 'run_recent'), lasts(lang, load.recent)]);
    if (load.longest !== null) items.push([t(lang, 'run_longest'), lasts(lang, load.longest)]);
    if (load.every !== null) items.push([t(lang, 'run_every'), every(lang, load.every)]);
    items.push([t(lang, 'run_count'), String(load.runs)]);
    items.push([t(lang, 'run_ledger'), ledgerLine(lang, load)]);
    if (load.last !== null)
      items.push([
        t(lang, 'run_last', { when: '' }).trim(),
        formatWhen(lang, load.last, this.now, this.timeZone, this.timeFormat),
      ]);
    return html`<dl class="stats">
      ${items.map(([label, value]) => html`<div><dt>${label}</dt><dd>${value}</dd></div>`)}
    </dl>`;
  }

  private renderRow(load: HealthLoad) {
    const lang = this.language;
    const symbol = load.ignored ? 'muted' : tone(load.status);
    const word = load.ignored ? t(lang, 'runs_ignored') : t(lang, statusKey(load.status));
    const menu = this.readonly
      ? nothing
      : html`<ha-dropdown placement="bottom-end" @wa-select=${(e: Event) => this.onMenu(load, e)}>
          <ha-icon-button slot="trigger" .label=${t(lang, 'more_for', { name: load.name })}>
            <ha-icon icon="mdi:dots-vertical"></ha-icon>
          </ha-icon-button>
          <ha-dropdown-item value="serviced"
            ><ha-icon slot="icon" icon="mdi:wrench-clock"></ha-icon>${t(lang, 'runs_serviced')}</ha-dropdown-item
          >
          ${
            load.ignored
              ? html`<ha-dropdown-item value="resume"
                ><ha-icon slot="icon" icon="mdi:eye-outline"></ha-icon>${t(lang, 'runs_unpause')}</ha-dropdown-item
              >`
              : html`<ha-dropdown-item value="pause"
                ><ha-icon slot="icon" icon="mdi:eye-off-outline"></ha-icon>${t(lang, 'runs_ignore')}</ha-dropdown-item
              >`
          }
          ${
            load.status === 'check' || load.status === 'failed'
              ? SNOOZE_CHOICES.map(
                  (c) =>
                    html`<ha-dropdown-item value=${c.value}
                    ><ha-icon slot="icon" icon="mdi:bell-sleep-outline"></ha-icon>${t(lang, c.value)}</ha-dropdown-item
                  >`
                )
              : nothing
          }
          <ha-dropdown-item value="remove"
            ><ha-icon slot="icon" icon="mdi:minus-circle-outline"></ha-icon>${t(lang, 'runs_remove')}</ha-dropdown-item
          >
        </ha-dropdown>`;
    return html`<div class="load">
      <div class="top">
        <ha-icon class=${`ico t-${symbol}`} icon="mdi:engine-outline"></ha-icon>
        <div class="who">
          <b>${load.name}</b>
          <small class="reason">${load.missing ? t(lang, 'runs_gone') : load.reason}</small>
        </div>
        <div class="right">
          <span class=${`word t-${symbol}`}>${word}</span>
          <span class="when">${this.rightSide(load)}</span>
        </div>
        ${menu}
      </div>
      ${this.renderBars(load)}
      <p class="line muted">${runLine(lang, load)}</p>
      <details>
        <summary>${t(lang, 'details')}</summary>
        ${this.renderStats(load)}
        <p class="section-foot">${t(lang, 'runs_serviced_hint')}</p>
      </details>
    </div>`;
  }

  private renderAdd() {
    const lang = this.language;
    if (this.readonly) return nothing;
    if (this.loads.length >= this.max)
      return html`<p class="section-foot">${t(lang, 'runs_max', { n: this.max })}</p>`;
    return html`<div class="list">
      <button class="row action has-icon" type="button" @click=${() => this.fire('run-add-open')}>
        <ha-icon class="ico" icon="mdi:plus-circle-outline"></ha-icon>
        <span class="label">${t(lang, 'runs_add')}</span>
      </button>
    </div>`;
  }

  render() {
    const lang = this.language;
    if (!this.enabled)
      return html`<section class="section">
        <h2 class="cap">${t(lang, 'runs_title')}</h2>
        <div class="list">
          <div class="row has-icon">
            <ha-icon class="ico" icon="mdi:engine-off-outline"></ha-icon>
            <span class="label">${t(lang, 'runs_off_title')}<small>${t(lang, 'runs_off_text')}</small></span>
          </div>
          ${
            this.readonly
              ? nothing
              : html`<button class="row action" type="button" @click=${() => this.fire('show-settings')}>
                <span class="label">${t(lang, 'tab_options')}</span>
                <ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>
              </button>`
          }
        </div>
      </section>`;
    const problems = this.loads.filter(
      (l) => !l.ignored && l.status !== 'ok' && l.status !== 'learning'
    );
    return html`
      <section class="hero">
        <div class="words">
          <h2 class="hl">
            ${
              problems.length
                ? html`<span class="warn"
                  >${
                    problems.length === 1
                      ? t(lang, 'runs_problems_one')
                      : t(lang, 'runs_problems', { n: problems.length })
                  }</span
                >`
                : html`<span class="grad">${t(lang, 'runs_all_good')}</span>`
            }
          </h2>
          <p class="hsub">${t(lang, 'runs_hint')}</p>
        </div>
      </section>
      ${
        this.loads.length
          ? html`<div class="loads">
            ${repeat(
              this.loads,
              (l) => l.id,
              (l) => this.renderRow(l)
            )}
          </div>`
          : html`<section class="section">
            <div class="list">
              <div class="row has-icon">
                <ha-icon class="ico" icon="mdi:engine-outline"></ha-icon>
                <span class="label">${t(lang, 'runs_empty')}<small>${t(lang, 'runs_empty_hint')}</small></span>
              </div>
            </div>
          </section>`
      }
      ${this.renderAdd()}
    `;
  }

  static styles = [
    tokens,
    shared,
    puls,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: var(--pu-sp-16);
      }
      .hero .hl {
        margin: 0;
        font-size: var(--pu-fs-28);
        font-weight: 700;
        letter-spacing: -0.02em;
        line-height: 1.1;
      }
      .hero .hsub {
        margin: 8px 0 0;
        max-width: 56ch;
        color: var(--pu-muted);
        font-size: var(--pu-fs-15);
        line-height: 1.5;
      }
      .warn {
        color: var(--pu-warn-text);
      }
      .loads {
        display: grid;
        gap: var(--pu-sp-12);
      }
      .load {
        padding: 12px 16px 10px;
        border: 1px solid var(--pu-line);
        border-radius: var(--pu-r-20);
        background: var(--pu-card);
      }
      .top {
        display: flex;
        align-items: flex-start;
        gap: 12px;
      }
      .top .ico {
        margin-top: 2px;
        --mdc-icon-size: 22px;
      }
      .t-ok {
        color: var(--pu-accent);
      }
      .t-warn {
        color: var(--pu-warn-text);
      }
      .t-crit {
        color: var(--pu-crit-text);
      }
      .t-muted {
        color: var(--pu-muted);
      }
      .who {
        flex: 1;
        min-width: 0;
        display: grid;
        gap: 2px;
      }
      .who b {
        font-size: var(--pu-fs-15);
      }
      .reason {
        color: var(--pu-muted);
        font-size: var(--pu-fs-13);
        line-height: 1.4;
        text-wrap: pretty;
      }
      .right {
        flex: none;
        display: grid;
        justify-items: end;
        gap: 2px;
        text-align: end;
      }
      .word {
        font-size: var(--pu-fs-13);
        font-weight: 600;
      }
      .when {
        color: var(--pu-muted);
        font-size: var(--pu-fs-11);
        font-variant-numeric: tabular-nums;
      }
      /* Die letzten Läufe als Balken: hoch = lang. Dunkel leuchten sie wie die Rhythmusleisten. */
      .bars {
        display: flex;
        align-items: flex-end;
        gap: 2px;
        height: 34px;
        margin: 10px 0 0;
        padding: 0 1px;
      }
      .bar {
        flex: 1;
        min-width: 2px;
        max-width: 10px;
        border-radius: 2px;
        background: var(--pu-accent);
        opacity: 0.85;
      }
      :host([dark]) .bar {
        box-shadow: 0 0 6px color-mix(in srgb, var(--pu-accent) var(--pulse-glow, 45%), transparent);
      }
      .line {
        margin: 8px 0 0;
        font-size: var(--pu-fs-13);
        font-variant-numeric: tabular-nums;
      }
      details {
        margin-top: 6px;
      }
      summary {
        padding: 6px 0;
        color: var(--pu-accent);
        font-size: var(--pu-fs-13);
        cursor: pointer;
        list-style: none;
      }
      summary::-webkit-details-marker {
        display: none;
      }
      .stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
        gap: 8px 16px;
        margin: 4px 0 8px;
      }
      .stats dt {
        color: var(--pu-muted);
        font-size: var(--pu-fs-11);
        text-transform: uppercase;
        letter-spacing: 0.06em;
      }
      .stats dd {
        margin: 2px 0 0;
        font-size: var(--pu-fs-15);
        font-variant-numeric: tabular-nums;
      }
    `,
  ];
}

defineOnce('pulse-runs', PulseRuns);

declare global {
  interface HTMLElementTagNameMap {
    'pulse-runs': PulseRuns;
  }
}
