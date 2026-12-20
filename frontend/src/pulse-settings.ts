import { css, html, LitElement, nothing } from 'lit';
import { defineOnce, showToast } from './ha';
import {
  arrivePersons,
  candidateLine,
  cleanZ2mBase,
  importantCount,
  manualDevices,
  monitored,
  settingsHero,
  targetFallbackName,
  targetIcon,
  templateExample,
  timeOptions,
  weekdayChoices,
} from './logic';
import type { Choice } from './pulse-picker';
import { KIND_KEYS, TEMPLATE_KINDS } from './pulse-template-sheet';
import { type StringKey, t } from './strings';
import { puls, shared, tokens } from './styles';
import type { Settings, Snapshot, TemplateKind } from './types';
import './pulse-dayband';
import './pulse-picker';

/** Choices for "important device unreachable" (minutes, as in `const.IMPORTANT_UNREACHABLE_CHOICES`) */
const UNREACHABLE_MINUTES = [2, 5, 10, 20] as const;
// "Oft nicht erreichbar" ends after this many hours without an outage; 0 = after the 7-day window
const OFTEN_CALM_HOURS = [6, 12, 24, 72, 0] as const;

type LevelKey = keyof Settings['levels'];

/** Integrations whose availability Pulse reads as reachability (server: AVAILABILITY_INTEGRATIONS). */
const BUILTIN_ROWS: readonly { via: string; name: string; hint: StringKey }[] = [
  { via: 'zha', name: 'ZHA', hint: 'builtin_zha_hint' },
  { via: 'matter', name: 'Matter', hint: 'builtin_matter_hint' },
];

/**
 * Mitteilungen im Stil „Puls“: Schlagzeile („Pulse meldet sich um 18:00. / Ruhe 22:00–07:30.“) mit dem
 * Tagesband als Bühne, darunter die Einstellungen. Jede Änderung wird sofort gespeichert.
 */
export class PulseSettings extends LitElement {
  static properties = {
    snapshot: { attribute: false },
    page: { type: String },
    language: { type: String },
    now: { type: Number },
    recipients: { type: String },
    names: { attribute: false },
    timeZone: { attribute: false },
    editing: { state: true },
  };

  declare snapshot: Snapshot;
  /** notify = Mitteilungen, options = Einstellungen (was Pulse überwacht, Zigbee2MQTT) */
  declare page: 'notify' | 'options';
  declare language: string;
  declare now: number;
  declare recipients: string;
  /** Anzeigenamen für notify-Dienste und Personen (aus hass.states) */
  declare names: Record<string, string>;
  /** Zeitzone von Home Assistant (schon geprüft) */
  declare timeZone: string | undefined;
  /** Own text being edited (sheet open) */
  declare editing: TemplateKind | null;

  constructor() {
    super();
    this.language = 'en';
    this.now = 0;
    this.recipients = '';
    this.names = {};
    this.timeZone = undefined;
    this.editing = null;
  }

  private save(settings: Record<string, unknown>): void {
    this.dispatchEvent(
      new CustomEvent('settings-change', { detail: { settings }, bubbles: true, composed: true })
    );
  }

  private fire(name: string, detail: object = {}): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  /** Zeile mit Pfeil, die woanders hinführt (ganze Zeile tippbar). */
  private linkRow(label: string, value: string, onTap: () => void) {
    return html`<button class="row link" type="button" @click=${onTap}>
      <span class="label">${label}</span>
      <span class="value">${value}</span>
      <ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>
    </button>`;
  }

  /**
   * Schreibt in Zigbee2MQTT nur nach Rückfrage (Blatt im Panel): an = „Aktiv“, gerade angefragt =
   * „Angefragt“, sonst Schalter-Zeile, die die Rückfrage öffnet.
   */
  private z2mOptionRow(
    label: StringKey,
    hint: StringKey,
    active: boolean,
    requestedAt: number | null | undefined,
    event: string
  ) {
    const lang = this.language;
    const content = html`<span class="label">${t(lang, label)}<small>${t(lang, hint)}</small></span>`;
    if (active)
      return html`<div class="row">${content}<span class="value t-ok on"><ha-icon icon="mdi:check-circle"></ha-icon>${t(lang, 'zigbee_active')}</span></div>`;
    const requested = typeof requestedAt === 'number' && this.now - requestedAt < 120;
    if (requested)
      return html`<div class="row">${content}<span class="value">${t(lang, 'zigbee_requested')}</span></div>`;
    return this.toggleRow(content, false, () => this.fire(event));
  }

