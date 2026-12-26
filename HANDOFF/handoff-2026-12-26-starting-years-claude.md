# Starting years, 2026-12-26

## Current behavior

- Eastern USA can begin in 1830, 1870, 1900 or 1930, and Western USA in 1866, 1890 or 1920. The choice is beside New game. Small maps keep 1872.
- `starts` in a scenario lists the years. `startingIn(scenario, year)` in `src/scenarios.ts` returns the map for that year, with city sizes from history and opening cash moved by the price index. Industries and engines already followed the year.
- A save stores `start`. The app reads it before it builds the map. A new game in another year writes the new save and reloads the page, because the whole simulation is made for one year.
- `history.since` is the year a city's sizes begin. A new region passes it to `settlements(cities, since)`.

## Checked

- `npm test`: 352 pass, before the documentation changes. The new test opens every first year three times, checks cities and industries, and pays for a first line and train.
- In a browser: a 1930 game, reopening it without a year in the address, and Iron Valley without the choice.
- Not checked: how a later start plays over a whole career.

## Next

- England and Europe are being built on their own branches from the commit before this one. When they are merged, give them `starts` (planned: England 1828, 1870, 1900, 1930; Europe 1900, 1925, 1950) and `since`.
- Then add harbors, river landings and power plants to the two USA maps, and run the long money test on every map and first year.
- Opening money: the original's sources give the same sum for every world. See `docs/research.md`.
