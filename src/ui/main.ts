// GearMaze UI: thin canvas shell over the framework-free core.
import { defaultLevel, startGame, type GameHandle } from './game.ts';
import { startEditor, type EditorHandle } from './editor.ts';
import type { LevelData } from '../core/level.ts';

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
    <p class="hint" id="hint">Arrow keys / WASD / swipe to move · R to restart</p>
    <div id="mode-root"></div>
  </div>`;

const modeRoot = app.querySelector<HTMLDivElement>('#mode-root')!;
const hint = app.querySelector<HTMLParagraphElement>('#hint')!;
const btnGame = app.querySelector<HTMLButtonElement>('#mode-game')!;
const btnEditor = app.querySelector<HTMLButtonElement>('#mode-editor')!;

let currentLevel: LevelData = defaultLevel();
let gameHandle: GameHandle | null = null;
let editorHandle: EditorHandle | null = null;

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
    showGame();
  });
}

btnGame.addEventListener('click', showGame);
btnEditor.addEventListener('click', showEditor);

showGame();
