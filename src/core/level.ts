// Level data format: JSON-serializable level definition.

import type { Maze } from './maze.ts';
import { generateMaze, WALL_N, WALL_E, WALL_S, WALL_W } from './maze.ts';
import type { GearGate } from './gears.ts';
import { createGearGate } from './gears.ts';
import type { TideTile } from './tides.ts';
import { createTideTile } from './tides.ts';

export interface LevelData {
  name: string;
  width: number;
  height: number;
  /** seed used to generate walls when `walls` is absent */
  seed?: number;
  /** bitmask per cell (N=1,E=2,S=4,W=8); if absent, maze is generated from seed */
  walls?: number[];
  start: { x: number; y: number };
  end: { x: number; y: number };
  gates: GearGate[];
  tides: TideTile[];
  par: number;
}

export function serializeLevel(level: LevelData): string {
  return JSON.stringify(level, null, 2);
}

function isPoint(v: unknown): v is { x: number; y: number } {
  return !!v && typeof v === 'object' && Number.isInteger((v as any).x) && Number.isInteger((v as any).y);
}

export function parseLevel(json: string): LevelData {
  const raw = JSON.parse(json);
  if (!raw || typeof raw !== 'object') throw new Error('level must be an object');
  const width = raw.width;
  const height = raw.height;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 2 || height < 2) {
    throw new Error('width/height must be integers >= 2');
  }
  if (!isPoint(raw.start) || !isPoint(raw.end)) throw new Error('start/end must be integer points');
  if (raw.start.x < 0 || raw.start.y < 0 || raw.start.x >= width || raw.start.y >= height) throw new Error('start out of bounds');
  if (raw.end.x < 0 || raw.end.y < 0 || raw.end.x >= width || raw.end.y >= height) throw new Error('end out of bounds');
  if (!Number.isFinite(raw.par) || raw.par <= 0) throw new Error('par must be a positive number');

  let walls: number[] | undefined;
  if (raw.walls !== undefined) {
    if (!Array.isArray(raw.walls) || raw.walls.length !== width * height) throw new Error('walls must be an array of width*height numbers');
    walls = raw.walls.map((w: unknown) => {
      if (typeof w !== 'number' || !Number.isInteger(w) || w < 0 || w > 15) throw new Error('wall bitmask must be 0..15');
      return w;
    });
  }

  const gates: GearGate[] = [];
  for (const g of raw.gates ?? []) {
    if (!isPoint(g)) throw new Error('gate must have integer x/y');
    const gg = g as { x: number; y: number; period: number; phase?: number; openFraction?: number };
    if (gg.x < 0 || gg.y < 0 || gg.x >= width || gg.y >= height) throw new Error('gate out of bounds');
    gates.push(createGearGate(gg.x, gg.y, gg.period, { phase: gg.phase, openFraction: gg.openFraction }));
  }
  const tides: TideTile[] = [];
  for (const t of raw.tides ?? []) {
    if (!isPoint(t)) throw new Error('tide must have integer x/y');
    const tt = t as { x: number; y: number; period: number; phase?: number; floodFraction?: number };
    if (tt.x < 0 || tt.y < 0 || tt.x >= width || tt.y >= height) throw new Error('tide out of bounds');
    tides.push(createTideTile(tt.x, tt.y, tt.period, { phase: tt.phase, floodFraction: tt.floodFraction }));
  }

  return {
    name: typeof raw.name === 'string' && raw.name.length > 0 ? raw.name : 'Untitled',
    width,
    height,
    seed: Number.isInteger(raw.seed) ? raw.seed : 1,
    walls,
    start: { x: raw.start.x, y: raw.start.y },
    end: { x: raw.end.x, y: raw.end.y },
    gates,
    tides,
    par: raw.par,
  };
}

/** Build a Maze from a LevelData (generated from seed, or from explicit walls). */
export function levelToMaze(level: LevelData): Maze {
  if (level.walls) {
    return { width: level.width, height: level.height, walls: new Uint8Array(level.walls), seed: level.seed ?? 1 };
  }
  return generateMaze(level.width, level.height, level.seed ?? 1);
}

/** Toggle a wall edge on a LevelData (mutates a copy). */
export function toggleWall(level: LevelData, x: number, y: number, dir: 'N' | 'E' | 'S' | 'W'): LevelData {
  const maze = levelToMaze(level);
  const bit = dir === 'N' ? WALL_N : dir === 'E' ? WALL_E : dir === 'S' ? WALL_S : WALL_W;
  const oppBit = dir === 'N' ? WALL_S : dir === 'E' ? WALL_W : dir === 'S' ? WALL_N : WALL_E;
  const idx = y * level.width + x;
  maze.walls[idx] ^= bit;
  const nx = dir === 'E' ? x + 1 : dir === 'W' ? x - 1 : x;
  const ny = dir === 'S' ? y + 1 : dir === 'N' ? y - 1 : y;
  if (nx >= 0 && ny >= 0 && nx < level.width && ny < level.height) {
    maze.walls[ny * level.width + nx] ^= oppBit;
  }
  return { ...level, walls: Array.from(maze.walls) };
}

export function setCellFeature(level: LevelData, x: number, y: number, kind: 'gear' | 'tide' | 'start' | 'end' | 'erase'): LevelData {
  let { gates, tides, start, end } = level;
  gates = gates.filter((g) => !(g.x === x && g.y === y));
  tides = tides.filter((t) => !(t.x === x && t.y === y));
  if (kind === 'gear') gates = [...gates, createGearGate(x, y, 4, { openFraction: 0.5 })];
  if (kind === 'tide') tides = [...tides, createTideTile(x, y, 5, { floodFraction: 0.5 })];
  if (kind === 'start') start = { x, y };
  if (kind === 'end') end = { x, y };
  return { ...level, gates, tides, start, end };
}
