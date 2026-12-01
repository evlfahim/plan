# Changelog

## 0.1.0

Initial release.

- Grid maze generation (seeded recursive backtracker)
- Gear-driven rotating gates that open/close on a fixed period
- Tide-cycle water tiles that flood and drain on a periodic timer
- Player movement, collision, per-level par timer, move counter, best-time tracking
- In-browser level editor: paint walls/gears/tides/start/end, preview, play
- Levels saved as JSON, shareable via URL hash, with a small built-in level library
- Keyboard + touch controls, responsive canvas rendering
- Framework-free core (`src/core/`) with a thin canvas UI shell
- Vitest unit tests for the core, including built-in-level solvability checks
