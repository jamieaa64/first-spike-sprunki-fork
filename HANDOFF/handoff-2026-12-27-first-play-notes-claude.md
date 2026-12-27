# Handoff: changes from the owner's first long play

The owner played the new version, said it is much closer to what they remember, and asked for these. The rules are in the [operating guide](../docs/operations.md).

## What changed

- **Any car on any train.** `planError()` no longer refuses a car without work. `idleCars()` in `src/sim/schedules.ts` says why one would run empty, for the route, the train's page and the train list.
- **The map** shows freight under a name only while the player has picked that freight.
- **Stations.** `src/Loads.vue` draws a box for each carload, in the list and on a station's page. The page has **Supplies** and **Buys**, and says what a works makes from what.
- **Second track by the square.** It is drawn like the first, over track that is there. `doubleQuote()` and `doubleAlong()` in `src/sim/track.ts` take a line of squares. `doubleTrack()` still doubles a block, for the Signals tab.
- **Signals where two tracks become one.** `narrows()` in `src/sim/signals.ts` finds them from the track, so nothing new is stored. `settle()` frees a train whose signal is gone.
- **New locomotives** stay in a yellow notice until the player looks or says not now. The list is worked out in `src/App.vue` and not saved, so a reload shows those of this year and the last again. The scene now plays for nine seconds, with a whistle, and stays over the game on the Build tab. A version that stopped the game until answered was published and withdrawn the same day as too intrusive.

## Watch

A short piece of second track gives signals and a passing place for less than a tower costs. If towers become pointless, look at that first.

## Next

India is approved and on hold. See the [last handoff](handoff-2026-12-26-train-types-claude.md).
