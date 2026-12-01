// Gear gates: rotating barriers that block/open on a fixed period.

export interface GearGate {
  x: number;
  y: number;
  /** seconds per full rotation cycle */
  period: number;
  /** phase offset in seconds (default 0) */
  phase?: number;
  /** fraction of the period during which the gate is open (0..1, default 0.5) */
  openFraction?: number;
}

export function createGearGate(x: number, y: number, period: number, opts: { phase?: number; openFraction?: number } = {}): GearGate {
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0) throw new Error('gate position must be a non-negative integer');
  if (!Number.isFinite(period) || period <= 0) throw new Error('gate period must be a positive number');
  const openFraction = opts.openFraction ?? 0.5;
  if (!Number.isFinite(openFraction) || openFraction <= 0 || openFraction > 1) throw new Error('openFraction must be in (0, 1]');
  return { x, y, period, phase: opts.phase ?? 0, openFraction };
}

/** Rotation angle in radians at time t (full turn per period). */
export function gateAngle(gate: GearGate, t: number): number {
  const phase = gate.phase ?? 0;
  return ((t + phase) / gate.period) * Math.PI * 2;
}

/** Fractional position within the cycle, 0..1. */
export function gateCycle(gate: GearGate, t: number): number {
  const phase = gate.phase ?? 0;
  const c = ((t + phase) % gate.period) / gate.period;
  return c < 0 ? c + 1 : c;
}

/** True when the gate is open at time t. */
export function isGateOpen(gate: GearGate, t: number): boolean {
  return gateCycle(gate, t) < (gate.openFraction ?? 0.5);
}

/** True when the gate blocks passage at time t. */
export function isGateBlocked(gate: GearGate, t: number): boolean {
  return !isGateOpen(gate, t);
}

/** True when a move into (x,y) is blocked by any gate at time t. */
export function gatesBlockCell(gates: GearGate[], x: number, y: number, t: number): boolean {
  for (const g of gates) {
    if (g.x === x && g.y === y && isGateBlocked(g, t)) return true;
  }
  return false;
}
