// Tide cycles: periodic flood/drain water tiles.

export interface TideTile {
  x: number;
  y: number;
  /** seconds per full flood/drain cycle */
  period: number;
  /** phase offset in seconds (default 0) */
  phase?: number;
  /** fraction of the cycle during which the tile is flooded (0..1, default 0.5) */
  floodFraction?: number;
}

export function createTideTile(x: number, y: number, period: number, opts: { phase?: number; floodFraction?: number } = {}): TideTile {
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0) throw new Error('tide position must be a non-negative integer');
  if (!Number.isFinite(period) || period <= 0) throw new Error('tide period must be a positive number');
  const floodFraction = opts.floodFraction ?? 0.5;
  if (!Number.isFinite(floodFraction) || floodFraction <= 0 || floodFraction > 1) throw new Error('floodFraction must be in (0, 1]');
  return { x, y, period, phase: opts.phase ?? 0, floodFraction };
}

/** Fractional position within the cycle, 0..1. */
export function tideCycle(tile: TideTile, t: number): number {
  const phase = tile.phase ?? 0;
  const c = ((t + phase) % tile.period) / tile.period;
  return c < 0 ? c + 1 : c;
}

/** Smooth water level 0..1 (sine wave, 0 = drained, 1 = full). */
export function tideLevel(tile: TideTile, t: number): number {
  const c = tideCycle(tile, t);
  return (1 - Math.cos(c * Math.PI * 2)) / 2;
}

/** True when the tile is flooded at time t (cycle within flood fraction). */
export function isTileFlooded(tile: TideTile, t: number): boolean {
  return tideCycle(tile, t) < (tile.floodFraction ?? 0.5);
}

/** True when a move into (x,y) is blocked by a flooded tide tile. */
export function tidesBlockCell(tiles: TideTile[], x: number, y: number, t: number): boolean {
  for (const tile of tiles) {
    if (tile.x === x && tile.y === y && isTileFlooded(tile, t)) return true;
  }
  return false;
}
