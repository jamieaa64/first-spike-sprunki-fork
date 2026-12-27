# Handoff: a yearly supply of cargo

The owner stopped playing because there was too much to carry. This change makes cargo something to look for.

## What changed

- `src/supply.ts` gives each place carloads a year, wastes what waits each month and records what was carried.
- Riders wait in one pile at each station and board any train.
- Farms, camps and mines of one kind lie in fields on the large maps (`field()` in `src/resources.ts`).
- Post offices, cold stores, livestock pens and goods warehouses keep cargo from wasting away.
- `src/Supply.vue` is the gauge in Markets. Build lists the yearly supply before a station is built.
- The save version is 45.

## Judging it

The money tests with scripted players did not notice the flood of traffic, and the owner does not accept them as a measure of a good game. Staying solvent should take strategy, so careless building should go broke. Ask for impressions from play before tuning further. See `docs/balance.md`.

## Next

1. A choice between a basic economy, where a station at a moderate city buys everything, and a complex one.
2. Local trains that stop at every station on their line, and Express trains that do not.
