# Scenario atlas

[Handbook](README.md) · [Scenario authoring](scenarios.md)

Generated with `node scripts/atlas.mjs` using [scenario data](../src/scenarios.ts) and the [simulation](../src/sim.ts). Edit the source or generator and regenerate this file.

Coordinates are column, row from the top left, starting at zero. New riders are added per destination every six seconds, subject to the queue cap. Alternate depot rows show land tiles where coverage differs from the town center.

Each route uses a fresh treasury, centered stations, no bends and one Sparrow coach. Build includes track and two depots. Add $16,000 to start the train. Bridge and grade counts are charged segments. A blank time and fare mean construction failed the opening survey.

The last two columns show matching freight markets, including goods that need an upstream service first. Every pair also supports mail and passengers once connected. Figures use the survey in the listed direction.

## Iron Valley

22 × 14 tiles · $85,000 starting cash · Serve all 5 towns.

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
| Pine Ridge ↔ Mill Creek | $28,400 | 0 / 0 | 8s | $92 | Timber | — |
| Pine Ridge ↔ Fairfield | $30,200 | 0 / 0 | 9s | $101 | — | Grain |
| Pine Ridge ↔ Kingsport | $51,300 | 2 / 0 | 18s | $165 | — | Furniture |
| Pine Ridge ↔ Iron Hill | $44,100 | 2 / 0 | 13s | $147 | Timber | — |
| Mill Creek ↔ Fairfield | $25,400 | 0 / 0 | 6s | $83 | Lumber | Grain |
| Mill Creek ↔ Kingsport | $39,900 | 2 / 0 | 11s | $106 | Lumber | — |
| Mill Creek ↔ Iron Hill | $41,300 | 3 / 0 | 9s | $98 | — | — |
| Fairfield ↔ Kingsport | $44,700 | 2 / 0 | 14s | $139 | Grain | Furniture |
| Fairfield ↔ Iron Hill | $42,100 | 1 / 0 | 15s | $141 | Grain | — |
| Kingsport ↔ Iron Hill | $28,700 | 0 / 0 | 8s | $93 | Furniture | Ore |

## Cedar Bend

28 × 17 tiles · $95,000 starting cash · Serve all 8 towns and deliver 10 loads of Furniture.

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
| Westfield ↔ Greenbank | $29,000 | 0 / 1 | 7s | $81 | — | Timber |
| Westfield ↔ Alder Mill | $34,100 | 0 / 2 | 9s | $91 | — | — |
| Westfield ↔ Dale | $39,500 | 0 / 1 | 14s | $131 | — | Grain |
| Westfield ↔ Easton | $55,500 | 2 / 2 | 18s | $159 | Ore | Furniture |
| Westfield ↔ Larch | $59,700 | 2 / 4 | 17s | $179 | — | Timber |
| Westfield ↔ Granary | $69,000 | 2 / 4 | 24s | $209 | — | Grain |
| Westfield ↔ Coal Bluff | $64,600 | 1 / 3 | 25s | $212 | — | — |
| Greenbank ↔ Alder Mill | $27,800 | 0 / 0 | 8s | $84 | Timber | — |
| Greenbank ↔ Dale | $27,500 | 0 / 0 | 8s | $90 | — | Grain |
| Greenbank ↔ Easton | $45,600 | 2 / 0 | 14s | $155 | — | Furniture |
| Greenbank ↔ Larch | $52,200 | 2 / 0 | 19s | $166 | — | — |
| Greenbank ↔ Granary | $57,900 | 2 / 0 | 23s | $201 | — | Grain |
| Greenbank ↔ Coal Bluff | $60,900 | 2 / 2 | 22s | $185 | Timber | — |
| Alder Mill ↔ Dale | $29,600 | 0 / 0 | 9s | $98 | Lumber | Grain |
| Alder Mill ↔ Easton | $34,600 | 1 / 0 | 10s | $98 | Lumber | — |
| Alder Mill ↔ Larch | $41,400 | 2 / 0 | 12s | $113 | — | Timber |
| Alder Mill ↔ Granary | $47,100 | 2 / 0 | 15s | $163 | Lumber | Grain |
| Alder Mill ↔ Coal Bluff | $53,700 | 2 / 2 | 17s | $152 | — | — |
| Dale ↔ Easton | $41,100 | 2 / 0 | 12s | $111 | Grain | Furniture |
| Dale ↔ Larch | $43,900 | 1 / 0 | 16s | $164 | Grain | — |
| Dale ↔ Granary | $49,600 | 1 / 0 | 20s | $172 | — | — |
| Dale ↔ Coal Bluff | $50,400 | 2 / 2 | 14s | $155 | Grain | — |
| Easton ↔ Larch | $27,200 | 0 / 0 | 7s | $86 | Furniture | — |
| Easton ↔ Granary | $29,300 | 0 / 0 | 9s | $91 | Furniture | Grain |
| Easton ↔ Coal Bluff | $32,300 | 0 / 2 | 8s | $90 | Furniture | Ore |
| Larch ↔ Granary | $26,300 | 0 / 0 | 7s | $77 | — | Grain |
| Larch ↔ Coal Bluff | $40,100 | 0 / 2 | 13s | $121 | Timber | — |
| Granary ↔ Coal Bluff | $35,000 | 0 / 2 | 9s | $101 | Grain | — |
