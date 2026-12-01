// GearMaze UI: thin canvas shell over the framework-free core.
import { generateMaze } from '../core/maze.ts';
import { createGearGate } from '../core/gears.ts';
import { createTideTile } from '../core/tides.ts';
import { createPlayer, movePlayer, isAtEnd, bestTime } from '../core/player.ts';
import { render } from './renderer.ts';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app not found');

app.innerHTML = `
  <div class="wrap">
    <header>
      <h1>GearMaze</h1>
      <p class="hint">Arrow keys / WASD / swipe to move · R to restart</p>
    </header>
    <div class="stage"><canvas id="game"></canvas></div>
    <div class="touch" id="touch">
      <button data-dir="N">▲</button>
      <button data-dir="W">◀</button>
      <button data-dir="S">▼</button>
      <button data-dir="E">▶</button>
    </div>
  </div>`;

const canvas = document.querySelector<HTMLCanvasElement>('#game')!;
const ctx = canvas.getContext('2d')!;

const WIDTH = 12;
const HEIGHT = 12;
const PAR = 45;

function buildLevel() {
  const maze = generateMaze(WIDTH, HEIGHT, 7);
  const gates = [
    createGearGate(5, 5, 4, { phase: 0, openFraction: 0.5 }),
    createGearGate(8, 8, 3, { phase: 1, openFraction: 0.5 }),
  ];
  const tides = [
    createTideTile(3, 8, 5, { floodFraction: 0.5 }),
    createTideTile(9, 3, 4, { phase: 2, floodFraction: 0.5 }),
  ];
  return { maze, gates, tides, start: { x: 0, y: 0 }, end: { x: WIDTH - 1, y: HEIGHT - 1 } };
}

let level = buildLevel();
let player = createPlayer(level.start.x, level.start.y);
let startTime = performance.now();
let elapsed = 0;
let won = false;
let best: number | null = null;


function reset() {
  level = buildLevel();
  player = createPlayer(level.start.x, level.start.y);
  startTime = performance.now();
  elapsed = 0;
  won = false;
}

function resize() {
  const stage = canvas.parentElement!;
  const avail = Math.min(stage.clientWidth, 640);
  const cell = Math.max(20, Math.floor(avail / level.maze.width));
  const dpr = window.devicePixelRatio || 1;
  canvas.width = level.maze.width * cell * dpr;
  canvas.height = level.maze.height * cell * dpr;
  canvas.style.width = `${level.maze.width * cell}px`;
  canvas.style.height = `${level.maze.height * cell}px`;
}

function tick(now: number) {
  if (!won) elapsed = (now - startTime) / 1000;
  const dpr = window.devicePixelRatio || 1;
  const cell = canvas.width / (level.maze.width * dpr);
  render(ctx, {
    maze: level.maze,
    gates: level.gates,
    tides: level.tides,
    player,
    start: level.start,
    end: level.end,
    time: elapsed,
    elapsed,
    par: PAR,
    best,
    won,
  }, cell, dpr);
  requestAnimationFrame(tick);
}

function tryMove(dir: 'N' | 'E' | 'S' | 'W') {
  if (won) return;
  const now = performance.now();
  const t = (now - startTime) / 1000;
  const next = movePlayer(level.maze, player, dir, t, level.gates, level.tides);
  if (next) {
    player = next;
    if (isAtEnd(player, level.end)) {
      won = true;
      elapsed = (now - startTime) / 1000;
      best = bestTime(best, elapsed);
    }
  }
}

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  const map: Record<string, 'N' | 'E' | 'S' | 'W'> = {
    arrowup: 'N', w: 'N', arrowdown: 'S', s: 'S',
    arrowleft: 'W', a: 'W', arrowright: 'E', d: 'E',
  };
  if (k === 'r') { reset(); return; }
  const dir = map[k];
  if (dir) { e.preventDefault(); tryMove(dir); }
});

// touch buttons
document.querySelectorAll<HTMLButtonElement>('#touch button').forEach((btn) => {
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    tryMove(btn.dataset.dir as 'N' | 'E' | 'S' | 'W');
  });
});

// swipe on canvas
let touchStart: { x: number; y: number } | null = null;
canvas.addEventListener('touchstart', (e) => {
  const t = e.touches[0];
  touchStart = { x: t.clientX, y: t.clientY };
}, { passive: true });
canvas.addEventListener('touchend', (e) => {
  if (!touchStart) return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touchStart.x;
  const dy = t.clientY - touchStart.y;
  touchStart = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'E' : 'W') : (dy > 0 ? 'S' : 'N');
  tryMove(dir);
}, { passive: true });

window.addEventListener('resize', resize);
resize();
requestAnimationFrame(tick);
