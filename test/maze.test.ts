import { describe, it, expect } from 'vitest';
import { generateMaze, mulberry32, reachableCount, hasWall } from '../src/core/maze.ts';

describe('mulberry32', () => {
  it('is deterministic for the same seed', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 100; i++) expect(a()).toBe(b());
  });
  it('produces values in [0, 1)', () => {
    const r = mulberry32(7);
    for (let i = 0; i < 1000; i++) {
      const v = r();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe('generateMaze', () => {
  it('is deterministic for a given seed', () => {
    const m1 = generateMaze(10, 8, 123);
    const m2 = generateMaze(10, 8, 123);
    expect(Array.from(m1.walls)).toEqual(Array.from(m2.walls));
  });
  it('differs across seeds', () => {
    const m1 = generateMaze(10, 8, 1);
    const m2 = generateMaze(10, 8, 2);
    expect(Array.from(m1.walls)).not.toEqual(Array.from(m2.walls));
  });
  it('connects every cell (perfect maze)', () => {
    for (const seed of [1, 7, 99, 12345]) {
      const m = generateMaze(12, 9, seed);
      expect(reachableCount(m, 0, 0)).toBe(12 * 9);
    }
  });
  it('has boundary walls on the outer edge', () => {
    const m = generateMaze(6, 6, 5);
    for (let x = 0; x < 6; x++) {
      expect(hasWall(m, x, 0, 'N')).toBe(true);
      expect(hasWall(m, x, 5, 'S')).toBe(true);
    }
    for (let y = 0; y < 6; y++) {
      expect(hasWall(m, 0, y, 'W')).toBe(true);
      expect(hasWall(m, 5, y, 'E')).toBe(true);
    }
  });
  it('rejects invalid dimensions', () => {
    expect(() => generateMaze(0, 5, 1)).toThrow();
    expect(() => generateMaze(5, 0, 1)).toThrow();
  });
});
