# First Spike graphics, 2026-12-28

## Current behavior

The owner wanted the opening's early 1990s PC feel throughout play. The guard waves at the first departure, crowds and bunting mark bridge openings, and the engine shed lights come on in sequence. Train details have passing telegraph poles. The map has seven families of pixel buildings, smoke, brass boiler trim and shallow water. Railway stories have small newspaper illustrations. The toolbar has bevels with the same dimensions.

The work uses original SVG and canvas drawings, the existing scene and simulation clocks, and existing reduced-motion settings. No new art dependencies or gameplay rules. The opening stays as it was.

## Files

- `src/engines/RailwaySky.vue`, `TrainScene.vue`, `Consist.vue` and `src/screens/TrainDetail.vue` for regional scenery and trains.
- `src/screens/RailwayMoment.vue`, `Newspaper.vue` and `src/style.css` for scenes, newspaper illustrations and controls.
- `src/map/industry-art.ts` and `src/map/map.ts` for the board. A smoking chimney does not indicate production.
- [Operating guide](../docs/operations.md#railway-scenes) for player-facing details.

## Review and limits

Rendered sample frames from the real Vue components and an isolated animation preview in Chrome. The preview uses sample trains and no game state. The build and opening and documentation checks passed. No scripted playthrough. No Safari sign-off. The [earlier handoff](handoff-2026-12-28-economy-claude.md) and [B95](../docs/testing.md) still apply.

Other track and signal edits were in progress at the same time. They are separate from this artwork. No commit or push. The owner prefers smaller models for delegated work.