  /** ZHA and Matter say by themselves whether a device is reachable (#33): shown, nothing to switch on. */
  private renderBuiltin() {
    const lang = this.language;
    const rows = BUILTIN_ROWS.filter((row) => (this.snapshot.builtin?.[row.via] ?? 0) > 0);
    if (rows.length === 0) return nothing;
    return html`<section class="section">
      <h3 class="section-title">${t(lang, 'builtin_title')}</h3>
      <div class="list">
        ${rows.map(
          (row) => html`<div class="row">
            <span class="label">${row.name}<small>${t(lang, row.hint)}</small></span>
            <span class="value t-ok on"
              ><ha-icon icon="mdi:check-circle"></ha-icon>${this.snapshot.builtin?.[row.via] ?? 0}</span
            >
          </div>`
        )}
      </div>
    </section>`;
  }

  /** Basisthema von Zigbee2MQTT: prüfen, dann speichern; Ungültiges als Hinweis und zurücksetzen. */
  private onZ2mBase(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const current = this.snapshot.settings.z2m_base;
    const base = cleanZ2mBase(input.value);
    if (base === null) {
      showToast(this, t(this.language, 'z2m_base_invalid'));
      input.value = current;
      return;
    }
    input.value = base;
    if (base !== current) this.save({ z2m_base: base });
  }

  private targetLabel(service: string): string {
    return this.names[service] ?? targetFallbackName(service);
  }

  private toggleTarget(service: string, on: boolean): void {
    const current =
      this.snapshot.settings.targets ?? this.snapshot.default_targets ?? this.snapshot.targets;
    const next = on ? [...new Set([...current, service])] : current.filter((x) => x !== service);
    this.save({ targets: next });
  }

  private times(current: string): Choice[] {
    return timeOptions(current).map((v) => ({ value: v, label: v }));
  }

  /** Personen fürs Heimkommen an/aus (mindestens eine bleibt gewählt, solange es eingeschaltet ist). */
  private togglePerson(person: string, on: boolean): void {
    const current = arrivePersons(this.snapshot.settings);
    const next = on ? [...new Set([...current, person])] : current.filter((p) => p !== person);
    // Die letzte Person abwählen schaltet das Heimkommen aus – eingeschaltet ohne Person täte es nichts
    this.save({ arrive_home: next.length ? { persons: next } : { enabled: false, persons: [] } });
  }

  private pickerRow(
    label: StringKey,
    value: string,
    options: Choice[],
    onPick: (v: string) => void,
    icon?: { icon: string; tone: string }
  ) {
    const lang = this.language;
    return html`<div class=${icon ? 'row has-icon' : 'row'}>
      ${icon ? html`<ha-icon class=${`ico ${icon.tone}`} icon=${icon.icon}></ha-icon>` : nothing}
      <span class="label">${t(lang, label)}</span>
      <pulse-picker
        .language=${lang}
        .label=${t(lang, label)}
        .value=${value}
        .options=${options}
        @change=${(e: CustomEvent<{ value: string }>) => onPick(e.detail.value)}
      ></pulse-picker>
    </div>`;
  }

  /** Ganze Zeile schaltet (≥ 44 px Ziel); der Schalter zeigt nur den Zustand. */
  private toggleRow(
    content: unknown,
    checked: boolean,
    onToggle: (on: boolean) => void,
    icon = false
  ) {
    return html`<div
      class=${icon ? 'row has-icon tappable' : 'row tappable'}
      role="switch"
      tabindex="0"
      aria-checked=${checked ? 'true' : 'false'}
      @click=${() => onToggle(!checked)}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle(!checked);
        }
      }}
    >
      ${content}
      <ha-switch tabindex="-1" aria-hidden="true" .checked=${checked}></ha-switch>
    </div>`;
  }

