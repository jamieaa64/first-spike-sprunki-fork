# Restaurants and hotels, 2026-12-26

## Current behavior

- A station with a town in reach can have a restaurant and a hotel, bought under Markets. Each arriving rider spends $1 at the first and $2 at the second, in 1872 dollars. See [the guide](../docs/operations.md#restaurants-and-hotels).
- `amenities` in `src/stations.ts` holds prices and sums. `buildAmenity` is in `src/sim/stations.ts`, and `deliver` in `src/sim/trains.ts` pays.
- The books have a new account, `lodging`, which counts as receipts. The save format is 36.

## Checked

- `npm test`: 358 pass, three of them new in `test/hotels.mjs`. The build passes.
- In a browser: buying a restaurant, its note on the station, and the line in the books.
- In a run on Iron Valley, a hotel at the end of a one-train line took $504 in 1872, so it pays for its $1,600 in about three years. It has not been tried over a long career or on a large map.

## Next

- Merge England and Europe, with the order in [the series notes](../docs/series.md).
- Ferries, which the owner would like.
