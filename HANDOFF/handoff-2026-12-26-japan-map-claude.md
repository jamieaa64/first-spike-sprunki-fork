# Japan map

**Date:** 2026-12-26
**Author:** Claude
**Branch:** japan-map

## Done

- Added the Japan map: four islands, 256 × 192 squares of 4.35 miles, 109 cities, first years 1872, 1910, 1930 and 1955, money in yen. See [operations.md](../docs/operations.md#japan).
- The map is turned by 15 degrees. North up would have needed about 5.5 miles a square.
- Added rice, sake, cocoons, silk, tea and fish, with their works, and harbors, shipyards, oil terminals and electronics works.
- Added three rivals, a few newspaper lines, and years without jokes (1937 to 1945, and 1954).
- Replaced most of the missing city figures with census ones. See [research.md](../docs/research.md#japanese-city-figures).
- Tests are in `test/japan.mjs`: the four islands, ferries over the three straits, every chain, and all four first years.

## To do when merging

- **Engines.** `src/scenarios.ts` has one line marked `MERGE` in the `japan` scenario. It says `stock: 'britain'`. Change it to `stock: 'japan'` once `src/engines.ts` has that list. Some engine has to be on sale in 1872.
- Then add the engines to the operating guide, change "For now its shops sell the British engines" there, and measure the first lines in [balance.md](../docs/balance.md#first-lines-in-japan) again.
- The save version is 43, because the new cargo is stored in every market.

## Changes to shared code

- `scripts/region.mjs`: `rotate`, `islands`, `straits`, `courses`, `lakes` and `decades`. The other four maps come out byte for byte the same.
- `src/sim/land.ts`: `mainland` now means land joined to any town, not to the first one. The other maps have one mainland, so nothing changes there.
- `src/sim/industries.ts`: a new layout is dealt again until every kind due by the first year is on it. This holds on every map, so some seeds of the other regions give another layout.
- `src/market.ts` and `src/resources.ts`: an industry can have `city`, which puts it in a city that has the right land.

## Downloads for making the region again

Beside the Natural Earth files that `region.mjs` names: `ne_10m_land.json`, and `etopo-japan.csv` from NOAA's ERDDAP server (`etopo180.csv0`, latitude 30 to 46.5, longitude 128 to 147). `region.mjs` still reads `1790-2010_MASTER.csv`, though Japan does not use it.

## Not done or unsure

- 58 city figures are estimates, and 112 count later and larger bounds.
- The river courses and Lake Biwa were laid by hand from general knowledge.
- Most arrival years of industries, and the months of some headlines, are from general knowledge.
- The names of the rivals and their presidents were not checked against real ones.
- Dealing out a new game's industries takes about 0.2 seconds on average from 1910, and once took over a second.
- A line that is only a ferry earns little or loses money. That is how ferries work on every map.
- No automatic player has run Japan for forty years.
- In a browser only the opening screen was looked at, in headless Chrome. Nobody has played the map.
