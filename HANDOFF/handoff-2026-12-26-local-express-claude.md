# Handoff: Local and Express trains

The owner remembers running one line end to end and having to change every schedule whenever a new city joined it. A Local now does that by itself. See [the rules](../docs/operations.md#local-and-express).

## What changed

- A train has `local` and `via`. Its list of stops and `at` mean what they did. `via` is the station on the way that a Local is at or last left.
- `callsOn()` in `src/sim/schedules.ts` gives every stop on a lap. `itinerary()` adds where a train is on it. Destinations, forecasts and plans all work on that list, for Expresses too.
- It is worked out from the track each time, so new stations and new track need no update.
- In the simulation, `local` is false when left out. The interface plans passengers and mail as Locals and freight as Expresses.
- The save version is 48.

## Limits

- **What to ship** still quotes a direct trip. If there are stations between, the plan of a Local shows a lower fare to the first of them.
- The original's other two types, which skip only small stations, are left out. They would be a filter in `callsOn()`.
- Nobody has played with it yet. `callTime`, three seconds at each station, is a guess.

## Next

India, after showing the owner the open questions. The research is on two unpushed branches, `india-research-map` and `india-research-engines`.
