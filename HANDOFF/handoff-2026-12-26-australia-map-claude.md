# Handoff: the Australia map

## Attempted and outcome

Built the "Australia" map (the south-east with Tasmania) on branch `australia-map`, following [the research](../docs/research-australia.md). It is playable from 1855, 1885, 1925 and 1955. Not merged or pushed.

## What worked and what did not

- The research's frame settings worked as written. All 126 towns found room.
- The research's `factory: 1901` left a factory with no steel to buy, so factories now arrive in 1915.
- Every populstat figure was dropped. See [research](../docs/research.md#australian-town-figures).
- The other six regions' generated files came out unchanged after the `skipLakes` addition to `scripts/region.mjs`.

## Current state

`npm test` (430 tests), `npx vue-tsc --noEmit` and `npm run build` passed. The four starts opened in headless Chrome without script errors. Money figures are in [balance](../docs/balance.md#forty-years-in-australia), one game each.

The map sells the British engines. After merging `australia-trains`, change in `src/scenarios.ts`, in the `australia` scenario:

```ts
  // MERGE: change this line to `stock: 'australia'` once engines.ts has that list.
  stock: 'britain',
```

to `stock: 'australia',` without the comment. Then update the engine sentences in `docs/operations.md`, `docs/research.md` and `docs/balance.md`, and play the four games again.

## Open questions and not done

- `newCurrency: [1966, '$']` never takes effect, because no first year is 1966 or later. Should a later first year be added?
- The capitals after 1901 are mostly our estimates. The ABS historical tables would replace them.
- The news and tales were not read on screen in play. They are covered by tests.
- The heights file's download server is not recorded. It was taken from the research's downloads.

## Files

New: `scripts/australia.mjs`, `src/regions/australia.ts`, `docs/data/australia-cities.csv`, `test/australia.mjs`, this file.

Changed: `scripts/region.mjs`, `scripts/regions.mjs`, `src/scenarios.ts`, `src/rivals.ts`, `src/surprises.ts`, `src/market.ts` (a comment), `test/south-africa.mjs` (cane and sugar are no longer South Africa's alone), `CREDITS.md`, `README.md` and `docs/`. `src/App.vue` and `src/map.ts` were not touched. No save version change: stored state is the same.

Prior handoff: see the newest files beside this one.
