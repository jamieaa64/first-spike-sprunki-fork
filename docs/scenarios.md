# Authoring a scenario

[Handbook](README.md) · [Current atlas](atlas.md) · [Scenario definitions](../src/scenarios.ts)

Start with one decision that the existing maps handle poorly. A new region could offer a cheap, slow riverside line and an expensive crossing that saves enough time to win passenger business. Write down the comparison you expect a player to make. Check it with the simulation before investing in the artwork.

## Map fields

| Field | How to choose it | Check |
| --- | --- | --- |
| id | Unique, stable URL and storage identifier | Opening another map leaves the original save alone |
| title, hint | Short selector label and a credible opening suggestion | A player can follow it from a fresh account |
| cols, rows | Number of tiles | Pixel dimensions are 40 times each value. Up to 28 × 17 fits at full size. A larger map opens zoomed out, best at 8 to 5 |
| seed | Reproducible scenery seed | Reloading preserves visual landmarks |
| cash | Starting dollars | Include two depots, track premiums and the cheapest locomotive |
| river | Function from vertical pixel coordinate to horizontal pixel coordinate | Preview water tiles and bridge segments, especially along bends |
| hills | Function of tile column and row. These are mountains | Review mountain charges at the boundary |
| knolls | Column, row, height and radius of each lower hill | Keep towns and the opening line level |
| towns | Ordered name, column, row and demand records | Placement squares do not overlap and centers are on land |
| places | Farms, camps and mines away from towns: ID, name, column, row and a raw producer | At least four tiles from every town, on dry land. A test checks this |
| sites | Other industries, in and beside the towns, with their own coordinates | At least one permitted depot can reach each intended producer |
| contract | Optional commodity and required delivered loads | There is a complete supply chain and a buyer |

The river uses pixels while hills use tile coordinates. The simulation samples the river at a tile's vertical midpoint. A bridge charge can apply when a segment touches water or changes banks. A hill premium applies if either end of an edge is in the hills. Both charges can apply to the same edge.

## Add a map safely

1. Define a new scenario in [scenarios.ts](../src/scenarios.ts), then include it in the exported scenarios array. Prefer a short lowercase ID with hyphens. Keep existing indexes stable in published scenarios.
2. Assign at least two towns, with center coordinates one or more tiles inside the boundary. Separate centers by at least three tiles on one axis so placement squares are disjoint. Check the actual cells against water.
3. Set demand as **people generated for every other destination every six seconds** in normal [times](operations.md#the-economy). A town with demand five and seven destinations can generate 35 riders in one interval before caps. Adding destinations increases total potential travel.
4. Place sites independently. A centered depot reaches a one-tile radius. An eligible edge placement can reach two tiles from town center. Check the extra site against every nearby town. The simulation rejects stations whose areas share a tile. Leave room between towns for larger stations, which reach two and three tiles.
5. For each processor trace the upstream raw producer, intermediate service and final buyer. A cycle of processors with no initial stock or outside supplier cannot start. A destination buying a product must be a different town for a direct service.
6. Use `node scripts/atlas.mjs` to regenerate the [atlas](atlas.md). Review the diff for unintended changes to other maps. The generator rewrites the whole file, so keep commentary in this guide.
7. Add a victory test using normal starting funds and no direct state edits. Follow the [Cedar Bend example](../test/scenarios.mjs). Check a state just before victory as well as a reload afterward.
8. Run `npm test` and `npm run build`. Visit the running app with `?scenario=your-id`, try the hint, switch maps, return and reload. Verify that the roster, treasury and contract belong to the selected map.

## Shuffled industries

A new game shuffles the industries listed in `sites`. Those in `places` stay. See [the rules](operations.md#a-new-map-each-game). Give a new map enough towns within nine squares of each other, and at least one camp and one sawmill, or it falls back to the layout as drawn.

## A worked survey check

In Cedar Bend, choose Westfield and Easton in an otherwise empty survey on a fresh map. Westfield offers three new riders per destination every six seconds and Easton offers ten. The centered route quotes $5,550 for the two depots and construction in normal times. A Sparrow adds $1,600, leaving $2,350 from the $9,500 start.

Westfield can ship ore to Easton. Easton lists furniture as a potential return product, but the workshop needs inbound lumber before it has any furniture to ship. The atlas lists market compatibility. Check current stock in Markets. Existing track or stations can also make an in-progress player's construction quote smaller.

## Limits to keep in mind

- The atlas lists each centered pair once. It does not optimize bends, compare every station combination or guarantee profitability.
- Scenario rules currently share the same locomotive and commodity catalogs. Regional tariffs and dated technology need additional data structures.
- Width and town order are part of the [save format](saves.md). Use a new scenario ID for incompatible experiments or raise the save version.
- Provide different stable site identities before adding ownership, closures or investment. For those proposals see [the changing world](world.md).
