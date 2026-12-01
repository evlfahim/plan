// Player movement, collision, and time/par scoring.

import type { Maze } from './maze.ts';
import { hasWall, inBounds } from './maze.ts';
import type { GearGate } from './gears.ts';
import { gatesBlockCell } from './gears.ts';
import type { TideTile } from './tides.ts';
import { tidesBlockCell } from './tides.ts';

export type Direction = 'N' | 'E' | 'S' | 'W';

export interface Player {
  x: number;
  y: number;
  moves: number;
}

export function createPlayer(x: number, y: number): Player {
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0) throw new Error('player position must be a non-negative integer');
  return { x, y, moves: 0 };
}

const DELTA: Record<Direction, { dx: number; dy: number }> = {
  N: { dx: 0, dy: -1 },
  E: { dx: 1, dy: 0 },
  S: { dx: 0, dy: 1 },
  W: { dx: -1, dy: 0 },
};

/** True when moving from (x,y) in dir is allowed at time t. */
export function canMove(
  maze: Maze,
  x: number,
  y: number,
  dir: Direction,
  t: number,
  gates: GearGate[] = [],
  tides: TideTile[] = [],
): boolean {
  if (!inBounds(maze, x, y)) return false;
  if (hasWall(maze, x, y, dir)) return false;
  const { dx, dy } = DELTA[dir];
  const nx = x + dx;
  const ny = y + dy;
  if (!inBounds(maze, nx, ny)) return false;
  if (gatesBlockCell(gates, nx, ny, t)) return false;
  if (tidesBlockCell(tides, nx, ny, t)) return false;
  return true;
}

/** Attempt a move; returns a new Player (moves incremented) or null if blocked. */
export function movePlayer(
  maze: Maze,
  player: Player,
  dir: Direction,
  t: number,
  gates: GearGate[] = [],
  tides: TideTile[] = [],
): Player | null {
  if (!canMove(maze, player.x, player.y, dir, t, gates, tides)) return null;
  const { dx, dy } = DELTA[dir];
  return { x: player.x + dx, y: player.y + dy, moves: player.moves + 1 };
}

export function isAtEnd(player: Player, end: { x: number; y: number }): boolean {
  return player.x === end.x && player.y === end.y;
}

export interface Score {
  elapsed: number;
  par: number;
  moves: number;
  overPar: boolean;
  /** elapsed / par (1 = exactly par) */
  ratio: number;
}

export function scoreRun(elapsed: number, par: number, moves: number): Score {
  if (!Number.isFinite(elapsed) || elapsed < 0) throw new Error('elapsed must be a non-negative number');
  if (!Number.isFinite(par) || par <= 0) throw new Error('par must be a positive number');
  if (!Number.isInteger(moves) || moves < 0) throw new Error('moves must be a non-negative integer');
  return { elapsed, par, moves, overPar: elapsed > par, ratio: elapsed / par };
}

/** Keep the best (lowest) time seen so far. */
export function bestTime(current: number | null, candidate: number): number {
  if (!Number.isFinite(candidate) || candidate < 0) throw new Error('candidate time must be a non-negative number');
  if (current === null || candidate < current) return candidate;
  return current;
}