  private switchRow(
    label: StringKey,
    checked: boolean,
    onToggle: (on: boolean) => void,
    hint?: StringKey
  ) {
    const lang = this.language;
    return this.toggleRow(
      html`<span class="label">${t(lang, label)}${hint ? html`<small>${t(lang, hint)}</small>` : nothing}</span>`,
      checked,
      onToggle
    );
  }

  /** Devices added by hand: one row each (tap = detail, ✕ = remove), then "Add device". */
  private renderManual() {
    const lang = this.language;
    const added = manualDevices(this.snapshot.devices);
    return html`<section class="section">
      <h3 class="section-title">${t(lang, 'manual_title')}</h3>
      <div class="list">
        ${added.map(
          (d) => html`<div class="row has-icon manual">
            <button class="open" type="button" @click=${() => this.fire('open', { id: d.id })}>
              <ha-icon class="ico" icon=${d.icon}></ha-icon>
              <span class="label">${d.name}<small>${candidateLine(d)}</small></span>
            </button>
            <button
              class="remove"
              type="button"
              aria-label=${t(lang, 'manual_remove', { name: d.name })}
              title=${t(lang, 'manual_remove', { name: d.name })}
              @click=${() => this.fire('manual-remove', { id: d.id, name: d.name })}
            >
              <ha-icon icon="mdi:minus-circle-outline"></ha-icon>
            </button>
          </div>`
        )}
        <button class="row action has-icon" type="button" @click=${() => this.fire('manual-add-open')}>
          <ha-icon class="ico add" icon="mdi:plus"></ha-icon>${t(lang, 'manual_add')}
        </button>
      </div>
      <p class="section-foot">${t(lang, 'manual_hint')}</p>
    </section>`;
  }

  /** Battery Notes (#15): take over type, count and last change; follow its changes. Only with notes. */
  private renderBatteryNotes() {
    const lang = this.language;
    const count = this.snapshot.summary.battery_notes ?? 0;
    if (!count) return nothing;
    const s = this.snapshot.settings;
    return html`<section class="section">
      <h3 class="section-title">Battery Notes</h3>
      <div class="list">
        <button class="row action" type="button" @click=${() => this.fire('battery-notes-import', { overwrite: false })}>
          <span class="label">${t(lang, 'notes_import')}<small>${t(lang, 'notes_import_hint', { count })}</small></span>
        </button>
        <button class="row action" type="button" @click=${() => this.fire('battery-notes-import', { overwrite: true })}>
          <span class="label">${t(lang, 'notes_overwrite')}<small>${t(lang, 'notes_overwrite_hint')}</small></span>
        </button>
        ${this.switchRow('notes_follow', s.battery_notes_follow ?? true, (on) => this.save({ battery_notes_follow: on }), 'notes_follow_hint')}
      </div>
    </section>`;
  }

  /** HA areas whose devices are all seasonal (a holiday home, a garden shed). */
  private renderAreas() {
    const lang = this.language;
    const areas = this.snapshot.areas ?? [];
    const seasonal = new Set(this.snapshot.settings.seasonal_areas ?? []);
    const options: Choice[] = [
      { value: 'normal', label: t(lang, 'label_normal') },
      { value: 'seasonal', label: t(lang, 'label_seasonal') },
    ];
    const pick = (id: string, meaning: string) => {
      const next = new Set(seasonal);
      if (meaning === 'seasonal') next.add(id);
      else next.delete(id);
      this.save({ seasonal_areas: [...next] });
    };
    return html`<section class="section">
      <h3 class="section-title">${t(lang, 'seasonal_areas_title')}</h3>
      ${
        areas.length
          ? html`<div class="list">
              ${areas.map(
                (a) => html`<div class="row">
                  <span class="label">${a.name}</span>
                  <pulse-picker
                    .language=${lang}
                    .label=${a.name}
                    .value=${seasonal.has(a.id) ? 'seasonal' : 'normal'}
                    .options=${options}
                    @change=${(e: CustomEvent<{ value: string }>) => pick(a.id, e.detail.value)}
                  ></pulse-picker>
                </div>`
              )}
            </div>`
          : nothing
      }
      <p class="section-foot">${t(lang, areas.length ? 'seasonal_areas_hint' : 'seasonal_areas_none')}</p>
    </section>`;
  }

