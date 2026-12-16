import { describe, expect, it } from 'vitest';
import {
  attention,
  batchDevices,
  changeMovable,
  changeTime,
  dateInputValue,
  hero,
  inRanges,
  matchingModels,
  matchSwitches,
  modelKey,
  monitorGroups,
  reachedRanges,
  rowTime,
  statusWord,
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

describe('several devices at once (#13)', () => {
  it('lists only devices with a battery, by name', () => {
    const list = batchDevices([
      dev('b'),
      dev('plug', { mains: true }),
      dev('a'),
      dev('off', { ignored: true }),
    ]);
    expect(list.map((d) => d.id)).toEqual(['a', 'b']);
  });

  it('offers the rest of a selected model', () => {
    const devices = [
      dev('p1'),
      dev('p2'),
      dev('p3'),
      dev('m1', { model: 'VALLHORN' }),
      dev('m2', { model: 'VALLHORN' }),
      dev('x', { model: null }),
    ];
    expect(matchingModels(devices, new Set())).toEqual([]);
    const offers = matchingModels(devices, new Set(['p1', 'm1', 'm2']));
    expect(offers).toEqual([
      { key: modelKey(devices[0]), label: 'PARASOLL', ids: ['p1', 'p2', 'p3'], missing: 2 },
    ]);
    // Same model name from another maker is another device
    const other = [dev('a1'), dev('a2', { manufacturer: 'Acme' })];
    expect(matchingModels(other, new Set(['a1']))).toEqual([]);
  });

  it('turns a picked day into a time', () => {
    const now = Date.UTC(2026, 11, 10, 23, 30) / 1000;
    expect(dateInputValue(now, 'UTC')).toBe('2026-12-10');
    expect(dateInputValue(now, 'Europe/Berlin')).toBe('2026-12-11');
    expect(changeTime('2026-12-10', '2026-12-10')).toBeUndefined();
    expect(changeTime('2026-12-11', '2026-12-10')).toBeNull();
    expect(changeTime('nonsense', '2026-12-10')).toBeNull();
    const at = changeTime('2026-12-03', '2026-12-10');
    expect(typeof at).toBe('number');
    expect(new Date((at ?? 0) * 1000).getDate()).toBe(3);
    expect(new Date((at ?? 0) * 1000).getHours()).toBe(12);
  });
});

describe('correcting the date of a recorded change (#31)', () => {
  it('takes another valid day within the last year, and today', () => {
    const today = '2026-12-15';
    const earliest = '2025-12-15';
    expect(changeMovable('2026-12-03', '2026-12-10', today, earliest)).toBe(true);
    expect(changeMovable(today, '2026-12-10', today, earliest)).toBe(true);
    expect(changeMovable(earliest, '2026-12-10', today, earliest)).toBe(true);
  });
  it('refuses the same day, the future, too far back and nonsense', () => {
    const today = '2026-12-15';
    const earliest = '2025-12-15';
    expect(changeMovable('2026-12-10', '2026-12-10', today, earliest)).toBe(false);
    expect(changeMovable('2026-12-16', '2026-12-10', today, earliest)).toBe(false);
    expect(changeMovable('2025-12-14', '2026-12-10', today, earliest)).toBe(false);
    expect(changeMovable('', '2026-12-10', today, earliest)).toBe(false);
  });
});

describe('postponed problems (#18)', () => {
  const now = Date.UTC(2026, 11, 10, 12) / 1000;
  const failed = dev('gazebo', {
    status: 'failed',
    reason_key: 'silent',
    snooze_until: now + 120 * 86400,
  });
  const other = dev('door', { status: 'failed', reason_key: 'silent' });
  const fine = dev('ok');

  it('leaves them out of "needs you" and into their own section', () => {
    expect(attention([failed, other, fine]).map((d) => d.id)).toEqual(['door']);
    const groups = monitorGroups([failed, other, fine]);
    expect(groups.map((g) => [g.key, g.devices.map((d) => d.id)])).toEqual([
      ['need', ['door']],
      ['snoozed', ['gazebo']],
      ['rhythm', ['ok']],
    ]);
  });

  it('does not count them as needing you, nor as in rhythm', () => {
    const head = hero('en', [failed, fine]);
    expect(head.tone).not.toBe('crit');
    expect(head.line1).toContain('1');
  });

  it('shows when the reminder comes back, calmly', () => {
    expect(rowTime('en', failed, now, 'UTC')).toMatch(/^Reminds /);
    expect(statusWord('en', failed, now)?.tone).toBe('muted');
    expect(statusWord('en', other, now)?.tone).toBe('crit');
  });
});

describe('off on purpose (#16, #20)', () => {
  const now = Date.UTC(2026, 11, 10, 12) / 1000;
  const plugged = dev('lamp', {
    status: 'learning',
    reason_key: 'powered_off',
    powered_off: now - 3600,
  });
  const xmas = dev('xmas', {
    status: 'learning',
    reason_key: 'season_off',
    seasonal: true,
    season_off: now,
  });
  const learner = dev('new', { status: 'learning', reason_key: 'learning' });

  it('gets its own section, not "still learning"', () => {
    const groups = monitorGroups([plugged, xmas, learner]);
    expect(groups.map((g) => [g.key, g.devices.map((d) => d.id)])).toEqual([
      ['off', ['lamp', 'xmas']],
      ['learning', ['new']],
    ]);
    expect(statusWord('en', plugged, now)).toEqual({ text: 'Switched off', tone: 'muted' });
    expect(statusWord('en', xmas, now)).toEqual({ text: 'Off for the season', tone: 'muted' });
  });

  it('finds switches by every word', () => {
    const list = [
      { entity_id: 'switch.plug_1', name: 'Plug', area: 'Office', device: 'Printer plug' },
      { entity_id: 'light.ceiling', name: 'Ceiling', area: 'Kitchen', device: null },
    ];
    expect(matchSwitches(list, '').length).toBe(2);
    expect(matchSwitches(list, 'printer office').map((c) => c.entity_id)).toEqual([
      'switch.plug_1',
    ]);
    expect(matchSwitches(list, 'light.').map((c) => c.entity_id)).toEqual(['light.ceiling']);
  });
});

describe('reachable, but nothing to report (#32)', () => {
  const reached: [number, number][] = [
    [0, 7],
    [10, 12],
  ];

  it('says "Reachable" instead of a dash', () => {
    const quiet = dev('valve', { reason_key: 'ok_reachable' });
    expect(rowTime('en', quiet, 1000)).toBe('Reachable');
    expect(rowTime('en', dev('new'), 1000)).toBe('—');
    expect(rowTime('en', { ...quiet, last_activity: 990 }, 1000)).toBe('just now');
  });

  it('marks nothing on a problem or ignored device', () => {
    expect(reachedRanges(dev('a', { reached }))).toEqual(reached);
    expect(reachedRanges(dev('a', { reached, status: 'failed' }))).toEqual([]);
    expect(reachedRanges(dev('a', { reached, ignored: true }))).toEqual([]);
    expect(reachedRanges(dev('a'))).toEqual([]);
  });

  it('a condensed bar counts only if all its windows do', () => {
    expect([2, 3, 4, 5].map((i) => inRanges(reached, i, 2))).toEqual([true, false, false, true]);
    expect(inRanges(reached, 6, 1)).toBe(true);
    expect(inRanges(reached, 7, 1)).toBe(false);
  });
});
