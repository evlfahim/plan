# GearMaze

Browser timing maze: gear-driven gates and tide-cycle water phases force movement on rhythm, not just memory.

## Run locally

```sh
npm install
npm run dev        # start the dev server (Vite)
```

Open the printed URL (usually http://localhost:5173). Use the **Game** / **Editor** toggle to switch modes.

Other scripts:

```sh
npm test           # run vitest unit tests
npm run build      # typecheck + production build (dist/)
npm run preview    # preview the production build
npm run typecheck  # tsc --noEmit
```

## Controls

- **Move**: Arrow keys / WASD, on-screen touch buttons, or swipe on the canvas
- **Restart**: `R`
- **Editor**: pick a tool (wall / gear / tide / start / end / erase), click cells or edges to paint, then **Play** to test in game mode

## How it works

- `src/core/` — framework-free, DOM-free TypeScript: maze generation (seeded recursive backtracker), gear gates, tide cycles, player movement/collision, scoring, level JSON format, built-in level library.
- `src/ui/` — thin canvas shell: renderer, keyboard/touch controls, game mode, level editor.
- `test/` — vitest unit tests for the core.

Levels are JSON (`LevelData`). Share a level by copying the URL — the level is encoded in the `#level=` hash.

## Turning the core into a plugin

The core has no DOM or canvas imports, so it can be consumed as a library:

```ts
import {
  generateMaze, createGearGate, createTideTile,
  createPlayer, canMove, movePlayer, isAtEnd, scoreRun, bestTime,
  parseLevel, serializeLevel, levelToMaze,
  encodeLevelHash, decodeLevelHash, BUILT_IN_LEVELS,
} from 'gearmaze/core';
```

To package it:

1. Keep `src/core/` as-is (no DOM imports).
2. Add a build step (e.g. `tsup` or `tsc`) that emits ESM + CJS from `src/core/index.ts`, e.g. `dist/core.js` / `dist/core.cjs`, with `"exports"` in package.json.
3. Publish or vendor the bundle; the host app renders the maze/gates/tides with its own canvas or renderer.

The host app owns rendering and input; the core owns simulation:

- `generateMaze(width, height, seed)` → `Maze` (wall bitmasks per cell)
- `createGearGate({ x, y, period, phase, openFraction })` / `gateAngle` / `isGateOpen` / `gatesBlockCell`
- `createTideTile({ x, y, period, phase, floodFraction })` / `tideLevel` / `isTileFlooded` / `tidesBlockCell`
- `createPlayer({ x, y })` / `canMove` / `movePlayer` / `isAtEnd` / `scoreRun` / `bestTime`
- `parseLevel` / `serializeLevel` / `levelToMaze` for the JSON level format
- `encodeLevelHash` / `decodeLevelHash` / `levelFromHash` for URL sharing

The editor and level format are also data: `LevelData` is plain JSON, so a host app can render its own editor and round-trip levels through `parseLevel`/`serializeLevel`.

## Project layout

- `src/core/` — framework-free logic (maze, gears, tides, player, level, library)
- `src/ui/` — canvas renderer and app shell (game + editor)
- `test/` — vitest unit tests
