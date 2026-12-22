// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';
import '../pulse-device-sheet';
import '../pulse-devices';
import type { PulseDevices } from '../pulse-devices';
import type { Device } from '../types';

class FakeObserver {
  observed = 0;
  observe(): void {
    this.observed++;
  }
  disconnect(): void {
    this.observed = 0;
  }
}

function dev(i: number, extra: Partial<Device> = {}): Device {
  return {
    id: `d${i}`,
    name: `Device ${i}`,
    area: i % 2 ? 'Kitchen' : 'Hall',
    manufacturer: 'Maker',
    model: `M-${i}`,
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
      type: i % 2 ? 'AA' : 'CR2032',
      count: 1,
      chemistry: null,
      trusted: true,
      replaced: [],
      entity: null,
    },
    partner: null,
    partner_name: null,
    snooze_until: null,
    strip: [1, 2, 0, 1],
    zigbee: false,
    exact: false,
    ...extra,
  };
}

const many = Array.from({ length: 100 }, (_, i) => dev(i));

async function mount(devices: Device[], group: PulseDevices['groupBy']): Promise<PulseDevices> {
  const el = document.createElement('pulse-devices');
  el.devices = devices;
  el.groupBy = group;
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const count = (el: PulseDevices, selector: string) =>
  el.shadowRoot?.querySelectorAll(selector).length ?? 0;

async function type(el: PulseDevices, query: string): Promise<void> {
  const input = el.shadowRoot?.querySelector('#search');
  if (!(input instanceof HTMLInputElement)) throw new Error('no search field');
  input.value = query;
  input.dispatchEvent(new Event('input'));
  await el.updateComplete;
}

describe('pulse-devices with many models (#34)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    Object.defineProperty(window, 'ResizeObserver', { configurable: true, value: FakeObserver });
  });

  it('a hundred models start as a collapsed index, areas start open', async () => {
    const models = await mount(many, 'model');
    expect(count(models, '.group')).toBe(100);
    expect(count(models, '.mrow')).toBe(0);
    const areas = await mount(many, 'area');
    expect(count(areas, '.group')).toBe(2);
    expect(count(areas, '.mrow')).toBe(100);
  });

  it('a new snapshot does not collapse what was opened', async () => {
    const el = await mount(many, 'model');
    const first = el.shadowRoot?.querySelector('.group');
    if (first instanceof HTMLElement) first.click();
    await el.updateComplete;
    expect(count(el, '.mrow')).toBe(1);
    el.devices = [...many];
    await el.updateComplete;
    expect(count(el, '.mrow')).toBe(1);
  });

  it('a search shows its hits, clearing it brings the index back', async () => {
    const el = await mount(many, 'model');
    await type(el, 'M-42');
    expect(count(el, '.mrow')).toBe(1);
    expect(el.shadowRoot?.querySelector('.left')?.textContent).toBe('1 of 100 devices');
    await type(el, '');
    expect(count(el, '.mrow')).toBe(0);
    expect(count(el, '.group')).toBe(100);
  });

  it('collapse all and expand all', async () => {
    const el = await mount(many, 'model');
    const all = () => {
      const b = el.shadowRoot?.querySelector('.all');
      if (!(b instanceof HTMLButtonElement)) throw new Error('no button');
      return b;
    };
    all().click();
    await el.updateComplete;
    expect(count(el, '.mrow')).toBe(100);
    all().click();
    await el.updateComplete;
    expect(count(el, '.mrow')).toBe(0);
  });

  it('filters by type and maker together and removes them one by one', async () => {
    const el = await mount([...many, dev(101, { manufacturer: 'Other' })], 'none');
    const sheet = el.shadowRoot?.querySelector('pulse-filter-sheet');
    const pick = async (facet: string, key: string) => {
      sheet?.dispatchEvent(new CustomEvent('pick-facet', { detail: { facet, key } }));
      await el.updateComplete;
    };
    await pick('type', 'AA');
    expect(count(el, '.mrow')).toBe(51);
    await pick('maker', 'Other');
    expect(count(el, '.mrow')).toBe(1);
    const chip = el.shadowRoot?.querySelector('.chip.filter');
    if (chip instanceof HTMLElement) chip.click();
    await el.updateComplete;
    expect(count(el, '.chip.filter')).toBe(1);
    expect(count(el, '.mrow')).toBe(1);
  });
});

describe('device detail (#35)', () => {
  it('shows the rhythm bar of the list next to the calendar', async () => {
    Object.defineProperty(window, 'ResizeObserver', { configurable: true, value: FakeObserver });
    const el = document.createElement('pulse-device-sheet');
    const starts = Array.from({ length: 8 }, (_, i) => 1_796_000_000 + i * 86400);
    const start = starts[0] ?? 0;
    el.device = dev(1, { strip: Array.from({ length: 84 }, () => 1) });
    el.now = start + 6.5 * 86400;
    el.dayStarts = starts;
    el.noData = [[start + 86400, start + 2 * 86400]];
    el.open = true;
    el.fetchHeartbeat = async () => ({
      start,
      days: 7,
      day_starts: starts,
      bin_minutes: 15,
      no_data: [[start + 86400, start + 2 * 86400]],
      devices: { d1: Array.from({ length: 7 }, () => Array.from({ length: 96 }, () => 1)) },
    });
    document.body.append(el);
    await el.updateComplete;
    await new Promise((done) => setTimeout(done, 0));
    await el.updateComplete;
    const bar = el.shadowRoot?.querySelector('.cal pulse-rhythm');
    expect(el.shadowRoot?.querySelector('.cal pulse-heartbeat')).not.toBeNull();
    expect(bar?.getAttribute('tone')).toBe('ok');
    if (!bar || !('updateComplete' in bar)) throw new Error('no bar');
    await bar.updateComplete;
    expect(bar.shadowRoot?.querySelectorAll('svg.hot rect').length).toBeGreaterThan(60);
    expect(bar.shadowRoot?.querySelectorAll('.gap')).toHaveLength(1);
  });
});
