# Survey scenes and touch coordinates

Continued [grid and cinematics](handoff-2026-12-25-grid-and-cinematics-codex.md) on calendar-and-books at cd54b4c. The earlier sessions' edits and this work are local and uncommitted. Save version 23 and the calendar are unchanged.

## Outcome

With Grid off, the river bends were connected on both maps. Each row's water square and the land on either side matched the readout. Pine Ridge is at 3, 3, and the centered timber line costs $2,840.

The fixed railway scene covered the readout at 390 × 844 and much of the map at 320 × 568. Build now shows the same playing scene beneath the readout. Short screens may need scrolling to see the full illustration. Other tabs retain the floating scene.

On Cedar Bend at 320 × 568, switching from Inspect to Build shortened the toolbar by 23 pixels. Phaser still used the old canvas position, so a quick tap at Greenbank (4, 9) registered at 4, 7. App.vue observes the header and control rows and updates Phaser's input bounds when they resize. A tap 40 ms after centering the map hit Greenbank and the survey to Dale cost $1,900.

## Checks and open questions

- Node 24.19.0 passed 269 tests, vue-tsc, npm run build and git diff --check. The existing Vite chunk size warning remains.
- Isolated Playwright in headless Chrome 159 checked both maps at 1360 × 950, 390 × 844, 360 × 740, 320 × 568 and 844 × 390. Checked Grid, arrow navigation, river rows and scene placement. Emulated touch completed two builds on each map, with pause, resume, dismissal and the first paid delivery during the second survey.
- A disposable Iron Valley save starting late in 1876 showed one stone arch scene over three paid coach trips and the Drover in January 1877. Reduced motion kept the captions. Scripts and tools stayed outside the repository. Vite was stopped. No preview recording was attempted.
- No known blocker. The focused follow-up is complete. An open playtest question is whether players notice a scene below the map while scrolled to the construction panel. Keep browser work isolated and headless.

## Files

Updated src/App.vue, src/RailwayMoment.vue, [operations](../docs/operations.md#railway-scenes), [architecture](../docs/architecture.md) and [browser checks B35–B36](../docs/testing.md). Added this journal.
