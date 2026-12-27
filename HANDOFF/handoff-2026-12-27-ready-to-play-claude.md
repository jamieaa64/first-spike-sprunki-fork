# Handoff: ready to play

The owner had stopped playing until the latest changes were settled. They now are, and the owner is going back to exploring and playing. Read this one first. The others of the same date have the details.

## State

Everything is on `main` and live at https://first-spike.vercel.app. All 537 tests, the type check and the build pass. No other branch or worktree is left. The save version is still 49, so games under way open.

## What was added

| Part | Handoff |
| --- | --- |
| Large map, arrival notices, two-year card, achievements, history replay, **Resources** | [Built from the recognition study](handoff-2026-12-27-recognition-build-claude.md) |
| Phone check, and a large map that is large there | [Phone check](handoff-2026-12-27-phone-check-claude.md) |
| **Continue on another device**, by a short code | [Carry](handoff-2026-12-27-carry-claude.md) |
| The Handbook, in the game, in `docs/handbook` and on the [wiki](https://github.com/keiserjb/first-spike/wiki) | [Handbook](handoff-2026-12-27-handbook-claude.md) |
| Four lessons | [Lessons](handoff-2026-12-27-lessons-claude.md) |

## Not tested

- A real phone, Safari, Firefox and a screen reader. Phone checks were made with Chrome acting as one.
- The lessons by a person who is new to the game. A script played them, by the cards.
- The Handbook sentence by sentence. Its figures come from the code or are tested, and the riskier rules were read against it. The rest may hold a mistake.
- Long play with the new notices, card and replay together.

## Watch

- When a rule or price changes, `test/handbook-pages.mjs` and `test/lesson.mjs` may fail. Run `node scripts/handbook.mjs` for the first. The second names the lesson that no longer works.
- The wiki is written by a workflow. Changes made there by hand are replaced.
- The code service is on Vercel's free plan. At its limit it stops for 30 days, and files still work.
- `test/finance.mjs` takes half a minute alone and longer on a busy computer. Run it again alone before looking for a fault.
- Being solvent should take strategy. Do not make the game easier because a script goes broke, and do not judge balance by scripts alone.
- Notices should be quiet but lasting. Nothing should stop the game unasked.

## Next

1. Wait for the owner's notes from play, and fix what they find first.
2. Agreed for later: a hall of fame with the five best retirements, kept in the browser. See the [recognition study](../docs/recognition-study.md).
3. Not decided: keys for more orders, a right click that centers the map, search over the map, job offers as news, and pictures. The same study has them.
