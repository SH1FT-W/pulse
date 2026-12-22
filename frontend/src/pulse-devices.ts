import { css, html, LitElement, nothing, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import {
  applyFacets,
  batteryLabel,
  FACETS,
  type Facet,
  type Facets,
  facetLabel,
  NO_FACETS,
  search,
} from './facets';
import { defineOnce, dropdownValue, inputValue } from './ha';
import {
  applyFilter,
  axisColumns,
  criticalChange,
  type DeviceFilter,
  dayLabels,
  filterChoices,
  filterName,
  GROUP_CHOICES,
  GROUPS_OPEN_MAX,
  type Group,
  type GroupBy,
  gapFractions,
  groupDevices,
  memoize,
  needsAction,
  reachedRanges,
  rhythmPill,
  rhythmTone,
  rowTime,
  SNOOZE_CHOICES,
  SORT_CHOICES,
  type SortBy,
  silentIndex,
  snoozeChoice,
  sortDevices,
  statusWord,
  type TimeFormat,
} from './logic';
import { type StringKey, t } from './strings';
import { monitor, puls, shared, tokens } from './styles';
import type { Device } from './types';
import './pulse-filter-sheet';
import './pulse-rhythm';

const SORT_KEYS: Record<SortBy, StringKey> = {
  name: 'sort_name',
  status: 'sort_status',
  type: 'sort_type',
  model: 'sort_model',
  area: 'sort_area',
  battery: 'sort_battery',
  last: 'sort_last',
};

const GROUP_KEYS: Record<GroupBy, StringKey> = {
  area: 'group_area',
  status: 'group_status',
  type: 'group_type',
  model: 'group_model',
  none: 'group_none',
};

/** Key of the last section, so an area called the same as its title is no clash. */
const IGNORED = '\u0000ignored';

/** Collapse/expand all is worth a button from this many groups on. */
const TOGGLE_ALL_FROM = 4;

const groupKey = (g: Group): string => g.key ?? g.area;

/**
 * Device list in the "Puls" style: the same row template as the overview (name | bar | status · time), plus
 * search, group, sort, filter (a sheet, all combine) and ⋮ (admins only).
 */
export class PulseDevices extends LitElement {
  static properties = {
    devices: { attribute: false },
    language: { type: String },
    now: { type: Number },
    start: { type: Number },
    days: { type: Number },
    dayStarts: { attribute: false },
    timeZone: { attribute: false },
    timeFormat: { attribute: false },
    bucketHours: { type: Number },
    noData: { attribute: false },
    groupBy: { type: String },
    sortBy: { type: String },
    filter: { attribute: false },
    dueIds: { attribute: false },
    readonly: { type: Boolean },
    query: { state: true },
    collapsed: { state: true },
    facets: { state: true },
    filterOpen: { state: true },
  };

  declare devices: Device[];
  declare language: string;
  declare now: number;
  /** Start of the rhythm bar and window size (for the bar that breaks off) */
  declare start: number;
  declare days: number;
  /** Real day boundaries for the axis */
  declare dayStarts: number[];
  /** Home Assistant time zone (already validated) */
  declare timeZone: string | undefined;
  declare timeFormat: TimeFormat;
  declare bucketHours: number;
  /** Times without data: [from, to] in seconds */
  declare noData: [number, number][];
  declare groupBy: GroupBy;
  /** Order inside the groups */
  declare sortBy: SortBy;
  /** Temporary filter from the overview or the filter sheet (chip with ✕), independent of the grouping */
  declare filter: DeviceFilter | null;
  /** Devices whose battery is due soon (for the filter "Battery") */
  declare dueIds: string[];
  /** Non-admin: no ⋮ menus */
  declare readonly: boolean;
  declare query: string;
  declare collapsed: Set<string>;
  /** Battery type, manufacturer and model to show; combine with `filter` and the search */
  declare facets: Facets;
  declare filterOpen: boolean;
  /** What was collapsed before the search opened every group */
  private beforeSearch: Set<string> | null = null;

  constructor() {
    super();
    this.devices = [];
    this.language = 'en';
    this.now = 0;
    this.start = 0;
    this.days = 7;
    this.dayStarts = [];
    this.timeZone = undefined;
    this.timeFormat = undefined;
    this.bucketHours = 2;
    this.noData = [];
    this.groupBy = 'area';
    this.sortBy = 'name';
    this.filter = null;
    this.dueIds = [];
    this.readonly = false;
    this.query = '';
    this.collapsed = new Set();
    this.facets = NO_FACETS;
    this.filterOpen = false;
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    // The first devices, another grouping or another filter: many groups start as an index, few start open
    const first = changed.has('devices') && !changed.get('devices')?.length;
    if (first || changed.has('groupBy') || changed.has('filter') || changed.has('facets')) {
      this.beforeSearch = null;
      this.collapsed = this.query.trim() ? new Set() : this.startCollapsed();
    }
  }

  private startCollapsed(): Set<string> {
    const groups = this.groupsOf(this.found());
    return new Set(
      groups.length > GROUPS_OPEN_MAX && this.manyGroups() ? groups.map(groupKey) : []
    );
  }

  /** Areas and status stay open as ever; battery types and models can be a hundred. */
  private manyGroups(): boolean {
    return this.groupBy === 'type' || this.groupBy === 'model';
  }

  /** A hit must not hide in a collapsed group: searching opens all, clearing brings the old state back. */
  private setQuery(query: string): void {
    const before = this.query.trim();
    this.query = query;
    if (query.trim() && !before) {
      this.beforeSearch = this.collapsed;
      this.collapsed = new Set();
    } else if (!query.trim() && before) {
      this.collapsed = this.beforeSearch ?? this.startCollapsed();
      this.beforeSearch = null;
    }
  }

  private setFacet(facet: Facet, key: string | null): void {
    this.facets = { ...this.facets, [facet]: key };
  }

  private resetFilters(): void {
    this.facets = NO_FACETS;
    if (this.filter) this.fire('filter-clear', {});
  }

  private found(): Device[] {
    return search(
      applyFacets(applyFilter(this.devices, this.filter, this.dueIds), this.facets),
      this.query
    );
  }

  private groupsOf(found: Device[]): Group[] {
    const lang = this.language;
    const sorted = (list: Device[]) => sortDevices(list, this.sortBy);
    const groups: Group[] = groupDevices(
      found.filter((d) => !d.ignored),
      this.groupBy,
      lang,
      t(lang, 'no_area')
    ).map((g) => ({ ...g, devices: sorted(g.devices) }));
    const ignored = found.filter((d) => d.ignored);
    if (ignored.length)
      groups.push({ area: t(lang, 'ignored'), key: IGNORED, devices: sorted(ignored) });
    return groups;
  }

  private fire(name: string, detail: object): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  private toggle(group: string): void {
    const next = new Set(this.collapsed);
    if (next.has(group)) next.delete(group);
    else next.add(group);
    this.collapsed = next;
  }

  private setGroup(by: string): void {
    const found = GROUP_CHOICES.find((c) => c === by);
    if (!found) return;
    this.groupBy = found;
    this.fire('group-change', { group: found });
  }

  private setSort(by: string): void {
    const found = SORT_CHOICES.find((c) => c === by);
    if (!found) return;
    this.sortBy = found;
    this.fire('sort-change', { sort: found });
  }

  private setFilter(value: string): void {
    if (!value) {
      this.fire('filter-clear', {});
      return;
    }
    const found = filterChoices(this.devices).find((c) => c === value);
    if (found) this.fire('filter-change', { filter: found });
  }

  private onMenu(device: Device, event: Event): void {
    const value = dropdownValue(event);
    if (value === 'details') this.fire('open', { id: device.id });
    else if (value === 'replaced') this.fire('replaced', { id: device.id });
    else if (snoozeChoice(value)) this.fire('later', { id: device.id, choice: value });
    else if (value === 'important')
      this.fire('device-change', {
        id: device.id,
        changes: { critical: criticalChange(device, !device.critical) },
      });
    else if (value === 'ignore')
      this.fire('device-change', { id: device.id, changes: { ignored: !device.ignored } });
  }

  /** Is the list grouped, sorted or filtered by it? Then every row says it. */
  private listedBy(what: 'type' | 'model'): boolean {
    return this.groupBy === what || this.sortBy === what || this.facets[what] !== null;
  }

  private showsWhy(): boolean {
    return this.listedBy('type') || this.listedBy('model');
  }

  /** Second line of a row: the area, and whatever the list is grouped, sorted or filtered by. */
  private about(d: Device): string {
    return [
      this.groupBy !== 'area' ? d.area : null,
      this.listedBy('type') ? batteryLabel(this.language, d) : null,
      this.groupBy !== 'model' && this.listedBy('model') ? d.model : null,
    ]
      .filter(Boolean)
      .join(' · ');
  }

  private emptyText(): string {
    const lang = this.language;
    if (!this.devices.length) return t(lang, 'no_devices');
    if (this.query.trim()) return t(lang, 'no_results', { query: this.query });
    return t(lang, 'filter_empty');
  }

  private readonly gapsOf = memoize(gapFractions);
  private gaps: [number, number][] = [];

  private renderRow(d: Device) {
    const lang = this.language;
    const word = statusWord(lang, d, this.now);
    const time = rowTime(lang, d, this.now, this.timeZone, this.timeFormat);
    const symbol = d.ignored ? 'ok' : rhythmTone(d);
    const about = this.about(d);
    const menu = this.readonly
      ? nothing
      : html`<span class="menu"><ha-dropdown placement="bottom-end" @wa-select=${(e: Event) => this.onMenu(d, e)}>
          <ha-icon-button slot="trigger" .label=${t(lang, 'more_for', { name: d.name })}>
            <ha-icon icon="mdi:dots-vertical"></ha-icon>
          </ha-icon-button>
          <ha-dropdown-item value="details"><ha-icon slot="icon" icon="mdi:information-outline"></ha-icon>${t(lang, 'details')}</ha-dropdown-item>
          ${d.mains ? nothing : html`<ha-dropdown-item value="replaced"><ha-icon slot="icon" icon="mdi:battery-sync-outline"></ha-icon>${t(lang, 'replaced')}</ha-dropdown-item>`}
          ${
            needsAction(d)
              ? SNOOZE_CHOICES.map(
                  (c) =>
                    html`<ha-dropdown-item value=${c.value}><ha-icon slot="icon" icon="mdi:bell-sleep-outline"></ha-icon>${t(lang, c.value)}</ha-dropdown-item>`
                )
              : nothing
          }
          ${
            d.ignored || d.label
              ? nothing
              : html`<ha-dropdown-item value="important"><ha-icon slot="icon" icon=${d.critical ? 'mdi:star-off-outline' : 'mdi:star-outline'}></ha-icon>${t(lang, d.critical ? 'unmark_important' : 'mark_important')}</ha-dropdown-item>`
          }
          ${
            d.label === 'ignore'
              ? nothing
              : html`<ha-dropdown-item value="ignore">
            <ha-icon slot="icon" icon=${d.ignored ? 'mdi:eye-outline' : 'mdi:eye-off-outline'}></ha-icon>${t(lang, d.ignored ? 'resume' : 'ignore_action')}
          </ha-dropdown-item>`
          }
        </ha-dropdown></span>`;
    return html`<div class="mrow">
      <button class="main rowgrid" type="button" @click=${() => this.fire('open', { id: d.id })}>
        <span class="nm">
          <ha-icon class=${`t-${symbol}`} .icon=${d.icon}></ha-icon>
          <span class="who">
            <span class="title"><b>${d.name}</b>${
              d.critical && !d.ignored
                ? html`<span class="star" role="img" aria-label=${t(lang, 'important_badge')} title=${t(lang, 'important_badge')}><ha-icon icon="mdi:star"></ha-icon></span>`
                : nothing
            }</span>
            ${about ? html`<span class=${this.showsWhy() ? 'room why' : 'room'}>${about}</span>` : nothing}
          </span>
        </span>
        <pulse-rhythm
          .buckets=${d.strip}
          tone=${rhythmTone(d)}
          ?learning=${d.status === 'learning' && !d.ignored}
          .reached=${reachedRanges(d)}
          .gaps=${this.gaps}
          .days=${Math.max(1, this.dayStarts.length - 1)}
          .silentFrom=${silentIndex(d, this.dayStarts)}
          .flag=${rhythmPill(lang, d, this.now)}
        ></pulse-rhythm>
        <span class="st">
          ${word ? html`<b class=${`t-${word.tone}`}>${word.text}</b><span class="sep"> · </span>` : nothing}<span class="num time">${time}</span>
        </span>
      </button>
      ${menu}
    </div>`;
  }

  render() {
    const lang = this.language;
    const found = this.found();
    const byArea = this.groupBy === 'area';
    const groups = this.groupsOf(found);
    this.gaps = this.gapsOf(this.noData, this.dayStarts);
    const days = dayLabels(lang, this.dayStarts, this.timeZone);
    const group = (g: Group) => {
      const key = groupKey(g);
      const closed = this.collapsed.has(key);
      return html`${
        g.area
          ? html`<button class="group" type="button" aria-expanded=${closed ? 'false' : 'true'} @click=${() => this.toggle(key)}>
              <ha-icon icon=${closed ? 'mdi:chevron-right' : 'mdi:chevron-down'}></ha-icon>
              <span class="gname">${g.area}</span><span class="count">${g.devices.length}</span>
            </button>`
          : nothing
      }${
        closed
          ? nothing
          : repeat(
              g.devices,
              (d) => d.id,
              (d) => this.renderRow(d)
            )
      }`;
    };
    const classes = ['monitor', byArea ? 'by-area' : '', this.readonly ? 'readonly' : ''].join(' ');
    return html`<div class=${classes}>
      <div class="toolbar">
        <label class="search">
          <ha-icon icon="mdi:magnify"></ha-icon>
          <input
            id="search"
            type="search"
            aria-label=${t(lang, 'search_label')}
            .value=${this.query}
            placeholder=${this.devices.length === 1 ? t(lang, 'search_one') : t(lang, 'search', { count: this.devices.length })}
            @input=${(e: Event) => {
              this.setQuery(inputValue(e));
            }}
          />
        </label>
        <ha-dropdown placement="bottom-end" @wa-select=${(e: Event) => this.setGroup(dropdownValue(e) ?? '')}>
          <button slot="trigger" class="chip" type="button">
            ${t(lang, 'group_by', { what: t(lang, GROUP_KEYS[this.groupBy]) })}
            <ha-icon icon="mdi:menu-down"></ha-icon>
          </button>
          ${GROUP_CHOICES.map(
            (by) => html`<ha-dropdown-item value=${by}>
              <ha-icon slot="icon" class=${by === this.groupBy ? 'check' : 'check hidden'} icon="mdi:check"></ha-icon>
              ${t(lang, GROUP_KEYS[by])}
            </ha-dropdown-item>`
          )}
        </ha-dropdown>
        <button class="chip" type="button" aria-haspopup="dialog" @click=${() => {
          this.filterOpen = true;
        }}>
          <ha-icon icon="mdi:filter-variant"></ha-icon>
          ${t(lang, 'filter_menu')}
        </button>
        <ha-dropdown placement="bottom-end" @wa-select=${(e: Event) => this.setSort(dropdownValue(e) ?? '')}>
          <button slot="trigger" class="chip" type="button">
            ${t(lang, 'sort_by', { what: t(lang, SORT_KEYS[this.sortBy]) })}
            <ha-icon icon="mdi:menu-down"></ha-icon>
          </button>
          ${SORT_CHOICES.map(
            (by) => html`<ha-dropdown-item value=${by}>
              <ha-icon slot="icon" class=${by === this.sortBy ? 'check' : 'check hidden'} icon="mdi:check"></ha-icon>
              ${t(lang, SORT_KEYS[by])}
            </ha-dropdown-item>`
          )}
        </ha-dropdown>
        ${
          this.readonly
            ? nothing
            : html`<ha-dropdown placement="bottom-end" @wa-select=${(e: Event) => {
                const mode = dropdownValue(e);
                if (mode === 'replaced' || mode === 'battery' || mode === 'flags')
                  this.fire('batch-open', { mode, ids: [] });
              }}>
                <button slot="trigger" class="chip" type="button">
                  ${t(lang, 'batch_menu')}
                  <ha-icon icon="mdi:menu-down"></ha-icon>
                </button>
                <ha-dropdown-item value="replaced"><ha-icon slot="icon" icon="mdi:battery-sync-outline"></ha-icon>${t(lang, 'batch_menu_replaced')}</ha-dropdown-item>
                <ha-dropdown-item value="battery"><ha-icon slot="icon" icon="mdi:battery-plus-outline"></ha-icon>${t(lang, 'batch_menu_battery')}</ha-dropdown-item>
                <ha-dropdown-item value="flags"><ha-icon slot="icon" icon="mdi:star-check-outline"></ha-icon>${t(lang, 'batch_menu_flags')}</ha-dropdown-item>
              </ha-dropdown>`
        }
      </div>
      ${this.renderActive(found, groups)}
      <div class="axis" aria-hidden="true">
        <span>${found.length === 1 ? t(lang, 'monitor_head_one') : t(lang, 'monitor_head', { count: found.length })}</span>
        <div class="days mono" style=${`grid-template-columns: ${axisColumns(this.dayStarts)}`}>${days.map((d) => html`<span>${d.replace('.', '')}</span>`)}</div>
        <span class="right">${t(lang, 'col_last')}</span>
      </div>
      ${found.length ? repeat(groups, groupKey, group) : html`<p class="empty muted">${this.emptyText()}</p>`}
    </div>
    <pulse-filter-sheet
      .open=${this.filterOpen}
      .devices=${this.devices}
      .language=${lang}
      .filter=${this.filter}
      .facets=${this.facets}
      .dueIds=${this.dueIds}
      .count=${found.length}
      @pick-filter=${(e: CustomEvent<{ filter: string }>) => this.setFilter(e.detail.filter)}
      @pick-facet=${(e: CustomEvent<{ facet: Facet; key: string | null }>) =>
        this.setFacet(e.detail.facet, e.detail.key)}
      @reset=${() => this.resetFilters()}
      @closed=${() => {
        this.filterOpen = false;
      }}
    ></pulse-filter-sheet>`;
  }

  /** Below the toolbar: how many devices are left, the active filters to remove, and collapse/expand all. */
  private renderActive(found: Device[], groups: Group[]) {
    const lang = this.language;
    const chips: { name: string; clear: () => void }[] = [];
    if (this.filter)
      chips.push({
        name: filterName(lang, this.filter),
        clear: () => this.fire('filter-clear', {}),
      });
    for (const facet of FACETS) {
      const key = this.facets[facet];
      if (key !== null)
        chips.push({
          name: facetLabel(lang, facet, key),
          clear: () => this.setFacet(facet, null),
        });
    }
    const narrowed = chips.length > 0 || this.query.trim() !== '';
    const allClosed = groups.every((g) => this.collapsed.has(groupKey(g)));
    return html`<div class="active">
      <span class="left num" role="status">${
        narrowed
          ? t(lang, 'filter_count', { count: found.length, total: this.devices.length })
          : nothing
      }</span>
      ${chips.map((c) => {
        const label = t(lang, 'filter_label', { what: c.name });
        return html`<button class="chip filter" type="button" @click=${c.clear} aria-label=${`${label}, ${t(lang, 'filter_clear')}`}>
          <span>${label}</span><ha-icon icon="mdi:close"></ha-icon>
        </button>`;
      })}
      ${
        chips.length > 1
          ? html`<button class="plain" type="button" @click=${() => this.resetFilters()}>${t(lang, 'filter_reset')}</button>`
          : nothing
      }
      ${
        groups.length >= TOGGLE_ALL_FROM
          ? html`<button class="plain all" type="button" @click=${() => {
              this.collapsed = new Set(allClosed ? [] : groups.map(groupKey));
            }}>${t(lang, allClosed ? 'expand_all' : 'collapse_all')}</button>`
          : nothing
      }
    </div>`;
  }

  static styles = [
    tokens,
    shared,
    puls,
    monitor,
    css`
      :host {
        display: block;
        container-type: inline-size;
      }
      .monitor {
        border-top: 1px solid var(--pu-line);
      }
      .toolbar {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
        padding: 16px 0 6px;
      }
      .search {
        flex: 1 1 240px;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 8px;
        height: max(40px, var(--pu-hit));
        padding: 0 14px;
        box-sizing: border-box;
        border-radius: 12px;
        border: 1px solid transparent;
        background: var(--pu-fill);
        color: var(--pu-muted);
      }
      .search:focus-within {
        border-color: var(--pu-accent);
        box-shadow: 0 0 0 1px var(--pu-accent);
      }
      .search input {
        flex: 1;
        min-width: 0;
        border: 0;
        outline: 0;
        background: transparent;
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-15);
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        height: max(40px, var(--pu-hit));
        padding: 0 10px 0 16px;
        box-sizing: border-box;
        border: 1px solid var(--pu-line);
        border-radius: 99px;
        background: none;
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-13);
        white-space: nowrap;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .chip:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
      }
      /* Result count, active filters, collapse all: only as high as what it holds */
      .active {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 4px 12px;
        padding-top: 4px;
        font-size: var(--pu-fs-13);
      }
      .left {
        color: var(--pu-muted);
      }
      .left:empty {
        display: none;
      }
      .plain {
        min-height: var(--pu-hit);
        padding: 0 4px;
        border: 0;
        background: none;
        color: var(--pu-accent);
        font: inherit;
        font-weight: 600;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .plain.all {
        margin-inline-start: auto;
      }
      .plain:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
        border-radius: var(--pu-r-8);
      }
      .chip.filter {
        height: var(--pu-hit);
        min-width: 0;
        max-width: 100%;
        border-color: transparent;
        color: var(--pu-accent);
        background: color-mix(in srgb, var(--pu-accent) 12%, transparent);
        font-weight: 600;
        --mdc-icon-size: 18px;
      }
      .chip.filter span {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .chip.filter ha-icon {
        flex: none;
      }
      .check {
        color: var(--pu-accent);
      }
      .check.hidden {
        visibility: hidden;
      }

      /* Row template from styles.ts (monitor): name | bar | status · time, plus ⋮ */
      .axis {
        margin-right: 48px;
      }
      .monitor.readonly .axis {
        margin-right: 0;
      }
      .mrow {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 48px;
        align-items: center;
        border-bottom: 1px solid var(--pu-line);
      }
      .monitor.readonly .mrow {
        grid-template-columns: minmax(0, 1fr);
      }
      .main {
        min-height: max(48px, var(--pu-hit));
        padding: 0;
        border: 0;
        background: none;
        color: var(--pu-ink);
        font: inherit;
        text-align: start;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      @media (hover: hover) {
        .mrow:hover {
          background: color-mix(in srgb, var(--pu-ink) 3%, transparent);
        }
        .group:hover {
          background: color-mix(in srgb, var(--pu-ink) 8%, transparent);
        }
      }
      .mrow:active {
        background: color-mix(in srgb, var(--pu-ink) 6%, transparent);
      }
      .main:focus-visible,
      .group:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 3px;
        border-radius: var(--pu-r-8);
      }
      /* Group heading: a bar of its own with space (like the rooms in the overview) */
      .group {
        display: flex;
        align-items: center;
        gap: var(--pu-sp-8);
        width: 100%;
        min-height: max(40px, var(--pu-hit));
        margin-top: var(--pu-sp-16);
        padding: 0 var(--pu-sp-12);
        border: 0;
        border-radius: var(--pu-r-8);
        background: color-mix(in srgb, var(--pu-ink) 5%, transparent);
        color: var(--pu-ink);
        font: inherit;
        font-size: var(--pu-fs-15);
        font-weight: 700;
        text-align: start;
        cursor: pointer;
        --mdc-icon-size: 18px;
      }
      /* Collapsed ones close together: with many models the list is an index */
      .group[aria-expanded='false'] + .group {
        margin-top: var(--pu-sp-4);
      }
      .group ha-icon {
        color: var(--pu-muted);
      }
      .group > * {
        flex: none;
      }
      .group .gname {
        flex: 0 1 auto;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .group .count {
        padding: 0 8px;
        border-radius: 99px;
        background: color-mix(in srgb, var(--pu-ink) 8%, transparent);
        color: var(--pu-muted);
        font-size: 12px;
        font-weight: 600;
        line-height: 20px;
      }
      .empty {
        margin: 0;
        padding: var(--pu-sp-32) 20px;
        text-align: center;
      }
      .menu {
        display: flex;
        justify-content: center;
      }
      /* On a tablet the area gives way to the name, but not what the list is ordered by */
      @container (max-width: 860px) {
        .who:has(.why) {
          flex-direction: column;
          align-items: flex-start;
          gap: 2px;
        }
        .room.why {
          display: -webkit-box;
          margin-left: 0;
          text-align: start;
        }
      }
      /* Phone: name + status on top (⋮ next to it), the bar below over the full width */
      @container (max-width: 600px) {
        .axis {
          margin-right: 0;
        }
        .toolbar {
          padding-top: var(--pu-sp-12);
        }
        /* Search, then two rows of buttons at most */
        .toolbar {
          gap: 8px;
        }
        .chip {
          padding: 0 8px 0 14px;
        }
        .search {
          flex-basis: 100%;
        }
        .mrow {
          grid-template-columns: minmax(0, 1fr) 44px;
          align-items: start;
        }
        .main.rowgrid {
          padding: var(--pu-sp-12) 0 18px;
        }
        .menu {
          margin-top: 4px;
        }
      }
    `,
  ];
}

defineOnce('pulse-devices', PulseDevices);

declare global {
  interface HTMLElementTagNameMap {
    'pulse-devices': PulseDevices;
  }
}
