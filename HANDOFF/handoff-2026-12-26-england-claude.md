# England

**Date:** 2026-12-26
**Author:** Claude

## Done

- Added the England map: England, Wales and southern Scotland, 256 × 192 squares of 2.35 miles, 109 towns, start in 1828, money in pounds. See [operations.md](../docs/operations.md#england).
- Added harbors, hop gardens, breweries, sheep farms, salt mines, chemical works and glass works, with hops, beer and chemicals. England also has its own coal mine, steel mill, factory, textile mill and automobile plant, so that no town there asks for timber or grain.
- Added thirteen British engines. The steam engines have their own drawings in `src/BritishSteam.vue`, so the American drawings are unchanged. See [research.md](../docs/research.md#british-locomotives).
- `scripts/britain.mjs` holds the towns. `scripts/region.mjs` can now take a finer coast, more rivers, one-minute heights, its own height step and its own town positions. Both USA maps come out unchanged.

## Balance

An automatic player, run for 40 years on three seeds, finished worth about 368,000, 357,000 and 167,000 on England at first, against 111,000, 160,000 and 103,000 on Eastern USA. With British engine prices trebled it finished at about 219,000, 170,000 and 127,000. That is still above America, and rivals on England end much richer than the player. Cutting town sizes changed little, since trains were already full. No person has played it.

## Shared changes

- A scenario can have `townBuys` (what towns buy beside the town goods) and `mainland` (no industries on land the towns cannot reach).
- An industry can have `exports`, which it buys even with no town in reach.
- "Who makes what" no longer prints an empty "Its town buys".
- New cargo means stored markets changed, so the save version is 34.

## Downloads for making the region again

Put these beside the Natural Earth files that `region.mjs` names: `ne_10m_land.json` and `ne_10m_rivers_europe.json` from Natural Earth, and `elev-britain.csv`, from NOAA's ERDDAP server: dataset `etopo180.csv0`, latitude 49 to 57 and longitude -11 to 7, every point. `region.mjs` still reads `1790-2010_MASTER.csv`, which may be empty for England.

## Not done or unsure

- 508 of the 787 population figures are estimates from general knowledge, and 38 towns have no checked figure. Check them before relying on them.
- The founding years of Middlesbrough, Crewe and Barrow, and the arrival years of salt, chemicals and automobiles, are unchecked.
- The rivals keep their American names.
- Prices, speeds and drag of the British engines are not playtested.
- A height step of 100 meters leaves few mountain squares. The Pennines are hills.

## Merged later the same day

- England and Central Europe are both on `england-and-europe`. The save version is 38.
- England uses the shared coal mine, steel mill, factory, textile mill and automobile plant again. On a map with its own industries, `src/sim/coverage.ts` hides what towns would buy but the map never makes. So the separate English copies went.
- Its sheep farm is `flock` and its chemical works `chemplant`, because Europe's make other goods.
- British engine prices are back to those of the American engines beside them. Central Europe and Western USA earn more than England does without the threefold price.
- England has first years of 1828, 1870, 1900 and 1930, and rivals of its own.
