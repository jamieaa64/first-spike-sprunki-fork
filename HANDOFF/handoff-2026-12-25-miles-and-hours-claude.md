# Miles and mph


Follows [survey and touch](handoff-2026-12-25-survey-and-touch-codex.md) and [locomotives and pace](handoff-2026-12-25-locomotives-and-pace-codex.md). Committed together with the earlier December 25 sessions. Work now happens on `main`. The `calendar-and-books` branch was merged and removed.

## Outcome

The owner found speeds in tiles per second and trips in seconds unfriendly. A first pass showed trips in hours and minutes, which the owner rejected: time in this game is not literal, and distances differ between towns. A second pass showed trips per year, also rejected because it changes with distance. Show neither. Read [what the original shows](../docs/research.md#calendar-pace) before changing these screens again.

The interface now shows engine speed in mph, track in miles, and a moving train's speed and destination, as the original's screens do. The locomotive guide compares mph by train length, starting at the planned train's length. Signal waits show as a share of the year. Passenger traffic reads as light, steady or heavy, and production rates are not shown. The owner finds exact figures too literal, so prefer words where a player only needs a feel. See [operations](../docs/operations.md#miles-and-speed) and [research](../docs/research.md#calendar-pace). The simulation, balance, pay and calendar pace did not change.

The locomotive guide no longer cites the 1990 game or its manual. The owner wants no mention of the original in the interface. The manual pages are kept in research.

The player now lays every square of track. The owner pointed out that picking two towns drew the line for them, unlike the original. Drag, tap, or Shift with a direction key. See [laying track](../docs/research.md#laying-track).

Stations are now placed separately, as a depot, station or terminal, on the player's own track. Track runs anywhere on land and can branch. `survey` and `build` stay in the simulation as a one-step shortcut for scripts and tests.

Each new game shuffles the towns' industries, with rules for a playable first run and a hint that fits the map. `?layout=standard` keeps the drawn layout for the handbook and browser checks. See [the rules](../docs/operations.md#a-new-map-each-game).

The docs name each feature instead of numbering it, at the owner's request. Keep it that way. package.json no longer carries a number either.

## Checks

Node 24.19.0 passed 282 tests, vue-tsc and the build. Headless Chrome through temporary Playwright checked Build, Trains, Locomotives, a running train, Signals, Markets and Rivals on both maps at 1360 × 950. The server was stopped.

## Open questions

- The handbook's worked examples still use squares and simulation seconds, with a note on converting them.
- Should track be paid for piece by piece, as in the original?
- Stations can stand only beside marked places. The original's limit is that station areas may not overlap, which we also enforce.
- Should towns, rivers and hills vary between games too?

## Files

- Added src/units.ts, test/units.mjs and this journal.
- Updated src/App.vue, src/EngineGuide.vue, src/RouteEditor.vue, src/ShipList.vue, src/locomotives.ts, src/moments.ts and src/sim.ts (exports `distance` and `pathLength`, one message reworded).
- Also updated src/board.ts, src/map.ts and test/board.mjs, and added test/laying.mjs and test/shuffle.mjs, for track, stations and shuffled industries. src/growth.ts gained one value.
- Updated README.md, operations, architecture, research and testing in docs.
