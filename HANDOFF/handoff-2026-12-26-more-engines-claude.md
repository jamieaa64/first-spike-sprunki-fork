# More engines, harbors and power plants

**Date:** 2026-12-26
**Author:** Claude

## Done

- Added the Shay, GG1, Mallet (the Challenger) and Big Boy to the USA maps, the Rocket and Deltic to England, and the Eurostar to Central Europe. Their years are sourced in [research.md](../docs/research.md#locomotives).
- Each has its own drawing. `Locomotive.vue` has new shapes `gg1` and `bonnet`, a `geared` body, and `sets` for engines with two groups of driving wheels. The Rocket is drawn by `BritishSteam.vue`.
- [operations.md](../docs/operations.md#engines) now has a table for England too.
- Added harbors, river landings and power plants to both USA maps. An industry can now have no `output`, and `exports` became `takes`: what it buys even with no town in reach. `isWorks` in `src/resources.ts` says which kinds stand in towns.
- Hills cost much less time, close to the original's own figures. See heights and grades in [research.md](../docs/research.md).
- Added ferries. Lay track over open water and it becomes a ferry: `isFerry` in `src/sim/land.ts`, the speed in `src/engines.ts`. The save version is 39.

## Unsure

- Prices, drag and last years are ours. The long test ends too early to try the latest ones.
- The paint follows general knowledge and was not checked.

## Next

- The long money test is done, see [balance.md](../docs/balance.md#forty-years-on-each-map). No prices changed.
- Ideas for what comes next are in [series.md](../docs/series.md). The owner has not chosen yet.
