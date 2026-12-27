# Handoff: Local, Through, Express and Limited trains

The owner remembers running one line end to end and having to change every schedule whenever a new city joined it. A Local now does that by itself. The first version had two types. The owner then asked for the manual's four. See [the rules](../docs/operations.md#train-types).

## What changed

- A train has `type` and `via`. Its list of stops and `at` mean what they did. `via` is the station on the way that it is at or last left.
- `trainTypes` in `src/trains.ts` gives the smallest station each type calls at on the way.
- `callsOn()` in `src/sim/schedules.ts` gives every stop on a lap. `itinerary()` adds where a train is on it. Destinations, forecasts and plans all work on that list.
- It is worked out from the track each time, so new stations and new track need no update.
- In the simulation, the type is `limited` when left out. The interface plans passengers and mail as Locals and freight as Limiteds.
- The save version is 49.

## Limits

- **What to ship** still quotes a direct trip. If there are stations between, the plan of a Local shows a lower fare to the first of them.
- Nobody has played with it yet. `callTime`, three seconds at each extra station, is a guess.

## Next

India, after showing the owner the open questions. The research is on two unpushed branches, `india-research-map` and `india-research-engines`.
