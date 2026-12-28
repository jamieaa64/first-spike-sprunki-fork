# First Spike map art, controls and icon guide

2026-12-28 · Codex · Current behavior

## Resume here

- [Play the game](http://127.0.0.1:4199/game/) in the browser. It opens paused. The [Iron Valley preview](http://127.0.0.1:4199/map.html) is an illustration with a sample train. Use the full game to play.
- Those links work while the local preview server runs. The preview is a snapshot. For current source, run `npm run dev` from the project root with Node 24. The owner wants to play directly in the browser.
- The older build on port 4198 predates a save format change. Its autosaves stay separate from 4199 and Vite. Keep an existing railway on its original address. An earlier browser profile showed a save warning when the builds shared an address.
- **Do not push.** Pushing main deploys the game. I made no commit or push. Another session was staging simulation, test and documentation changes, including edits in shared files. Check both staged and unstaged diffs before committing. Include the new `src/map/town-art.ts` and `src/screens/RailwayFrieze.vue` with the files that import them.

## Design decisions

The owner wants an early 1990s PC railway game with original pixel art. Industries should be recognizable without nameplates. Keep town and station names. Unserved farms, logging camps and mines use their building alone, including rural places with proper names. The icons remain selectable and freight highlighting stays available.

**Menu → Icon guide** opens the Handbook at the map chapter. It shows the actual sprites for industries present on the current map, with names appropriate to the year and a description of each trade. Inspect identifies a particular site. Resources shows what it makes and buys. Several industries share a building or color, so these two controls still matter.

The economy intentionally repeats the same chains under regional names. The owner likes that consistency. This art pass introduced no economic rules. Read the [economy handoff](handoff-2026-12-28-economy-claude.md), [research](../docs/research.md) and [new industries](../docs/operations.md#new-industries) before revisiting dates or trades.

## Where to edit

- `src/map/map.ts`, `terrain-art.ts`, `town-art.ts`, `resource-marks.ts` and `industry-art.ts` draw the board. Villages have two cottages and a lane. Cities have paved blocks of row houses. Smaller brass markers reveal more buildings. Station clocks and roof colors distinguish stations. The far view keeps simple markers. Close town labels try to avoid buildings.
- `src/map/cargo-icons.ts`, `ResourceLegend.vue`, `src/screens/Trade.vue` and `WhoMakes.vue` share the freight artwork. Wool, metal and jute were redrawn.
- `src/App.vue`, `src/style.css` and `src/screens/RailwayFrieze.vue` add beveled controls, framed panels and a small regional railway scene driven by game time. See the [previous graphics handoff](handoff-2026-12-28-vga-codex.md) for the train scenes, opening and newspapers.
- `src/screens/Handbook.vue` renders the guide. Its words live in `src/screens/handbook.ts`. Run `node scripts/handbook.mjs` after changing them. The [map chapter](../docs/handbook/02-map.md) and [operating guide](../docs/operations.md) reflect the change.

## Verification and open questions

Production build and the freight drawing check passed. After removing labels, TypeScript and the Vite build passed again. Reviewed Chrome renders of Iron Valley, Tokyo Bay, the desktop controls, a 390px viewport and the Eastern US icon guide. The first woodland pass looked like shrubs at map scale, so conifers returned. Moving industry labels still left clutter around stations. Removing them cleared the view.

Safari on iPad and phone and an actual play session remain unverified. Check whether players can tell similar works apart, especially the flour mill and packing plant, and whether town labels obscure buildings in dense regions. The owner prefers a visual review and real play. Skip Device Hub, scripted playthroughs and money totals as proof.
