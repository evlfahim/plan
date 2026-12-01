// Game mode: thin canvas shell over the framework-free core.
import { createPlayer, movePlayer, isAtEnd, bestTime } from '../core/player.ts';
import { levelToMaze, type LevelData } from '../core/level.ts';
import { BUILT_IN_LEVELS } from '../core/library.ts';
import { render, HUD_HEIGHT } from './renderer.ts';

export function defaultLevel(): LevelData {
  return JSON.parse(JSON.stringify(BUILT_IN_LEVELS[0]));
}

export interface GameHandle { destroy(): void; }

export function startGame(container: HTMLElement, levelData: LevelData): GameHandle {
  container.innerHTML = `
    <div class="stage"><canvas id="game"></canvas></div>
    <div class="touch" id="touch">
      <button data-dir="N">▲</button>
      <button data-dir="W">◀</button>
      <button data-dir="S">▼</button>
      <button data-dir="E">▶</button>
    </div>`;
  const canvas = container.querySelector<HTMLCanvasElement>('#game')!;
  const ctx = canvas.getContext('2d')!;

  let level = levelData;
  let maze = levelToMaze(level);
  let player = createPlayer(level.start.x, level.start.y);
  let startTime = performance.now();
  let elapsed = 0;
  let won = false;
  let best: number | null = null;
  let raf = 0;
  let destroyed = false;

  function reset() {
    maze = levelToMaze(level);
    player = createPlayer(level.start.x, level.start.y);
    startTime = performance.now();
    elapsed = 0;
    won = false;
  }

  function resize() {
    const stage = canvas.parentElement!;
    const availW = Math.min(stage.clientWidth, 640);
    const availH = Math.max(120, window.innerHeight - 220) - HUD_HEIGHT;
    const cell = Math.max(20, Math.floor(Math.min(availW / level.width, availH / level.height)));
    const dpr = window.devicePixelRatio || 1;
    canvas.width = level.width * cell * dpr;
    canvas.height = (level.height * cell + HUD_HEIGHT) * dpr;
    canvas.style.width = `${level.width * cell}px`;
    canvas.style.height = `${level.height * cell + HUD_HEIGHT}px`;
  }

  function tick(now: number) {
    if (destroyed) return;
    if (!won) elapsed = (now - startTime) / 1000;
    const dpr = window.devicePixelRatio || 1;
    const cell = canvas.width / (level.width * dpr);
    render(ctx, {
      maze,
      gates: level.gates,
      tides: level.tides,
      player,
      start: level.start,
      end: level.end,
      time: elapsed,
      elapsed,
      par: level.par,
      best,
      won,
    }, cell, dpr);
    raf = requestAnimationFrame(tick);
  }

  function tryMove(dir: 'N' | 'E' | 'S' | 'W') {
    if (won) return;
    const now = performance.now();
    const t = (now - startTime) / 1000;
    const next = movePlayer(maze, player, dir, t, level.gates, level.tides);
    if (next) {
      player = next;
      if (isAtEnd(player, level.end)) {
        won = true;
        elapsed = (now - startTime) / 1000;
        best = bestTime(best, elapsed);
      }
    }
  }

  function onKey(e: KeyboardEvent) {
    const k = e.key.toLowerCase();
    const map: Record<string, 'N' | 'E' | 'S' | 'W'> = {
      arrowup: 'N', w: 'N', arrowdown: 'S', s: 'S',
      arrowleft: 'W', a: 'W', arrowright: 'E', d: 'E',
    };
    if (k === 'r') { reset(); return; }
    const dir = map[k];
    if (dir) { e.preventDefault(); tryMove(dir); }
  }
  window.addEventListener('keydown', onKey);

  const touchButtons = container.querySelectorAll<HTMLButtonElement>('#touch button');
  const onTouch = (e: PointerEvent) => {
    e.preventDefault();
    tryMove((e.currentTarget as HTMLButtonElement).dataset.dir as 'N' | 'E' | 'S' | 'W');
  };
  touchButtons.forEach((b) => b.addEventListener('pointerdown', onTouch));

  let touchStart: { x: number; y: number } | null = null;
  const onTouchStart = (e: TouchEvent) => {
    const t = e.touches[0];
    touchStart = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: TouchEvent) => {
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    touchStart = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    const dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'E' : 'W') : (dy > 0 ? 'S' : 'N');
    tryMove(dir);
  };
  canvas.addEventListener('touchstart', onTouchStart, { passive: true });
  canvas.addEventListener('touchend', onTouchEnd, { passive: true });

  const onResize = () => resize();
  window.addEventListener('resize', onResize);

  resize();
  raf = requestAnimationFrame(tick);

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
      touchButtons.forEach((b) => b.removeEventListener('pointerdown', onTouch));
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchend', onTouchEnd);
    },
  };
}
