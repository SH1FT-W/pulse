import { describe, expect, it } from 'vitest';
import {
  applyFacets,
  batteryLabel,
  facetChoices,
  facetKey,
  facetLabel,
  groupByFacet,
  NO_FACETS,
  search,
} from '../facets';
import { LIST_KEY, loadListPrefs, saveListPrefs } from '../list-prefs';
import { groupDevices, sortDevices } from '../logic';
import type { Battery, Device } from '../types';

function dev(id: string, battery: Partial<Battery> = {}, extra: Partial<Device> = {}): Device {
  return {
    id,
    name: id,
    area: null,
    manufacturer: null,
    model: null,
    integration: 'zha',
    icon: 'mdi:door',
    status: 'ok',
    reason: '',
    reason_key: null,
    critical: false,
    critical_auto: false,
    critical_manual: null,
    ignored: false,
    label: null,
    last_activity: null,
    typical: null,
    samples: 0,
    unavailable_since: null,
    battery: {
      level: null,
      flag: false,
      low: false,
      voltage: null,
      type: null,
      count: null,
      chemistry: null,
      trusted: true,
      replaced: [],
      entity: null,
      ...battery,
    },
    partner: null,
    partner_name: null,
    snooze_until: null,
    strip: [],
    zigbee: false,
    exact: false,
    ...extra,
  };
}

const aqara = { manufacturer: 'Aqara', model: 'WSDCGQ11LM' };
const list = [
  dev('Bath', { type: 'CR2032' }, { ...aqara, area: 'Bath' }),
  dev('Attic', { type: 'CR2032' }, { ...aqara, area: 'Attic' }),
  dev('Valve', { type: 'AA', count: 2 }, { manufacturer: 'Tado', model: 'VA02', area: 'Bath' }),
  dev('Door', { type: 'AAA' }, { manufacturer: 'IKEA', model: 'IKEA of Sweden PARASOLL' }),
  dev('Remote', { type: 'CR123A' }, { manufacturer: 'IKEA', model: 'STYRBAR' }),
  dev('Lock', { chemistry: 'builtin', type: 'AA' }, { manufacturer: 'Nuki' }),
  dev('Siren', { chemistry: 'none', type: 'AA' }),
  dev('Plug', {}, { mains: true, manufacturer: 'IKEA', model: 'INSPELNING' }),
  dev('New'),
];
const names = (devices: Device[]) => devices.map((d) => d.name);

describe('battery type, model and manufacturer (#34)', () => {
  it('groups by battery type: numbers in order, special kinds after them, not set last', () => {
    expect(groupByFacet('en', list, 'type').map((g) => [g.label, g.devices.length])).toEqual([
      ['AA', 1],
      ['AAA', 1],
      ['CR123A', 1],
      ['CR2032', 2],
      ['Built-in rechargeable', 1],
      ['No battery (USB or mains)', 2],
      ['Battery type not set', 1],
    ]);
  });

  it('a type stored earlier does not count for a built-in or missing battery', () => {
    expect(names(applyFacets(list, { ...NO_FACETS, type: 'AA' }))).toEqual(['Valve']);
    expect(batteryLabel('en', list[5] ?? dev('x'))).toBe('Built in');
    expect(batteryLabel('en', list[6] ?? dev('x'))).toBe('');
  });

  it('names a model with its manufacturer, but not twice', () => {
    const label = (d: Device) => facetLabel('en', 'model', facetKey(d, 'model'));
    expect(list.map(label)).toEqual([
      'Aqara WSDCGQ11LM',
      'Aqara WSDCGQ11LM',
      'Tado VA02',
      'IKEA of Sweden PARASOLL',
      'IKEA STYRBAR',
      'Model unknown',
      'Model unknown',
      'IKEA INSPELNING',
      'Model unknown',
    ]);
  });

  it('the same model name of two manufacturers stays two groups', () => {
    const two = [
      dev('a', {}, { manufacturer: 'A', model: 'TS0201' }),
      dev('b', {}, { manufacturer: 'B', model: 'TS0201' }),
    ];
    expect(groupDevices(two, 'model', 'en', '-').map((g) => g.area)).toEqual([
      'A TS0201',
      'B TS0201',
    ]);
  });

  it('filters combine, and each one only offers what the others leave', () => {
    const facets = { ...NO_FACETS, maker: 'IKEA' };
    expect(names(applyFacets(list, facets))).toEqual(['Door', 'Remote', 'Plug']);
    expect(facetChoices('en', list, facets, 'type').map((c) => [c.label, c.count])).toEqual([
      ['AAA', 1],
      ['CR123A', 1],
      ['No battery (USB or mains)', 1],
    ]);
    // Its own choice does not narrow a row: another manufacturer can be picked right away
    expect(facetChoices('en', list, facets, 'maker').map((c) => c.label)).toContain('Aqara');
    expect(names(applyFacets(list, { ...facets, type: 'AAA' }))).toEqual(['Door']);
  });

  it('a choice that no longer matches anything stays visible, so it can be removed', () => {
    const facets = { ...NO_FACETS, type: 'CR2477' };
    expect(facetChoices('en', list, facets, 'type')[0]).toEqual({
      key: 'CR2477',
      label: 'CR2477',
      count: 0,
    });
  });

  it('sorts by battery type, model and area, without one last', () => {
    expect(names(sortDevices(list, 'type')).slice(0, 5)).toEqual([
      'Valve',
      'Door',
      'Remote',
      'Attic',
      'Bath',
    ]);
    expect(names(sortDevices(list, 'type')).at(-1)).toBe('New');
    expect(names(sortDevices(list, 'model')).slice(0, 2)).toEqual(['Attic', 'Bath']);
    expect(names(sortDevices(list, 'area')).slice(0, 4)).toEqual([
      'Attic',
      'Bath',
      'Valve',
      'Door',
    ]);
  });

  it('searches the battery type; "AA" does not bring up every AAA', () => {
    expect(names(search(list, 'cr20'))).toEqual(['Bath', 'Attic']);
    expect(names(search(list, 'aa'))).toEqual(['Valve']);
    expect(names(search(list, 'aaa'))).toEqual(['Door']);
    expect(names(search(list, 'CR'))).toEqual(['Bath', 'Attic', 'Remote']);
  });

  it('every word of a search has to match somewhere', () => {
    expect(names(search(list, 'aqara cr2032 bath'))).toEqual(['Bath']);
    expect(names(search(list, 'Aqara WSDCGQ11LM'))).toEqual(['Bath', 'Attic']);
    expect(search(list, 'aqara ikea')).toEqual([]);
  });
});

describe('remembered grouping and order', () => {
  const store = (value: string | null) => {
    const data = new Map<string, string>(value === null ? [] : [[LIST_KEY, value]]);
    return {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
    };
  };

  it('comes back after a reload', () => {
    const s = store(null);
    expect(loadListPrefs(s)).toEqual({ group: 'area', sort: 'name' });
    saveListPrefs(s, { group: 'type', sort: 'model' });
    expect(loadListPrefs(s)).toEqual({ group: 'type', sort: 'model' });
  });

  it('falls back on broken or unknown values and without storage', () => {
    expect(loadListPrefs(store('{oops'))).toEqual({ group: 'area', sort: 'name' });
    expect(loadListPrefs(store('{"group":"planet","sort":"type"}'))).toEqual({
      group: 'area',
      sort: 'type',
    });
    expect(loadListPrefs(null)).toEqual({ group: 'area', sort: 'name' });
  });
});
