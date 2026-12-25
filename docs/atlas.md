# Scenario atlas

[Handbook](README.md) · [Scenario authoring](scenarios.md)

Generated with `node scripts/atlas.mjs` using [scenario data](../src/scenarios.ts) and the [simulation](../src/sim.ts). Edit the source or generator and regenerate this file.

Coordinates are column, row from the top left, starting at zero. New riders are added per destination every six seconds, subject to the queue cap. Alternate depot rows show land tiles where coverage differs from the town center.

Each route uses a fresh treasury, centered stations, no bends and one Sparrow coach. Fares are normal 1872 rates, without the bonus for new stations. Build includes track and two depots. Add $1,600 to start the train. Bridge and grade counts are charged segments. A blank time and fare mean construction failed the opening survey.

The last two columns show matching freight markets, including goods that need an upstream service first. Farms, camps and mines appear only with places that buy their goods, and have no riders. Every pair of towns also supports mail and passengers once connected. Figures use the survey in the listed direction.

## Iron Valley

22 × 14 tiles · $8,500 starting cash · Serve all 5 towns.

Start with timber from Pine Ridge to Mill Creek. Take lumber to Kingsport to make furniture.

### Iron Valley towns and industries

| Center | Tile | New riders | Sites | Makes | Accepts besides mail |
| --- | --- | ---: | --- | --- | --- |
| Pine Ridge | 3, 3 | 6 | Logging camp | Timber | Grain, Furniture |
| Mill Creek | 9, 7 | 4 | Sawmill | Timber → Lumber | Timber, Grain |
| Fairfield | 5, 11 | 3 | Farm | Grain | Lumber, Furniture |
| Kingsport | 18, 10 | 9 | Workshop | Lumber → Furniture | Lumber, Ore, Grain |
| Iron Hill | 16, 3 | 2 | Mine | Ore | Timber, Grain, Furniture |
| Birch Camp | 8, 2 | — | Logging camp | Timber | — |
| Meadow Farm | 20, 6 | — | Farm | Grain | — |
| West Pit | 1, 7 | — | Mine | Ore | — |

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
| Pine Ridge ↔ Kingsport | $4,790 | 2 / 0 | 18s | $16.49 | — | Furniture |
| Pine Ridge ↔ Iron Hill | $4,070 | 2 / 0 | 13s | $14.68 | Timber | — |
| Pine Ridge ↔ Meadow Farm | $4,850 | 2 / 0 | 19s | — | — | Grain |
| Mill Creek ↔ Fairfield | $2,540 | 0 / 0 | 6s | $8.31 | Lumber | Grain |
| Mill Creek ↔ Kingsport | $3,650 | 2 / 0 | 11s | $10.57 | Lumber | — |
| Mill Creek ↔ Iron Hill | $3,620 | 3 / 0 | 9s | $9.80 | — | — |
| Mill Creek ↔ Birch Camp | $2,510 | 0 / 0 | 6s | — | — | Timber |
| Mill Creek ↔ Meadow Farm | $3,830 | 2 / 0 | 12s | — | — | Grain |
| Fairfield ↔ Kingsport | $4,130 | 2 / 0 | 14s | $13.94 | Grain | Furniture |
| Fairfield ↔ Iron Hill | $4,040 | 1 / 0 | 15s | $14.08 | Grain | — |
| Kingsport ↔ Iron Hill | $2,870 | 0 / 0 | 8s | $9.32 | Furniture | Ore |
| Kingsport ↔ Meadow Farm | $2,420 | 0 / 0 | 5s | — | — | Grain |
| Kingsport ↔ West Pit | $4,850 | 2 / 0 | 19s | — | — | Ore |
| Iron Hill ↔ Birch Camp | $3,380 | 2 / 0 | 9s | — | — | Timber |
| Iron Hill ↔ Meadow Farm | $2,480 | 0 / 0 | 6s | — | — | Grain |

## Cedar Bend

28 × 17 tiles · $9,500 starting cash · Serve all 8 towns and deliver 10 loads of Furniture.

Haul timber from Greenbank to Alder Mill. Bridge the river to supply Easton with lumber, then sell furniture to a farm or mine.

