# Laying track, station sizes, shuffled industries and a plainer interface

Follows [survey and touch](handoff-2026-12-25-survey-and-touch-codex.md) and the four Codex notes before it from the same day. Start here for the current state.

## Current state

- Work happens on `main`. The `calendar-and-books` branch was merged and deleted, here and on GitHub. All of December 25, Codex's work included, is in commit 008855d.
- The game is in active development. The owner has not played this build yet.
- No known blockers.

## What changed

- **Track.** The player lays every square by dragging, tapping, or holding Shift with a direction key. Track can run anywhere on land and branch off the player's own line. Before this the game drew the line between two chosen towns. See [laying track](../docs/research.md#laying-track).
- **Stations.** The Build tab has Track and Station tools. A station is placed on the player's own track as a depot, station or terminal, with its reach outlined on the map. Areas may not overlap, as in the original.
- **Industries.** Each new game shuffles the towns' industries, with rules that keep the first run playable. The hint and the first train suggested fit the map. Add `?layout=standard` to the address before a new game for the drawn layout, which the handbook and browser checks use. See [the rules](../docs/operations.md#a-new-map-each-game).
- **Interface.** Engines show mph, and a moving train shows its speed and destination. Trip times, trips per year, route mileage and production rates are gone. Passenger traffic reads as light, steady or heavy. The locomotive guide no longer cites the original game.
- **Docs.** Features are named, not numbered.

In the simulation, `trackQuote`, `layTrack`, `stationQuote` and `placeStation` serve the interface. `survey` and `build` remain as a one-step shortcut for scripts and tests.

## Decisions by the owner

- Time in this game is not literal. Do not show trip durations, trips per year, seconds per month or exact rates. Use plain words where a player only needs a feel.
- Do not mention the original game or its manual on screen. Keep that evidence in [research](../docs/research.md).
- Read the research and handoffs before changing how a screen presents a rule. Several rounds of rework came from guessing first.
- Do not number features or treat each step as a milestone.
- Browser checks use isolated headless Playwright. Do not control the desktop.
- Work on `main`.

## What worked, what didn't

- Checking the text of a page missed a broken layout in the locomotive guide. Look at a screenshot after every interface change.
- `npm run build` does not type-check the Vue files. `vue-tsc`, run from a temporary folder outside the project, does.

## Checks

Node 24.19.0 passed all 282 tests and the build. `vue-tsc` found no errors. In headless Chrome, both maps were played from the first track to a train ready to buy, including five shuffled games, and Cedar Bend at 390 × 844. Track was laid by mouse, taps, keyboard and emulated touch. The server was stopped.

Not checked in a browser: placing a station in a rival's town, laying track over a bridge with the new tools, and enlarging a station after placing a larger one.

## Next steps and open questions

1. Ask the owner to play, and fix what is confusing.
2. Trains make about four times as many trips a year since the calendar slowed. Prices and rates were not rebalanced, so early growth may be too easy.
3. Offered, not answered: clicking any square in Inspect map, empty land included, could open a panel saying what is there and what can be done with it. Today only the strip below the map describes empty land.
4. Should towns, rivers and hills vary between games too?
5. A station must stand beside a town, farm, camp or mine, with one for each. The original has no such marked places. The owner has not asked to change this.

## Files

- Added src/units.ts, test/units.mjs, test/laying.mjs, test/shuffle.mjs and this note.
- Updated src/App.vue, src/map.ts, src/sim.ts, src/board.ts, src/growth.ts, src/EngineGuide.vue, src/RouteEditor.vue, src/ShipList.vue, src/locomotives.ts, src/moments.ts and test/board.mjs.
- Updated README.md, package.json, package-lock.json, and architecture, inventory, operations, research, scenarios, testing and world in docs.
