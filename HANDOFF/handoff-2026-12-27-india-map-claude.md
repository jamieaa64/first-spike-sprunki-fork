# Handoff: the India map

## Attempted and outcome

Built the "India" map on branch `india-research-map`, following [the research](../docs/research-india.md) and the owner's decisions. It holds the subcontinent without Ceylon at 10 miles a square, and is playable from 1856, 1881, 1911 and 1951. Not merged or pushed.

## What worked and what did not

- The research's frame settings worked. All towns found room, the close pairs too. Chandigarh was added, 122 towns in all.
- Uneven height steps give a climb of about 2 percent from Bombay, flat plains and a buildable delta.
- The top corners reach past the downloaded heights. `sides` is new in `scripts/region.mjs` for that.
- The first draft left the Deccan with little but logging camps, because cotton farms kept to low ground and grain farms to their home towns. Cotton now stands on any ground here and farms have no home towns.
- The 1856 sizes are estimates, except Bombay's. The guesses for 1872 to 1891 were not replaced: the figures were not easy to find.

## Current state

The full test set, `npx vue-tsc --noEmit` and `npm run build` passed. A scripted railway at each first year ran for 40 years with friendly rivals: every train earned and saves restored. With cutthroat rivals and no management the player loses stations and trains, as expected. The map opened in headless Chrome at 1280 and 375 wide without page errors. Nothing was played by hand or judged for balance.

After the engines are merged, change in `src/scenarios.ts`, in the `india` scenario:

```ts
  // MERGE: change to the Indian engines when they are joined.
  stock: 'britain',
```

Then update the engine sentences in `docs/operations.md`, `docs/research-india.md` and `docs/series.md`, the locomotive sentence in `README.md`, check the region name list in `src/App.vue`, and check that the engine taken in `test/india.mjs` still pulls the trial loads.

## Open questions

- Sugar mills arrive in 1881 and not in 1932, and oil wells in 1901 and not 1889, so that nothing is grown or drilled without a buyer.
- A name given to a train or railroad now gets no joke in a quiet year, on every map.
- The December sleigh and the other visitors are shared with the other maps and still cross this one outside quiet years. So does the circus, with its elephant.
- Wool, silk, fertilizer and paper were left out. Kandla is not on the map.
- Town names were not checked one by one against the Gazetteer.

## Files

New: `scripts/india.mjs`, `src/regions/india.ts`, `test/india.mjs`, this file. Changed: `scripts/region.mjs`, `scripts/regions.mjs`, `src/scenarios.ts`, `src/market.ts`, `src/pay.ts`, `src/rivals.ts`, `src/surprises.ts`, `src/sim/land.ts`, `src/sim/stations.ts`, `src/sim/trains.ts`, `src/Consist.vue`, the town table and the docs.
