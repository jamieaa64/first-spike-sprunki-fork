# Handoff: safer saves

The owner asked how to protect against lost games when the window closes. The game already saved every two seconds and as the page closes. The owner approved four additions. [Saves](../docs/saves.md) describes them all.

## Built

1. Earlier copies, `src/copies.ts`: five yearly and three replaced for each map, in IndexedDB. `setAside()` in `src/App.vue` runs before anything replaces a railway, and `replaceWith()` opens a file or a copy.
2. One tab at a time for each map, with a `BroadcastChannel`: `claim()` and `elsewhere`.
3. `hold()` asks the browser to keep the data.
4. The menu tells when the railway was last saved to a file.

## Not tested

- Whether a browser grants the request to keep the data, and what Firefox shows the player.
- Safari and Firefox. All checks were in Chrome, with the second tab stood in for by a frame of the same page.

## Next

- Online accounts would be the only protection apart from files when a browser's data is cleared. The owner has not asked for them.