### Cedar Bend towns and industries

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
| Spruce Camp | 8, 2 | — | Logging camp | Timber | — |
| South Farm | 17, 14 | — | Farm | Grain | — |
| Hollow Mine | 3, 14 | — | Mine | Ore | — |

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
| Westfield ↔ Easton | $5,210 | 2 / 2 | 18s | $15.90 | Ore | Furniture |
| Westfield ↔ Larch | $5,630 | 2 / 4 | 17s | $17.95 | — | Timber |
| Westfield ↔ Granary | $6,560 | 2 / 4 | 24s | $20.91 | — | Grain |
| Westfield ↔ Coal Bluff | $6,290 | 1 / 3 | 25s | $21.18 | — | — |
| Westfield ↔ Spruce Camp | $3,470 | 0 / 4 | 6s | — | — | Timber |
| Westfield ↔ South Farm | $4,910 | 1 / 1 | 19s | — | — | Grain |
| Greenbank ↔ Alder Mill | $2,780 | 0 / 0 | 8s | $8.36 | Timber | — |
| Greenbank ↔ Dale | $2,750 | 0 / 0 | 8s | $8.97 | — | Grain |
| Greenbank ↔ Easton | $4,220 | 2 / 0 | 14s | $15.50 | — | Furniture |
| Greenbank ↔ Larch | $4,880 | 2 / 0 | 19s | $16.62 | — | — |
| Greenbank ↔ Granary | $5,450 | 2 / 0 | 23s | $20.10 | — | Grain |
| Greenbank ↔ Coal Bluff | $5,750 | 2 / 2 | 22s | $18.45 | Timber | — |
| Greenbank ↔ South Farm | $4,790 | 4 / 0 | 16s | — | — | Grain |
| Alder Mill ↔ Dale | $2,960 | 0 / 0 | 9s | $9.80 | Lumber | Grain |
| Alder Mill ↔ Easton | $3,290 | 1 / 0 | 10s | $9.81 | Lumber | — |
| Alder Mill ↔ Larch | $3,800 | 2 / 0 | 12s | $11.34 | — | Timber |
| Alder Mill ↔ Granary | $4,370 | 2 / 0 | 15s | $16.31 | Lumber | Grain |
| Alder Mill ↔ Coal Bluff | $5,030 | 2 / 2 | 17s | $15.23 | — | — |
| Alder Mill ↔ Spruce Camp | $2,420 | 0 / 0 | 5s | — | — | Timber |
| Alder Mill ↔ South Farm | $3,530 | 1 / 0 | 11s | — | — | Grain |
| Dale ↔ Easton | $3,770 | 2 / 0 | 12s | $11.11 | Grain | Furniture |
| Dale ↔ Larch | $4,220 | 1 / 0 | 16s | $16.41 | Grain | — |
| Dale ↔ Granary | $4,790 | 1 / 0 | 20s | $17.15 | — | — |
| Dale ↔ Coal Bluff | $4,700 | 2 / 2 | 14s | $15.50 | Grain | — |
| Easton ↔ Larch | $2,720 | 0 / 0 | 7s | $8.55 | Furniture | — |
| Easton ↔ Granary | $2,930 | 0 / 0 | 9s | $9.07 | Furniture | Grain |
| Easton ↔ Coal Bluff | $3,230 | 0 / 2 | 8s | $8.97 | Furniture | Ore |
| Easton ↔ South Farm | $2,510 | 0 / 0 | 6s | — | — | Grain |
| Easton ↔ Hollow Mine | $4,670 | 2 / 0 | 18s | — | — | Ore |
| Larch ↔ Granary | $2,630 | 0 / 0 | 7s | $7.70 | — | Grain |
| Larch ↔ Coal Bluff | $4,010 | 0 / 2 | 13s | $12.11 | Timber | — |
| Larch ↔ South Farm | $3,530 | 0 / 0 | 13s | — | — | Grain |
| Granary ↔ Coal Bluff | $3,500 | 0 / 2 | 9s | $10.11 | Grain | — |
| Coal Bluff ↔ Spruce Camp | $5,570 | 2 / 2 | 20s | — | — | Timber |
| Coal Bluff ↔ South Farm | $3,080 | 0 / 2 | 6s | — | — | Grain |
