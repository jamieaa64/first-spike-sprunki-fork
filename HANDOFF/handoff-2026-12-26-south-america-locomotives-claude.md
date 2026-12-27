# South American locomotives

## What was done

- Added the stock `southamerica`, 26 types, in `src/engines.ts`: the 23 of the research, the Sud 15B, the E-32 and the SD40-2. Only the Texas's proposed values were moved (speed 1.85, price 3,900).
- The SD40-2 is sold from 1980, the service date of Brazil's first ones in an enthusiasts' roster.
- Drawings: new `src/KitsonMeyer.vue` and `src/SouthAmericanModern.vue`; a saddle tank in `src/BritishSteam.vue`; a balloon chimney, bell and open footplate in `src/AfricanSteam.vue`; `src/Garratt.vue` unchanged.
- Guide text in `src/locomotives.ts`, one comparison pair in `src/EngineGuide.vue`, one line in `regionNames` in `src/App.vue`.
- Tests in `test/southamerica-engines.mjs`, speeds in `test/units.mjs`, and South America's fast sets left out of the TGV's margin in `test/europe.mjs`.
- Docs: operating guide, research, series notes, index.

## State

- No map sells the engines. They wait for the South America map, whose scenario needs `stock: 'southamerica'`.
- Drawings were checked on a contact sheet and in the small train scene in headless Chrome. They have not been seen in a game or on a map.

## Open questions

- The AEZ is the fastest short train for about fifty years.
- Before 1862 the Santiago Express does every job. Start the map in 1870, as the research suggests.
- The Kitson-Meyer smokes from its front chimney only.
- See `docs/research-south-america-engines.md` for what is unverified.
