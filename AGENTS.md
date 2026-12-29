# First Spike

The game was called Iron Valley Railway until 2026-12-25. Iron Valley is now only the name of its smallest map.

Read and follow AGENT.md in this project's root directory.

This is an original browser-based railway management game, inspired by the 1990 IBM PC game Sid Meier's Railroad Tycoon. It uses Vue, Phaser, TypeScript and Vite on Node 24.

## Where things go

- `HANDOFF/` holds session journals, as AGENT.md describes.
- `docs/` is this project's `DOC/` directory. Wherever AGENT.md says `DOC/`, use `docs/`. Do not create a separate `DOC/`.
- `src/sim/` runs the railway. `src/rules/` holds the rules and figures it reads.
- `src/maps/` holds the maps, their cities and their industries. `src/engines/` holds the locomotives and the drawings of trains.
- `src/map/` draws the map. `src/screens/` holds every page and card, the logic behind them, the clock, the opening, the lessons and the sound.
- `src/saving/` has the helpers for copies and files of a railway, used by `src/screens/keeping.ts`. `src/style.css` is the look of the whole page. `src/App.vue` creates the parts of the interface and lays out the page. Put new logic in a part and not there. See `docs/walkthrough.md`.
- Every file in `docs/` must be linked from `docs/README.md`. `test/documentation.mjs` checks this.

Start with `docs/README.md`, then `docs/design.md` for the build order and `docs/inventory.md` for the evidence behind it.

## Commands

- `npm ci` installs dependencies.
- `npm run dev` starts the game.
- `npm test` runs the simulation and documentation tests.
- `npm run build` type-checks and builds.

## Rules

- Keep `src/sim/`, `src/rules/`, `src/maps/` and the `.ts` files in `src/engines/` free of browser dependencies.
- Nobody has played the game yet, so old saves do not need to work. Raise the version number when stored state changes, and write no converters. See `docs/saves.md`.
- `src/screens/intro.ts` paints the opening and `src/screens/sound.ts` makes every sound. No recordings, images or tunes by others. See `docs/opening.md`.
- Label documentation as current behavior or proposal. Cite a source for any claim about the original game.
- The game should play authentically. Prefer the original game's rule over an invented one, and record why when it differs. See `docs/research.md`.
- Features, engines and maps may come from any version of the series, in the spirit of the original. Keep the look the game has now. See `docs/series.md`.
- Use our own names and art, except that locomotives are real historical types under their real names. Prices, pay, upkeep and supply are the original's, the same on every map, with no inflation, except that town squares send twice the passengers and mail and every town buys both. See `docs/operations.md#money`. When an idea would move the game away from the original, say so before building it. Do not copy assets or text from Railroad Tycoon.
