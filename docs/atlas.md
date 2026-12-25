# Scenario atlas

[Handbook](README.md) · [Scenario authoring](scenarios.md)

Generated with `node scripts/atlas.mjs` using [scenario data](../src/scenarios.ts) and the [simulation](../src/sim.ts). Edit the source or generator and regenerate this file.

Coordinates are column, row from the top left, starting at zero. New riders are added per destination every six seconds, subject to the queue cap. Alternate depot rows show land tiles where coverage differs from the town center.

Each route uses a fresh treasury, centered stations, no bends and one Sparrow coach. Fares are normal 1872 rates, without the bonus for new stations. Build includes track and two depots. Add $1,600 to start the train. Bridge and grade counts are charged segments. A blank time and fare mean construction failed the opening survey.

The last two columns show matching freight markets, including goods that need an upstream service first. Every pair also supports mail and passengers once connected. Figures use the survey in the listed direction.

## Iron Valley

22 × 14 tiles · $8,500 starting cash · Serve all 5 towns.

Start with timber from Pine Ridge to Mill Creek. Take lumber to Kingsport to make furniture.

### Iron Valley towns

| Center | Tile | New riders | Sites | Makes | Accepts besides mail |
| --- | --- | ---: | --- | --- | --- |
| Pine Ridge | 3, 3 | 6 | Logging camp | Timber | Grain, Furniture |
| Mill Creek | 9, 7 | 4 | Sawmill | Timber → Lumber | Timber, Grain |
| Fairfield | 5, 11 | 3 | Farm | Grain | Lumber, Furniture |
| Kingsport | 18, 10 | 9 | Workshop | Lumber → Furniture | Lumber, Ore, Grain |
| Iron Hill | 16, 3 | 2 | Mine | Ore | Timber, Grain, Furniture |

### Iron Valley alternate depots

| Town | Depot tile | Added coverage | Lost coverage |
| --- | --- | --- | --- |
| Pine Ridge | 4, 2 | Farm (Grain) | — |
| Pine Ridge | 4, 3 | Farm (Grain) | — |
| Pine Ridge | 4, 4 | Farm (Grain) | — |

### Iron Valley route quotes

| Town pair | Build | Bridge / grade | One way | Per rider | First to second | Second to first |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Pine Ridge ↔ Mill Creek | $2,840 | 0 / 0 | 8s | $9.20 | Timber | — |
| Pine Ridge ↔ Fairfield | $3,020 | 0 / 0 | 9s | $10.11 | — | Grain |
| Pine Ridge ↔ Kingsport | $5,130 | 2 / 0 | 18s | $16.49 | — | Furniture |
| Pine Ridge ↔ Iron Hill | $4,410 | 2 / 0 | 13s | $14.68 | Timber | — |
| Mill Creek ↔ Fairfield | $2,540 | 0 / 0 | 6s | $8.31 | Lumber | Grain |
| Mill Creek ↔ Kingsport | $3,990 | 2 / 0 | 11s | $10.57 | Lumber | — |
| Mill Creek ↔ Iron Hill | $4,130 | 3 / 0 | 9s | $9.80 | — | — |
| Fairfield ↔ Kingsport | $4,470 | 2 / 0 | 14s | $13.94 | Grain | Furniture |
| Fairfield ↔ Iron Hill | $4,210 | 1 / 0 | 15s | $14.08 | Grain | — |
| Kingsport ↔ Iron Hill | $2,870 | 0 / 0 | 8s | $9.32 | Furniture | Ore |

## Cedar Bend

28 × 17 tiles · $9,500 starting cash · Serve all 8 towns and deliver 10 loads of Furniture.

Haul timber from Greenbank to Alder Mill. Bridge the river to supply Easton with lumber, then sell furniture to a farm or mine.

### Cedar Bend towns

