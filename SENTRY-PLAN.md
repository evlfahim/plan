# Plan

> GearMaze is a browser timing maze where gear-driven gates and tide-cycle water phases force the player to move on rhythm, not just memory, with a built-in level editor.

Task: GearMaze: browser timing maze where gears and tide cycles control movement; better than generic mazes by adding time pressure and a level editor #game #web _(idea from Jarvis)_

## Why it is better than what exists
- maze-agent/Maze: a heavyweight distributed LLM-agent framework with no game or maze-specific play
- daleobrien/maze: static generated mazes (SVG/PDF/text) with no time pressure, no interactivity, no editor
- enlite-ai/maze: an RL framework, not a playable game
- zuramai/mazer: a dashboard template, not a maze at all

## Features
- Grid maze with gear-driven rotating gates that open/close on a fixed cycle
- Tide-cycle water tiles that flood and drain on a sine/periodic timer, blocking or slowing movement
- Time pressure: per-level par timer, move counter, and best-time tracking
- Level editor: paint walls, gears, tides, start/end, and preview/play in-browser
- Levels saved as JSON (shareable via URL hash), with a small built-in level library
- Keyboard + touch controls, responsive canvas rendering, no build step required
- Core logic (maze gen, gear/tide simulation, collision) kept framework-free and UI-agnostic

## Stack
Plain TypeScript + Vite + Canvas, zero paid services, runs locally with npm; core logic in a framework-free TS module

## Becoming a plugin
Core logic lives in a framework-free `src/core/` module (maze, gears, tides, simulation) with no DOM/canvas imports; the UI is a thin canvas shell. To wrap as a plugin, expose the core as an npm package (or a small ESM/CJS bundle) and let the host app render it via a canvas or its own renderer; the editor and level format are also exported as data.

## Steps
- [x] 1. Set up Vite + TypeScript project with a test runner (vitest) and a core/ui split
- [x] 2. Implement grid maze generation (recursive backtracker) with seeded RNG and a unit test
- [x] 3. Implement gear gates: rotating barrier that blocks/opens on a period, with unit tests
- [x] 4. Implement tide cycle: periodic flood/drain tiles with unit tests
- [x] 5. Implement player movement, collision, and time/par scoring with unit tests
- [x] 6. Build canvas renderer and keyboard/touch controls
- [x] 7. Build level editor: paint walls/gears/tides, preview, play, and export/import JSON
- [x] 8. Add URL-hash level sharing and a small built-in level library
- [x] 9. Wire editor and game into one page with a toggle
- [x] 10. Write README with how to run locally and how to turn the core into a plugin
- [x] 11. Fix renderer.ts so the HUD bar is drawn in a reserved strip and the maze is offset below it (or sized to the remaining area)
- [x] 12. Make canvas sizing account for both level width and height (and stage) so non-square levels fit
- [x] 13. Reset editor previewTime on Reset/Import
- [x] 14. Remove the dead duplicate Level/createLevel in core/index.ts and add an automated solvability/reachability test for built-in levels
