# Splitting App.vue, ports and a surprise, 2026-12-28

## What was done

**The interface was divided.** `src/App.vue` had grown to 3,426 lines and held nearly all of the interface. The owner asked for it to be split with Sonnet subagents, with no change to the screen. It went in five parts, each its own commit: the header, building, trains and stations, what comes up over the map, and saving with the clock. The [walkthrough](../docs/walkthrough.md#how-the-interface-is-divided) lists the parts and how they talk.

**Harbors and river landings are fixed.** They stand at real port cities, listed in `src/maps/ports.ts`, and never move or close. Central Europe, India and Australia gained river landings. That is our addition to the original.

**A surprise.** Some trains in the West die of dysentery, with a picture from the owner. See [Surprises](../docs/operations.md#surprises).

**A fault was fixed.** New game on the map in play said that a good save was unreadable, and left a copy of it in the browser each time.

## How the split was checked

A script outside the project played the real game in a muted browser through 59 steps, before and after each part, and compared the page, the focus and the saved railway. It is not kept in the project. `npm test` and `npm run build` ran for each part. The build does not check types in `.vue` files, so `vue-tsc` was run beside it, from outside the project. It finds no faults. Adding it to the project would catch such faults early, and is for the owner to decide.

## Open questions

- How to credit Astra in `CREDITS.md`. The project does not mention it, so nothing was written.
