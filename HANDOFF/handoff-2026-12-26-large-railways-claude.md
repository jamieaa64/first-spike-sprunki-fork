# Large railways

**Date:** 2026-12-26
**Author:** Claude

## Done

- Eastern and Western USA have no limit on trains or stations. The smaller maps keep 32 of each.
- Signals count the trains in each block once a second instead of once for each waiting train.
- The clock and the map now use the plain railway. The rest of the screen reads it through `src/live.ts`, four times a second and after each order. **A new order given from App.vue must be added to the list there.**
- The map skips trains that are out of sight. The ground is redrawn only when a town or industry changes. **What to ship** is worked out a few milliseconds at a time.
- New train list in `src/TrainList.vue` and `src/roster.ts`: groups, search, sorting, **Needs attention** and orders for a whole group. See [operations.md](../docs/operations.md#the-train-list).
- Replacing and retiring an engine moved from the list to the train's page.
- New station list in `src/StationList.vue`, with buttons to switch between trains and stations. On regions it takes the place of the long list in **Markets**, and a place's page shows ten destinations at first.
- Zoomed far out, a region's lines are colored by traffic and jams instead of showing trains. Names are drawn above all markers, and stations in open country are named only close up.
- The notice about stuck trains tells how many other signals are jammed (`jams` in `src/sim/signals.ts`).
- Added the missing coast-to-coast bonus to the names in the two-year report.

## Measured

Frames a second in headless Chrome on the owner's Mac, Eastern USA at normal speed, on the Trains tab.

| Trains | Stations | Before | After |
| ---: | ---: | ---: | ---: |
| 100 | 80 | 13 | 60 |
| 300 | 200 | 2 | 60 |
| 1,000 | 200 | 2 | 60 |

The owner thinks 2,000 trains unlikely, and wants a few hundred to run well.

## Not done

- Nobody has played a large railway with these screens. They were tried on a made-up one with 300 trains and 200 stations.
- Building a long line still means laying it a square at a time or choosing cities one by one.
- Faster game speeds and a phone were not measured with many trains.
- A save of a 1,000-train railway is 1.3 MB. Browsers usually allow about 5 MB.
