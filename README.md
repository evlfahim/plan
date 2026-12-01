# GearMaze

Browser timing maze: gear-driven gates and tide-cycle water phases force movement on rhythm.

## Develop

```sh
npm install
npm run dev        # local dev server
npm test           # vitest
npm run build      # typecheck + production build
```

## Layout

- `src/core/` — framework-free logic (maze, gears, tides, simulation). No DOM imports.
- `src/ui/` — thin canvas shell over the core.
- `test/` — vitest unit tests.
