// Canvas renderer: draws maze, tides, gears, player, and HUD.
import type { Maze } from '../core/maze.ts';
import { hasWall } from '../core/maze.ts';
import type { GearGate } from '../core/gears.ts';
import { gateAngle, isGateOpen } from '../core/gears.ts';
import type { TideTile } from '../core/tides.ts';
import { tideLevel, isTileFlooded } from '../core/tides.ts';
import type { Player } from '../core/player.ts';

export const HUD_HEIGHT = 34;

export interface RenderState {
  maze: Maze;
  gates: GearGate[];
  tides: TideTile[];
  player: Player;
  start: { x: number; y: number };
  end: { x: number; y: number };
  time: number;
  elapsed: number;
  par: number;
  best: number | null;
  won: boolean;
}

export function render(ctx: CanvasRenderingContext2D, state: RenderState, cellSize: number, dpr: number): void {
  const { maze } = state;
  const w = maze.width * cellSize;
  const h = maze.height * cellSize;
  ctx.save();
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h + HUD_HEIGHT);

  // background
  ctx.fillStyle = '#0d1420';
  ctx.fillRect(0, 0, w, h + HUD_HEIGHT);

  // maze area (offset below the reserved HUD strip)
  ctx.save();
  ctx.translate(0, HUD_HEIGHT);

  // tides
  for (const tile of state.tides) {
    const lvl = tideLevel(tile, state.time);
    const flooded = isTileFlooded(tile, state.time);
    ctx.fillStyle = flooded ? 'rgba(38, 132, 196, 0.85)' : 'rgba(38, 132, 196, 0.25)';
    const inset = (1 - lvl) * cellSize * 0.35;
    ctx.fillRect(tile.x * cellSize + 2, tile.y * cellSize + inset, cellSize - 4, cellSize - 2 - inset);
  }

  // start / end markers
  ctx.fillStyle = '#2f9e5f';
  ctx.fillRect(state.start.x * cellSize + cellSize * 0.3, state.start.y * cellSize + cellSize * 0.3, cellSize * 0.4, cellSize * 0.4);
  ctx.fillStyle = '#e8c547';
  ctx.beginPath();
  ctx.arc(state.end.x * cellSize + cellSize / 2, state.end.y * cellSize + cellSize / 2, cellSize * 0.32, 0, Math.PI * 2);
  ctx.fill();

  // walls
  ctx.strokeStyle = '#8fa3bf';
  ctx.lineWidth = Math.max(2, cellSize * 0.08);
  ctx.lineCap = 'round';
  for (let y = 0; y < maze.height; y++) {
    for (let x = 0; x < maze.width; x++) {
      const px = x * cellSize;
      const py = y * cellSize;
      if (hasWall(maze, x, y, 'N')) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + cellSize, py); ctx.stroke(); }
      if (hasWall(maze, x, y, 'W')) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + cellSize); ctx.stroke(); }
      if (y === maze.height - 1 && hasWall(maze, x, y, 'S')) { ctx.beginPath(); ctx.moveTo(px, py + cellSize); ctx.lineTo(px + cellSize, py + cellSize); ctx.stroke(); }
      if (x === maze.width - 1 && hasWall(maze, x, y, 'E')) { ctx.beginPath(); ctx.moveTo(px + cellSize, py); ctx.lineTo(px + cellSize, py + cellSize); ctx.stroke(); }
    }
  }

  // gears
  for (const g of state.gates) {
    const cx = g.x * cellSize + cellSize / 2;
    const cy = g.y * cellSize + cellSize / 2;
    const open = isGateOpen(g, state.time);
    const ang = gateAngle(g, state.time);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.fillStyle = open ? '#3ddc84' : '#e05d5d';
    const r = cellSize * 0.34;
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-r * 0.18, -r * 1.25, r * 0.36, r * 0.45);
    }
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0d1420';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // barrier line when blocked
    if (!open) {
      ctx.strokeStyle = '#e05d5d';
      ctx.lineWidth = Math.max(2, cellSize * 0.1);
      ctx.beginPath();
      ctx.moveTo(g.x * cellSize + 3, g.y * cellSize + cellSize / 2);
      ctx.lineTo(g.x * cellSize + cellSize - 3, g.y * cellSize + cellSize / 2);
      ctx.stroke();
    }
  }

  // player
  const px = state.player.x * cellSize + cellSize / 2;
  const py = state.player.y * cellSize + cellSize / 2;
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(px, py, cellSize * 0.32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a5b00';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.restore(); // end maze offset

  // HUD (reserved strip at top)
  ctx.fillStyle = 'rgba(10, 16, 26, 0.95)';
  ctx.fillRect(0, 0, w, HUD_HEIGHT);
  ctx.strokeStyle = '#24344c';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, HUD_HEIGHT - 0.5); ctx.lineTo(w, HUD_HEIGHT - 0.5); ctx.stroke();
  ctx.fillStyle = '#e8eef7';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  const t = state.elapsed.toFixed(1);
  const best = state.best === null ? '--' : state.best.toFixed(1);
  ctx.fillText(`Time ${t}s / par ${state.par.toFixed(0)}s   Moves ${state.player.moves}   Best ${best}s`, 10, HUD_HEIGHT / 2);
  if (state.won) {
    ctx.fillStyle = 'rgba(13, 20, 32, 0.75)';
    ctx.fillRect(0, HUD_HEIGHT, w, h);
    ctx.fillStyle = '#3ddc84';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Level Complete!', w / 2, HUD_HEIGHT + h / 2 - 10);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillStyle = '#e8eef7';
    ctx.fillText(`${t}s in ${state.player.moves} moves — press R to restart`, w / 2, HUD_HEIGHT + h / 2 + 22);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}