  /** HA labels with a meaning for Pulse (#20): ignore, or seasonal (quiet while off for the season). */
  private renderLabels() {
    const lang = this.language;
    const labels = this.snapshot.labels ?? [];
    const s = this.snapshot.settings;
    const ignore = new Set(s.ignore_labels ?? []);
    const seasonal = new Set(s.seasonal_labels ?? []);
    const options: Choice[] = [
      { value: 'normal', label: t(lang, 'label_normal') },
      { value: 'ignore', label: t(lang, 'label_ignore') },
      { value: 'seasonal', label: t(lang, 'label_seasonal') },
    ];
    const pick = (id: string, meaning: string) => {
      const nextIgnore = new Set(ignore);
      const nextSeasonal = new Set(seasonal);
      nextIgnore.delete(id);
      nextSeasonal.delete(id);
      if (meaning === 'ignore') nextIgnore.add(id);
      if (meaning === 'seasonal') nextSeasonal.add(id);
      this.save({ ignore_labels: [...nextIgnore], seasonal_labels: [...nextSeasonal] });
    };
    return html`<section class="section">
      <h3 class="section-title">${t(lang, 'labels_title')}</h3>
      ${
        labels.length
          ? html`<div class="list">
              ${labels.map(
                (l) => html`<div class="row">
                  <span class="label">${l.name}</span>
                  <pulse-picker
                    .language=${lang}
                    .label=${l.name}
                    .value=${seasonal.has(l.id) ? 'seasonal' : ignore.has(l.id) ? 'ignore' : 'normal'}
                    .options=${options}
                    @change=${(e: CustomEvent<{ value: string }>) => pick(l.id, e.detail.value)}
                  ></pulse-picker>
                </div>`
              )}
            </div>`
          : nothing
      }
      <p class="section-foot">${t(lang, labels.length ? 'labels_hint' : 'labels_none')}</p>
    </section>`;
  }

  /** Einstellungen: was Pulse überwacht (Netzgeräte) und was es zusätzlich liest (Zigbee2MQTT). */
  private renderOptionsPage(count: number, mains: number) {
    const lang = this.language;
    const s = this.snapshot.settings;
    const z = this.snapshot.z2m;
    return html`
      <section class="hero">
        <div class="words">
          <h2 class="hl">${t(lang, count === 1 ? 'options_hl1_one' : 'options_hl1', { count })}<br /><span class="grad">${t(lang, 'options_hl2')}</span></h2>
          <p class="hsub">${s.mains_beta ? t(lang, 'options_sub_mains', { mains }) : t(lang, 'options_sub')}</p>
        </div>
      </section>

      <div class="cols">
      <section class="section">
        <h3 class="section-title">${t(lang, 'options_watch')}</h3>
        <div class="list">
          ${this.switchRow('mains_beta', s.mains_beta ?? true, (on) => this.save({ mains_beta: on }), 'mains_beta_hint')}
          ${
            s.mains_beta
              ? this.linkRow(t(lang, 'mains_devices'), String(mains), () =>
                  this.fire('show-devices', { filter: 'mains' })
                )
              : nothing
          }
        </div>
      </section>

      ${this.renderManual()}

      ${this.renderLabels()}

      ${this.renderAreas()}

      ${this.renderBatteryNotes()}

      ${this.renderBuiltin()}

      <section class="section">
        <h3 class="section-title">${t(lang, 'zigbee')}</h3>
        ${
          z.present
            ? html`<div class="list z2m">
                ${this.z2mOptionRow('welcome_zigbee_title', 'zigbee_hint', z.last_seen && z.availability, z.requested_at, 'enable-z2m')}
                ${this.z2mOptionRow('health_title', 'health_hint', z.health === true, z.health_requested_at, 'enable-z2m-health')}
              </div>`
            : nothing
        }
        <details class="list adv">
          <summary class="row">
            <span class="label">${t(lang, 'advanced')}</span>
            <ha-icon class="chev" icon="mdi:chevron-down"></ha-icon>
          </summary>
          <label class="row">
            <span class="label">${t(lang, 'z2m_base')}</span>
            <input
              class="text"
              type="text"
              spellcheck="false"
              autocomplete="off"
              autocapitalize="off"
              placeholder="zigbee2mqtt"
              .value=${s.z2m_base}
              @change=${(e: Event) => this.onZ2mBase(e)}
              @keydown=${(e: KeyboardEvent) => {
                // Enter speichert (über change beim Verlassen des Feldes)
                if (e.key === 'Enter' && e.currentTarget instanceof HTMLInputElement)
                  e.currentTarget.blur();
              }}
            />
          </label>
          <p class="row adv-hint">${t(lang, 'z2m_base_hint')}</p>
        </details>
      </section>

      </div>
    `;
  }

