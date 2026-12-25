# Inspecting the railway and watching trains

This follows [the review](handoff-2026-12-25-game-review-codex.md) and [the first playtest](handoff-2026-12-25-playtest-and-clarity-claude.md). The owner asked for map interactions and train animations. Use **isolated headless Playwright** for browser work. Do not take over the desktop or use a personal browser session.

## Current behavior

- Inspect map opens trains, markets, industry and track. Clicking a freight name or selecting it above the map highlights sources, buyers and usable track. Build, Trains and Signals keep their own tile actions.
- Dispatch opens an animated side view of the real engine and nearest cars. The map shows steam, receipts and the most congested block. Train details show actual monthly upkeep, net receipts after that upkeep, signal waits, controls and leads for processed goods.
- Shipping compares both directions against current queues. Route estimates use pickup years and expected arrival bonuses. They still omit waits, changes in traffic and future rate wars. The previously observed $512 quote now shows $256.
- Books graphs completed periods. Retirement scores cannot exceed lifetime receipts, an Iron Valley balance choice to avoid rewarding an immediate retirement.
- Save version 23 adds individual train upkeep and the pre-meeting share price to the balance sheet. There are no converters.

## Verification and limits

On calendar-and-books, based on 5467754, Node 24.19.0 passed all 263 tests, vue-tsc and the production build. Vite still warns about bundle size. Playwright with headless Chrome 159 in a disposable profile verified dispatch, motion and pausing, train and market selection, freight highlights, track upgrades, editing, a paid arrival, reload, the expiring bonus, history and reduced motion. Tested both maps at 1360 × 940 and Iron Valley at 390 × 844. The server was stopped. Playwright and test scripts were temporary, outside the project.

The first scripted reload replaced a prepared fixture with the page's autosave. Seed from a different page on the same origin before loading the game. Wait for Phaser to resize after a viewport change. Use four coaches to reproduce a jam reliably.

No blockers. Open playtest questions include whether the train view gives enough guidance after a first delivery and how the new cap feels in short careers. Larger maps remain on hold.

## Files

- Added src/TrainScene.vue and this journal.
- Updated src/App.vue, src/map.ts, src/ShipList.vue, src/RouteEditor.vue, src/PeriodReport.vue, src/CareerScore.vue, src/sim.ts, src/trains.ts, src/books.ts and src/career.ts.
- Updated test/career.mjs, test/costs.mjs, test/report.mjs and test/stations.mjs.
- Updated README.md, [operations](../docs/operations.md), [architecture](../docs/architecture.md), [saves](../docs/saves.md), [inventory](../docs/inventory.md), [research](../docs/research.md) and [testing](../docs/testing.md).
