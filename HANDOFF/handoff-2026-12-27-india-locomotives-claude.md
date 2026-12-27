# Indian locomotives

## What was done

- Added the stock `india`, 26 types, in `src/engines.ts`, as proposed in `docs/research-india-engines.md`.
- Prices were turned from the old money into the new by the method now written in that page. Five values were then moved so that no engine is matched by another on sale. The page lists them.
- Drawings: new `src/IndianModern.vue` for the EA/1, the WAG-12 and the Vande Bharat. `src/AfricanSteam.vue` gained a bullet nose and a painted band, `src/BritishSteam.vue` a small cowcatcher, and `src/Locomotive.vue` a band color for the shared shapes and six wheels a side for the EF/1.
- Guide text in `src/locomotives.ts`, one comparison pair in `src/EngineGuide.vue`, one line in `regionNames` in `src/App.vue`.
- Tests in `test/india-engines.mjs`, speeds in `test/units.mjs`, and India's fast engines left out of the TGV's margin in `test/europe.mjs`.
- Docs: operating guide, research, index and the engine count in `README.md`.

## State

- No map sells the engines. They wait for the India map, whose scenario needs `stock: 'india'`.
- Until then, choosing India on the menu's Locomotives page closes the guide, since no map sells the list. The merge of the map fixes this. South America was in the same state for a while.
- All 26 drawings were viewed in headless Chrome, with a temporary change to `src/App.vue` that was not committed. The guide was viewed at 1280 and 375 wide. They have not been seen in a game, on a map or with coaches behind them.

## To check after the merge

- `docs/operations.md` and `docs/research.md` say the engines wait for the map. `docs/README.md` does too.
- Open the Locomotives page, choose India and look at the Vande Bharat's coaches in a train.

## Open questions

- See `docs/research-india-engines.md` for what is unverified. Most paint and most steam top speeds are.
- The income table in that page predates the new money and was not worked out again.
