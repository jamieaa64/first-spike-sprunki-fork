# Handoff protocol and original game research

This is the first handoff note. Earlier work was done in Codex sessions without notes, so use the git log for that history.

## What was attempted and the outcome

- Adopted the Agent Handoff Protocol, with `docs/` serving as `DOC/`.
- Researched the 1990 Railroad Tycoon and compared it with the plan. Findings are in `docs/research.md`.
- Reviewed the source and checked the documentation against it. Numbers in the docs match the code. Two misleading sentences in `docs/design.md` were corrected.

- Fixed four defects found in the review:
  - New game now copies an unreadable save to a backup key before replacing it, and the game shows a warning while saving is off.
  - Surveyed lines can bend beside an existing station. Only the ends snap to it.
  - `restore` rejects negative pay, unknown engine keys and trains whose path does not follow built track.
  - The Markets panel works out connected towns once per track change instead of searching for a route per button.

- Built the first part of milestone 1, as save version 5:
  - A calendar from January 1872, at five simulation seconds per month.
  - Monthly books and a Books tab comparing this year with the last.
  - IDs for towns, engines and trains, and an owner on trains, track and stations.
  - Version 3 and 4 saves convert when opened. Their old keys are left alone.

- Finished milestone 1:
  - Pay by five cargo classes, distance, speed and year.
  - Monthly upkeep, 12% interest on negative cash, engines that go on sale by year, aging, engine replacement and train retirement. This is save version 6.

- Built service editing, the core of milestone 2, as save version 7:
  - Two to four stops, up to eight mixed cars, a car list and a wait rule at each stop, and route changes for running trains.
  - One load per car, paid by the time since pickup.
  - All money divided by ten, because the owner found opening prices too high.
  - Readers for older saves moved to `src/legacy.ts`.

- Added two of the original's station rules, as save version 8: double pay for deliveries to a new station until the two-year fiscal period ends, and maintenance shops that cut upkeep by 75%.
- Added priority shipments as save version 9.
- Added station sizes and engine shops as save version 10.
- Added signals as save version 11: blocks, signal towers, double track, pausing, and a switch to turn signals off. Older saves start with them off.
- Added rivals as save version 12: computer-run railroads with money, stations and track, and rate wars decided by town councils. New games can have none, friendly ones (the default) or cutthroat ones. Older saves have none.
- Added bonds, stock and takeovers as save version 13, with an economy that sets bond rates. Stockholders can replace the player, which ends the game. Converted railways hold half of their own shares, so theirs cannot.
- Added takeovers of the player by cutthroat rivals as save version 14. The economy now also changes track costs, cargo supply and rivals' income.
- Added three kinds of bridge, floods and wrecks as save version 15.
- Added stations at farms, camps and mines away from towns as save version 16. They follow the towns in every per-town list and are marked `rural`.
- Added Hold and Proceed signals and collisions between trains as save version 17.
- Added removal of track. The save version did not change.
- Added growing towns, changing industries and paid industries as save version 18.
- Added a news history, route warnings and houses for growing towns, and halved the rate of industry changes, as save version 19.
- Added heights and grades that slow trains, as save version 20.
- Added the two-year report, mail that grows with towns, difficulty levels and retirement, as save version 21. Three subagents built them in separate worktrees.
- Added a notice about jammed signals, as save version 22.
- Checked whether the Continental level is too harsh. It is not, so its values stay. Crowded track caused the dismissals. See `docs/research.md`.
- Removed all support for older saves, at the owner's request. Mentions of converted saves in this note describe work that no longer exists.
- Had the train code reviewed. Fixed an overfilled warehouse that made a save unreadable, a lost place when editing a route that visits a town twice, and a free reset of the pay clock.

## Current state

This section is from an earlier point. See [the note of December 25](handoff-2026-12-25-playtest-and-clarity-claude.md) for the current state and next steps.

- `npm test` passed 192 of 192 at version 13. New tests are in `test/review.mjs`, `test/books.mjs`, `test/pay.mjs`, `test/costs.mjs`, `test/services.mjs`, `test/priority.mjs` and `test/stations.mjs`. A fuzz run of 30,000 random moves found no state that fails to reload. `npm run build` succeeds.
- The survey, Markets and save fixes were also checked in headless Chrome on Cedar Bend, with a coach running. A version 4 save was opened there, converted, run into 1873 and reloaded. A version 5 save was later run to 1877, where an engine was replaced and a train retired. In version 7 a mixed train, a converted version 6 save and a three-stop route were run there too, and version 8 was run past the end of its first fiscal period. The game was not otherwise playtested.
- This work is on the branch `calendar-and-books`, not merged or pushed.

## What worked, what didn't

- The manual PDF is a scan. OCR text was good enough to check rules and prices.
- The open-source remake bluddy/rails has a detailed revenue formula. It has not been checked against the DOS program.
- The owner supplied the Digital Antiquarian article. It warns that passengers and mail alone were the best strategy in the original, which the agreed pay change could repeat.
- GameFAQs and VOGONS refused automated access.

## Decisions by the owner

- Pay will move toward the original: mail most sensitive to speed and distance, passengers next, bulk close to a flat fee.
- Milestone 1 is split as `docs/research.md` recommends.
- Passengers are part of the work at every stage.
- Nobody has played the game, so older saves do not need to work.
- Opening prices should suit 1872.
- The game should be authentic. Prefer the original's rules, with our own names, art and values.

## Next steps

1. Improve the details of what is built. On 2026-12-25 the owner chose this over larger maps, which are on hold.

## Open questions for the owner

- Does 5 seconds per month feel right in play? See `docs/research.md`.
- Can someone open the VOGONS thread linked in `docs/research.md` in a browser?

## Files

- Created: `src/bridges.ts`, `test/bridges.mjs`, `test/places.mjs`, `test/collisions.mjs`, `test/removal.mjs`, `test/growth.mjs`, `src/growth.ts`, `src/grades.ts`, `test/grades.mjs`, `src/career.ts`, `src/CareerScore.vue`, `src/PeriodReport.vue`, `test/career.mjs`, `test/report.mjs`, `test/mail.mjs`, `src/trains.ts`, `src/legacy.ts`, `src/RouteEditor.vue`, `test/services.mjs`, `test/fixtures/iron-valley-v7.json`, `src/books.ts`, `src/pay.ts`, `src/engines.ts`, `scripts/century.mjs`, `test/pay.mjs`, `test/costs.mjs`, `test/fixtures/iron-valley-v6.json`, `test/books.mjs`, `test/support/legacy.mjs`, `test/fixtures/iron-valley-v5.json`, `AGENT.md`, `AGENTS.md`, `CLAUDE.md`, `docs/research.md`, `test/review.mjs`, this note
- Modified: `README.md`, `docs/README.md`, `docs/architecture.md`, `docs/design.md`, `docs/saves.md`, `src/App.vue`, `src/map.ts`, `src/scenarios.ts`, `src/sim.ts`, other files in `docs/`, `test/` and `scripts/`
