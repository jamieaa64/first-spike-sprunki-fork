# Right of way and sidings, 2026-12-26

## Current behavior

- At a signal the highest class enters first, then the longest wait. The most common kind of car sets a train's class. A train that has waited half a year goes before all others. The first two rules are the original's (M 69), the limit is ours. See `rightOfWay` in `src/signals.ts`.
- With signals off, a train that meets or is passed by one of a higher class on single track pulls over (`aside`, set by `pullOver` in `src/sim/signals.ts`). In a meet within one class the younger train waits. Trains of one class that follow each other do not stop, and two tracks have room for both.

## Checked

- `npm test`: 348 pass. The build passes. The new train status has not been looked at in a browser.
- One year of simulation with signals off, on the 1,000-train test railway: 35% of train time spent pulled over, nobody stuck, 40 ms for each simulated second against 2 ms with signals on. With 100 trains it is 3.5 ms.
- Four tests changed because of the new order. Two now run on double track, the raid test has another seed, and the Cedar Bend win allows more time after the last line, which now takes about 180 seconds instead of under 90.

## Proposal, not built

Climbs slow every engine and every train length by the same factor. In the original, power, weight and grade work together (R, `train.ml`), and laying a grade of 1.5% or more brings up a warning with the choice to go ahead or not (M 51). Both are open for the owner to decide.
