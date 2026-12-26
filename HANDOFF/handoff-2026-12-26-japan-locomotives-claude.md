# Japanese locomotives

**Date:** 2026-12-26
**Author:** Claude

## Done

- Added a `japan` stock of twenty-one real types to `src/engines.ts`, from No. 1 of 1872 to the E5. No map uses it yet. The map is being built separately and needs `stock: 'japan'` and `currency: '¥'`.
- Worked out our own figures, since no version of the original has any. The table of real figures, the method and the changes made by judgment are in [research-japan.md](../docs/research-japan.md#4-locomotives-and-trainsets). The player's table is in [operations.md](../docs/operations.md#engines-of-japan).
- Filled the gap from 1885 to 1913 with the B6 and the 5500, and added the 7010 of 1874.
- Drew each one. `JapaneseSteam.vue` draws the bodies of home-built steam engines, over the wheels in `Locomotive.vue`. `JapaneseModern.vue` draws the electrics, diesels and trainsets. No. 1, the 7010, the B6 and the 5500 use `BritishSteam.vue`, which now has side tanks and a bunker. Benkei uses the American drawing with its own stack, lamp and bell.
- A trainset's coach colors are now `coaches` in its profile in `src/locomotives.ts`. The close-up and the map both read them, so the coaches of the TGV and the Eurostar changed from navy on the map to their own colors.
- The guide's comparison of a short and a long train uses the C51 and the D51 on Japan.

## Checked

- `test/japan-engines.mjs` covers the years, the balance, the drawings and the coaches. All tests, the type check and the build pass.
- Looked at every engine in the guide, and at trains on the map and in the close-up, by lending the stock to Iron Valley for a moment.

## Unsure

- Top speeds of the oldest engines, the 4110 and the C62 are estimates. So is the starting pull of the electrics.
- The paint of the 7010, the 5500, Benkei's cab and the EF52 is not verified.
- Japan's engines earn a good deal less than others from 1902 to 1913.

## Next

- After the map is merged, say in [operations.md](../docs/operations.md#engines-of-japan), [research.md](../docs/research.md#japanese-locomotives), [series.md](../docs/series.md) and section 4 of the research that the engines are on sale there.
- The Borsig 8850 of 1911 would help the weak years.
- A track of its own for the Shinkansen is only a proposal.
