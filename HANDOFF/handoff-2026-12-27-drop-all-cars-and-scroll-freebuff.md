# Handoff: remove all cars, and clearer scroll areas

## What changed

- A stop now has an optional `drop` order: the train leaves it with no empty cars. Loaded cars stay aboard until delivered. An empty list without `drop` still keeps the same cars.
- `RouteEditor.vue` has a **Remove all cars** button. It sets every stop to `drop` and clears its car list. Each stop also has a **No cars** button. Each stop shows **Leaves with no cars** and **Keep the same cars** while the order is set. Adding a car clears the order.
- A route where every stop drops cars is valid. A route with no cars and no drop order still asks for at least one car.
- The save version is 50. `docs/saves.md` and `docs/handbook/05-trains.md` are updated.
- Scrollable boxes show a visible bar in the game's colors. The bar turns orange under the pointer or while focused, so the player can see which box the wheel will move.

## Checks

- `npm run build` passes.
- `node --test test/services.mjs test/handbook.mjs test/handbook-pages.mjs test/lesson.mjs` passes: 46 tests.
- The full test suite was not run after this change.
- The new button and scroll bars were not checked in a browser by hand.

## Files

- Modified: `src/trains.ts`, `src/sim/schedules.ts`, `src/sim/trains.ts`, `src/sim/state.ts`, `src/RouteEditor.vue`, `src/App.vue`, `src/handbook.ts`, `test/services.mjs`, `docs/saves.md`, `docs/handbook/05-trains.md`.
- Created: this note.

## Open

- The consist changes are committed. The scroll bar changes in `src/App.vue` are not committed yet. Nothing is pushed.
