import { css, html, LitElement, nothing, type PropertyValues } from 'lit';
import {
  defineOnce,
  dropdownValue,
  dropFocusAfterPointer,
  errorText,
  type HomeAssistant,
  navigateTo,
  showMenuButton,
  showToast,
  trackInput,
  type Unsubscribe,
} from './ha';
import { loadListPrefs, saveListPrefs } from './list-prefs';
import type { DeviceFilter, GroupBy, SortBy } from './logic';
import {
  canEdit,
  dateInputValue,
  dayStartsOf,
  flagChanges,
  formatWhen,
  memoize,
  monitored,
  nextRetryDelay,
  PAUSE_CHOICES,
  parseCandidates,
  parseSpans,
  pauseHours,
  pauseLatest,
  RETRY_FIRST,
  snoozeChoice,
  targetFallbackName,
  timeFormatOf,
  validTimeZone,
} from './logic';
import { WHATS_NEW, type ZigbeeOffer } from './pulse-welcome';
import { t } from './strings';
import { shared, tokens } from './styles';
import type {
  ManualCandidate,
  PowerSwitchChoice,
  Settings,
  Snapshot,
  SnapshotMessage,
} from './types';
import { detectMode, markSeen, type StorageLike, type WelcomeMode } from './welcome';
import './pulse-add-sheet';
import type { BatchMode } from './pulse-batch-sheet';
import './pulse-batch-sheet';
import './pulse-change-sheet';
import './pulse-switch-sheet';
import type { StockChange } from './pulse-stock-sheet';
import './pulse-stock-sheet';
import './pulse-device-sheet';
import './pulse-mark';
import './pulse-devices';
import './pulse-overview';
import './pulse-segmented';
import './pulse-settings';
import './pulse-sheet';

declare const __PULSE_VERSION__: string;

type View = 'overview' | 'devices' | 'settings' | 'options';

interface Route {
  path: string;
  prefix: string;
}

/** A switch choice from the server, checked field by field. */
function isPowerChoice(value: unknown): value is PowerSwitchChoice {
  if (typeof value !== 'object' || value === null) return false;
  const id: unknown = Reflect.get(value, 'entity_id');
  const name: unknown = Reflect.get(value, 'name');
  return typeof id === 'string' && typeof name === 'string';
}

/** localStorage if the browser allows it, otherwise nothing (then no welcome is shown). */
function storage(): StorageLike | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Decided on load, before the panel itself stores anything (like FLODE). */
function startMode(): WelcomeMode | null {
  const store = storage();
  if (!store) return null;
  try {
    return detectMode(store, __PULSE_VERSION__, WHATS_NEW.length > 0);
  } catch {
    return null;
  }
}

/** What in `hass` changes the display (anything else, e.g. foreign states, does not render). */
function hassKey(hass: HomeAssistant): string {
  return [
    hass.language,
    hass.themes?.darkMode,
    hass.dockedSidebar,
    hass.kioskMode,
    hass.config?.time_zone,
    hass.locale?.time_format,
    hass.user?.is_admin,
  ].join('|');
}

/** Sidebar panel "Pulse", laid out like FLODE: title, segments, actions; the view below. */
export class PulsePanel extends LitElement {
  static properties = {
    hass: { attribute: false },
    narrow: { type: Boolean },
    route: { attribute: false },
    snapshot: { state: true },
    now: { state: true },
    openId: { state: true },
    welcome: { state: true },
    error: { state: true },
    groupBy: { state: true },
    sortBy: { state: true },
    filter: { state: true },
    pauseDate: { state: true },
    confirmZigbee: { state: true },
    confirmHealth: { state: true },
    addOpen: { state: true },
    stockOpen: { state: true },
    candidates: { state: true },
    batch: { state: true },
    change: { state: true },
    powerFor: { state: true },
    powerChoices: { state: true },
  };

  declare hass: HomeAssistant | undefined;
  declare narrow: boolean;
  declare route: Route | undefined;
  declare snapshot: SnapshotMessage | null;
  /** "Now" in seconds: only every 30 s and with a new snapshot, not on every render */
  declare now: number;
  declare openId: string | null;
  declare welcome: WelcomeMode | null;
  declare error: string | null;
  declare groupBy: GroupBy;
  declare sortBy: SortBy;
  /** "Pause until a date": the day picked while the sheet is open; null = closed */
  declare pauseDate: string | null;
  /** Filter of the device list, also set by the overview (temporary, does not change the grouping) */
  declare filter: DeviceFilter | null;
  /** Confirmation before writing to Zigbee2MQTT */
  declare confirmZigbee: boolean;
  /** Confirmation before switching on the Z2M health check ("radio counter") */
  declare confirmHealth: boolean;
  /** Sheet "Add device" open (Settings → Added by hand) */
  declare addOpen: boolean;
  /** Sheet "Battery stock" open (#25) */
  declare stockOpen: boolean;
  /** Devices that can be added by hand; null = loading */
  declare candidates: ManualCandidate[] | null;
  /** Several devices at once (#13): open with its mode and the devices chosen beforehand */
  declare batch: { open: boolean; mode: BatchMode; ids: string[] };
  /** One recorded battery change being corrected or deleted (#31) */
  declare change: { open: boolean; id: string; at: number };
  /** Choosing the switch that powers a device (#16): which device, and the switches (null = loading) */
  declare powerFor: string | null;
  declare powerChoices: PowerSwitchChoice[] | null;

  private unsub: Promise<Unsubscribe> | null = null;
  private clock: number | undefined;
  private retryTimer: number | undefined;
  private retryDelay = RETRY_FIRST;
  private namesCache: { key: string; value: Record<string, string> } = { key: '{}', value: {} };

  /** Same input, same array, so the children do not render again */
  private readonly spans = memoize((raw: unknown) => parseSpans(raw));
  private readonly watched = memoize((devices: Snapshot['devices']) => monitored(devices));
  private readonly dayStarts = memoize((snap: Snapshot) => dayStartsOf(snap));

