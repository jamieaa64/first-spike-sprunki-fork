# Handoff: the South America map

## Attempted and outcome

Built the "South America" map (Iquique to Rio, south to Valdivia and Bahía Blanca) on branch `south-america-research-map`, following [the research](../docs/research-south-america.md). It is playable from 1870, 1890, 1910 and 1950. Not merged or pushed.

## What worked and what did not

- The research's frame settings worked as written. All 111 towns found room.
- Even height steps made the whole Andes a flat 9. Uneven steps (`levels`, new in `scripts/region.mjs`) keep a pass at Uspallata.
- The other maps' vineyard cannot stand on high ground, so this map has its own kind with no such rule.
- A short search found no census figures for the towns without one. One Santa Fe government page did not answer and was not retried.
- **A fault found in passing, not fixed on the other maps:** news lines dated December (month 12) in `src/surprises.ts` are never printed, because the game asks for months 0 to 11. This map uses month 11 for them. Lines of month 12 on the other maps are lost.

## Current state

`npm test` (452 tests), `npx vue-tsc --noEmit` and `npm run build` passed. The four starts opened in headless Chrome without script errors. Money figures are in [balance](../docs/balance.md#forty-years-in-south-america), one game each, with the British engines.

After the engines are merged, change in `src/scenarios.ts`, in the `southAmerica` scenario:

```ts
  // MERGE: change to stock: 'southamerica'
  stock: 'britain',
```

to `stock: 'southamerica',` without the comment. Then update the engine sentences in `docs/operations.md`, `docs/research.md`, `docs/series.md` and `docs/balance.md`, check the region name list in `src/App.vue`, and play the four games again.

## Open questions and not done

- 21 towns still have no count, and every 1990 size is an estimate.
- Founding years are from general knowledge.
- The news and tales were not read on screen in play. They are covered by tests.
- Soy is not told apart from grain.
- The terms of the IBGE publication were not checked.

## Files

New: `scripts/south-america.mjs`, `src/regions/south-america.ts`, `test/south-america.mjs`, this file. Changed: `scripts/region.mjs`, `scripts/regions.mjs`, `src/scenarios.ts`, `src/market.ts`, `src/pay.ts`, `src/rivals.ts`, `src/surprises.ts`, `src/Consist.vue`, the town table and the docs.
