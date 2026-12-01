import { describe, it, expect } from 'vitest';
import { generateMaze } from '../src/core/maze.ts';
import { createGearGate } from '../src/core/gears.ts';
import { createTideTile } from '../src/core/tides.ts';
import { createPlayer, canMove, movePlayer, isAtEnd, scoreRun, bestTime } from '../src/core/player.ts';

describe('createPlayer', () => {
  it('creates a player at the given position', () => {
    expect(createPlayer(1, 2)).toEqual({ x: 1, y: 2, moves: 0 });
  });
  it('rejects invalid positions', () => {
    expect(() => createPlayer(-1, 0)).toThrow();
    expect(() => createPlayer(0.5, 0)).toThrow();
  });
});

describe('movement and collision', () => {
  it('moves into an open cell and increments moves', () => {
    const m = generateMaze(5, 5, 1);
    const p = createPlayer(0, 0);
    // find a direction that is open
    const dirs = ['N', 'E', 'S', 'W'] as const;
    const open = dirs.find(d => canMove(m, 0, 0, d, 0));
    expect(open).toBeDefined();
    const np = movePlayer(m, p, open!, 0);
    expect(np).not.toBeNull();
    expect(np!.moves).toBe(1);
  });
  it('is blocked by walls', () => {
    const m = generateMaze(5, 5, 1);
    // top-left corner has N and W walls
    expect(canMove(m, 0, 0, 'N', 0)).toBe(false);
    expect(canMove(m, 0, 0, 'W', 0)).toBe(false);
  });
  it('is blocked by a closed gate', () => {
    const m = generateMaze(5, 5, 1);
    const gate = createGearGate(1, 0, 2, { openFraction: 0.5, phase: 0 });
    // t where gate is blocked: cycle >= 0.5
    expect(canMove(m, 0, 0, 'E', 1.5, [gate], [])).toBe(false);
  });
  it('is blocked by a flooded tide', () => {
    const m = generateMaze(5, 5, 1);
    const tide = createTideTile(1, 0, 2, { floodFraction: 0.5 });
    expect(canMove(m, 0, 0, 'E', 0.1, [], [tide])).toBe(false);
  });
  it('movePlayer returns null when blocked', () => {
    const m = generateMaze(5, 5, 1);
    expect(movePlayer(m, createPlayer(0, 0), 'N', 0)).toBeNull();
  });
  it('isAtEnd detects the goal', () => {
    expect(isAtEnd(createPlayer(4, 4), { x: 4, y: 4 })).toBe(true);
    expect(isAtEnd(createPlayer(0, 0), { x: 4, y: 4 })).toBe(false);
  });
});

describe('scoring', () => {
  it('computes ratio and overPar', () => {
    const s = scoreRun(12, 10, 20);
    expect(s.overPar).toBe(true);
    expect(s.ratio).toBeCloseTo(1.2);
  });
  it('validates inputs', () => {
    expect(() => scoreRun(-1, 10, 0)).toThrow();
    expect(() => scoreRun(1, 0, 0)).toThrow();
    expect(() => scoreRun(1, 10, -1)).toThrow();
  });
  it('bestTime keeps the minimum', () => {
    expect(bestTime(null, 5)).toBe(5);
    expect(bestTime(5, 3)).toBe(3);
    expect(bestTime(3, 5)).toBe(3);
    expect(() => bestTime(null, -1)).toThrow();
  });
});
