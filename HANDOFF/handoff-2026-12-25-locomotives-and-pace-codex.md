# Locomotive guide and calendar pace

Follows [the interactive map](handoff-2026-12-25-interactive-map-codex.md) and [the review](handoff-2026-12-25-game-review-codex.md). This is an unplayed development build. The owner wants browser checks in isolated headless Playwright and no desktop control.

## Outcome and decisions

The owner asked to understand each engine visually and in service, compare with the 1990 game and slow the calendar. Locomotives pauses play to show all eight original illustrations, operating advice, costs and manual comparisons. Compare locomotives uses the actual planned circuit when valid. The level test track and simulation share one timing formula. The animated side view shares the illustrations and the map uses the same paint.

Adding fractional speeds missed the issue and those controls were removed. Slowing the entire clock would leave trips per year unchanged. Both scenarios now use 20 seconds per month, keeping train times and the original four controls. At 1× a year takes four minutes. With one Sparrow and rivals off, Pine Ridge to Kingsport coach arrivals in 1872 rose from 2 to 11, and Pine Ridge to Mill Creek timber deliveries from 4 to 15. Route plans show round trips per year before waits.

See [research](../docs/research.md#calendar-pace) and the [manual reference](../docs/inventory.md#sources-corrections-and-unresolved-evidence). Printed pages 21–22 and 150 cover speed and financial time, 63–64 and 151–160 cover engine selection. No DOS timing measurement. The pace is an Iron Valley choice.

## Checks and open questions

On calendar-and-books at cd54b4c with local edits, Node 24.19.0 passed 265 tests, vue-tsc, npm run build and git diff --check. Vite warned about bundle size. Five tests initially assumed an earlier month end or a specific seeded economic sequence. Updated the worked balances and year boundaries, keeping short months explicit for the unserviced upkeep and seeded raid cases.

Isolated Playwright in headless Chrome on Iron Valley measured February at 20.001 simulation seconds, verified four speed buttons, pause, reset, eight profiles, the two- and six-car comparison, the plan estimate, selection, dispatch, train inspection and mobile layout. Viewports were 1300 × 900, 1350 × 960 and 390 × 844. Temporary tooling stayed outside the repository. Server stopped.

No blockers. More trips fit between bills and rival moves. Check whether double rates make early expansion too easy, and whether the interval between engine introductions feels too long. No adjustments to prices or rates in this pass.

## Changes since the prior handoff

- Added src/EngineGuide.vue, src/Locomotive.vue, src/locomotives.ts and this journal.
- Updated src/App.vue, src/TrainScene.vue, src/RouteEditor.vue, src/map.ts, src/engines.ts, src/sim.ts and src/scenarios.ts.
- Updated test/bridges.mjs, test/costs.mjs, test/handbook.mjs, test/review.mjs, test/signals.mjs and test/stations.mjs.
- Updated README.md, [operations](../docs/operations.md), [architecture](../docs/architecture.md), [testing](../docs/testing.md), inventory and research.
