# First playtest and making the game clearer

This continues [the note of December 24](handoff-2026-12-24-protocol-and-research-claude.md), which covers how the game was built up to save version 22. This note has the current state and next steps.

## What was attempted and the outcome

- Merged difficulty levels, retirement, the two-year report and mail that grows with towns. All five details the owner agreed to are done.
- Added a notice that names the signal where trains are stuck, and the share of last year each train waited.
- Checked whether the Continental level is too harsh, using simulated careers. Crowded track caused the dismissals, so the level keeps the original's pay. The figures are in [research](../docs/research.md).
- The owner played the game for the first time. Three remarks led to changes:

| Remark | Change |
| --- | --- |
| "I can't edit a train once it is dispatched?" | The button was hidden in collapsed details. **Edit route and cars** now shows on every train. |
| "Leaves with no new cars should mean stay the same" | An empty list now keeps the train's cars, as in the original (manual, pages 75–76). |
| "It's hard to know what the industries are, what to ship" | The map shows what each place makes and buys. Trains lists what to ship, with pay. Markets has a guide to the industries. |

## What worked, what didn't

- A few minutes of play by the owner found problems that 260 tests and many simulated careers had not.
- The simulated careers did show how much waiting trains cost. A late train makes fewer trips and is paid less for each.
- The page must be opened after changes to the map or panels. The tests do not cover it.

## Current state

- Save version 22. All 260 tests pass and the build succeeds.
- The work is on the branch `calendar-and-books`, pushed to GitHub. It is not merged into `main`, and there is no pull request.
- There are no blockers.

## Known limits

- The shipping list ignores waiting at signals and the cost of extra cars, so its top choice can disappoint on a crowded line.
- Freight cars now ride back empty and slow the train. There is no way to order a train to drop all its cars, which the open-source remake has.
- The thresholds for retirement posts are guesses. Retiring at once scores fairly well on the harder levels.
- Easier levels do not halve climbs, as the remake does.
- Height numbers on the map are hard to read over trees.

## Decisions by the owner

- Improve what is built. Larger maps stay on hold.
- The game should stay authentic, with our own names, art and values.
- No saves exist, so saves need no compatibility and no warnings about it.
- There are many tests. Add them only for new rules or real bugs. `test/finance.mjs` is the first place to look for overlap.

## Next steps

1. Ask the owner to play more, and fix what is confusing or dull.
2. Ask whether the shipping list makes the choice clear or is still too much to read.
3. Consider opening a train by clicking it on the map. This was offered and not answered.
4. Decide when to merge the branch into `main`.

## Open questions for the owner

- Does five seconds per month feel right in play?
- Can someone open the VOGONS thread linked in [research](../docs/research.md) in a browser?

## Files

- Created: `src/ShipList.vue`, this note
- Modified: `src/App.vue`, `src/RouteEditor.vue`, `src/map.ts`, `src/signals.ts`, `src/sim.ts`, `src/trains.ts`, `scripts/century.mjs`, `test/priority.mjs`, `test/services.mjs`, `test/signals.mjs`, and `architecture.md`, `balance.md`, `operations.md`, `research.md`, `saves.md` and `testing.md` in `docs/`
- Merged from the three worktrees: listed in the note of December 24
