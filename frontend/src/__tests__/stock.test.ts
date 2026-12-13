import { describe, expect, it } from 'vitest';
import { stockDevices, stockTile } from '../logic';
import type { StockRow } from '../types';

const row = (
  type: string,
  tracked: boolean,
  count: number | null,
  buy: number | null
): StockRow => ({
  type,
  tracked,
  count,
  min: null,
  installed: 2,
  need: 1,
  buy,
});

describe('stockTile', () => {
  it('invites to count when nothing is tracked', () => {
    expect(stockTile([row('AA', false, null, null)])).toEqual({
      key: 'stock_none',
      buy: '',
      spare: 0,
    });
  });
  it('says it is enough and counts the spares', () => {
    expect(
      stockTile([row('AA', true, 4, 0), row('AAA', true, 2, 0), row('CR2', false, null, null)])
    ).toEqual({
      key: 'stock_ok',
      buy: '',
      spare: 6,
    });
  });
  it('lists what to buy, most first', () => {
    expect(
      stockTile([row('AAA', true, 0, 1), row('CR2032', true, 0, 3), row('AA', true, 5, 0)]).buy
    ).toBe('3× CR2032, 1× AAA');
  });
});

describe('stockDevices', () => {
  const devices = [
    { id: 'b', name: 'Window', area: 'Kitchen' },
    { id: 'a', name: 'Door', area: null },
    { id: 'c', name: 'Other', area: null },
  ];
  it('names the devices of a type with area and count, sorted by name', () => {
    const used = {
      ...row('CR2450', false, null, null),
      devices: [
        { id: 'b', count: 2 },
        { id: 'a', count: 1 },
        { id: 'gone', count: 1 },
      ],
    };
    expect(stockDevices(used, devices)).toEqual([
      { id: 'a', name: 'Door', area: null, count: 1 },
      { id: 'b', name: 'Window', area: 'Kitchen', count: 2 },
    ]);
  });
  it('is empty with an older server', () => {
    expect(stockDevices(row('AA', false, null, null), devices)).toEqual([]);
  });
});
