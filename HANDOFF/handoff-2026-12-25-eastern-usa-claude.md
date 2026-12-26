# Eastern USA, settlement and early engines

Follows [track, stations and shuffled industries](handoff-2026-12-25-track-stations-and-shuffle-claude.md). Continued in [First Spike](handoff-2026-12-25-first-spike-claude.md), which has the current state.

## Current state

- Work happens on `main`. The game opens on Eastern USA, 256 × 192 squares, in January 1830.
- The owner is playtesting and sends feedback as they go. No known blockers.

## What changed

- **Region.** Real coasts, rivers, heights and cities, written by `scripts/region.mjs`. See [a region](../docs/scenarios.md#a-region).
- **Settlement.** 91 cities exist in 1830 and 18 are founded in their historical year. Each follows its census size, and paid deliveries can take it further. See [Eastern USA](../docs/operations.md#eastern-usa).
- **Rivals.** Up to three on this map. They build more slowly there, and a route's income has a limit on every map.
- **Speed.** The map draws in pieces, rival searches are bounded, and track routes share one graph.
- **Engines.** Eighteen real American types from 1830 to 1967 replace the invented ones, in our own drawings. The owner asked for this. See [the dates and sources](../docs/research.md#locomotives).
- **Railroad name.** It comes from the first two places served, and the player can change it at the top of the page.
- **Smaller files.** `src/sim.ts` is now the clock and seventeen parts in `src/sim/`, each using only earlier parts. No rule changed. See [how the simulation is divided](../docs/walkthrough.md#how-the-simulation-is-divided).
- **Docs.** A [code walkthrough](../docs/walkthrough.md).

## What worked, what didn't

- Vue's reactive state is slow to read. Loops over all pairs of places stopped the page for seconds until they were cached or read through `toRaw`.
- In a test, an idle company loses its president after ten years and the clock stops. Hold half the shares in the treasury for long runs.

## Checks

All 312 tests and the build pass, and `vue-tsc` finds no errors. In headless Chrome a railway of 30 trains ran at about 60 frames a second at 5×. Scripted careers ran from 1830 to 1870. Nobody has played a full career by hand.

## Open

- Western USA, England and Europe come next, in the same way. Great Divide goes once the owner is happy with Eastern USA.
- The game is now First Spike, chosen by the owner. Iron Valley stays as the small map's name. The local folder is still `iron-valley`. Claude Code's memory is tied to the folder's path, so copy it when renaming.
- England and Europe need their own engines.
- Regions still use the same five goods as the small maps.
- Founding years for Milwaukee, Scranton, Lansing and Roanoke, and early Canadian sizes, need a source.
