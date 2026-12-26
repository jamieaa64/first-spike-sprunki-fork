# Australian locomotives

## What was done

- Added the stock `australia`, 23 types, in `src/engines.ts`: the 22 of the research and the SAR Y. The figures are the research's, unchanged.
- Drawings: `src/AustralianSteam.vue` (500, S, C38, 520), `src/AustralianModern.vue` (all diesels, electrics and trainsets), British and African shapes for the rest, and two options in `src/Garratt.vue` (inner cylinders, lining) for the K.
- Guide text in `src/locomotives.ts`, one comparison pair in `src/EngineGuide.vue`.
- Tests in `test/australia-engines.mjs`. `test/europe.mjs` leaves Australia's fast trains out of the TGV's margin, as it does for Japan and South Africa. `test/units.mjs` lists the speeds.
- Docs: operating guide, research, series notes, index.

## State

- `npm test` (426 tests), `npx vue-tsc --noEmit` and `npm run build` pass.
- No map sells the engines. The map is built on the branch `australia-map`; it should use the stock `australia`.
- Drawings were checked on a contact sheet in headless Chrome. They have not been seen in a game.

## Open questions

- From 1970 to 1981 the CL leads every job.
- The XPT pulls ordinary coaches. `test/japan-engines.mjs` allows matching coaches only for electric sets, and the XPT is a diesel. Giving it its own would mean widening that test.
- Named trains are listed in the research. The game has no list of them for any region, since players name their own record trains, so none was added.
- See `docs/research-australia-engines.md` for what is unverified.
