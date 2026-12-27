# Handoff: changes from the owner's first long play

The owner played the new version, said it is much closer to what they remember, and asked for these. The rules are in the [operating guide](../docs/operations.md).

## What changed

- **Any car on any train.** `planError()` no longer refuses a car without work. `idleCars()` in `src/sim/schedules.ts` says why one would run empty, for the route, the train's page and the train list.
- **The map** shows freight under a name only while the player has picked that freight.
- **Stations.** `src/Loads.vue` draws a box for each carload, in the list and on a station's page. The page has **Supplies** and **Buys**, and says what a works makes from what.
- **Second track by the square.** It is drawn like the first, over track that is there. `doubleQuote()` and `doubleAlong()` in `src/sim/track.ts` take a line of squares. `doubleTrack()` still doubles a block, for the Signals tab.
- **Signals where two tracks become one.** `narrows()` in `src/sim/signals.ts` finds them from the track, so nothing new is stored. `settle()` frees a train whose signal is gone.
- **New locomotives** stay in a yellow notice until the player looks or says not now. The list is worked out in `src/App.vue` and not saved, so a reload shows those of this year and the last again. The scene now plays for nine seconds, with a whistle, and stays over the game on the Build tab. A version that stopped the game until answered was published and withdrawn the same day as too intrusive.

- **Mountains** cost no more to build on, on any map. The square readout still named a surcharge from the older prices. It now says that mountains slow trains.

## State

Everything above is on `main` at `684b90f` and live. All 478 checks pass and nothing is half done. Nothing stored has changed, so the version is still 49.

Tried in a browser at desktop and phone sizes: timber in and lumber out on one train, a second track drawn and built up to a trestle, the station lists, and the new locomotive scene. Not tried: a new locomotive arriving while a line is half drawn (B61 in [testing](../docs/testing.md)).

If the computer is busy, some of the longer test files can take over a minute. Run them again alone before looking for a fault.

## Watch

- The owner is playing Eastern USA and sends notes as they go. They found the version that stopped the game too intrusive, so keep notices quiet but lasting.
- The owner usually starts with signals off. Trains then pass each other only where there are two tracks. A year with signals off earns no difficulty points.
- A short piece of second track gives signals and a passing place for less than a tower costs. If towers become pointless, look at that first.

## Next

1. Wait for the owner's next notes from play.
2. India is approved and on hold. Start only when the owner says so. Decided: older city names (Bombay, Calcutta, Madras), one map with today's Pakistan and Bangladesh and no borders to cross, 1947 and 1971 in the news only, and a first start in 1856. The research is on two local branches that are not pushed: `india-research-map` and `india-research-engines`. Every town needs a size for 1856, or `scripts/region.mjs` makes it a village. South America (`ec8d5b2`, engines `eb7611f` and `c0dcbb0`) is the pattern to follow. See also the [last handoff](handoff-2026-12-26-train-types-claude.md).
3. Offer to remove the finished local branches and worktrees: `economy-choice`, `newspapers`, `rails-numbers`, `supply`, `south-america-research-engines` and `south-america-research-map`. Keep the two for India.
