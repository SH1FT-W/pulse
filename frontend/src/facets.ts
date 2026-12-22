/** Battery type, device model and manufacturer as criteria of the device list: group, sort, filter, search (#34). */

import { type StringKey, t } from './strings';
import type { Device } from './types';

/** What the list can be narrowed to besides the status filter; all of them combine. */
export type Facet = 'type' | 'maker' | 'model';
export const FACETS: readonly Facet[] = ['type', 'maker', 'model'];

/** Chosen value per facet (a key from facetKey), null = everything. */
export type Facets = Record<Facet, string | null>;
export const NO_FACETS: Facets = { type: null, maker: null, model: null };

/** Keys that are no battery type or model of their own; "\0" cannot be part of a real one. */
const BUILTIN = '\u0000builtin';
const NO_BATTERY = '\u0000none';
const MISSING = '\u0000missing';
/** Between manufacturer and model in a model key */
const SEPARATOR = '\u0001';

/** Order of the special keys: after everything with a name, "not set" last. */
const RANK: Record<string, number> = { [BUILTIN]: 1, [NO_BATTERY]: 2, [MISSING]: 3 };

const MISSING_KEYS: Record<Facet, StringKey> = {
  type: 'type_missing',
  maker: 'maker_missing',
  model: 'model_missing',
};

/** "CR123A" before "CR2032", "SNZB-02" before "SNZB-10"; upper and lower case are the same. */
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

/**
 * The battery type that counts: mains devices and "no battery" (#27) have none, a built-in battery (#29) is
 * one kind of its own. A type stored earlier does not matter then, as in the battery stock.
 */
function typeKey(device: Device): string {
  if (device.mains || device.battery.chemistry === 'none') return NO_BATTERY;
  if (device.battery.chemistry === 'builtin') return BUILTIN;
  return device.battery.type?.trim() || MISSING;
}

export function facetKey(device: Device, facet: Facet): string {
  if (facet === 'type') return typeKey(device);
  const maker = device.manufacturer?.trim() ?? '';
  if (facet === 'maker') return maker || MISSING;
  const model = device.model?.trim() ?? '';
  return model ? `${maker}${SEPARATOR}${model}` : MISSING;
}

/** Readable name of a key: "CR2032", "Aqara WSDCGQ11LM", "Battery type not set". */
export function facetLabel(language: string, facet: Facet, key: string): string {
  if (key === MISSING) return t(language, MISSING_KEYS[facet]);
  if (key === BUILTIN) return t(language, 'chem_builtin');
  if (key === NO_BATTERY) return t(language, 'chem_none');
  if (facet !== 'model') return key;
  const [maker = '', model = ''] = key.split(SEPARATOR);
  // Some integrations repeat the manufacturer in the model
  return !maker || model.toLowerCase().startsWith(maker.toLowerCase())
    ? model
    : `${maker} ${model}`;
}

/** Order of two keys of one facet (names first, "not set" last). */
export function compareKeys(facet: Facet, a: string, b: string): number {
  return (
    (RANK[a] ?? 0) - (RANK[b] ?? 0) ||
    collator.compare(facetLabel('en', facet, a), facetLabel('en', facet, b)) ||
    (a < b ? -1 : a > b ? 1 : 0)
  );
}

export interface FacetGroup {
  key: string;
  label: string;
  devices: Device[];
}

/** Devices by battery type, manufacturer or model. */
export function groupByFacet(language: string, devices: Device[], facet: Facet): FacetGroup[] {
  const map = new Map<string, Device[]>();
  for (const device of devices) {
    const key = facetKey(device, facet);
    const list = map.get(key);
    if (list) list.push(device);
    else map.set(key, [device]);
  }
  return [...map.entries()]
    .sort(([a], [b]) => compareKeys(facet, a, b))
    .map(([key, list]) => ({ key, label: facetLabel(language, facet, key), devices: list }));
}

export function applyFacets(devices: Device[], facets: Facets): Device[] {
  const active = FACETS.filter((f) => facets[f] !== null);
  if (!active.length) return devices;
  return devices.filter((d) => active.every((f) => facetKey(d, f) === facets[f]));
}

export interface FacetChoice {
  key: string;
  label: string;
  count: number;
}

/**
 * What can be chosen for one facet, with the number of devices: only what the other filters leave, so a choice
 * never leads to an empty list. The value chosen now always stays in the list.
 */
export function facetChoices(
  language: string,
  devices: Device[],
  facets: Facets,
  facet: Facet
): FacetChoice[] {
  const rest = applyFacets(devices, { ...facets, [facet]: null });
  const choices = groupByFacet(language, rest, facet).map((g) => ({
    key: g.key,
    label: g.label,
    count: g.devices.length,
  }));
  const chosen = facets[facet];
  if (chosen !== null && !choices.some((c) => c.key === chosen))
    choices.unshift({ key: chosen, label: facetLabel(language, facet, chosen), count: 0 });
  return choices;
}

/** "2× AAA", "CR2032", "Built in"; empty when there is nothing to say. */
export function batteryLabel(language: string, device: Device): string {
  const key = typeKey(device);
  if (key === BUILTIN) return t(language, 'stat_builtin');
  if (key === NO_BATTERY || key === MISSING) return '';
  const count = device.battery.count ?? 1;
  // Kept together: a narrow column breaks before "2× AAA", never inside
  return count > 1
    ? t(language, 'battery_count_type', { count, type: key }).replaceAll(' ', '\u00a0')
    : key;
}

/** Battery type a search can match, lower case; empty without one. */
function searchType(device: Device): string {
  const key = typeKey(device);
  return key in RANK ? '' : key.toLowerCase();
}

/**
 * Search across name, area, manufacturer, model and battery type (case-insensitive). Every word has to match
 * somewhere, so "aqara cr2032" works. A word that is exactly a battery type in use means that type: "AA" does
 * not bring up every AAA.
 */
export function search(devices: Device[], query: string): Device[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return devices;
  const types = new Set(devices.map(searchType));
  return devices.filter((d) => {
    const texts = [d.name, d.area, d.manufacturer, d.model].map((v) => v?.toLowerCase() ?? '');
    const type = searchType(d);
    return words.every(
      (w) => texts.some((v) => v.includes(w)) || (types.has(w) ? type === w : type.includes(w))
    );
  });
}
