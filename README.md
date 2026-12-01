# GearMaze

A browser timing maze where gear-driven gates and tide-cycle water phases force you to move on rhythm, not just memory.

![GearMaze game mode](docs/screenshots/game.png)

## Why GearMaze

Most mazes are static puzzles: memorize the walls, walk the path. GearMaze adds a clock. Gates rotate open and shut on a fixed cycle; water tiles flood and drain on a periodic tide. The same path can be passable one second and blocked the next, so you have to read the rhythm of the level, not just the layout.

| | GearMaze | maze-agent/Maze | daleobrien/maze | enlite-ai/maze | zuramai/mazer |
|---|---|---|---|---|---|
| Playable game | ✅ | ❌ (agent framework) | ❌ (static SVG/PDF/text) | ❌ (RL framework) | ❌ (dashboard template) |
| Time pressure | ✅ par timer, move counter, best-time | — | — | — | — |
| Dynamic obstacles | ✅ gears + tides | — | — | — | — |
| Level editor | ✅ in-browser | — | — | — | — |
| Shareable levels | ✅ URL hash | — | — | — | — |

## Features

- Grid maze (seeded recursive backtracker) with gear-driven rotating gates that open/close on a fixed period
- Tide-cycle water tiles that flood and drain on a periodic timer, blocking or slowing movement
- Time pressure: per-level par timer, move counter, best-time tracking
- Level editor: paint walls, gears, tides, start/end; preview and play in-browser
- Levels saved as JSON, shareable via URL hash, with a small built-in library
- Keyboard + touch controls, responsive canvas rendering, no build step required to play
- Framework-free core (`src/core/`) with a thin canvas UI shell

## Install and run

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
- `docs/screenshots/` — screenshots referenced above
