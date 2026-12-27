# Handoff: the Handbook

The owner asked for a reference guide in the game, and for the same text on GitHub.

- `src/handbook.ts` holds fourteen chapters. Prices and limits come from the constants that the rules use. `src/Handbook.vue` shows them, from the menu, from a button above the map and from **?** on each side panel.
- `node scripts/handbook.mjs` writes `docs/handbook/`. Never edit those pages by hand: `test/handbook-pages.mjs` fails when they differ from the game.
- A wiki on GitHub was considered. It is kept apart from the code, so it could fall behind without a test noticing.
- The text was read against the code. The cost of a train's age was wrong and is now tested. Sentences without a figure have no test, so read the chapter when a rule changes.

Lessons that the player does by hand are being built on another branch.

The owner has since turned on the wiki. `.github/workflows/wiki.yml` writes the same pages there after each change on `main`, and replaces anything edited on the wiki.
