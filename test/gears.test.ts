import { describe, it, expect } from 'vitest';
import { createGearGate, gateAngle, gateCycle, isGateOpen, isGateBlocked, gatesBlockCell } from '../src/core/gears.ts';

describe('gear gates', () => {
  it('creates a gate with defaults', () => {
    const g = createGearGate(2, 3, 4);
    expect(g.period).toBe(4);
    expect(g.openFraction).toBe(0.5);
    expect(g.phase).toBe(0);
  });

  it('rejects invalid input', () => {
    expect(() => createGearGate(-1, 0, 4)).toThrow();
    expect(() => createGearGate(0, 0, 0)).toThrow();
    expect(() => createGearGate(0, 0, 4, { openFraction: 0 })).toThrow();
    expect(() => createGearGate(0, 0, 4, { openFraction: 1.5 })).toThrow();
  });

  it('rotates one full turn per period', () => {
    const g = createGearGate(0, 0, 2);
    expect(gateAngle(g, 0)).toBe(0);
    expect(gateAngle(g, 1)).toBeCloseTo(Math.PI);
    expect(gateAngle(g, 2)).toBeCloseTo(Math.PI * 2);
  });

  it('cycles 0..1 and wraps', () => {
    const g = createGearGate(0, 0, 4);
    expect(gateCycle(g, 0)).toBe(0);
    expect(gateCycle(g, 2)).toBeCloseTo(0.5);
    expect(gateCycle(g, 4)).toBeCloseTo(0);
    expect(gateCycle(g, 6)).toBeCloseTo(0.5);
  });

  it('opens during the open fraction of the cycle', () => {
    const g = createGearGate(0, 0, 4, { openFraction: 0.5 });
    expect(isGateOpen(g, 0)).toBe(true);
    expect(isGateOpen(g, 1.9)).toBe(true);
    expect(isGateOpen(g, 2.1)).toBe(false);
    expect(isGateBlocked(g, 2.1)).toBe(true);
  });

  it('respects phase offset', () => {
    const g = createGearGate(0, 0, 4, { phase: 2, openFraction: 0.5 });
    // phase 2 means cycle starts at t=-2; at t=0 cycle = 0.5 -> closed
    expect(isGateOpen(g, 0)).toBe(false);
    expect(isGateOpen(g, 1)).toBe(false);
    expect(isGateOpen(g, 2)).toBe(true);
  });

  it('gatesBlockCell only blocks the gate cell', () => {
    const g = createGearGate(1, 1, 2, { openFraction: 0.5 });
    expect(gatesBlockCell([g], 1, 1, 1.5)).toBe(true);
    expect(gatesBlockCell([g], 1, 1, 0.5)).toBe(false);
    expect(gatesBlockCell([g], 0, 0, 1.5)).toBe(false);
  });
});
