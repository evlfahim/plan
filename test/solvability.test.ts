import { describe, it, expect } from 'vitest';
import { BUILT_IN_LEVELS } from '../src/core/library.ts';
import { levelToMaze } from '../src/core/level.ts';
import { reachableCount } from '../src/core/maze.ts';

describe('built-in levels solvability', () => {
  for (const lvl of BUILT_IN_LEVELS) {
    it(`"${lvl.name}" is fully connected and start/end are distinct`, () => {
      const maze = levelToMaze(lvl);
      expect(reachableCount(maze, lvl.start.x, lvl.start.y)).toBe(lvl.width * lvl.height);
      expect(lvl.start.x === lvl.end.x && lvl.start.y === lvl.end.y).toBe(false);
    });

    it(`"${lvl.name}" has no gate/tide on start or end`, () => {
      const onStart = (p: { x: number; y: number }) => p.x === lvl.start.x && p.y === lvl.start.y;
      const onEnd = (p: { x: number; y: number }) => p.x === lvl.end.x && p.y === lvl.end.y;
      for (const g of lvl.gates) expect(onStart(g) || onEnd(g)).toBe(false);
      for (const t of lvl.tides) expect(onStart(t) || onEnd(t)).toBe(false);
    });
  }
});
