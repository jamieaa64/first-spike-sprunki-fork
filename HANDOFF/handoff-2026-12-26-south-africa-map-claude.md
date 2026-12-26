# South Africa map

**Date:** 2026-12-26
**Author:** Claude
**Branch:** africa-map

## Done

- Added the South Africa map: 256 × 192 squares of 4.75 miles, 117 cities, first years 1870, 1886, 1925 and 1975, with Lesotho, Eswatini and the nearby towns of Namibia, Botswana and Mozambique. See [operations.md](../docs/operations.md#south-africa).
- `scripts/region.mjs` can now draw land south of the equator. The sums moved to `scripts/projection.mjs`. The files of the five other regions come out byte for byte the same.
- Added cane, sugar and diamonds, and gold, diamond and ore mines, sugar farms, sugar mills, jam factories, flour mills, wagon works, diamond works, coal fuel plants and an export harbor. There are no oil wells.
- Added `homes` to scenarios. It keeps a kind of industry near listed towns, so gold comes with Johannesburg and sugar stays near Durban. Maps without `homes` are dealt as before.
- Added `newCurrency` to scenarios: pounds before 1961, rand for a game from 1975.
- Added three rivals, news, two local tales, and quiet years (1899 to 1902, 1914 to 1918, 1939 to 1945, 1960 and 1976).
- Rewrote `docs/data/south-africa-cities.csv` with 893 figures: 596 counted, 18 for other bounds and 279 estimated. See [research.md](../docs/research.md#south-african-city-figures).
- Tests are in `test/south-africa.mjs`. The whole suite, the type check and the build pass.

## To do when merging

- **Engines.** `src/scenarios.ts` has one comment marked `MERGE` in the `southAfrica` scenario. The line under it says `stock: 'britain'`. Change it to `stock: 'africa'` once `src/engines.ts` has that list. Some engine has to be on sale in 1870.
- Then change "For now its shops sell the British engines" in the operating guide, and measure [the first lines](../docs/balance.md#first-lines-in-south-africa) again.
- The save version is 44, because the new cargo is stored in every market.

## Downloads for making the region again

Beside the Natural Earth files that `region.mjs` names: `ne_10m_land.json`, and `etopo-africa.csv` from NOAA's ERDDAP server (`etopo180.csv0`, latitude −37 to −20, longitude 12 to 38).

## Choices

- Each city has one name, the one it had for most of the years covered. Names do not change during a game.
- Dry rivers and salt pans are left out, because the game would make them walls of water.
- The opening cash is 12,000 in 1870. Nothing was tuned to match another map.

## Not done or unsure

- 43 of the 117 cities have no count up to 1970, only estimates.
- populstat.info, a source for 288 figures, states no licence. Only figures were taken, and they were not checked against the printed census.
- The courses of the Great Fish, Breede, Mzimvubu, Lepelle and Komati were laid by hand.
- Most arrival years of industries are from general knowledge.
- One web search for each set of rival names found no match. That is not proof.
- No automatic player has run the map for forty years.
- In a browser only the opening screen of 1870 was looked at, in headless Chrome. Nobody has played the map.
- Ideas for later are under [not built](../docs/research-south-africa.md#not-built).

Last updated: 2026-12-26 by Claude