| Center | Tile | New riders | Sites | Makes | Accepts besides mail |
| --- | --- | ---: | --- | --- | --- |
| Westfield | 3, 3 | 3 | Mine | Ore | Timber, Grain, Furniture |
| Greenbank | 4, 9 | 5 | Logging camp | Timber | Grain, Furniture |
| Alder Mill | 10, 6 | 4 | Sawmill | Timber → Lumber | Timber, Grain |
| Dale | 9, 14 | 2 | Farm | Grain | Lumber, Furniture |
| Easton | 18, 9 | 10 | Workshop | Lumber → Furniture | Lumber, Ore, Grain |
| Larch | 20, 3 | 3 | Logging camp | Timber | Grain, Furniture |
| Granary | 25, 6 | 5 | Farm | Grain | Lumber, Furniture |
| Coal Bluff | 23, 14 | 2 | Mine | Ore | Timber, Grain, Furniture |

### Cedar Bend alternate depots

| Town | Depot tile | Added coverage | Lost coverage |
| --- | --- | --- | --- |
| Easton | 19, 8 | Mine (Ore) | — |
| Easton | 19, 9 | Mine (Ore) | — |
| Easton | 19, 10 | Mine (Ore) | — |

### Cedar Bend route quotes

| Town pair | Build | Bridge / grade | One way | Per rider | First to second | Second to first |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Westfield ↔ Greenbank | $2,900 | 0 / 1 | 7s | $8.13 | — | Timber |
| Westfield ↔ Alder Mill | $3,410 | 0 / 2 | 9s | $9.07 | — | — |
| Westfield ↔ Dale | $3,950 | 0 / 1 | 14s | $13.14 | — | Grain |
| Westfield ↔ Easton | $5,550 | 2 / 2 | 18s | $15.90 | Ore | Furniture |
| Westfield ↔ Larch | $5,970 | 2 / 4 | 17s | $17.95 | — | Timber |
| Westfield ↔ Granary | $6,900 | 2 / 4 | 24s | $20.91 | — | Grain |
| Westfield ↔ Coal Bluff | $6,460 | 1 / 3 | 25s | $21.18 | — | — |
| Greenbank ↔ Alder Mill | $2,780 | 0 / 0 | 8s | $8.36 | Timber | — |
| Greenbank ↔ Dale | $2,750 | 0 / 0 | 8s | $8.97 | — | Grain |
| Greenbank ↔ Easton | $4,560 | 2 / 0 | 14s | $15.50 | — | Furniture |
| Greenbank ↔ Larch | $5,220 | 2 / 0 | 19s | $16.62 | — | — |
| Greenbank ↔ Granary | $5,790 | 2 / 0 | 23s | $20.10 | — | Grain |
| Greenbank ↔ Coal Bluff | $6,090 | 2 / 2 | 22s | $18.45 | Timber | — |
| Alder Mill ↔ Dale | $2,960 | 0 / 0 | 9s | $9.80 | Lumber | Grain |
| Alder Mill ↔ Easton | $3,460 | 1 / 0 | 10s | $9.81 | Lumber | — |
| Alder Mill ↔ Larch | $4,140 | 2 / 0 | 12s | $11.34 | — | Timber |
| Alder Mill ↔ Granary | $4,710 | 2 / 0 | 15s | $16.31 | Lumber | Grain |
| Alder Mill ↔ Coal Bluff | $5,370 | 2 / 2 | 17s | $15.23 | — | — |
| Dale ↔ Easton | $4,110 | 2 / 0 | 12s | $11.11 | Grain | Furniture |
| Dale ↔ Larch | $4,390 | 1 / 0 | 16s | $16.41 | Grain | — |
| Dale ↔ Granary | $4,960 | 1 / 0 | 20s | $17.15 | — | — |
| Dale ↔ Coal Bluff | $5,040 | 2 / 2 | 14s | $15.50 | Grain | — |
| Easton ↔ Larch | $2,720 | 0 / 0 | 7s | $8.55 | Furniture | — |
| Easton ↔ Granary | $2,930 | 0 / 0 | 9s | $9.07 | Furniture | Grain |
| Easton ↔ Coal Bluff | $3,230 | 0 / 2 | 8s | $8.97 | Furniture | Ore |
| Larch ↔ Granary | $2,630 | 0 / 0 | 7s | $7.70 | — | Grain |
| Larch ↔ Coal Bluff | $4,010 | 0 / 2 | 13s | $12.11 | Timber | — |
| Granary ↔ Coal Bluff | $3,500 | 0 / 2 | 9s | $10.11 | Grain | — |
