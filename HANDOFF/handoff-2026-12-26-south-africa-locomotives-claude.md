# South African locomotives

**Date:** 2026-12-26
**Author:** Claude

## Done

- Added an `africa` stock of twenty-one real types to `src/engines.ts`, from No. 9 of 1859 to the Gautrain. No map uses it yet. The map is being built separately and needs `stock: 'africa'`.
- Worked out our own figures by the method fitted for Japan. The table of real figures, the changes made by judgment and what is unverified are in [research-south-africa.md](../docs/research-south-africa.md#4-locomotives). The player's table is in [operations.md](../docs/operations.md#engines-of-south-africa).
- Filled 1870 to 1893 with No. 9, the Cape Town 0-4-2, the Cape's first 2-6-0 and 4-4-0, and Natal's Class D.
- Changed the suggested list. The Class 6E1 takes the place of the 5E1, and the 6th Class and the Class 16 were added as expresses. The 12A, the 15E and the Red Devil were left out. The research page says why.
- Drew each one. `AfricanSteam.vue` draws the bodies of steam engines and `Garratt.vue` the two Garratts, over the wheels in `Locomotive.vue`. `AfricanModern.vue` draws the electrics, the Class 34 and the Gautrain. No. 9 and the Cape Town use `BritishSteam.vue`.
- A profile can now set the size of its small wheels, and the rods are thinner on very small driving wheels.
- Wheel numbers now stay on one line in the guide and above a selected train, by `unbroken` in `src/units.ts`. A Garratt's name broke in the middle on a phone.
- The guide's comparison of a short and a long train uses the Class 16 and the Class 3 on South Africa.

## Checked

- `test/africa-engines.mjs` covers the years, the job of each engine, the balance against foreign engines and the drawings. All tests, the type check and the build pass.
- Looked at every engine in the guide, at some of them on the map and in the close-up, and at the guide 320 pixels wide, by lending the stock to Iron Valley in a separate build.

## Unsure

- Most steam top speeds are estimates from the size of the wheels.
- The paint of the Cape 2-6-0 and of Natal's Class D is not verified. The Gautrain's power and weight were not found.
- The Garratts are drawn short for their height, and the 9E does not look as long as it is.

## Next

- After the map is merged, say in [operations.md](../docs/operations.md#engines-of-south-africa), [research.md](../docs/research.md#south-african-locomotives), [series.md](../docs/series.md) and section 4 of the research that the engines are on sale there.
- The Class 10 of 1904 and a green 5E1 for the 1960s are the next in line.
