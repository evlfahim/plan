// Level editor: paint walls/gears/tides, preview, play, export/import JSON.
import { levelToMaze, toggleWall, setCellFeature, serializeLevel, parseLevel, type LevelData } from '../core/level.ts';
import { hasWall } from '../core/maze.ts';
import { gateAngle, isGateOpen } from '../core/gears.ts';
import { tideLevel, isTileFlooded } from '../core/tides.ts';

export type Tool = 'wall' | 'gear' | 'tide' | 'start' | 'end' | 'erase';

export interface EditorHandle { destroy(): void; }

export function startEditor(container: HTMLElement, initial: LevelData, onPlay: (level: LevelData) => void): EditorHandle {
  let level = JSON.parse(JSON.stringify(initial)) as LevelData;
  let tool: Tool = 'wall';
  let previewTime = 0;
  let raf = 0;
  let destroyed = false;
  let lastTs = 0;

  container.innerHTML = `
    <div class="editor-toolbar">
      <button data-tool="wall" class="active">🧱 Wall</button>
      <button data-tool="gear">⚙️ Gear</button>
      <button data-tool="tide">🌊 Tide</button>
      <button data-tool="start">🟢 Start</button>
      <button data-tool="end">🟡 End</button>
      <button data-tool="erase">🧹 Erase</button>
    </div>
    <div class="editor-stage"><canvas id="editor-canvas"></canvas></div>
    <div class="editor-actions">
      <button id="btn-play">▶ Play</button>
      <button id="btn-export">Export JSON</button>
      <button id="btn-import">Import JSON</button>
      <button id="btn-reset">Reset</button>
    </div>
    <textarea id="json-box" class="json-box" spellcheck="false" placeholder="Level JSON appears here after Export; paste JSON and click Import."></textarea>
    <div class="editor-status" id="editor-status"></div>`;

  const canvas = container.querySelector<HTMLCanvasElement>('#editor-canvas')!;
  const ctx = canvas.getContext('2d')!;
  const jsonBox = container.querySelector<HTMLTextAreaElement>('#json-box')!;
  const status = container.querySelector<HTMLDivElement>('#editor-status')!;

  function setStatus(msg: string) { status.textContent = msg; }

  function resize() {
    const stage = canvas.parentElement!;
    const availW = Math.min(stage.clientWidth, 640);
    const availH = Math.max(120, window.innerHeight - 260);
    const cell = Math.max(24, Math.floor(Math.min(availW / level.width, availH / level.height)));
    const dpr = window.devicePixelRatio || 1;
    canvas.width = level.width * cell * dpr;
    canvas.height = level.height * cell * dpr;
    canvas.style.width = `${level.width * cell}px`;
    canvas.style.height = `${level.height * cell}px`;
  }

  function draw() {
    const dpr = window.devicePixelRatio || 1;
    const cell = canvas.width / (level.width * dpr);
    const maze = levelToMaze(level);
    const w = level.width * cell;
    const h = level.height * cell;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#0d1420';
    ctx.fillRect(0, 0, w, h);

    // tides
    for (const tile of level.tides) {
      const lvl = tideLevel(tile, previewTime);
      const flooded = isTileFlooded(tile, previewTime);
      ctx.fillStyle = flooded ? 'rgba(38,132,196,0.85)' : 'rgba(38,132,196,0.25)';
      const inset = (1 - lvl) * cell * 0.35;
      ctx.fillRect(tile.x * cell + 2, tile.y * cell + inset, cell - 4, cell - 2 - inset);
    }

    // start/end
    ctx.fillStyle = '#2f9e5f';
    ctx.fillRect(level.start.x * cell + cell * 0.3, level.start.y * cell + cell * 0.3, cell * 0.4, cell * 0.4);
    ctx.fillStyle = '#e8c547';
    ctx.beginPath();
    ctx.arc(level.end.x * cell + cell / 2, level.end.y * cell + cell / 2, cell * 0.32, 0, Math.PI * 2);
    ctx.fill();

    // walls
    ctx.strokeStyle = '#8fa3bf';
    ctx.lineWidth = Math.max(2, cell * 0.08);
    ctx.lineCap = 'round';
    for (let y = 0; y < level.height; y++) {
      for (let x = 0; x < level.width; x++) {
        const px = x * cell;
        const py = y * cell;
        if (hasWall(maze, x, y, 'N')) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + cell, py); ctx.stroke(); }
        if (hasWall(maze, x, y, 'W')) { ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + cell); ctx.stroke(); }
        if (y === level.height - 1 && hasWall(maze, x, y, 'S')) { ctx.beginPath(); ctx.moveTo(px, py + cell); ctx.lineTo(px + cell, py + cell); ctx.stroke(); }
        if (x === level.width - 1 && hasWall(maze, x, y, 'E')) { ctx.beginPath(); ctx.moveTo(px + cell, py); ctx.lineTo(px + cell, py + cell); ctx.stroke(); }
      }
    }

    // gears
    for (const g of level.gates) {
      const cx = g.x * cell + cell / 2;
      const cy = g.y * cell + cell / 2;
      const open = isGateOpen(g, previewTime);
      const ang = gateAngle(g, previewTime);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.fillStyle = open ? '#3ddc84' : '#e05d5d';
      const r = cell * 0.34;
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
    }

    // grid dots for click targets
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let y = 0; y < level.height; y++) {
      for (let x = 0; x < level.width; x++) {
        ctx.fillRect(x * cell + 1, y * cell + 1, cell - 2, cell - 2);
      }
    }
    ctx.restore();
  }

  function loop(ts: number) {
    if (destroyed) return;
    if (lastTs) previewTime += (ts - lastTs) / 1000;
    lastTs = ts;
    draw();
    raf = requestAnimationFrame(loop);
  }

  function handleClick(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const cell = canvas.width / (level.width * dpr);
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const x = Math.floor(px / cell);
    const y = Math.floor(py / cell);
    if (x < 0 || y < 0 || x >= level.width || y >= level.height) return;

    if (tool === 'wall') {
      // determine nearest edge of the cell
      const fx = px - x * cell;
      const fy = py - y * cell;
      const dists = [
        { dir: 'N' as const, d: fy },
        { dir: 'S' as const, d: cell - fy },
        { dir: 'W' as const, d: fx },
        { dir: 'E' as const, d: cell - fx },
      ];
      dists.sort((a, b) => a.d - b.d);
      const dir = dists[0].dir;
      // only toggle if click is close to an edge
      if (dists[0].d > cell * 0.35) return;
      level = toggleWall(level, x, y, dir);
      setStatus(`Toggled ${dir} wall of (${x},${y})`);
    } else if (tool === 'gear') {
      level = setCellFeature(level, x, y, 'gear');
      setStatus(`Gear at (${x},${y})`);
    } else if (tool === 'tide') {
      level = setCellFeature(level, x, y, 'tide');
      setStatus(`Tide at (${x},${y})`);
    } else if (tool === 'start') {
      level = setCellFeature(level, x, y, 'start');
      setStatus(`Start at (${x},${y})`);
    } else if (tool === 'end') {
      level = setCellFeature(level, x, y, 'end');
      setStatus(`End at (${x},${y})`);
    } else if (tool === 'erase') {
      level = { ...level, gates: level.gates.filter((g) => !(g.x === x && g.y === y)), tides: level.tides.filter((t) => !(t.x === x && t.y === y)) };
      setStatus(`Erased features at (${x},${y})`);
    }
  }

  canvas.addEventListener('pointerdown', handleClick);

  const toolButtons = container.querySelectorAll<HTMLButtonElement>('[data-tool]');
  toolButtons.forEach((btn) => btn.addEventListener('click', () => {
    tool = btn.dataset.tool as Tool;
    toolButtons.forEach((b) => b.classList.toggle('active', b === btn));
  }));

  container.querySelector('#btn-play')!.addEventListener('click', () => onPlay(JSON.parse(JSON.stringify(level))));
  container.querySelector('#btn-export')!.addEventListener('click', () => {
    jsonBox.value = serializeLevel(level);
    setStatus('Exported JSON — copy from the box below.');
  });
  container.querySelector('#btn-import')!.addEventListener('click', () => {
    try {
      level = parseLevel(jsonBox.value);
      previewTime = 0;
      lastTs = 0;
      resize();
      setStatus('Imported level.');
    } catch (err) {
      setStatus(`Import failed: ${(err as Error).message}`);
    }
  });
  container.querySelector('#btn-reset')!.addEventListener('click', () => {
    level = JSON.parse(JSON.stringify(initial));
    previewTime = 0;
    lastTs = 0;
    resize();
    setStatus('Reset to initial level.');
  });

  const onResize = () => resize();
  window.addEventListener('resize', onResize);
  resize();
  raf = requestAnimationFrame(loop);

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('pointerdown', handleClick);
    },
  };
}