  constructor() {
    super();
    this.narrow = false;
    this.snapshot = null;
    this.now = Date.now() / 1000;
    this.openId = null;
    this.welcome = startMode();
    this.error = null;
    const list = loadListPrefs(storage());
    this.groupBy = list.group;
    this.sortBy = list.sort;
    this.pauseDate = null;
    this.filter = null;
    this.confirmZigbee = false;
    this.confirmHealth = false;
    this.addOpen = false;
    this.stockOpen = false;
    this.candidates = null;
    this.batch = { open: false, mode: 'replaced', ids: [] };
    this.change = { open: false, id: '', at: 0 };
    this.powerFor = null;
    this.powerChoices = null;
  }

  private get language(): string {
    return this.hass?.language ?? 'en';
  }

  private get timeZone(): string | undefined {
    return validTimeZone(this.hass?.config?.time_zone);
  }

  private get timeFormat() {
    return timeFormatOf(this.hass?.locale?.time_format);
  }

  /** Non-admins see everything but change nothing (the server only lets them read). */
  private get readonly(): boolean {
    return !canEdit(this.hass?.user);
  }

  private get view(): View {
    const path = this.route?.path ?? '';
    // Notifications are for admins only
    if (path.startsWith('/settings')) return this.readonly ? 'overview' : 'settings';
    if (path.startsWith('/options')) return this.readonly ? 'overview' : 'options';
    if (path.startsWith('/devices')) return 'devices';
    return 'overview';
  }

  private readonly onMenuHidden = (e: Event): void => {
    // Menus only, no tooltip or the like: otherwise e.g. the search field would lose the focus
    const source = e.composedPath()[0];
    if (source instanceof HTMLElement && source.localName.endsWith('dropdown'))
      dropFocusAfterPointer();
  };

  connectedCallback(): void {
    super.connectedCallback();
    trackInput();
    // All menus (⋮, pickers, group by) report closing up to here (composed)
    this.addEventListener('wa-after-hide', this.onMenuHidden);
    this.openDeepLink();
    this.now = Date.now() / 1000;
    this.clock = window.setInterval(() => {
      this.now = Date.now() / 1000;
    }, 30_000);
    this.ensureSubscribed();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('wa-after-hide', this.onMenuHidden);
    window.clearInterval(this.clock);
    window.clearTimeout(this.retryTimer);
    this.retryTimer = undefined;
    this.unsubscribe();
  }

  private unsubscribe(): void {
    const unsub = this.unsub;
    this.unsub = null;
    // Unsubscribing itself can fail too (connection just gone): swallow both quietly
    void unsub?.then(
      (u) => Promise.resolve(u()).catch(() => undefined),
      () => undefined
    );
  }

  /** Push link `/pulse?device=…`: open the device detail (also when the panel is already open). */
  private deepLink = '';

