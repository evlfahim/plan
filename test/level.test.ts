import { describe, it, expect } from 'vitest';
import { parseLevel, serializeLevel, levelToMaze, toggleWall, setCellFeature, type LevelData } from '../src/core/level.ts';
import { generateMaze, hasWall } from '../src/core/maze.ts';

const base: LevelData = {
  name: 'Test', width: 6, height: 6, seed: 3,
  start: { x: 0, y: 0 }, end: { x: 5, y: 5 },
  gates: [{ x: 2, y: 2, period: 4, phase: 0, openFraction: 0.5 }],
  tides: [{ x: 3, y: 3, period: 5, phase: 0, floodFraction: 0.5 }],
  par: 30,
};

describe('level format', () => {
  it('round-trips through JSON', () => {
    const json = serializeLevel(base);
    const parsed = parseLevel(json);
    expect(parsed.name).toBe('Test');
    expect(parsed.width).toBe(6);
    expect(parsed.gates).toHaveLength(1);
    expect(parsed.tides).toHaveLength(1);
    expect(parsed.par).toBe(30);
  });

  it('rejects invalid JSON', () => {
    expect(() => parseLevel('{}')).toThrow();
    expect(() => parseLevel('{"width":1,"height":1,"start":{"x":0,"y":0},"end":{"x":0,"y":0},"par":10}')).toThrow();
  });

  it('generates maze from seed when walls absent', () => {
    const maze = levelToMaze(base);
    const gen = generateMaze(6, 6, 3);
    expect(Array.from(maze.walls)).toEqual(Array.from(gen.walls));
  });

  it('toggleWall flips edge and opposite edge', () => {
    const lvl = { ...base, walls: Array.from(generateMaze(6, 6, 3).walls) };
    const before = hasWall(levelToMaze(lvl), 2, 2, 'E');
    const after = toggleWall(lvl, 2, 2, 'E');
    const maze = levelToMaze(after);
    expect(hasWall(maze, 2, 2, 'E')).toBe(!before);
    expect(hasWall(maze, 3, 2, 'W')).toBe(!before);
  });

  it('setCellFeature adds gear/tide and moves start/end', () => {
    let lvl = setCellFeature(base, 1, 1, 'gear');
    expect(lvl.gates.some((g) => g.x === 1 && g.y === 1)).toBe(true);
    lvl = setCellFeature(lvl, 1, 1, 'tide');
    expect(lvl.tides.some((t) => t.x === 1 && t.y === 1)).toBe(true);
    lvl = setCellFeature(lvl, 4, 4, 'start');
    expect(lvl.start).toEqual({ x: 4, y: 4 });
  });
});
