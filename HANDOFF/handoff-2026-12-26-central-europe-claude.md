# Central Europe

**Date:** 2026-12-26
**Author:** Claude
**Branch:** europe-map

## Done

- Added the Central Europe map: 256 × 192 squares, 109 cities, start in 1900, three rivals, money in pounds. See [operations.md](../docs/operations.md#central-europe).
- Added wool, grapes, wine, nitrates, fertilizer and armaments, with their works and harbors.
- Added thirteen continental engines, each with its own drawing, ending with the TGV Sud-Est. See [research.md](../docs/research.md#central-europe).
- Raised the save version to 34. The England branch may raise it too; keep the higher number when merging.
- Checked the map, the engine drawings and a moving TGV in headless Chrome.

## Changes to shared code

- `scripts/region.mjs`: a region may set `ninePeople` (the size of city that rates 9) and `aka` (another spelling in Natural Earth).
- A scenario may set `companies` for its own rivals.
- Where a scenario sets `common`, industries are dealt only on land joined to its first city. This also applies to any other map that sets `common`.
- Towns buy wine and armaments only on maps that make them.
- The locomotive guide labels electric engines, and its short-or-long example uses engines the map sells.

## Liberties and omissions

- The TGV is sold from 1978, before the first production set of 1980.
- Only one SNCF 242 A 1 was built.
- British engines are left to a map of England.
- Electric engines need no wires. World wars, forts and power plants are left out.

## Not done

- Some city figures are estimates, marked `*` in `scripts/europe.mjs`.
- Engine years were checked in search results only, and paint was not checked at all.
- Prices and pay are not playtested by a person.
- Main has moved (`since` in city histories, `starts` in scenarios). This branch has not been merged or rebased.

## Making the region again

The downloads are not in the repository. The first lines of `scripts/region.mjs` name them. Heights are NOAA ERDDAP `etopo180`, latitude 41 to 59 and longitude -12 to 30, every second point, saved as `etopo-europe.csv` without its two header lines. Then run `node scripts/region.mjs <downloads> europe`.
