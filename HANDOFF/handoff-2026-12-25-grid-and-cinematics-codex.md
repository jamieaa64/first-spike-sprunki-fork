# Map squares, grid and railway scenes

Follows [locomotives and pace](handoff-2026-12-25-locomotives-and-pace-codex.md) and [the interactive map](handoff-2026-12-25-interactive-map-codex.md). Work is local on calendar-and-books, based on 5467754. Earlier work is still in the same uncommitted tree.

## Current behavior

- The map shows a square for every location, with terrain, houses, active industries and railway features. Grid starts on. Switching it off hides the lines while retaining the square cursor and track placement. Point, tap or focus the map and use arrow keys. The readout uses the [atlas](../docs/atlas.md) convention of column and row starting at zero.
- The map and Markets share a station reach check. Woods and fields illustrate terrain. Only active industry sites supply goods. Houses reflect town size and passenger queues remain town-based.
- The first departure, first crossing of each bridge design per session, new locomotive releases and major milestones trigger original animated scenes. Events include the first paid delivery, 100 loads, 1,000 riders, all towns served and scenario completion. Scenes share train artwork with the inspector, last about 4.6 seconds, pause with gameplay, and can be dismissed. Reduced motion keeps captions.
- Keep the existing 20-second month, four-minute year at 1× and four speed controls. The owner wants isolated headless Playwright for browser checks and no desktop control. This is an unplayed development project.

## Comparison with the original

Used isolated Playwright to inspect [ClassicReload DOS version 455.02](https://classicreload.com/play/railroad-tycoon.html) and [Major Thriftwood’s 1990 DOS playthrough](https://www.youtube.com/watch?v=bekpo1o6rh4&t=281s). The detail view showed a square cursor, repeated terrain and a small overview. The [station scene at 6:31](https://www.youtube.com/watch?v=bekpo1o6rh4&t=391s) informed the departure shot. See [research and timestamps](../docs/research.md#dos-map-and-animation-observations) for the evidence. The grid switch, event timing and original artwork are Iron Valley choices.

## Verification and limits

Node 24.19.0 passed all 269 tests, vue-tsc, npm run build and git diff --check. Vite still warns about bundle size. Headless Chrome checked Iron Valley at 1360 × 950 and Cedar Bend at 390 × 844. The first run passed grid switching, keyboard inspection, all four scene types, pause, dismissal, mobile layout and reduced motion. Automated tests cover all three bridge designs.

After the first run, river bends were joined, the cursor coordinates were aligned with the atlas, station reach was shared and the milestone train selection was tightened. The full suite and build passed after those changes. A separate preview capture timed out when the bridge scene ended, then a retry timed out loading localhost. The final browser pass was incomplete. Temporary preview files are outside the repository. No game feature depends on the recording. The dev server was stopped.

## Next checks

No known build blocker. For a focused follow-up, check diagonal river bends and the square readout on both maps with Grid off. Pine Ridge is square 3, 3. Check scene placement on a small screen during track construction. See [browser checks B32–B34](../docs/testing.md). The owner asked to end with this handoff. Avoid further preview retries unless requested.

## Files since the previous handoff

- Added src/board.ts, src/moments.ts, src/RailwayMoment.vue, src/Consist.vue, test/board.mjs and this journal.
- Updated src/App.vue, src/map.ts, src/sim.ts, src/TrainScene.vue and src/locomotives.ts.
- Updated README.md, [operations](../docs/operations.md), [architecture](../docs/architecture.md), [inventory](../docs/inventory.md), [research](../docs/research.md) and [testing](../docs/testing.md).
