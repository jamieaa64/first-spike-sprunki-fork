# Handoff: the original's money on every map

The owner asked for the original's amounts everywhere, with no inflation: "the rules should be the same everywhere". Until now the game had its own prices, which followed a consumer price index for a few days.

## What changed

- Prices, pay, upkeep, supply, waste, priority fees, shares and bonds follow the manual and the remake (R). `docs/research.md#money-over-time` lists the sources and the differences.
- Every map opens with 1,000,000, half of it a bond.
- `src/prices.ts` and `dollar` in the state are gone. The save version is 47.
- `span` and `firstYear` in `src/sim/land.ts` feed pay and track costs. A square of the three small maps stands for four of the original's.
- Mountains no longer cost more to build on. They only slow trains.
- A bridge is priced by the segment, two to a crossing, so a crossing costs what the manual says.
- The guide, research, balance, testing and saves pages were rewritten to match. Measurements from before are marked as old.

## Judging it

`docs/balance.md` has the share of careless lines that lose money. That is a rough check, not proof of a good game. Ask the owner how it plays. South Africa is the hardest map, and the maps need not be equal.

## Known differences

- Cars are free, at the owner's wish. R charges $5,000 each.
- Our trains make about five times as many trips a year as R's, so supply is the limit.
- Diesel engines age as fast as steam engines. In R they age half as fast.
- The pressure from bond interest, rivals and stockholders follows R's amounts but has not been compared in play.

## Next

1. Local trains that stop at every station on their line, and Express trains that do not.
2. India, whose research is on two unpushed branches. Show the owner the open questions first.
