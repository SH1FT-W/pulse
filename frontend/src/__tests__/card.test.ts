import { describe, expect, it } from 'vitest';
import {
  batteryFooter,
  type CardDevice,
  type CardPayload,
  cardMessage,
  deviceLabel,
  dueLabel,
  headline,
  hiddenCount,
  normalizeConfig,
  tileNames,
  visibleRows,
} from '../card-logic';

const NOW = 1_800_000_000;
const DAY = 86400;

function device(id: string, status: string): CardDevice {
  return {
    id,
    name: `Device ${id}`,
    area: null,
    icon: null,
    status,
    reason_key: null,
    reason: 'reason',
    silence_start: null,
    battery: null,
    days: [],
  };
}

describe('pulse card', () => {
  it('turns any YAML into a usable config', () => {
    expect(normalizeConfig({})).toEqual({
      type: 'custom:pulse-card',
      variant: 'overview',
      rows: 5,
      show_watch: true,
    });
    expect(
      normalizeConfig({ variant: 'tile', rows: 99, show_watch: false, area_id: 'flur' })
    ).toEqual({
      type: 'custom:pulse-card',
      variant: 'tile',
      area_id: 'flur',
      rows: 10,
      show_watch: false,
    });
    expect(normalizeConfig({ variant: 'nonsense', rows: 'x' }).variant).toBe('overview');
  });

  it('asks the server for only what the variant shows', () => {
    expect(cardMessage(normalizeConfig({ variant: 'tile' }), 'de')).toEqual({
      type: 'pulse/card',
      language: 'de',
      limit: 3,
    });
    expect(cardMessage(normalizeConfig({ rows: 7, area_id: 'a1' }), 'en')).toEqual({
      type: 'pulse/card',
      language: 'en',
      limit: 7,
      area_id: 'a1',
    });
  });

  it('labels a device like the panel', () => {
    const silent = { ...device('a', 'failed'), silence_start: NOW - 2 * DAY };
    expect(deviceLabel(silent, NOW, 'en')).toBe('Silent for 2 days');
    expect(deviceLabel(silent, NOW, 'de')).toContain('2 Tagen');
    const low = { ...device('b', 'watch'), battery: 8, reason_key: 'battery_low' };
    expect(deviceLabel(low, NOW, 'en')).toBe('Battery 8%');
    expect(deviceLabel(device('c', 'watch'), NOW, 'en')).toBe('Watching');
  });

  it('says when a battery is due without wrong plurals', () => {
    expect(dueLabel(NOW, NOW, 'en')).toBe('now');
    expect(dueLabel(NOW + DAY, NOW, 'en')).toBe('tomorrow');
    expect(dueLabel(NOW + 5 * DAY, NOW, 'en')).toBe('~ 5 days');
    expect(dueLabel(NOW + 21 * DAY, NOW, 'en')).toBe('~ 3 weeks');
    expect(dueLabel(NOW + 61 * DAY, NOW, 'en')).toBe('~ 2 months');
  });

  it('names the battery state without a bare zero', () => {
    expect(batteryFooter(0, 'en')).toBe('Batteries are fine');
    expect(batteryFooter(1, 'en')).toBe('Batteries: 1 running low');
    expect(batteryFooter(3, 'de')).toBe('Batterien: 3 bald leer');
  });

  it('builds the headline from the counts', () => {
    const summary = { total: 10, ok: 7, problems: 3, watch: 0, postponed: 0, learning: 0 };
    expect(headline({ loaded: true, summary }, 'en')).toEqual(['3 devices', 'need you.', true]);
    expect(headline({ loaded: true, summary: { ...summary, problems: 1 } }, 'en')[1]).toBe(
      'needs you.'
    );
    expect(headline({ loaded: true, summary: { ...summary, problems: 0 } }, 'en')).toEqual([
      'All in rhythm',
      '',
      false,
    ]);
  });

  it('cuts rows and counts the rest', () => {
    const payload: CardPayload = {
      loaded: true,
      devices: [device('1', 'failed'), device('2', 'check'), device('3', 'watch')],
      more: 4,
      summary: { total: 20, ok: 10, problems: 8, watch: 1, postponed: 0, learning: 0 },
    };
    const config = normalizeConfig({ rows: 2 });
    expect(visibleRows(payload, config).map((d) => d.id)).toEqual(['1', '2']);
    expect(hiddenCount(payload, config)).toBe(5);
    const noWatch = normalizeConfig({ rows: 5, show_watch: false });
    expect(visibleRows(payload, noWatch).map((d) => d.id)).toEqual(['1', '2']);
    expect(tileNames(payload, 'en')).toBe('Device 1, Device 2 and 6 more');
  });
});
