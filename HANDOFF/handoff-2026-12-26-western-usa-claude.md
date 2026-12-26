# Western USA

**Date:** 2026-12-26
**Author:** Claude

## Done

- Added the Western USA map: 256 × 192 squares, 110 cities, start in 1866. See [operations.md](../docs/operations.md#western-usa).
- `scripts/region.mjs` now makes any region listed in `scripts/regions.mjs`. Eastern USA comes out unchanged.
- Added ore mines, smelters and orchards, with ore, metal and fruit. Only Western USA has them.
- `later` in a scenario now gives a year for each industry, so maps can differ. Kinds due by a region's first year are there from the start.
- Some raw producers keep to high or low ground on regions.
- Added the original's western rules in `frontier`: pay by direction, cheaper bonds and a $10,000 bonus for joining the Mississippi and the Pacific. Raised the save version to 31.
- Looked at the whole map and the Rockies in headless Chrome.

## Owner's decisions

- Other maps come next. They need not change the gameplay.
- Western USA should have the original's western rules.
- Ask before looking anywhere on the Mac outside the project.

## Not done

- England and Central Europe.
- Money over time. The owner finds the opening too easy and wants prices to follow what a dollar really bought. Costs are now the same in every year, while the pay for a carload of coal over eight squares falls from $577 in 1830 to $134 in 1930, each with the engine that repays soonest. With that engine, such a line repays its cost in about eight months in 1830 and almost two years in 1930. The Minneapolis Fed publishes a [consumer price index from 1800](https://www.minneapolisfed.org/about-us/monetary-policy/inflation-calculator/consumer-price-index-1800-).
- Founding years and arrival years are from general knowledge and unchecked. Prices and pay are not playtested.
- The ore, bullion and fruit cars have not been looked at.

## Making a region again

The downloads are not in the repository. The first lines of `region.mjs` name them. NOAA's ERDDAP server gives the heights as CSV: dataset `etopo180`, every second point, with its two header lines removed.
