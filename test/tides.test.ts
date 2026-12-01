import { describe, it, expect } from 'vitest';
import { createTideTile, tideCycle, tideLevel, isTileFlooded, tidesBlockCell } from '../src/core/tides.ts';

describe('tide cycles', () => {
  it('creates a tile with defaults', () => {
    const t = createTideTile(1, 2, 6);
    expect(t.period).toBe(6);
    expect(t.floodFraction).toBe(0.5);
    expect(t.phase).toBe(0);
  });

  it('rejects invalid input', () => {
    expect(() => createTideTile(-1, 0, 6)).toThrow();
    expect(() => createTideTile(0, 0, 0)).toThrow();
    expect(() => createTideTile(0, 0, 6, { floodFraction: 0 })).toThrow();
    expect(() => createTideTile(0, 0, 6, { floodFraction: 1.5 })).toThrow();
  });

  it('cycles 0..1 and wraps', () => {
    const t = createTideTile(0, 0, 4);
    expect(tideCycle(t, 0)).toBe(0);
    expect(tideCycle(t, 2)).toBeCloseTo(0.5);
    expect(tideCycle(t, 4)).toBeCloseTo(0);
    expect(tideCycle(t, 6)).toBeCloseTo(0.5);
  });

  it('level follows a smooth sine wave', () => {
    const t = createTideTile(0, 0, 4);
    expect(tideLevel(t, 0)).toBeCloseTo(0);
    expect(tideLevel(t, 1)).toBeCloseTo(0.5);
    expect(tideLevel(t, 2)).toBeCloseTo(1);
    expect(tideLevel(t, 3)).toBeCloseTo(0.5);
  });

  it('floods during the flood fraction of the cycle', () => {
    const t = createTideTile(0, 0, 4, { floodFraction: 0.5 });
    expect(isTileFlooded(t, 0)).toBe(true);
    expect(isTileFlooded(t, 1.9)).toBe(true);
    expect(isTileFlooded(t, 2.1)).toBe(false);
  });

  it('respects phase offset', () => {
    const t = createTideTile(0, 0, 4, { phase: 2, floodFraction: 0.5 });
    expect(isTileFlooded(t, 0)).toBe(false);
    expect(isTileFlooded(t, 2)).toBe(true);
  });

  it('tidesBlockCell only blocks the tide cell', () => {
    const t = createTideTile(1, 1, 2, { floodFraction: 0.5 });
    expect(tidesBlockCell([t], 1, 1, 0.5)).toBe(true);
    expect(tidesBlockCell([t], 1, 1, 1.5)).toBe(false);
    expect(tidesBlockCell([t], 0, 0, 0.5)).toBe(false);
  });
});
