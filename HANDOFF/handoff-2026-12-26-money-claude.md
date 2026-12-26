# Money over time

**Date:** 2026-12-26
**Author:** Claude

## Done

- Prices, upkeep, pay, priority fees and rivals' money now follow a consumer price index, with 1872 as one. See [operations.md](../docs/operations.md#what-a-dollar-buys) and `src/prices.ts`. Cash and bonds stay plain dollars.
- Pay no longer falls by the calendar, and starts at a third of its old level. A first timber line repays its cost in about two years on most maps.
- The retirement score counts in 1872 dollars.
- Opening cash is $8,900 on Eastern USA and $12,200 on Western USA. The other maps are unchanged.
- New industries on a fresh map favor a first line that pays in its direction, so Western USA no longer opens with a poor north–south one.
- Ran an automatic player for 40 years on every map, with old and new prices. See [balance.md](../docs/balance.md#forty-years-on-each-map).
- Repaired `scripts/compare-services.mjs`, which chose engines that were not for sale.
- Raised the save version to 32.

## Owner's decisions

- A dollar should be worth in the game what it bought in each year, on every map. This departs from the original on purpose. See [research.md](../docs/research.md#money-over-time).
- The caps of 32 trains and 32 stations should be much higher or gone, at least on continents.
- The screens need a redesign for railways with hundreds of trains.

## Not done

- **Caps and train list.** Done afterwards, see [the next handoff](handoff-2026-12-26-large-railways-claude.md). What follows is how it stood. Still 32 and 32. `clear` in `src/sim/signals.ts` looks through every train for each waiting one. Counting the trains in each block once per second instead cut a game second with 300 trains and 258 stations from 45 ms to 1.4 ms in a trial copy, with an identical result. With 2,000 trains it took 2.8 ms. Drawing that many trains in a browser is untested.
- **Screens.** Proposed: a compact train list with search, sorting and filters, trains grouped by route with orders for the group, a list of trains that need attention, the same kind of list for stations, and a zoomed-out map that shows busy lines instead of every train.
- England and Central Europe.
- Nobody has played with these prices. A line first opened in 1930 takes five to eight years to repay itself, which may be too slow.
