// GearMaze UI: thin canvas shell over the framework-free core.
import { startGame, type GameHandle } from './game.ts';
import { startEditor, type EditorHandle } from './editor.ts';
import type { LevelData } from '../core/level.ts';
import { BUILT_IN_LEVELS, encodeLevelHash, levelFromHash } from '../core/library.ts';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app not found');

app.innerHTML = `
  <div class="wrap">
    <header>
      <h1>GearMaze</h1>
      <div class="mode-toggle">
        <button id="mode-game" class="active">▶ Game</button>
        <button id="mode-editor">🛠 Editor</button>
      </div>
    </header>
    <div class="level-bar">
      <label for="level-select">Level</label>
      <select id="level-select"></select>
      <button id="btn-share" title="Copy shareable URL">🔗 Share</button>
    </div>
    <p class="hint" id="hint">Arrow keys / WASD / swipe to move · R to restart</p>
    <div id="mode-root"></div>
  </div>`;

const modeRoot = app.querySelector<HTMLDivElement>('#mode-root')!;
const hint = app.querySelector<HTMLParagraphElement>('#hint')!;
const btnGame = app.querySelector<HTMLButtonElement>('#mode-game')!;
const btnEditor = app.querySelector<HTMLButtonElement>('#mode-editor')!;
const levelSelect = app.querySelector<HTMLSelectElement>('#level-select')!;
const btnShare = app.querySelector<HTMLButtonElement>('#btn-share')!;

const hashLevel = levelFromHash(window.location.hash);
let currentLevel: LevelData = hashLevel ?? JSON.parse(JSON.stringify(BUILT_IN_LEVELS[0]));
let gameHandle: GameHandle | null = null;
let editorHandle: EditorHandle | null = null;

function setHash(level: LevelData) {
  const url = `${window.location.pathname}${window.location.search}#level=${encodeLevelHash(level)}`;
  window.history.replaceState(null, '', url);
}

function populateLibrary() {
  levelSelect.innerHTML = '';
  BUILT_IN_LEVELS.forEach((lvl, i) => {
    const opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = lvl.name;
    levelSelect.appendChild(opt);
  });
  const custom = document.createElement('option');
  custom.value = 'custom';
  custom.textContent = `Custom (${currentLevel.name})`;
  levelSelect.appendChild(custom);
  const matchIdx = BUILT_IN_LEVELS.findIndex((l) => l.name === currentLevel.name && l.width === currentLevel.width && l.height === currentLevel.height);
  levelSelect.value = matchIdx >= 0 ? String(matchIdx) : 'custom';
}

function teardown() {
  gameHandle?.destroy(); gameHandle = null;
  editorHandle?.destroy(); editorHandle = null;
}

function showGame() {
  teardown();
  btnGame.classList.add('active');
  btnEditor.classList.remove('active');
  hint.textContent = 'Arrow keys / WASD / swipe to move · R to restart';
  gameHandle = startGame(modeRoot, currentLevel);
}

function showEditor() {
  teardown();
  btnEditor.classList.add('active');
  btnGame.classList.remove('active');
  hint.textContent = 'Click walls to toggle · paint gears/tides · Start/End to place markers';
  editorHandle = startEditor(modeRoot, currentLevel, (lvl) => {
    currentLevel = lvl;
    setHash(lvl);
    populateLibrary();
    showGame();
  });
}

levelSelect.addEventListener('change', () => {
  if (levelSelect.value === 'custom') return;
  const lvl = BUILT_IN_LEVELS[Number(levelSelect.value)];
  currentLevel = JSON.parse(JSON.stringify(lvl));
  setHash(currentLevel);
  showGame();
});

btnShare.addEventListener('click', async () => {
  setHash(currentLevel);
  const url = window.location.href;
  try {
    await navigator.clipboard.writeText(url);
    btnShare.textContent = '✓ Copied';
  } catch {
    btnShare.textContent = '🔗 Copy URL';
  }
  setTimeout(() => { btnShare.textContent = '🔗 Share'; }, 1500);
});

btnGame.addEventListener('click', showGame);
btnEditor.addEventListener('click', showEditor);

populateLibrary();
setHash(currentLevel);
showGame();