  render() {
    const lang = this.language;
    const snap = this.snapshot;
    const s = snap.settings;
    const chosen = s.targets ?? snap.default_targets ?? snap.targets;
    const levels: Choice[] = [
      { value: 'now', label: t(lang, 'level_now') },
      { value: 'daily', label: t(lang, 'level_daily') },
      { value: 'off', label: t(lang, 'level_off') },
    ];
    const level = (key: LevelKey, label: StringKey, icon: string, iconTone: string) =>
      this.pickerRow(label, s.levels[key], levels, (v) => this.save({ levels: { [key]: v } }), {
        icon,
        tone: iconTone,
      });
    const persons = arrivePersons(s);
    const head = settingsHero(lang, s);
    const important = importantCount(snap.devices);
    const own = s.templates ?? {};
    const watched = monitored(snap.devices);
    const mains = watched.filter((d) => d.mains && !d.manual).length;
    // Preview with a real device: preferably one with a room
    const example = watched.find((d) => d.area && !d.mains) ?? watched[0];
    if (this.page === 'options') return this.renderOptionsPage(watched.length, mains);
    return html`
      <section class="hero">
        <div class="words">
          <h2 class="hl">${head.line1}<br /><span class="grad">${head.line2}</span></h2>
          <p class="hsub">${head.sub}</p>
        </div>
        <pulse-dayband
          .settings=${s}
          .language=${lang}
          .timeZone=${this.timeZone}
          .now=${this.now}
          .recipients=${this.recipients}
        ></pulse-dayband>
      </section>

      <div class="cols">

      <section class="section">
        <h3 class="section-title">${t(lang, 'recipients')}</h3>
        <div class="list">
          ${
            snap.targets.length
              ? snap.targets.map((service) =>
                  this.toggleRow(
                    html`<ha-icon class="ico" icon=${targetIcon(service)}></ha-icon>
                      <span class=${this.names[service] ? 'label' : 'label capname'}>${this.targetLabel(service)}</span>`,
                    chosen.includes(service),
                    (on) => this.toggleTarget(service, on),
                    true
                  )
                )
              : html`<div class="row"><span class="label muted">${t(lang, 'recipients_none')}</span></div>`
          }
        </div>
        ${snap.targets.length ? html`<p class="section-foot">${t(lang, 'recipients_hint')}</p>` : nothing}
      </section>

      <section class="section">
        <h3 class="section-title">${t(lang, 'when')}</h3>
        <div class="list">
          ${level('failed', 'level_failed', 'mdi:heart-broken-outline', 't-crit')}
          ${level('check', 'level_check', 'mdi:alert-circle-outline', 't-warn')}
          ${level('battery', 'level_battery', 'mdi:battery-low', '')}
        </div>
        <p class="section-foot">${t(lang, 'levels_hint')}</p>
      </section>

      <section class="section">
        <h3 class="section-title">${t(lang, 'times')}</h3>
        <div class="list">
          ${this.pickerRow('summary_time', s.summary_time, this.times(s.summary_time), (v) => this.save({ summary_time: v }))}
          ${this.switchRow('weekly_summary', s.weekly_summary ?? false, (on) => this.save({ weekly_summary: on }), 'weekly_summary_hint')}
          ${
            s.weekly_summary
              ? this.pickerRow('weekly_day', String(s.weekly_day ?? 6), weekdayChoices(lang), (v) =>
                  this.save({ weekly_day: Number(v) })
                )
              : nothing
          }
          ${this.switchRow('quiet', s.quiet.enabled, (on) => this.save({ quiet: { enabled: on } }))}
          ${
            s.quiet.enabled
              ? html`${this.pickerRow('quiet_from', s.quiet.start, this.times(s.quiet.start), (v) => this.save({ quiet: { start: v } }))}
                ${this.pickerRow('quiet_to', s.quiet.end, this.times(s.quiet.end), (v) => this.save({ quiet: { end: v } }))}`
              : nothing
          }
        </div>
        ${s.quiet.enabled ? html`<p class="section-foot">${t(lang, 'quiet_hint')}</p>` : nothing}
      </section>

      <section class="section">
        <h3 class="section-title">${t(lang, 'special')}</h3>
        <div class="list">
          ${this.switchRow('critical', s.critical_alerts, (on) => this.save({ critical_alerts: on }), 'critical_hint')}
          ${this.linkRow(t(lang, 'important_devices'), String(important), () => this.fire('show-devices', { filter: 'important' }))}
          ${this.pickerRow(
            'important_unreachable',
            String(s.important_unreachable_minutes ?? 10),
            UNREACHABLE_MINUTES.map((n) => ({
              value: String(n),
              label: t(lang, 'after_minutes', { n }),
            })),
            (v) => this.save({ important_unreachable_minutes: Number(v) })
          )}
          ${this.pickerRow(
            'often_calm',
            String(s.often_calm_hours ?? 24),
            OFTEN_CALM_HOURS.map((n) => ({
              value: String(n),
              label: n ? t(lang, 'often_calm_after', { n }) : t(lang, 'often_calm_week'),
            })),
            (v) => this.save({ often_calm_hours: Number(v) })
          )}
          ${this.switchRow(
            'arrive',
            s.arrive_home.enabled,
            (on) =>
              this.save({
                arrive_home: {
                  enabled: on,
                  // Beim Einschalten ohne Auswahl: die erste Person, sonst bleibt die Auswahl
                  persons: persons.length || !on ? persons : snap.persons.slice(0, 1),
                },
              }),
            'arrive_hint'
          )}
          ${
            s.arrive_home.enabled
              ? snap.persons.length
                ? snap.persons.map((person) =>
                    this.toggleRow(
                      html`<ha-icon class="ico" icon="mdi:account-outline"></ha-icon>
                        <span class="label">${this.names[person] ?? person}</span>`,
                      persons.includes(person),
                      (on) => this.togglePerson(person, on),
                      true
                    )
                  )
                : html`<div class="row"><span class="label muted">${t(lang, 'persons_none')}</span></div>`
              : nothing
          }
          ${this.switchRow('recovered', s.recovered, (on) => this.save({ recovered: on }), 'recovered_hint')}
        </div>
      </section>

      <section class="section">
        <h3 class="section-title">${t(lang, 'texts')}</h3>
        <div class="list">
          ${TEMPLATE_KINDS.map((kind) =>
            this.linkRow(
              t(lang, KIND_KEYS[kind]),
              t(
                lang,
                own[`${kind}_title`] != null || own[`${kind}_message`] != null
                  ? 'tpl_custom'
                  : 'tpl_default'
              ),
              () => {
                this.editing = kind;
              }
            )
          )}
        </div>
        <p class="section-foot">${t(lang, 'texts_hint')}</p>
      </section>

      <section class="section">
        <h3 class="section-title">${t(lang, 'try_it')}</h3>
        <div class="list">
          <button class="row action" type="button" @click=${() => this.fire('test')}>${t(lang, 'test')}</button>
          <button class="row action" type="button" @click=${() => this.fire('summary')}>${t(lang, 'summary_now')}</button>
        </div>
      </section>
      </div>
      <pulse-template-sheet
        .open=${this.editing !== null}
        .kind=${this.editing ?? 'failed'}
        .language=${lang}
        .current=${own}
        .defaults=${snap.template_defaults ?? {}}
        .vars=${snap.template_vars ?? []}
        .example=${templateExample(example)}
        @template-save=${(e: CustomEvent<{ templates: Record<string, string | null> }>) =>
          this.save({ templates: e.detail.templates })}
        @closed=${() => {
          this.editing = null;
        }}
      ></pulse-template-sheet>
    `;
  }

