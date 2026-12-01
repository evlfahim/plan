// GearMaze core: framework-free, DOM-free logic.
// Maze generation, gear gates, tide cycles, simulation, scoring.

export const CORE_VERSION = '0.1.0';

export interface Point {
  x: number;
  y: number;
}

export interface Level {
  name: string;
  width: number;
  height: number;
  start: Point;
  end: Point;
}

export function createLevel(name: string, width: number, height: number): Level {
  return { name, width, height, start: { x: 0, y: 0 }, end: { x: width - 1, y: height - 1 } };
}

export * from './maze.ts';
export * from './gears.ts';
export * from './tides.ts';
export * from './player.ts';
export * from './level.ts';
export * from './library.ts';
