# Handoff: slower trains

The owner said the trains appear to be too fast. They were. On December 25 the calendar was slowed from 5 to 20 seconds a month and the trains were not, so a 40 mph engine crossed 240 level squares in a year against about 85 in the remake (R).

## What changed

- `squareSeconds` in `src/engines.ts` is the one number: three seconds a square at 40 mph, or 80 squares a year. `travelSeconds`, pay and the mph on screen all use it.
- Pay for a trip at a given speed in mph is as before. The year, supply and upkeep are as before.
- The three small maps have the same pace in squares. They do not slow to a quarter, though their squares stand for four.
- Tests, the guide's worked examples, the atlas and the balance measurements follow the new pace.

## Rate wars

A rival's service was set when towns sent far more than they do now, so a war could hardly be won. The rival is now credited with what goes to waste at the player's station, as in R, plus a little of its own.

## Next

1. Local and Express trains. Done, see [the next handoff](handoff-2026-12-26-local-express-claude.md).
2. India, after showing the owner the open questions.