  static styles = [
    tokens,
    shared,
    puls,
    css`
      :host {
        display: block;
        container-type: inline-size;
      }
      /* Schlagzeile wie in der Übersicht, das Tagesband zeigt live, was die Einstellungen bewirken */
      .hero {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(340px, 470px);
        gap: 24px 48px;
        align-items: end;
        margin-bottom: 32px;
      }
      .hl {
        margin: 0;
        font-family: var(--pu-display);
        font-size: clamp(32px, 4.2cqi, var(--pu-fs-56));
        line-height: 1.04;
        font-weight: 800;
        letter-spacing: -0.025em;
        text-wrap: balance;
      }
      .hsub {
        margin: 14px 0 0;
        max-width: 46ch;
        font-size: clamp(var(--pu-fs-15), 1.6cqi, var(--pu-fs-17));
        line-height: 1.42;
        letter-spacing: -0.01em;
        color: var(--pu-muted);
        text-wrap: pretty;
      }
      /* Abschnitte in zwei Spalten, auf schmalen Bildschirmen eine */
      .cols {
        columns: 2 380px;
        column-gap: 24px;
        padding-top: 24px;
        border-top: 1px solid var(--pu-line);
      }
      .section {
        break-inside: avoid;
        margin-bottom: 28px;
      }
      .z2m {
        margin-bottom: var(--pu-sp-12);
      }
      .on {
        display: inline-flex;
        align-items: center;
        gap: var(--pu-sp-4);
        --mdc-icon-size: 18px;
      }
      .row .value.t-ok {
        color: var(--pu-ok-text);
      }
      /* Device added by hand: the row opens the detail, the minus removes it */
      .manual {
        padding: 0;
        gap: 0;
      }
      .manual .open {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: max(48px, var(--pu-hit));
        padding: 6px 4px 6px 16px;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .manual .open .ico {
        flex: none;
        color: var(--pu-muted);
        --mdc-icon-size: 20px;
      }
      .manual .open .label small {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .manual .remove {
        flex: none;
        display: grid;
        place-items: center;
        width: var(--pu-hit);
        height: var(--pu-hit);
        margin-inline-end: 6px;
        border: 0;
        border-radius: 50%;
        background: none;
        color: var(--pu-crit-text);
        cursor: pointer;
        --mdc-icon-size: 22px;
        -webkit-tap-highlight-color: transparent;
      }
      .manual button:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: -2px;
      }
      @media (hover: hover) {
        .manual .open:hover,
        .manual .remove:hover {
          background: color-mix(in srgb, var(--primary-text-color) 4%, transparent);
        }
      }
      .row > .ico.add {
        color: var(--pu-accent);
      }
      .capname {
        text-transform: capitalize;
      }
      /* „Erweitert“: zugeklappte Zeile, darin das Zigbee2MQTT-Thema */
      .adv summary {
        list-style: none;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .adv summary::-webkit-details-marker {
        display: none;
      }
      .adv summary:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: -2px;
      }
      .adv .chev {
        transition: transform 0.2s;
      }
      .adv[open] .chev {
        transform: rotate(180deg);
      }
      .adv-hint {
        margin: 0;
        font-size: var(--pu-fs-13);
        line-height: 1.4;
        color: var(--pu-muted);
      }
      /* Textfeld rechts in der Zeile, ruhig wie ein Wert */
      .text {
        flex: 0 1 50%;
        min-width: 0;
        min-height: var(--pu-hit);
        padding: 0 10px;
        box-sizing: border-box;
        border: 1px solid transparent;
        border-radius: 8px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-15);
        text-align: end;
      }
      .text:focus {
        outline: none;
        border-color: var(--pu-accent);
      }
      @container (max-width: 1000px) {
        .hero {
          grid-template-columns: minmax(0, 1fr);
        }
        pulse-dayband {
          max-width: 560px;
        }
      }
      @container (max-width: 600px) {
        .hl {
          font-size: clamp(30px, 9.5cqi, 40px);
        }
        .hsub {
          font-size: var(--pu-fs-15);
        }
        .hero {
          margin-bottom: 24px;
        }
      }
    `,
  ];
}

defineOnce('pulse-settings', PulseSettings);

declare global {
  interface HTMLElementTagNameMap {
    'pulse-settings': PulseSettings;
  }
}
