/** Grouping and order of the device list, remembered per browser like `pulse.seenVersion`. */
import { GROUP_CHOICES, type GroupBy, SORT_CHOICES, type SortBy } from './logic';
import type { StorageLike } from './welcome';

export const LIST_KEY = 'pulse.deviceList';

export interface ListPrefs {
  group: GroupBy;
  sort: SortBy;
}

const DEFAULTS: ListPrefs = { group: 'area', sort: 'name' };

/** Unknown or broken values (another version, edited by hand) fall back to the default. */
export function loadListPrefs(store: StorageLike | null): ListPrefs {
  try {
    const raw: unknown = JSON.parse(store?.getItem(LIST_KEY) ?? 'null');
    const group: unknown = Reflect.get(Object(raw), 'group');
    const sort: unknown = Reflect.get(Object(raw), 'sort');
    return {
      group: GROUP_CHOICES.find((g) => g === group) ?? DEFAULTS.group,
      sort: SORT_CHOICES.find((s) => s === sort) ?? DEFAULTS.sort,
    };
  } catch {
    return DEFAULTS;
  }
}

export function saveListPrefs(store: StorageLike | null, prefs: ListPrefs): void {
  try {
    store?.setItem(LIST_KEY, JSON.stringify(prefs));
  } catch {
    // Storage full or blocked: the choice lasts until the page is reloaded
  }
}