  private openDeepLink(): void {
    const device = new URLSearchParams(location.search).get('device') ?? '';
    if (device && device !== this.deepLink) this.openId = device;
    this.deepLink = device;
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('route')) this.openDeepLink();
    // Notifications are for admins only: replace the address accordingly
    if (
      this.hass?.user &&
      this.readonly &&
      ['/settings', '/options'].some((p) => (this.route?.path ?? '').startsWith(p))
    )
      navigateTo('/pulse', true);
  }

  /**
   * HA sets `hass` anew on every state change in the home. Pulse only renders again when something it shows
   * changes (language, dark mode, sidebar, time zone, names of the recipients).
   */
  protected shouldUpdate(changed: PropertyValues<this>): boolean {
    this.ensureSubscribed();
    if (changed.size !== 1 || !changed.has('hass')) return true;
    const before = changed.get('hass');
    if (!before || !this.hass) return true;
    const names = this.namesCache.value;
    return hassKey(before) !== hassKey(this.hass) || this.names() !== names;
  }

  protected updated(): void {
    // Dark mode: raised surfaces for the sheet and the active segment (like iOS)
    this.toggleAttribute('dark', this.hass?.themes?.darkMode === true);
  }

  /** Language of the subscription; when it changes, subscribe again (reasons arrive translated). */
  private subscribedLanguage = '';

  private ensureSubscribed(): void {
    if (!this.hass || !this.isConnected) return;
    if (this.unsub && this.subscribedLanguage !== this.hass.language) this.unsubscribe();
    if (!this.unsub && this.retryTimer === undefined) this.subscribe();
  }

  private subscribe(): void {
    if (!this.hass) return;
    this.subscribedLanguage = this.hass.language;
    const promise = this.hass.connection.subscribeMessage<SnapshotMessage>(
      (snapshot) => {
        this.snapshot = snapshot;
        this.now = Date.now() / 1000;
        this.error = null;
        this.retryDelay = RETRY_FIRST;
      },
      { type: 'pulse/subscribe', language: this.hass.language }
    );
    this.unsub = promise;
    promise.catch((err: unknown) => {
      if (this.unsub !== promise) return;
      this.unsub = null;
      this.error = errorText(err);
      if (!this.isConnected) return;
      // Do not retry on every hass update but with growing delays
      const delay = this.retryDelay;
      this.retryDelay = nextRetryDelay(delay);
      this.retryTimer = window.setTimeout(() => {
        this.retryTimer = undefined;
        this.ensureSubscribed();
      }, delay);
    });
  }

  private async call(
    message: Record<string, unknown> & { type: string },
    done?: string
  ): Promise<unknown> {
    if (!this.hass) return undefined;
    try {
      const result = await this.hass.callWS<unknown>(message);
      if (done) showToast(this, done);
      return result ?? null;
    } catch (err) {
      showToast(this, errorText(err));
      return undefined;
    }
  }

  private go(view: View): void {
    if (view !== 'devices') this.filter = null;
    navigateTo(view === 'overview' ? '/pulse' : `/pulse/${view}`);
  }

  private loaded(): Snapshot | null {
    const snap = this.snapshot;
    return snap === null || snap.loaded === false ? null : snap;
  }

  private onDeviceChange(id: string, changes: Record<string, unknown>): void {
    const device = this.loaded()?.devices.find((d) => d.id === id);
    void this.call({ type: 'pulse/device', device_id: id, ...changes });
    if (changes.ignored === true && device) {
      this.openId = null;
      showToast(this, t(this.language, 'ignored_done', { name: device.name }), {
        text: t(this.language, 'undo'),
        action: () => void this.call({ type: 'pulse/device', device_id: id, ignored: false }),
      });
    }
  }

  private async onReplaced(id: string): Promise<void> {
    const lang = this.language;
    const done = await this.call({ type: 'pulse/replaced', device_id: id });
    if (done === undefined) return;
    // Close the sheet: an open modal sheet covers HA's toast, "Undo" could not be tapped
    this.openId = null;
    showToast(this, t(lang, 'replaced_done'), {
      text: t(lang, 'undo'),
      action: () => void this.onUndoReplaced(id),
    });
  }

  private onBatchOpen(mode: string, ids: string[]): void {
    if (this.readonly || (mode !== 'replaced' && mode !== 'battery' && mode !== 'flags')) return;
    // The device detail closes: the batch sheet opens in its place
    this.openId = null;
    this.batch = { open: true, mode, ids };
  }

  private onChangeOpen(id: string, at: number): void {
    if (this.readonly) return;
    // The device detail closes: the sheet opens in its place and gives way to the detail again
    this.openId = null;
    this.change = { open: true, id, at };
  }

  private onChangeClosed(): void {
    if (!this.change.open) return;
    this.change = { ...this.change, open: false };
    this.openId = this.change.id;
  }

  /** Correct the date of a recorded change (`at` undefined = today) or delete it (#31). */
  private async onChangeEdit(remove: boolean, at?: number): Promise<void> {
    const lang = this.language;
    const { id, at: from } = this.change;
    this.onChangeClosed();
    const result = await this.call(
      remove
        ? { type: 'pulse/replaced_remove', device_id: id, at: from }
        : { type: 'pulse/replaced_move', device_id: id, from, ...(at === undefined ? {} : { at }) }
    );
    if (result === undefined) return;
    const done = Reflect.get(Object(result), remove ? 'removed' : 'moved') === true;
    showToast(this, t(lang, done ? (remove ? 'change_removed' : 'change_moved') : 'change_gone'));
  }

  private async onReplacedMany(ids: string[], at: number | undefined): Promise<void> {
    const lang = this.language;
    this.batch = { ...this.batch, open: false };
    if (ids.length === 1) {
      const id = ids[0];
      const done = await this.call({
        type: 'pulse/replaced',
        device_id: id,
        ...(at === undefined ? {} : { at }),
      });
      if (done === undefined) return;
      showToast(this, t(lang, 'replaced_done'), {
        text: t(lang, 'undo'),
        action: () => void this.onUndoReplaced(id),
      });
      return;
    }
    const result = await this.call({
      type: 'pulse/replaced_many',
      device_ids: ids,
      ...(at === undefined ? {} : { at }),
    });
    if (result === undefined) return;
    const count = Number(Reflect.get(Object(result), 'count')) || 0;
    showToast(this, t(lang, 'batch_done_replaced', { count }));
  }

  /** Mark several devices important or not, watched or ignored: one `pulse/device` per device. */
  private async onFlagsMany(ids: string[], changes: Record<string, boolean>): Promise<void> {
    this.batch = { ...this.batch, open: false };
    if (!this.hass) return;
    const devices = this.loaded()?.devices ?? [];
    let count = 0;
    for (const id of ids) {
      const device = devices.find((d) => d.id === id);
      if (!device) continue;
      const sent = await this.call({
        type: 'pulse/device',
        device_id: id,
        ...flagChanges(device, changes),
      });
      if (sent === undefined) break;
      count++;
    }
    if (count) showToast(this, t(this.language, 'batch_done_flags', { count }));
  }

  /** Pause until the start of the picked day. */
  private async onPauseDate(): Promise<void> {
    const hours =
      this.pauseDate === null ? null : pauseHours(this.pauseDate, Date.now() / 1000, this.timeZone);
    if (hours === null) return;
    this.pauseDate = null;
    await this.call({ type: 'pulse/pause', hours }, t(this.language, 'pause_done'));
  }

  private async onBatteryMany(ids: string[], changes: Record<string, unknown>): Promise<void> {
    this.batch = { ...this.batch, open: false };
    const result = await this.call({ type: 'pulse/devices_battery', device_ids: ids, ...changes });
    if (result === undefined) return;
    const count = Number(Reflect.get(Object(result), 'count')) || 0;
    showToast(this, t(this.language, 'batch_done_battery', { count }));
  }

  private async onNotesImport(overwrite: boolean): Promise<void> {
    const result = await this.call({ type: 'pulse/battery_notes_import', overwrite });
    if (result === undefined) return;
    const types = Number(Reflect.get(Object(result), 'types')) || 0;
    const changes = Number(Reflect.get(Object(result), 'changes')) || 0;
    showToast(this, t(this.language, 'notes_done', { types, changes }));
  }

  /** Open "Powered by" for a device and load what can power it (fresh each time). */
  private async onPowerOpen(id: string): Promise<void> {
    if (this.readonly) return;
    this.openId = null;
    this.powerChoices = null;
    this.powerFor = id;
    const result = await this.call({ type: 'pulse/power_switch_choices' });
    const choices: unknown = Reflect.get(Object(result), 'choices');
    this.powerChoices = Array.isArray(choices) ? choices.filter(isPowerChoice) : [];
  }

  private async onPowerPick(entity: string | null): Promise<void> {
    const id = this.powerFor;
    this.powerFor = null;
    if (!id) return;
    await this.call(
      { type: 'pulse/power_switch', device_id: id, entity_id: entity },
      t(this.language, entity ? 'power_switch_done' : 'power_switch_removed')
    );
    this.openId = id;
  }

  private async onUndoReplaced(id: string): Promise<void> {
    const lang = this.language;
    const result = await this.call({ type: 'pulse/replaced_undo', device_id: id });
    if (result === undefined) return;
    const undone = Reflect.get(Object(result), 'undone') === true;
    showToast(this, t(lang, undone ? 'replaced_undone' : 'replaced_undo_failed'));
  }

  /**
   * Heartbeat calendar for the device detail (the server answers from its cache). Errors go on to the device
   * detail, which then shows a notice with "Reload".
   */
  private readonly fetchHeartbeat = async (ids: string[], days: number): Promise<unknown> => {
    if (!this.hass) return null;
    return await this.hass.callWS<unknown>({ type: 'pulse/heartbeat', device_ids: ids, days });
  };

  /** When a device reported on one day of the calendar (#35). */
  private readonly fetchTimes = async (id: string, dayStart: number): Promise<unknown> => {
    if (!this.hass) return null;
    return await this.hass.callWS<unknown>({
      type: 'pulse/report_times',
      device_id: id,
      day_start: dayStart,
    });
  };

  private async onConfirmZigbee(): Promise<void> {
    this.confirmZigbee = false;
    await this.call({ type: 'pulse/enable_z2m' }, t(this.language, 'zigbee_sent'));
  }

  private async onConfirmHealth(): Promise<void> {
    this.confirmHealth = false;
    await this.call({ type: 'pulse/enable_z2m_health' }, t(this.language, 'zigbee_sent'));
  }

  /** Open "Add device" and load what can be added (fresh each time: devices come and go). */
  private async onAddOpen(): Promise<void> {
    if (this.readonly) return;
    this.candidates = null;
    this.addOpen = true;
    const result = await this.call({ type: 'pulse/manual_candidates' });
    this.candidates = parseCandidates(result);
  }

  private async onManualAdd(id: string): Promise<void> {
    const name = this.candidates?.find((c) => c.id === id)?.name ?? '';
    this.addOpen = false;
    await this.call(
      { type: 'pulse/manual_device', device_id: id, add: true },
      t(this.language, 'manual_added', { name })
    );
  }

  private async onManualRemove(id: string, name: string): Promise<void> {
    if (this.readonly) return;
    await this.call(
      { type: 'pulse/manual_device', device_id: id, add: false },
      t(this.language, 'manual_removed', { name })
    );
  }

  private onPartnerDismiss(id: string, partner: string): void {
    if (this.readonly) return;
    void this.call({
      type: 'pulse/partner_suggestion_dismiss',
      device_id: id,
      partner_id: partner,
    });
  }

  /** Devices whose battery is due soon (for the filter "Battery"): the same array while unchanged. */
  private readonly dueIds = memoize((snap: Snapshot) =>
    (snap.summary.due_batteries ?? []).map((x) => x.id)
  );

  private async onTest(): Promise<void> {
    const result = await this.call({ type: 'pulse/test' });
    if (result === undefined) return;
    const targets: unknown = Reflect.get(Object(result), 'targets');
    const count = Array.isArray(targets) ? targets.length : 0;
    showToast(
      this,
      count ? t(this.language, 'test_done', { count }) : t(this.language, 'test_none')
    );
  }

  private async onSummary(): Promise<void> {
    const result = await this.call({ type: 'pulse/summary' });
    if (result === undefined) return;
    showToast(
      this,
      t(this.language, Reflect.get(Object(result), 'sent') ? 'summary_sent' : 'summary_empty')
    );
  }

  private onMenu(event: Event): void {
    const value = dropdownValue(event);
    if (value === 'summary' && !this.readonly) void this.onSummary();
    else if (value === 'welcome') this.welcome = 'welcome';
    else if (value === 'integration') navigateTo('/config/integrations/integration/pulse');
    else if (this.readonly) return;
    else if (value === 'resume')
      void this.call({ type: 'pulse/pause', resume: true }, t(this.language, 'pause_resumed'));
    else if (value === 'pause:date') {
      this.pauseDate = dateInputValue(this.now + 7 * 86400, this.timeZone);
    } else if (value?.startsWith('pause:')) {
      const raw = value.slice('pause:'.length);
      void this.call(
        { type: 'pulse/pause', hours: raw === 'open' ? null : Number(raw) },
        t(this.language, 'pause_done')
      );
    }
  }

  private welcomeDone(): void {
    this.welcome = null;
    const store = storage();
    try {
      if (store) markSeen(store, __PULSE_VERSION__);
    } catch {
      // Without storage the sheet comes back next time; no error
    }
  }

  private zigbeeOffer(snap: Snapshot): ZigbeeOffer {
    if (!snap.z2m.present || this.readonly) return 'none';
    return snap.z2m.last_seen && snap.z2m.availability ? 'on' : 'offer';
  }

  /**
   * Display names of recipients (notify service → device) and persons. Stays the same object while nothing
   * changes; that is how shouldUpdate knows whether a hass update concerns the display.
   */
  private names(): Record<string, string> {
    const names: Record<string, string> = {};
    const states = this.hass?.states ?? {};
    const snap = this.loaded();
    for (const target of snap?.targets ?? []) {
      const name = (
        target.startsWith('notify.')
          ? states[target]
          : states[`device_tracker.${target.replace(/^mobile_app_/, '')}`]
      )?.attributes.friendly_name;
      if (typeof name === 'string') names[target] = name;
    }
    for (const person of snap?.persons ?? []) {
      const name = states[person]?.attributes.friendly_name;
      if (typeof name === 'string') names[person] = name;
    }
    const key = JSON.stringify(names);
    if (key !== this.namesCache.key) this.namesCache = { key, value: names };
    return this.namesCache.value;
  }

  /** "To Alex’ iPhone": who gets the notifications (for the day band). */
  private recipients(snap: Snapshot, names: Record<string, string>): string {
    const lang = this.language;
    // Non-admins get no recipients from the server (notifications belong to the admins)
    if (this.readonly) return '';
    const chosen = (snap.settings.targets ?? snap.default_targets ?? snap.targets).filter((x) =>
      snap.targets.includes(x)
    );
    if (!chosen.length) return t(lang, 'day_nobody');
    const label = (service: string) => names[service] ?? targetFallbackName(service);
    const first = chosen.slice(0, 2).map(label).join(', ');
    return t(lang, 'day_to', {
      names: chosen.length > 2 ? `${first} +${chosen.length - 2}` : first,
    });
  }

  private renderHead() {
    const lang = this.language;
    const tabs = [
      { value: 'overview', label: t(lang, 'tab_overview') },
      { value: 'devices', label: t(lang, 'tab_devices') },
      ...(this.readonly
        ? []
        : [
            { value: 'settings', label: t(lang, 'tab_notify') },
            { value: 'options', label: t(lang, 'tab_options') },
          ]),
    ];
    return html`<header class="head">
      <div class="brand" title=${t(lang, 'subtitle')}>
        <pulse-mark flat></pulse-mark>
        <span>${t(lang, 'title')}</span>
      </div>
      <pulse-segmented
        .options=${tabs}
        .value=${this.view}
        .label=${t(lang, 'title')}
        @change=${(e: CustomEvent<{ value: string }>) => {
          const v = e.detail.value;
          if (v === 'overview' || v === 'devices' || v === 'settings' || v === 'options')
            this.go(v);
        }}
      ></pulse-segmented>
    </header>`;
  }

  private saveList(): void {
    saveListPrefs(storage(), { group: this.groupBy, sort: this.sortBy });
  }

  private renderView(snap: Snapshot) {
    const lang = this.language;
    const now = this.now;
    const zone = this.timeZone;
    const names = this.names();
    if (this.view === 'settings' || this.view === 'options') {
      return html`<pulse-settings
        .page=${this.view === 'options' ? 'options' : 'notify'}
        .snapshot=${snap}
        .language=${lang}
        .timeZone=${zone}
        .now=${now}
        .recipients=${this.recipients(snap, names)}
        .names=${names}
        @settings-change=${(e: CustomEvent<{ settings: Partial<Settings> }>) =>
          void this.call({ type: 'pulse/settings', settings: e.detail.settings })}
        @test=${() => void this.onTest()}
        @summary=${() => void this.onSummary()}
        @show-devices=${(e: CustomEvent<{ filter: DeviceFilter | null }>) => {
          this.filter = e.detail.filter;
          this.go('devices');
        }}
        @manual-add-open=${() => void this.onAddOpen()}
        @battery-notes-import=${(e: CustomEvent<{ overwrite: boolean }>) =>
          void this.onNotesImport(e.detail.overwrite)}
        @manual-remove=${(e: CustomEvent<{ id: string; name: string }>) =>
          void this.onManualRemove(e.detail.id, e.detail.name)}
      ></pulse-settings>`;
    }
    if (this.view === 'devices') {
      return html`<pulse-devices
        .devices=${snap.devices}
        .language=${lang}
        .timeZone=${zone}
        .timeFormat=${this.timeFormat}
        .now=${now}
        .start=${snap.strip_start}
        .days=${snap.strip_days}
        .dayStarts=${this.dayStarts(snap)}
        .bucketHours=${snap.bucket_hours}
        .noData=${this.spans(snap.no_data)}
        .readonly=${this.readonly}
        .groupBy=${this.groupBy}
        .sortBy=${this.sortBy}
        .filter=${this.filter}
        .dueIds=${this.dueIds(snap)}
        @group-change=${(e: CustomEvent<{ group: GroupBy }>) => {
          this.groupBy = e.detail.group;
          this.saveList();
        }}
        @filter-clear=${() => {
          this.filter = null;
        }}
        @sort-change=${(e: CustomEvent<{ sort: SortBy }>) => {
          this.sortBy = e.detail.sort;
          this.saveList();
        }}
        @filter-change=${(e: CustomEvent<{ filter: DeviceFilter }>) => {
          this.filter = e.detail.filter;
        }}
      ></pulse-devices>`;
    }
    return html`<pulse-overview
      .snapshot=${snap}
      .language=${lang}
      .timeZone=${zone}
      .timeFormat=${this.timeFormat}
      .now=${now}
      .dayStarts=${this.dayStarts(snap)}
      .noData=${this.spans(snap.no_data)}
      .recipients=${this.recipients(snap, names)}
      .readonly=${this.readonly}
      @show-devices=${(e: CustomEvent<{ filter: DeviceFilter | null }>) => {
        this.filter = e.detail.filter;
        this.go('devices');
      }}
      @show-settings=${() => this.go('settings')}
    ></pulse-overview>`;
  }

  private renderContent() {
    const lang = this.language;
    const snap = this.snapshot;
    // Subscription lost: keep showing the last state with a notice above (it reconnects)
    const lost = this.error
      ? html`<ha-alert alert-type="warning" title=${this.error}>${t(lang, 'connection_lost')}</ha-alert>`
      : nothing;
    if (!snap) return this.error ? lost : html`<p class="muted center">${t(lang, 'loading')}</p>`;
    if (snap.loaded === false)
      return html`${lost}<ha-alert alert-type="info">${t(lang, 'not_loaded')}</ha-alert>`;
    return html`${lost}${this.renderPause(snap)}${this.renderView(snap)}`;
  }

  /** While paused: when it ends, what that means, and a way back. */
  private renderPause(snap: Snapshot) {
    const pause = snap.pause;
    if (!pause) return nothing;
    const lang = this.language;
    const title = pause.until
      ? t(lang, 'pause_until', {
          when: formatWhen(lang, pause.until, snap.now, this.timeZone, this.timeFormat),
        })
      : t(lang, 'pause_open');
    return html`<ha-alert class="pause" alert-type="info" title=${title}>
      ${t(lang, 'pause_text')}
      ${
        this.readonly
          ? nothing
          : html`<ha-button slot="action" appearance="plain" @click=${() =>
              void this.call({ type: 'pulse/pause', resume: true }, t(lang, 'pause_resumed'))}
              >${t(lang, 'pause_resume')}</ha-button
            >`
      }
    </ha-alert>`;
  }

  render() {
    const snap = this.loaded();
    const lang = this.language;
    const open = snap?.devices.find((d) => d.id === this.openId) ?? null;
    return html`
      <div class="toolbar">
        ${showMenuButton(this.hass, this.narrow) ? html`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>` : nothing}
        <div class="toolbar-title">${t(lang, 'title')}</div>
        <ha-dropdown placement="bottom-end" @wa-select=${(e: Event) => this.onMenu(e)}>
          <ha-icon-button slot="trigger" .label=${t(lang, 'more')}>
            <ha-icon icon="mdi:dots-vertical"></ha-icon>
          </ha-icon-button>
          ${this.readonly || this.view === 'settings' ? nothing : html`<ha-dropdown-item value="summary"><ha-icon slot="icon" icon="mdi:text-box-outline"></ha-icon>${t(lang, 'summary_now')}</ha-dropdown-item>`}
          <ha-dropdown-item value="welcome"><ha-icon slot="icon" icon="mdi:hand-wave-outline"></ha-icon>${t(lang, 'show_welcome')}</ha-dropdown-item>
          ${
            this.readonly || !snap
              ? nothing
              : snap.pause
                ? html`<ha-dropdown-item value="resume"><ha-icon slot="icon" icon="mdi:play-circle-outline"></ha-icon>${t(lang, 'pause_resume')}</ha-dropdown-item>`
                : PAUSE_CHOICES.map(
                    (c) =>
                      html`<ha-dropdown-item value=${`pause:${c.hours ?? 'open'}`}><ha-icon slot="icon" icon="mdi:pause-circle-outline"></ha-icon>${t(lang, c.label)}</ha-dropdown-item>`
                  )
          }
          ${
            this.readonly || !snap || snap.pause
              ? nothing
              : html`<ha-dropdown-item value="pause:date"><ha-icon slot="icon" icon="mdi:calendar-clock-outline"></ha-icon>${t(lang, 'pause_date_menu')}</ha-dropdown-item>`
          }
          ${this.readonly ? nothing : html`<ha-dropdown-item value="integration"><ha-icon slot="icon" icon="mdi:cog-outline"></ha-icon>${t(lang, 'open_integration')}</ha-dropdown-item>`}
        </ha-dropdown>
      </div>
      <main
        @open=${(e: CustomEvent<{ id: string }>) => {
          this.openId = e.detail.id;
        }}
        @replaced=${(e: CustomEvent<{ id: string }>) => void this.onReplaced(e.detail.id)}
        @batch-open=${(e: CustomEvent<{ mode: string; ids: string[] }>) =>
          this.onBatchOpen(e.detail.mode, e.detail.ids)}
        @change-open=${(e: CustomEvent<{ id: string; at: number }>) =>
          this.onChangeOpen(e.detail.id, e.detail.at)}
        @stock-open=${() => {
          if (!this.readonly) this.stockOpen = true;
        }}
        @power-switch-open=${(e: CustomEvent<{ id: string }>) => void this.onPowerOpen(e.detail.id)}
        @season=${(e: CustomEvent<{ id: string; off: boolean }>) =>
          void this.call(
            { type: 'pulse/season', device_id: e.detail.id, off: e.detail.off },
            t(lang, e.detail.off ? 'season_off_done' : 'season_on_done')
          )}
        @later=${(e: CustomEvent<{ id: string; choice: string }>) => {
          const choice = snoozeChoice(e.detail.choice);
          if (choice)
            void this.call(
              { type: 'pulse/snooze', device_id: e.detail.id, hours: choice.hours },
              t(lang, choice.done)
            );
        }}
        @snooze-cancel=${(e: CustomEvent<{ id: string }>) =>
          void this.call(
            { type: 'pulse/snooze', device_id: e.detail.id, hours: 0 },
            t(lang, 'snooze_cancelled')
          )}
        @device-change=${(e: CustomEvent<{ id: string; changes: Record<string, unknown> }>) =>
          this.onDeviceChange(e.detail.id, e.detail.changes)}
        @enable-z2m=${() => {
          if (!this.readonly) this.confirmZigbee = true;
        }}
        @enable-z2m-health=${() => {
          if (!this.readonly) this.confirmHealth = true;
        }}
        @partner-dismiss=${(e: CustomEvent<{ id: string; partner: string }>) =>
          this.onPartnerDismiss(e.detail.id, e.detail.partner)}
      >
        ${this.renderHead()} ${this.renderContent()}
        <p class="version muted">${t(lang, 'version', { version: __PULSE_VERSION__ })}</p>
        ${
          snap
            ? html`<pulse-device-sheet
                  .open=${open !== null}
                  .device=${open}
                  .devices=${this.watched(snap.devices)}
                  .language=${lang}
                  .timeZone=${this.timeZone}
                  .timeFormat=${this.timeFormat}
                  .now=${this.now}
                  .stripStart=${snap.strip_start}
                  .stripDays=${snap.strip_days}
                  .dayStarts=${this.dayStarts(snap)}
                  .bucketHours=${snap.bucket_hours}
                  .fetchHeartbeat=${this.fetchHeartbeat}
                  .fetchTimes=${this.fetchTimes}
                  .batteryTypes=${snap.battery_types}
                  .chemistries=${snap.chemistries}
                  .noData=${this.spans(snap.no_data)}
                  .readonly=${this.readonly}
                  @sheet-closed=${() => {
                    this.openId = null;
                    if (location.search.includes('device=')) navigateTo(location.pathname, true);
                  }}
                ></pulse-device-sheet>
                <pulse-welcome
                  .mode=${this.welcome}
                  .language=${lang}
                  .version=${__PULSE_VERSION__}
                  .zigbee=${this.zigbeeOffer(snap)}
                  @closed=${() => this.welcomeDone()}
                  @enable-z2m=${() => {
                    this.confirmZigbee = true;
                  }}
                ></pulse-welcome>
                <pulse-sheet
                  no-close
                  .open=${this.confirmZigbee}
                  .heading=${t(lang, 'zigbee_confirm_title')}
                  .language=${lang}
                  @closed=${() => {
                    this.confirmZigbee = false;
                  }}
                >
                  <p class="confirm-text">${t(lang, 'zigbee_confirm_text')}</p>
                  <p class="confirm-text">${t(lang, 'zigbee_confirm_side')}</p>
                  <button slot="footer" class="pbtn" type="button" @click=${() => {
                    this.confirmZigbee = false;
                  }}>${t(lang, 'cancel')}</button>
                  <button slot="footer" class="pbtn primary" type="button" @click=${() => void this.onConfirmZigbee()}>
                    ${t(lang, 'zigbee_confirm_go')}
                  </button>
                </pulse-sheet>
                <pulse-sheet
                  no-close
                  .open=${this.confirmHealth}
                  .heading=${t(lang, 'health_confirm_title')}
                  .language=${lang}
                  @closed=${() => {
                    this.confirmHealth = false;
                  }}
                >
                  <p class="confirm-text">${t(lang, 'health_confirm_text')}</p>
                  <p class="confirm-text">${t(lang, 'health_confirm_side')}</p>
                  <button slot="footer" class="pbtn" type="button" @click=${() => {
                    this.confirmHealth = false;
                  }}>${t(lang, 'cancel')}</button>
                  <button slot="footer" class="pbtn primary" type="button" @click=${() => void this.onConfirmHealth()}>
                    ${t(lang, 'zigbee_confirm_go')}
                  </button>
                </pulse-sheet>
                <pulse-sheet
                  .open=${this.pauseDate !== null}
                  .heading=${t(lang, 'pause_date_title')}
                  .language=${lang}
                  @closed=${() => {
                    this.pauseDate = null;
                  }}
                >
                  <label class="date-row">
                    <span>${t(lang, 'pause_date_label')}</span>
                    <input
                      class="date"
                      type="date"
                      .value=${this.pauseDate ?? ''}
                      min=${dateInputValue(this.now + 86400, this.timeZone)}
                      max=${pauseLatest(this.now, this.timeZone)}
                      @input=${(e: Event) => {
                        if (e.target instanceof HTMLInputElement) this.pauseDate = e.target.value;
                      }}
                    />
                  </label>
                  <p class="confirm-text">${t(lang, 'pause_date_hint')}</p>
                  <button slot="footer" class="pbtn" type="button" @click=${() => {
                    this.pauseDate = null;
                  }}>${t(lang, 'cancel')}</button>
                  <button
                    slot="footer"
                    class="pbtn primary"
                    type="button"
                    ?disabled=${this.pauseDate === null || pauseHours(this.pauseDate, this.now, this.timeZone) === null}
                    @click=${() => void this.onPauseDate()}
                  >${t(lang, 'pause_date_go')}</button>
                </pulse-sheet>
                <pulse-batch-sheet
                  .open=${this.batch.open}
                  .mode=${this.batch.mode}
                  .preselect=${this.batch.ids}
                  .devices=${snap.devices}
                  .language=${lang}
                  .timeZone=${this.timeZone}
                  .now=${this.now}
                  .batteryTypes=${snap.battery_types}
                  .chemistries=${snap.chemistries}
                  @replaced-many=${(e: CustomEvent<{ ids: string[]; at: number | undefined }>) =>
                    void this.onReplacedMany(e.detail.ids, e.detail.at)}
                  @flags-many=${(
                    e: CustomEvent<{ ids: string[]; changes: Record<string, boolean> }>
                  ) => void this.onFlagsMany(e.detail.ids, e.detail.changes)}
                  @battery-many=${(
                    e: CustomEvent<{ ids: string[]; changes: Record<string, unknown> }>
                  ) => void this.onBatteryMany(e.detail.ids, e.detail.changes)}
                  @closed=${() => {
                    this.batch = { ...this.batch, open: false };
                  }}
                ></pulse-batch-sheet>
                <pulse-change-sheet
                  .open=${this.change.open}
                  .name=${snap.devices.find((d) => d.id === this.change.id)?.name ?? ''}
                  .at=${this.change.at}
                  .language=${lang}
                  .timeZone=${this.timeZone}
                  .now=${this.now}
                  @change-move=${(e: CustomEvent<{ at: number | undefined }>) =>
                    void this.onChangeEdit(false, e.detail.at)}
                  @change-remove=${() => void this.onChangeEdit(true)}
                  @closed=${() => this.onChangeClosed()}
                ></pulse-change-sheet>
                <pulse-switch-sheet
                  .open=${this.powerFor !== null}
                  .language=${lang}
                  .current=${snap.devices.find((d) => d.id === this.powerFor)?.power_switch ?? null}
                  .choices=${this.powerChoices}
                  @pick=${(e: CustomEvent<{ entity: string | null }>) => void this.onPowerPick(e.detail.entity)}
                  @closed=${() => {
                    this.powerFor = null;
                  }}
                ></pulse-switch-sheet>
                <pulse-stock-sheet
                  .open=${this.stockOpen}
                  .language=${lang}
                  .rows=${snap.stock ?? []}
                  .types=${snap.battery_types}
                  .devices=${snap.devices}
                  @device=${(e: CustomEvent<{ id: string }>) => {
                    this.stockOpen = false;
                    this.openId = e.detail.id;
                  }}
                  @stock=${(e: CustomEvent<StockChange>) => void this.call({ type: 'pulse/stock', ...e.detail })}
                  @closed=${() => {
                    this.stockOpen = false;
                  }}
                ></pulse-stock-sheet>
                <pulse-add-sheet
                  .open=${this.addOpen}
                  .language=${lang}
                  .candidates=${this.candidates}
                  @add=${(e: CustomEvent<{ id: string }>) => void this.onManualAdd(e.detail.id)}
                  @closed=${() => {
                    this.addOpen = false;
                  }}
                ></pulse-add-sheet>`
            : nothing
        }
      </main>
    `;
  }

  static styles = [
    tokens,
    shared,
    css`
      :host {
        display: block;
        min-height: 100%;
        /* System font (SF on Apple devices), otherwise HA's font */
        font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', var(--ha-font-family-body, Roboto), system-ui, sans-serif;
        -webkit-font-smoothing: antialiased;
        background: var(--primary-background-color);
        color: var(--primary-text-color);
        /* One accent colour: HA's switches, focus and selection in the panel are Pulse violet too */
        --primary-color: var(--pu-accent);
        --accent-color: var(--pu-accent);
        --ha-switch-checked-background-color: var(--pu-accent);
        --ha-switch-checked-background-color-hover: var(--pu-accent-hi);
        --ha-switch-checked-border-color: var(--pu-accent);
        --ha-switch-checked-border-color-hover: var(--pu-accent-hi);
        --ha-color-fill-primary-normal-resting: color-mix(in srgb, var(--pu-accent) 12%, transparent);
        --ha-switch-checked-thumb-background-color: #fff;
        --ha-switch-checked-thumb-background-color-hover: #fff;
        /* Off state to match the iOS "on": white knob on a light track, no border */
        --ha-switch-thumb-background-color: #fff;
        --ha-switch-thumb-background-color-hover: #fff;
        --ha-switch-background-color: color-mix(in srgb, var(--primary-text-color) 16%, transparent);
        --ha-switch-background-color-hover: color-mix(in srgb, var(--primary-text-color) 20%, transparent);
        --ha-switch-border-color: transparent;
        --ha-switch-border-color-hover: transparent;
      }
      /* Dark: a deep stage (only within Pulse) so the bars glow; sheet and active segment one step
         lighter than the page (iOS "elevated") */
      :host([dark]) {
        background: var(--pulse-dark-background, #050507);
        --pulse-raised: color-mix(in srgb, var(--card-background-color, #1c1c1c) 82%, white);
        --pulse-sheet-bg: color-mix(in srgb, var(--card-background-color, #1c1c1c) 94%, white);
        --pulse-sheet-card: color-mix(in srgb, var(--card-background-color, #1c1c1c) 84%, white);
        --pulse-sheet-edge: rgba(255, 255, 255, 0.08);
        --pulse-grab: rgba(255, 255, 255, 0.35);
        /* In the dark the rhythm bars glow in their status colour like an ECG */
        --pulse-glow-strength: 55%;
        /* Light #8b7cff only for bars and text on black; button surfaces darker (white ≥ 4.5:1) */
        --pulse-accent-default: #8b7cff;
        --pulse-accent-hi-default: #c4bcff;
        --pulse-accent-fill-default: #6f5cff;
        --pulse-warn-text: color-mix(in srgb, var(--pu-warn) 70%, var(--primary-text-color));
        --pulse-grad-text: linear-gradient(90deg, var(--pu-accent), var(--pu-accent-hi));
      }
      .date-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--pu-sp-12);
        margin: 0 0 var(--pu-sp-12);
      }
      .date {
        min-height: max(36px, var(--pu-hit));
        padding: 0 8px;
        border: 0;
        border-radius: 8px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        color-scheme: light dark;
      }
      .date:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
      }
      .confirm-text {
        margin: 0 0 var(--pu-sp-12);
        line-height: 1.5;
        color: var(--pu-muted);
      }
      /* HA app bar as on HA's own pages (and FLODE) */
      .toolbar {
        position: sticky;
        top: 0;
        z-index: 2;
        display: flex;
        align-items: center;
        gap: 4px;
        height: var(--header-height, 56px);
        padding: 0 12px;
        box-sizing: border-box;
        font-family: var(--ha-font-family-body, Roboto, sans-serif);
        background: var(--app-header-background-color, var(--primary-background-color));
        color: var(--app-header-text-color, var(--primary-text-color));
        border-bottom: var(--app-header-border-bottom, 1px solid var(--divider-color));
      }
      .toolbar-title {
        flex: 1;
        margin-inline-start: 8px;
        font-size: 20px;
      }
      main {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        gap: var(--pu-sp-24);
        max-width: 1280px;
        margin: 0 auto;
        padding: var(--pu-sp-24) clamp(16px, 4vw, 56px) var(--pu-sp-48);
      }
      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: var(--pu-fs-17);
        font-weight: 700;
        letter-spacing: -0.01em;
      }
      .brand pulse-mark {
        width: 28px;
        height: 28px;
      }
      .center {
        padding: 48px 0;
        text-align: center;
      }
      .version {
        margin: 8px 0 0;
        font-size: var(--pu-fs-11);
        text-align: center;
      }
      .head pulse-segmented {
        min-width: 0;
      }
      /* Phone: no second "Pulse" title (the app bar shows it), tabs on the left over the full width;
         in the dark the app bar blends into the stage */
      @media (max-width: 600px) {
        main {
          padding-top: var(--pu-sp-16);
          gap: var(--pu-sp-16);
        }
        .brand {
          display: none;
        }
        .head {
          justify-content: flex-start;
        }
        .head pulse-segmented {
          flex: 1;
        }
        :host([dark]) .toolbar {
          background: var(--pulse-dark-background, #050507);
        }
      }
    `,
  ];
}

defineOnce('pulse-panel', PulsePanel);

declare global {
  interface HTMLElementTagNameMap {
    'pulse-panel': PulsePanel;
  }
}
