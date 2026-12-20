import { describe, expect, it } from 'vitest';
import {
  filterChoices,
  flagChanges,
  flagDevices,
  integrationLabel,
  MASS_OUTAGE_SPREAD,
  massOutage,
  pauseHours,
  pauseLatest,
  sortDevices,
  weekdayChoices,
  whyLines,
  zonedMidnight,
} from '../logic';
import type { Device } from '../types';

function dev(id: string, extra: Partial<Device> = {}): Device {
  return {
    id,
    name: id,
    area: null,
    manufacturer: 'IKEA',
    model: 'PARASOLL',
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

const battery = (level: number | null) => ({ ...dev('x').battery, level });

describe('device list: sort and filter', () => {
  const list = [
    dev('b', { status: 'ok', battery: battery(80), last_activity: 300 }),
    dev('a', { status: 'failed', battery: battery(null), last_activity: null }),
    dev('c', { status: 'check', battery: battery(12), last_activity: 100 }),
  ];
  it('sorts by name, status, battery and last report', () => {
    expect(sortDevices(list, 'name').map((d) => d.id)).toEqual(['a', 'b', 'c']);
    expect(sortDevices(list, 'status').map((d) => d.id)).toEqual(['a', 'c', 'b']);
    // Without a level last
    expect(sortDevices(list, 'battery').map((d) => d.id)).toEqual(['c', 'b', 'a']);
    // Never reported first, then the longest silent
    expect(sortDevices(list, 'last').map((d) => d.id)).toEqual(['a', 'c', 'b']);
  });
  it('does not change the list it was given', () => {
    sortDevices(list, 'status');
    expect(list.map((d) => d.id)).toEqual(['b', 'a', 'c']);
  });
  it('offers mains and ignored only when there are such devices', () => {
    expect(filterChoices(list)).not.toContain('mains');
    expect(filterChoices(list)).not.toContain('ignored');
    const more = [...list, dev('plug', { mains: true }), dev('off', { ignored: true })];
    expect(filterChoices(more)).toContain('mains');
    expect(filterChoices(more)).toContain('ignored');
    // Added by hand is no mains filter of its own
    expect(filterChoices([dev('cam', { mains: true, manual: true })])).not.toContain('mains');
  });
  it('leaves devices locked by a label out of the batch for important/ignore', () => {
    const picked = flagDevices([
      dev('z'),
      dev('l', { label: 'important' }),
      dev('y', { ignored: true }),
    ]);
    expect(picked.map((d) => d.id)).toEqual(['y', 'z']);
  });
});

describe('many devices gone at once', () => {
  const gone = (id: string, since: number, extra: Partial<Device> = {}) =>
    dev(id, {
      status: 'failed',
      reason_key: 'unavailable',
      unavailable_since: since,
      integration: 'mqtt',
      ...extra,
    });
  it('finds three devices of one integration gone within half an hour', () => {
    const result = massOutage([
      gone('a', 1000),
      gone('b', 1300),
      gone('c', 1000 + MASS_OUTAGE_SPREAD),
    ]);
    expect(result).toEqual({ integration: 'mqtt', count: 3, since: 1000 });
  });
  it('needs three, close together, of the same integration', () => {
    expect(massOutage([gone('a', 1000), gone('b', 1100)])).toBeNull();
    expect(massOutage([gone('a', 0), gone('b', 5000), gone('c', 10000)])).toBeNull();
    expect(
      massOutage([gone('a', 1000), gone('b', 1000), gone('c', 1000, { integration: 'zha' })])
    ).toBeNull();
  });
  it('leaves out cloud devices, ignored ones and battery reasons', () => {
    expect(
      massOutage([
        gone('a', 1000),
        gone('b', 1000),
        gone('c', 1000, { cloud: true }),
        gone('d', 1000, { ignored: true }),
        gone('e', 1000, { reason_key: 'battery_low' }),
      ])
    ).toBeNull();
  });
  it('calls Zigbee devices of MQTT Zigbee2MQTT', () => {
    const z = (id: string) => gone(id, 1000, { zigbee: true });
    expect(massOutage([z('a'), z('b'), z('c')])?.integration).toBe('zigbee2mqtt');
  });
  it('takes the start of the silence for silent devices', () => {
    const silent = (id: string, at: number) =>
      dev(id, { status: 'check', reason_key: 'silent', silence_start: at, integration: 'zha' });
    expect(massOutage([silent('a', 50), silent('b', 60), silent('c', 70)])?.count).toBe(3);
  });
  it('names integrations as people know them', () => {
    expect(integrationLabel('zha')).toBe('ZHA');
    expect(integrationLabel('zigbee2mqtt')).toBe('Zigbee2MQTT');
    expect(integrationLabel('shelly')).toBe('Shelly');
    expect(integrationLabel('xiaomi_ble')).toBe('Xiaomi ble');
  });
});

describe('why this status', () => {
  it('explains a device in its rhythm', () => {
    const lines = whyLines(
      'en',
      dev('a', { typical: 3600, why: { entities: 3, via: null, reachable: null } })
    );
    expect(lines[0]).toContain('3 values');
    expect(lines.at(-1)).toContain('every 1 h');
  });
  it('names who vouches for a reachable device and says silence does not count', () => {
    const lines = whyLines(
      'en',
      dev('a', {
        reason_key: 'ok_reachable',
        why: { entities: 1, via: 'Matter', reachable: true },
        exact: false,
      })
    );
    expect(lines).toEqual([
      expect.stringContaining('one value'),
      'Matter says whether it is reachable. Right now it is.',
      expect.stringContaining('Silence does not count'),
    ]);
  });
  it('mentions cloud, mains, learning and seasonal', () => {
    expect(whyLines('en', dev('a', { cloud: true })).join(' ')).toContain('Cloud device');
    expect(whyLines('en', dev('a', { mains: true, reason_key: 'ok_mains' })).join(' ')).toContain(
      'Mains device'
    );
    expect(whyLines('en', dev('a')).join(' ')).toContain('still learning');
    expect(whyLines('de', dev('a', { seasonal: true })).join(' ')).toContain('Saisongerät');
  });
});

describe('pause until a date', () => {
  const now = new Date(2026, 11, 20, 15, 0).getTime() / 1000;
  it('pauses until the start of the day picked', () => {
    expect(pauseHours('2026-12-22', now)).toBe(33);
  });
  it('counts the day in the time zone of Home Assistant, not of the browser', () => {
    // 2026-12-20 15:00 UTC is 16:00 in Berlin and 10:00 in New York
    const utc = Date.UTC(2026, 11, 20, 15) / 1000;
    expect(pauseHours('2026-12-22', utc, 'Europe/Berlin')).toBe(32);
    expect(pauseHours('2026-12-22', utc, 'America/New_York')).toBe(38);
    expect(pauseLatest(Date.UTC(2026, 11, 20, 23, 30) / 1000, 'Europe/Berlin')).toBe('2027-01-20');
  });
  it('finds midnight across a change of daylight saving time', () => {
    expect(zonedMidnight(2026, 3, 29, 'Europe/Berlin')).toBe(Date.UTC(2026, 2, 28, 23) / 1000);
    expect(zonedMidnight(2026, 3, 30, 'Europe/Berlin')).toBe(Date.UTC(2026, 2, 29, 22) / 1000);
    expect(zonedMidnight(2026, 11, 1, 'America/New_York')).toBe(Date.UTC(2026, 10, 1, 4) / 1000);
  });
  it('refuses today, the past, more than 30 days and nonsense', () => {
    expect(pauseHours('2026-12-20', now)).toBeNull();
    expect(pauseHours('2026-12-01', now)).toBeNull();
    expect(pauseHours('2027-02-01', now)).toBeNull();
    expect(pauseHours('soon', now)).toBeNull();
  });
  it('offers at most 30 days ahead', () => {
    expect(pauseLatest(now)).toBe('2027-01-19');
    expect(pauseHours(pauseLatest(now), now)).not.toBeNull();
  });
});

describe('weekly overview', () => {
  it('names the weekdays from Monday', () => {
    const days = weekdayChoices('en');
    expect(days).toHaveLength(7);
    expect(days[0]).toEqual({ value: '0', label: 'Monday' });
    expect(days[6].label).toBe('Sunday');
  });
});

describe('why this status, German', () => {
  it('keeps one full stop after an abbreviation', () => {
    const lines = whyLines('de', dev('a', { typical: 240 }));
    expect(lines.at(-1)).toBe(
      'Es meldet sich meist alle 4 Min. Stille zählt, sobald sie deutlich länger dauert.'
    );
  });
});

describe('several devices: important like the detail switch', () => {
  it('goes back to automatic when the choice equals what Pulse decides itself', () => {
    expect(flagChanges(dev('leak', { critical_auto: true }), { critical: true })).toEqual({
      critical: null,
    });
    expect(flagChanges(dev('temp', { critical_auto: false }), { critical: false })).toEqual({
      critical: null,
    });
    expect(flagChanges(dev('temp', { critical_auto: false }), { critical: true })).toEqual({
      critical: true,
    });
    expect(
      flagChanges(dev('leak', { critical_auto: true }), { critical: false, ignored: true })
    ).toEqual({
      critical: false,
      ignored: true,
    });
    expect(flagChanges(dev('x'), { ignored: false })).toEqual({ ignored: false });
  });
});
