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

## Current state

- `npm test` passes 30 of 30, including new cases in `test/review.mjs`. `npm run build` succeeds.
- The survey, Markets and save fixes were also checked in headless Chrome on Cedar Bend, with a coach running. The game was not otherwise playtested.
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

## Next steps

1. Persistent IDs, the calendar and dated cash entries, following `docs/modernization.md`. Give trains, track and stations an owner at the same time.
2. Pay by elapsed time and era, for mail, passengers and freight together.

## Open questions for the owner

- Which pay class do lumber and furniture belong to, and what values should each class use?
- Is 5 seconds per month the right calendar pace to playtest first? See `docs/research.md`.
- Can someone open the VOGONS thread linked in `docs/research.md` in a browser?

## Files

- Created: `AGENT.md`, `AGENTS.md`, `CLAUDE.md`, `docs/research.md`, `test/review.mjs`, this note
- Modified: `README.md`, `docs/README.md`, `docs/architecture.md`, `docs/design.md`, `docs/saves.md`, `src/App.vue`, `src/sim.ts`
