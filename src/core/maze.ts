// Grid maze generation: recursive backtracker with seeded RNG.

export interface Point {
  x: number;
  y: number;
}

export const WALL_N = 1;
export const WALL_E = 2;
export const WALL_S = 4;
export const WALL_W = 8;

export interface Maze {
  width: number;
  height: number;
  /** bitmask per cell: N=1, E=2, S=4, W=8 */
  walls: Uint8Array;
  seed: number;
}

/** Deterministic PRNG (mulberry32). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const idx = (m: { width: number }, x: number, y: number) => y * m.width + x;

export function inBounds(maze: Maze, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < maze.width && y < maze.height;
}

export function hasWall(maze: Maze, x: number, y: number, dir: 'N' | 'E' | 'S' | 'W'): boolean {
  if (!inBounds(maze, x, y)) return true;
  const bit = dir === 'N' ? WALL_N : dir === 'E' ? WALL_E : dir === 'S' ? WALL_S : WALL_W;
  return (maze.walls[idx(maze, x, y)] & bit) !== 0;
}

/** Recursive backtracker: carves a perfect maze (all cells reachable, exactly one path). */
export function generateMaze(width: number, height: number, seed = 1): Maze {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
    throw new Error('maze dimensions must be positive integers');
  }
  const maze: Maze = {
    width,
    height,
    walls: new Uint8Array(width * height).fill(WALL_N | WALL_E | WALL_S | WALL_W),
    seed,
  };
  const rand = mulberry32(seed);
  const visited = new Uint8Array(width * height);
  const stack: Point[] = [{ x: 0, y: 0 }];
  visited[0] = 1;

  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const cx = cur.x;
    const cy = cur.y;
    const options: { x: number; y: number; dir: 'N' | 'E' | 'S' | 'W'; opp: 'N' | 'E' | 'S' | 'W' }[] = [];
    if (cy > 0 && !visited[idx(maze, cx, cy - 1)]) options.push({ x: cx, y: cy - 1, dir: 'N', opp: 'S' });
    if (cx < width - 1 && !visited[idx(maze, cx + 1, cy)]) options.push({ x: cx + 1, y: cy, dir: 'E', opp: 'W' });
    if (cy < height - 1 && !visited[idx(maze, cx, cy + 1)]) options.push({ x: cx, y: cy + 1, dir: 'S', opp: 'N' });
    if (cx > 0 && !visited[idx(maze, cx - 1, cy)]) options.push({ x: cx - 1, y: cy, dir: 'W', opp: 'E' });

    if (options.length === 0) {
      stack.pop();
      continue;
    }
    const pick = options[Math.floor(rand() * options.length)];
    const bit = pick.dir === 'N' ? WALL_N : pick.dir === 'E' ? WALL_E : pick.dir === 'S' ? WALL_S : WALL_W;
    const oppBit = pick.opp === 'N' ? WALL_N : pick.opp === 'E' ? WALL_E : pick.opp === 'S' ? WALL_S : WALL_W;
    maze.walls[idx(maze, cx, cy)] &= ~bit;
    maze.walls[idx(maze, pick.x, pick.y)] &= ~oppBit;
    visited[idx(maze, pick.x, pick.y)] = 1;
    stack.push({ x: pick.x, y: pick.y });
  }
  return maze;
}

/** BFS connectivity check: returns number of reachable cells from (sx, sy). */
export function reachableCount(maze: Maze, sx: number, sy: number): number {
  const seen = new Uint8Array(maze.width * maze.height);
  const q: Point[] = [{ x: sx, y: sy }];
  seen[idx(maze, sx, sy)] = 1;
  let count = 0;
  while (q.length > 0) {
    const cur = q.shift()!;
    count++;
    const dirs: { dx: number; dy: number; dir: 'N' | 'E' | 'S' | 'W' }[] = [
      { dx: 0, dy: -1, dir: 'N' },
      { dx: 1, dy: 0, dir: 'E' },
      { dx: 0, dy: 1, dir: 'S' },
      { dx: -1, dy: 0, dir: 'W' },
    ];
    for (const d of dirs) {
      const nx = cur.x + d.dx;
      const ny = cur.y + d.dy;
      if (!inBounds(maze, nx, ny) || seen[idx(maze, nx, ny)]) continue;
      if (hasWall(maze, cur.x, cur.y, d.dir)) continue;
      seen[idx(maze, nx, ny)] = 1;
      q.push({ x: nx, y: ny });
    }
  }
  return count;
}
