# Scenario atlas

[Handbook](README.md) · [Scenario authoring](scenarios.md)

Generated with `node scripts/atlas.mjs` using [scenario data](../src/scenarios.ts) and the [simulation](../src/sim.ts). Edit the source or generator and regenerate this file.

Coordinates are column, row from the top left, starting at zero. New riders are added per destination every six seconds, subject to the queue cap. Alternate depot rows show land tiles where coverage differs from the town center.

Each route uses a fresh treasury, centered stations, no bends and one American 4-4-0 coach. Fares are normal 1872 rates, without the bonus for new stations. Build includes track and two depots. Add $1,600 to start the train. Bridge and mountain counts are charged segments. A blank time and fare mean construction failed the opening survey.

The last two columns show matching freight markets, including goods that need an upstream service first. Farms, camps and mines appear only with places that buy their goods, and have no riders. Every pair of towns also supports mail and passengers once connected. Figures use the survey in the listed direction.

## Great Divide

64 × 40 tiles · $9,500 starting cash · Serve all 20 towns.

Start with timber from Harrow to Stillwater. Take the lumber on to Marlow to make furniture.

### Great Divide towns and industries

| Center | Tile | New riders | Sites | Makes | Accepts besides mail |
| --- | --- | ---: | --- | --- | --- |
| Harrow | 6, 5 | 5 | Logging camp | Timber | Grain, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Stillwater | 10, 11 | 4 | Sawmill | Timber → Lumber | Timber, Grain, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Colby | 4, 16 | 3 | Farm | Grain | Lumber, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Marlow | 13, 18 | 8 | Workshop | Lumber → Furniture | Lumber, Coal, Grain, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Redfield | 6, 24 | 3 | Logging camp | Timber | Grain, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Ashford | 14, 27 | 4 | Sawmill | Timber → Lumber | Timber, Grain, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Port Lomas | 23, 33 | 9 | Workshop | Lumber → Furniture | Lumber, Coal, Grain, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Cutler | 8, 34 | 3 | Farm | Grain | Lumber, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Norwood | 24, 5 | 4 | Logging camp | Timber | Grain, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Brandt | 23, 14 | 5 | Sawmill | Timber → Lumber | Timber, Grain, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Linden | 22, 23 | 3 | Coal mine | Coal | Timber, Grain, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Eastmoor | 37, 8 | 5 | Farm | Grain | Lumber, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Halloway | 38, 17 | 10 | Workshop | Lumber → Furniture | Lumber, Coal, Grain, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Dunmore | 36, 26 | 4 | Logging camp | Timber | Grain, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Vesper | 40, 34 | 3 | Coal mine | Coal | Timber, Grain, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Quarry Bend | 47, 5 | 3 | Coal mine | Coal | Timber, Grain, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Sable Creek | 47, 13 | 4 | Sawmill | Timber → Lumber | Timber, Grain, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Union Fork | 57, 10 | 6 | Farm | Grain | Lumber, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Garrison | 58, 21 | 4 | Logging camp | Timber | Grain, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Cape Orchard | 56, 32 | 7 | Workshop | Lumber → Furniture | Lumber, Coal, Grain, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Pike Camp | 11, 3 | — | Logging camp | Timber | — |
| Upper Pit | 20, 9 | — | Coal mine | Coal | — |
| Long Acre | 17, 22 | — | Farm | Grain | — |
| Fen Camp | 33, 21 | — | Logging camp | Timber | — |
| Gray Pit | 43, 23 | — | Coal mine | Coal | — |
| Prairie Farm | 52, 16 | — | Farm | Grain | — |
| Tall Pines | 61, 27 | — | Logging camp | Timber | — |
| Low Meadow | 33, 35 | — | Farm | Grain | — |

### Great Divide alternate depots

| Town | Depot tile | Added coverage | Lost coverage |
| --- | --- | --- | --- |
| Port Lomas | 24, 32 | Farm (Grain) | — |
| Port Lomas | 24, 33 | Farm (Grain) | — |
| Port Lomas | 24, 34 | Farm (Grain) | — |
| Halloway | 39, 16 | Coal mine (Coal) | — |
| Halloway | 39, 17 | Coal mine (Coal) | — |
| Halloway | 39, 18 | Coal mine (Coal) | — |

### Great Divide route quotes

| Town pair | Build | Bridge / mountain | One way | Per rider | First to second | Second to first |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Harrow ↔ Stillwater | $2,840 | 0 / 0 | 8s | $3.07 | Timber | — |
| Harrow ↔ Colby | $3,470 | 0 / 0 | 12s | $4.17 | — | Grain |
| Harrow ↔ Marlow | $4,070 | 0 / 0 | 16s | $5.05 | — | Furniture |
| Harrow ↔ Redfield | $4,550 | 0 / 0 | 20s | $6.27 | — | — |
| Harrow ↔ Ashford | $5,480 | 0 / 0 | 26s | $7.13 | Timber | — |
| Harrow ↔ Port Lomas | $6,920 | 0 / 0 | 36s | $9.55 | — | Furniture |
| Harrow ↔ Cutler | $6,170 | 0 / 0 | 31s | $8.82 | — | Grain |
| Harrow ↔ Norwood | $5,600 | 0 / 5 | 22s | $5.38 | — | — |
| Harrow ↔ Brandt | $5,750 | 0 / 4 | 25s | $5.42 | Timber | — |
| Harrow ↔ Linden | $5,360 | 0 / 0 | 27s | $7.25 | Timber | — |
| Harrow ↔ Eastmoor | $8,150 | 2 / 5 | — | — | — | Grain |
| Harrow ↔ Halloway | $8,840 | 2 / 5 | — | — | — | Furniture |
| Harrow ↔ Dunmore | $8,840 | 2 / 4 | — | — | — | — |
| Harrow ↔ Vesper | $9,470 | 1 / 3 | — | — | Timber | — |
| Harrow ↔ Quarry Bend | $9,470 | 2 / 5 | — | — | Timber | — |
| Harrow ↔ Sable Creek | $9,710 | 2 / 4 | — | — | Timber | — |
| Harrow ↔ Union Fork | $11,270 | 2 / 5 | — | — | — | Grain |
| Harrow ↔ Garrison | $12,560 | 2 / 7 | — | — | — | — |
| Harrow ↔ Cape Orchard | $12,680 | 2 / 6 | — | — | — | Furniture |
| Harrow ↔ Long Acre | $4,910 | 0 / 0 | 22s | — | — | Grain |
| Harrow ↔ Prairie Farm | $10,640 | 2 / 4 | — | — | — | Grain |
| Harrow ↔ Low Meadow | $8,240 | 2 / 0 | — | — | — | Grain |
| Stillwater ↔ Colby | $2,900 | 0 / 0 | 9s | $3.13 | Lumber | Grain |
| Stillwater ↔ Marlow | $2,930 | 0 / 0 | 9s | $3.02 | Lumber | — |
| Stillwater ↔ Redfield | $3,890 | 0 / 0 | 16s | $4.47 | — | Timber |
| Stillwater ↔ Ashford | $4,340 | 0 / 0 | 18s | $5.47 | — | — |
| Stillwater ↔ Port Lomas | $5,780 | 0 / 0 | 28s | $7.75 | Lumber | — |
| Stillwater ↔ Cutler | $5,270 | 0 / 0 | 25s | $7.19 | Lumber | Grain |
| Stillwater ↔ Norwood | $5,360 | 0 / 5 | 20s | $4.49 | — | Timber |
| Stillwater ↔ Brandt | $5,030 | 0 / 5 | 16s | $4.35 | — | — |
| Stillwater ↔ Linden | $4,220 | 0 / 0 | 18s | $5.71 | — | — |
| Stillwater ↔ Eastmoor | $7,550 | 2 / 5 | 33s | $7.56 | Lumber | Grain |
| Stillwater ↔ Halloway | $7,880 | 2 / 5 | 32s | $8.41 | Lumber | — |
| Stillwater ↔ Dunmore | $6,920 | 2 / 0 | 33s | $8.86 | — | Timber |
| Stillwater ↔ Vesper | $8,000 | 2 / 0 | — | — | — | — |
| Stillwater ↔ Quarry Bend | $9,230 | 2 / 5 | — | — | — | — |
| Stillwater ↔ Sable Creek | $8,990 | 2 / 5 | — | — | — | — |
| Stillwater ↔ Union Fork | $10,430 | 2 / 5 | — | — | Lumber | Grain |
| Stillwater ↔ Garrison | $12,080 | 2 / 9 | — | — | — | Timber |
| Stillwater ↔ Cape Orchard | $11,720 | 2 / 6 | — | — | Lumber | — |
| Stillwater ↔ Pike Camp | $2,960 | 0 / 0 | 9s | — | — | Timber |
| Stillwater ↔ Long Acre | $3,770 | 0 / 0 | 14s | — | — | Grain |
| Stillwater ↔ Fen Camp | $6,650 | 2 / 2 | 29s | — | — | Timber |
| Stillwater ↔ Prairie Farm | $9,920 | 2 / 5 | — | — | — | Grain |
| Stillwater ↔ Tall Pines | $12,650 | 2 / 8 | — | — | — | Timber |
| Stillwater ↔ Low Meadow | $7,100 | 2 / 0 | 35s | — | — | Grain |
| Colby ↔ Marlow | $3,170 | 0 / 0 | 10s | $3.63 | Grain | Furniture |
| Colby ↔ Redfield | $3,020 | 0 / 0 | 9s | $3.37 | Grain | — |
| Colby ↔ Ashford | $3,950 | 0 / 0 | 17s | $4.88 | Grain | Lumber |
| Colby ↔ Port Lomas | $5,570 | 0 / 0 | 30s | $7.33 | Grain | Furniture |
| Colby ↔ Cutler | $4,640 | 0 / 0 | 20s | $5.99 | — | — |
| Colby ↔ Norwood | $6,800 | 0 / 6 | 28s | $6.49 | Grain | — |
| Colby ↔ Brandt | $4,670 | 0 / 0 | 20s | $6.33 | Grain | Lumber |
| Colby ↔ Linden | $4,820 | 0 / 0 | 22s | $5.99 | Grain | — |
| Colby ↔ Eastmoor | $7,550 | 2 / 0 | 39s | $9.54 | — | — |
| Colby ↔ Halloway | $7,280 | 2 / 0 | 35s | $10.38 | Grain | Furniture |
| Colby ↔ Dunmore | $7,520 | 2 / 0 | 37s | $9.72 | Grain | — |
| Colby ↔ Vesper | $8,600 | 2 / 0 | — | — | Grain | — |
| Colby ↔ Quarry Bend | $9,230 | 2 / 0 | — | — | Grain | — |
| Colby ↔ Sable Creek | $8,750 | 2 / 0 | — | — | Grain | Lumber |
| Colby ↔ Union Fork | $10,430 | 2 / 0 | — | — | — | — |
| Colby ↔ Garrison | $11,720 | 2 / 5 | — | — | Grain | — |
| Colby ↔ Cape Orchard | $12,080 | 2 / 5 | — | — | Grain | Furniture |
| Marlow ↔ Redfield | $3,110 | 0 / 0 | 11s | $3.38 | Furniture | — |
| Marlow ↔ Ashford | $3,110 | 0 / 0 | 10s | $3.54 | — | Lumber |
| Marlow ↔ Port Lomas | $4,550 | 0 / 0 | 20s | $5.79 | — | — |
| Marlow ↔ Cutler | $4,400 | 0 / 0 | 19s | $5.38 | Furniture | Grain |
| Marlow ↔ Norwood | $4,310 | 0 / 0 | 18s | $5.74 | Furniture | — |
| Marlow ↔ Brandt | $3,440 | 0 / 0 | 12s | $3.95 | — | Lumber |
| Marlow ↔ Linden | $3,350 | 0 / 0 | 12s | $3.70 | Furniture | Coal |
| Marlow ↔ Eastmoor | $6,320 | 2 / 0 | 29s | $7.76 | Furniture | Grain |
| Marlow ↔ Halloway | $5,930 | 2 / 0 | 27s | $7.70 | — | — |
| Marlow ↔ Dunmore | $6,050 | 2 / 0 | 27s | $7.38 | Furniture | — |
| Marlow ↔ Vesper | $7,130 | 2 / 0 | 34s | $9.31 | Furniture | Coal |
| Marlow ↔ Quarry Bend | $8,000 | 2 / 0 | — | — | Furniture | Coal |
| Marlow ↔ Sable Creek | $7,520 | 2 / 0 | 37s | $10.12 | — | Lumber |
| Marlow ↔ Union Fork | $9,200 | 2 / 0 | — | — | Furniture | Grain |
| Marlow ↔ Garrison | $10,250 | 2 / 5 | — | — | Furniture | — |
| Marlow ↔ Cape Orchard | $10,400 | 1 / 5 | — | — | — | — |
| Marlow ↔ Upper Pit | $3,470 | 0 / 0 | 12s | — | — | Coal |
| Marlow ↔ Long Acre | $2,540 | 0 / 0 | 6s | — | — | Grain |
| Marlow ↔ Gray Pit | $6,920 | 2 / 0 | 34s | — | — | Coal |
| Marlow ↔ Prairie Farm | $8,090 | 2 / 0 | — | — | — | Grain |
| Marlow ↔ Low Meadow | $6,140 | 2 / 0 | 28s | — | — | Grain |
| Redfield ↔ Ashford | $3,080 | 0 / 0 | 10s | $3.27 | Timber | — |
| Redfield ↔ Port Lomas | $4,790 | 0 / 0 | 24s | $5.58 | — | Furniture |
| Redfield ↔ Cutler | $3,320 | 0 / 0 | 11s | $3.90 | — | Grain |
| Redfield ↔ Norwood | $5,630 | 0 / 0 | 28s | $8.05 | — | — |
| Redfield ↔ Brandt | $4,850 | 0 / 0 | 22s | $6.19 | Timber | — |
| Redfield ↔ Linden | $4,160 | 0 / 0 | 17s | $5.47 | Timber | — |
| Redfield ↔ Eastmoor | $7,730 | 2 / 0 | 39s | $9.96 | — | Grain |
| Redfield ↔ Halloway | $7,340 | 2 / 0 | 35s | $9.76 | — | Furniture |
| Redfield ↔ Dunmore | $6,740 | 2 / 0 | 31s | $9.31 | — | — |
| Redfield ↔ Vesper | $7,820 | 2 / 0 | 39s | $10.22 | Timber | — |
| Redfield ↔ Quarry Bend | $9,410 | 2 / 0 | — | — | Timber | — |
| Redfield ↔ Sable Creek | $8,930 | 2 / 0 | — | — | Timber | — |
| Redfield ↔ Union Fork | $10,610 | 2 / 0 | — | — | — | Grain |
| Redfield ↔ Garrison | $11,300 | 2 / 5 | — | — | — | — |
| Redfield ↔ Cape Orchard | $11,300 | 2 / 5 | — | — | — | Furniture |
| Redfield ↔ Long Acre | $3,470 | 0 / 0 | 12s | — | — | Grain |
| Redfield ↔ Prairie Farm | $9,500 | 2 / 0 | — | — | — | Grain |
| Redfield ↔ Low Meadow | $6,830 | 2 / 0 | 34s | — | — | Grain |
| Ashford ↔ Port Lomas | $3,410 | 0 / 0 | 14s | $3.55 | Lumber | — |
| Ashford ↔ Cutler | $3,110 | 0 / 0 | 10s | $3.63 | Lumber | Grain |
| Ashford ↔ Norwood | $5,600 | 0 / 0 | 28s | $7.09 | — | Timber |
| Ashford ↔ Brandt | $4,190 | 0 / 0 | 17s | $5.35 | — | — |
| Ashford ↔ Linden | $3,140 | 0 / 0 | 10s | $3.48 | — | — |
| Ashford ↔ Eastmoor | $6,710 | 2 / 0 | 31s | $9.20 | Lumber | Grain |
| Ashford ↔ Halloway | $6,530 | 3 / 0 | 29s | $7.76 | Lumber | — |
| Ashford ↔ Dunmore | $5,480 | 2 / 0 | 23s | $7.11 | — | Timber |
| Ashford ↔ Vesper | $6,650 | 3 / 0 | 30s | $8 | — | — |
| Ashford ↔ Quarry Bend | $8,600 | 3 / 0 | — | — | — | — |
| Ashford ↔ Sable Creek | $7,910 | 2 / 0 | — | — | — | — |
| Ashford ↔ Union Fork | $9,800 | 3 / 0 | — | — | Lumber | Grain |
| Ashford ↔ Garrison | $10,040 | 2 / 4 | — | — | — | Timber |
| Ashford ↔ Cape Orchard | $9,920 | 2 / 5 | — | — | Lumber | — |
| Ashford ↔ Pike Camp | $5,480 | 0 / 0 | 26s | — | — | Timber |
| Ashford ↔ Long Acre | $2,630 | 0 / 0 | 7s | — | — | Grain |
| Ashford ↔ Fen Camp | $5,330 | 2 / 0 | 22s | — | — | Timber |
| Ashford ↔ Prairie Farm | $8,960 | 2 / 2 | — | — | — | Grain |
| Ashford ↔ Tall Pines | $9,170 | 2 / 0 | — | — | — | Timber |
| Ashford ↔ Low Meadow | $5,450 | 2 / 0 | 25s | — | — | Grain |
| Port Lomas ↔ Cutler | $4,010 | 0 / 0 | 16s | $5.19 | Furniture | Grain |
| Port Lomas ↔ Norwood | $5,960 | 0 / 0 | 29s | $8.74 | Furniture | — |
| Port Lomas ↔ Brandt | $4,550 | 0 / 0 | 19s | $6.53 | — | Lumber |
| Port Lomas ↔ Linden | $3,260 | 0 / 0 | 11s | $3.82 | Furniture | Coal |
| Port Lomas ↔ Eastmoor | $6,710 | 2 / 0 | 31s | $8.62 | Furniture | Grain |
| Port Lomas ↔ Halloway | $5,420 | 2 / 0 | 23s | $7.06 | — | — |
| Port Lomas ↔ Dunmore | $4,490 | 2 / 0 | 16s | $5.05 | Furniture | — |
| Port Lomas ↔ Vesper | $4,730 | 2 / 0 | 18s | $5.74 | Furniture | Coal |
| Port Lomas ↔ Quarry Bend | $7,760 | 2 / 0 | 40s | $10.70 | Furniture | Coal |
| Port Lomas ↔ Sable Creek | $6,710 | 1 / 0 | 33s | $9.45 | — | Lumber |
| Port Lomas ↔ Union Fork | $8,390 | 1 / 0 | — | — | Furniture | Grain |
| Port Lomas ↔ Garrison | $8,840 | 1 / 4 | — | — | Furniture | — |
| Port Lomas ↔ Cape Orchard | $8,090 | 2 / 4 | — | — | — | — |
| Port Lomas ↔ Upper Pit | $5,480 | 0 / 0 | 26s | — | — | Coal |
| Port Lomas ↔ Long Acre | $3,710 | 0 / 0 | 14s | — | — | Grain |
| Port Lomas ↔ Gray Pit | $5,720 | 2 / 0 | 25s | — | — | Coal |
| Port Lomas ↔ Prairie Farm | $8,450 | 2 / 4 | — | — | — | Grain |
| Port Lomas ↔ Low Meadow | $3,740 | 2 / 0 | 11s | — | — | Grain |
| Cutler ↔ Norwood | $7,010 | 0 / 0 | 36s | $9.73 | Grain | — |
| Cutler ↔ Brandt | $5,600 | 0 / 0 | 27s | $7.69 | Grain | Lumber |
| Cutler ↔ Linden | $4,460 | 0 / 0 | 19s | $5.90 | Grain | — |
| Cutler ↔ Eastmoor | $8,030 | 2 / 0 | — | — | — | — |
| Cutler ↔ Halloway | $7,640 | 2 / 0 | 38s | $9.97 | Grain | Furniture |
| Cutler ↔ Dunmore | $6,800 | 2 / 0 | 33s | $8.44 | Grain | — |
| Cutler ↔ Vesper | $6,920 | 2 / 0 | 32s | $10.06 | Grain | — |
| Cutler ↔ Quarry Bend | $9,710 | 2 / 0 | — | — | Grain | — |
| Cutler ↔ Sable Creek | $9,440 | 3 / 0 | — | — | Grain | Lumber |
| Cutler ↔ Union Fork | $10,910 | 2 / 0 | — | — | — | — |
| Cutler ↔ Garrison | $11,150 | 1 / 4 | — | — | Grain | — |
| Cutler ↔ Cape Orchard | $10,400 | 2 / 4 | — | — | Grain | Furniture |
| Norwood ↔ Brandt | $3,110 | 0 / 0 | 10s | $3.54 | Timber | — |
| Norwood ↔ Linden | $4,520 | 0 / 0 | 19s | $6.06 | Timber | — |
| Norwood ↔ Eastmoor | $4,250 | 2 / 0 | 15s | $4.56 | — | Grain |
| Norwood ↔ Halloway | $4,730 | 1 / 0 | 19s | $6.23 | — | Furniture |
| Norwood ↔ Dunmore | $5,990 | 2 / 0 | 28s | $7.10 | — | — |
| Norwood ↔ Vesper | $7,430 | 2 / 0 | 38s | $9.34 | Timber | — |
| Norwood ↔ Quarry Bend | $5,570 | 2 / 0 | 23s | $7.61 | Timber | — |
| Norwood ↔ Sable Creek | $6,050 | 2 / 0 | 29s | $7 | Timber | — |
| Norwood ↔ Union Fork | $7,370 | 2 / 0 | 36s | $9.85 | — | Grain |
| Norwood ↔ Garrison | $8,180 | 2 / 0 | — | — | — | — |
| Norwood ↔ Cape Orchard | $9,290 | 1 / 4 | — | — | — | Furniture |
| Norwood ↔ Long Acre | $4,670 | 0 / 0 | 21s | — | — | Grain |
| Norwood ↔ Prairie Farm | $6,980 | 2 / 0 | 35s | — | — | Grain |
| Norwood ↔ Low Meadow | $7,370 | 3 / 0 | 35s | — | — | Grain |
| Brandt ↔ Linden | $3,110 | 0 / 0 | 10s | $3.54 | — | — |
| Brandt ↔ Eastmoor | $4,580 | 2 / 0 | 17s | $5.06 | Lumber | Grain |
| Brandt ↔ Halloway | $4,550 | 2 / 0 | 17s | $5.09 | Lumber | — |
| Brandt ↔ Dunmore | $4,790 | 2 / 0 | 18s | $6.09 | — | Timber |
| Brandt ↔ Vesper | $6,140 | 2 / 0 | 28s | $8.09 | — | — |
| Brandt ↔ Quarry Bend | $6,260 | 2 / 0 | 28s | $7.79 | — | — |
| Brandt ↔ Sable Creek | $5,780 | 2 / 0 | 25s | $7.65 | — | — |
| Brandt ↔ Union Fork | $7,460 | 2 / 0 | 38s | $9.85 | Lumber | Grain |
| Brandt ↔ Garrison | $8,750 | 2 / 4 | — | — | — | Timber |
| Brandt ↔ Cape Orchard | $8,630 | 2 / 2 | — | — | Lumber | — |
| Brandt ↔ Pike Camp | $5,120 | 0 / 4 | 20s | — | — | Timber |
| Brandt ↔ Long Acre | $3,260 | 0 / 0 | 11s | — | — | Grain |
| Brandt ↔ Fen Camp | $4,040 | 2 / 0 | 13s | — | — | Timber |
| Brandt ↔ Prairie Farm | $6,380 | 1 / 0 | 30s | — | — | Grain |
| Brandt ↔ Tall Pines | $9,800 | 2 / 5 | — | — | — | Timber |
| Brandt ↔ Low Meadow | $5,870 | 2 / 0 | 26s | — | — | Grain |
| Linden ↔ Eastmoor | $6,110 | 6 / 0 | 22s | $6.93 | — | Grain |
| Linden ↔ Halloway | $4,880 | 2 / 0 | 19s | $5.54 | Coal | Furniture |
| Linden ↔ Dunmore | $4,400 | 2 / 0 | 16s | $4.83 | — | Timber |
| Linden ↔ Vesper | $5,480 | 2 / 0 | 23s | $6.64 | — | — |
| Linden ↔ Quarry Bend | $6,950 | 2 / 0 | 33s | $9.24 | — | — |
| Linden ↔ Sable Creek | $6,470 | 2 / 0 | 30s | $8 | — | — |
| Linden ↔ Union Fork | $8,150 | 2 / 0 | — | — | — | Grain |
| Linden ↔ Garrison | $8,840 | 2 / 5 | — | — | — | Timber |
| Linden ↔ Cape Orchard | $8,960 | 2 / 5 | — | — | Coal | Furniture |
| Linden ↔ Pike Camp | $6,800 | 0 / 6 | 28s | — | — | Timber |
| Linden ↔ Long Acre | $2,510 | 0 / 0 | 6s | — | — | Grain |
| Linden ↔ Fen Camp | $3,890 | 2 / 0 | 12s | — | — | Timber |
| Linden ↔ Prairie Farm | $7,040 | 2 / 0 | 33s | — | — | Grain |
| Linden ↔ Tall Pines | $9,410 | 2 / 5 | — | — | — | Timber |
| Linden ↔ Low Meadow | $4,580 | 2 / 0 | 17s | — | — | Grain |
| Eastmoor ↔ Halloway | $3,110 | 0 / 0 | 10s | $3.54 | Grain | Furniture |
| Eastmoor ↔ Dunmore | $4,460 | 0 / 0 | 19s | $6.01 | Grain | — |
| Eastmoor ↔ Vesper | $5,780 | 0 / 0 | 28s | $8.05 | Grain | — |
| Eastmoor ↔ Quarry Bend | $3,380 | 0 / 0 | 12s | $3.78 | Grain | — |
| Eastmoor ↔ Sable Creek | $3,500 | 0 / 0 | 15s | $3.54 | Grain | Lumber |
| Eastmoor ↔ Union Fork | $4,820 | 0 / 0 | 22s | $6.37 | — | — |
| Eastmoor ↔ Garrison | $5,630 | 0 / 0 | 29s | $7.15 | Grain | — |
| Eastmoor ↔ Cape Orchard | $8,360 | 0 / 8 | — | — | Grain | Furniture |
| Halloway ↔ Dunmore | $3,170 | 0 / 0 | 10s | $3.63 | Furniture | — |
| Halloway ↔ Vesper | $4,370 | 0 / 0 | 19s | $5.56 | Furniture | Coal |
| Halloway ↔ Quarry Bend | $4,040 | 0 / 0 | 19s | $4.56 | Furniture | Coal |
| Halloway ↔ Sable Creek | $3,290 | 0 / 0 | 11s | $3.71 | — | Lumber |
| Halloway ↔ Union Fork | $4,970 | 0 / 0 | 22s | $6.44 | Furniture | Grain |
| Halloway ↔ Garrison | $5,900 | 0 / 4 | 26s | $5.76 | Furniture | — |
| Halloway ↔ Cape Orchard | $6,260 | 0 / 4 | 28s | $6.76 | — | — |
| Halloway ↔ Upper Pit | $5,300 | 2 / 0 | 22s | — | — | Coal |
| Halloway ↔ Long Acre | $5,570 | 2 / 0 | 24s | — | — | Grain |
| Halloway ↔ Gray Pit | $2,900 | 0 / 0 | 9s | — | — | Coal |
| Halloway ↔ Prairie Farm | $3,860 | 0 / 0 | 15s | — | — | Grain |
| Halloway ↔ Low Meadow | $4,700 | 0 / 0 | 21s | — | — | Grain |
| Dunmore ↔ Vesper | $3,140 | 0 / 0 | 10s | $3.48 | Timber | — |
| Dunmore ↔ Quarry Bend | $5,510 | 0 / 0 | 28s | $6.88 | Timber | — |
| Dunmore ↔ Sable Creek | $4,310 | 0 / 0 | 18s | $5.74 | Timber | — |
| Dunmore ↔ Union Fork | $6,530 | 0 / 3 | 30s | $7.75 | — | Grain |
| Dunmore ↔ Garrison | $6,260 | 0 / 4 | 28s | $6.37 | — | — |
| Dunmore ↔ Cape Orchard | $6,260 | 0 / 5 | 27s | $5.81 | — | Furniture |
| Dunmore ↔ Long Acre | $5,210 | 2 / 0 | 21s | — | — | Grain |
| Dunmore ↔ Prairie Farm | $5,660 | 0 / 4 | 24s | — | — | Grain |
| Dunmore ↔ Low Meadow | $3,230 | 0 / 0 | 11s | — | — | Grain |
| Vesper ↔ Quarry Bend | $6,470 | 0 / 0 | 34s | $8.58 | — | — |
| Vesper ↔ Sable Creek | $5,270 | 0 / 0 | 25s | $6.73 | — | — |
| Vesper ↔ Union Fork | $7,520 | 0 / 5 | 35s | $8.21 | — | Grain |
| Vesper ↔ Garrison | $5,180 | 0 / 0 | 26s | $6.57 | — | Timber |
| Vesper ↔ Cape Orchard | $5,180 | 0 / 4 | 21s | $4.72 | Coal | Furniture |
| Vesper ↔ Pike Camp | $9,470 | 2 / 4 | — | — | — | Timber |
| Vesper ↔ Long Acre | $6,290 | 2 / 0 | 28s | — | — | Grain |
| Vesper ↔ Fen Camp | $4,070 | 0 / 0 | 16s | — | — | Timber |
| Vesper ↔ Prairie Farm | $6,560 | 0 / 6 | 28s | — | — | Grain |
| Vesper ↔ Tall Pines | $6,470 | 0 / 5 | 28s | — | — | Timber |
| Vesper ↔ Low Meadow | $2,810 | 0 / 0 | 8s | — | — | Grain |
| Quarry Bend ↔ Sable Creek | $2,900 | 0 / 0 | 8s | $3.53 | — | — |
| Quarry Bend ↔ Union Fork | $3,500 | 0 / 0 | 13s | $3.93 | — | Grain |
| Quarry Bend ↔ Garrison | $4,760 | 0 / 0 | 21s | $6.25 | — | Timber |
| Quarry Bend ↔ Cape Orchard | $6,290 | 0 / 0 | 32s | $8.32 | Coal | Furniture |
| Quarry Bend ↔ Pike Camp | $8,600 | 2 / 4 | — | — | — | Timber |
| Quarry Bend ↔ Long Acre | $7,850 | 3 / 0 | 38s | — | — | Grain |
| Quarry Bend ↔ Fen Camp | $4,940 | 0 / 0 | 24s | — | — | Timber |
| Quarry Bend ↔ Prairie Farm | $3,650 | 0 / 0 | 14s | — | — | Grain |
| Quarry Bend ↔ Tall Pines | $5,840 | 0 / 0 | 28s | — | — | Timber |
| Quarry Bend ↔ Low Meadow | $7,040 | 0 / 0 | 38s | — | — | Grain |
| Sable Creek ↔ Union Fork | $3,380 | 0 / 0 | 12s | $3.78 | Lumber | Grain |
| Sable Creek ↔ Garrison | $3,830 | 0 / 0 | 15s | $4.69 | — | Timber |
| Sable Creek ↔ Cape Orchard | $5,090 | 0 / 0 | 25s | $6.21 | Lumber | — |
| Sable Creek ↔ Pike Camp | $9,080 | 2 / 4 | — | — | — | Timber |
| Sable Creek ↔ Long Acre | $7,160 | 2 / 0 | 34s | — | — | Grain |
| Sable Creek ↔ Fen Camp | $4,280 | 0 / 0 | 18s | — | — | Timber |
| Sable Creek ↔ Prairie Farm | $2,630 | 0 / 0 | 7s | — | — | Grain |
| Sable Creek ↔ Tall Pines | $4,640 | 0 / 0 | 20s | — | — | Timber |
| Sable Creek ↔ Low Meadow | $5,840 | 0 / 0 | 28s | — | — | Grain |
| Union Fork ↔ Garrison | $3,410 | 0 / 0 | 12s | $4.10 | Grain | — |
| Union Fork ↔ Cape Orchard | $5,060 | 0 / 0 | 23s | $7.11 | Grain | Furniture |
| Garrison ↔ Cape Orchard | $3,470 | 0 / 0 | 12s | $4.17 | — | Furniture |
| Garrison ↔ Long Acre | $9,530 | 2 / 5 | — | — | — | Grain |
| Garrison ↔ Prairie Farm | $2,900 | 0 / 0 | 9s | — | — | Grain |
| Garrison ↔ Low Meadow | $7,010 | 0 / 3 | 34s | — | — | Grain |
| Cape Orchard ↔ Upper Pit | $9,380 | 2 / 2 | — | — | — | Coal |
| Cape Orchard ↔ Long Acre | $9,770 | 2 / 5 | — | — | — | Grain |
| Cape Orchard ↔ Gray Pit | $4,910 | 0 / 3 | 19s | — | — | Coal |
| Cape Orchard ↔ Prairie Farm | $4,340 | 0 / 0 | 19s | — | — | Grain |
| Cape Orchard ↔ Low Meadow | $6,290 | 0 / 4 | 29s | — | — | Grain |

## Iron Valley

22 × 14 tiles · $8,500 starting cash · Serve all 5 towns.

Start with timber from Pine Ridge to Mill Creek. Take lumber to Kingsport to make furniture.

### Iron Valley towns and industries

| Center | Tile | New riders | Sites | Makes | Accepts besides mail |
| --- | --- | ---: | --- | --- | --- |
| Pine Ridge | 3, 3 | 6 | Logging camp | Timber | Grain, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Mill Creek | 9, 7 | 4 | Sawmill | Timber → Lumber | Timber, Grain, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Fairfield | 5, 11 | 3 | Farm | Grain | Lumber, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Kingsport | 18, 10 | 9 | Workshop | Lumber → Furniture | Lumber, Coal, Grain, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Iron Hill | 16, 3 | 2 | Coal mine | Coal | Timber, Grain, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Birch Camp | 8, 2 | — | Logging camp | Timber | — |
| Meadow Farm | 20, 6 | — | Farm | Grain | — |
| West Pit | 1, 7 | — | Coal mine | Coal | — |

### Iron Valley alternate depots

| Town | Depot tile | Added coverage | Lost coverage |
| --- | --- | --- | --- |
| Pine Ridge | 4, 2 | Farm (Grain) | — |
| Pine Ridge | 4, 3 | Farm (Grain) | — |
| Pine Ridge | 4, 4 | Farm (Grain) | — |

### Iron Valley route quotes

| Town pair | Build | Bridge / mountain | One way | Per rider | First to second | Second to first |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Pine Ridge ↔ Mill Creek | $2,840 | 0 / 0 | 8s | $3.07 | Timber | — |
| Pine Ridge ↔ Fairfield | $3,020 | 0 / 0 | 10s | $3.12 | — | Grain |
| Pine Ridge ↔ Kingsport | $4,790 | 2 / 0 | 20s | $5.08 | — | Furniture |
| Pine Ridge ↔ Iron Hill | $4,070 | 2 / 0 | 13s | $4.89 | Timber | — |
| Pine Ridge ↔ Meadow Farm | $4,850 | 2 / 0 | 20s | — | — | Grain |
| Mill Creek ↔ Fairfield | $2,540 | 0 / 0 | 7s | $2.47 | Lumber | Grain |
| Mill Creek ↔ Kingsport | $3,650 | 2 / 0 | 13s | $3.12 | Lumber | — |
| Mill Creek ↔ Iron Hill | $3,620 | 3 / 0 | 9s | $3.27 | — | — |
| Mill Creek ↔ Birch Camp | $2,510 | 0 / 0 | 6s | — | — | Timber |
| Mill Creek ↔ Meadow Farm | $3,830 | 2 / 0 | 13s | — | — | Grain |
| Fairfield ↔ Kingsport | $4,130 | 2 / 0 | 15s | $4.41 | Grain | Furniture |
| Fairfield ↔ Iron Hill | $4,040 | 1 / 0 | 15s | $4.69 | Grain | — |
| Kingsport ↔ Iron Hill | $2,870 | 0 / 0 | 10s | $2.64 | Furniture | Coal |
| Kingsport ↔ Meadow Farm | $2,420 | 0 / 0 | 5s | — | — | Grain |
| Kingsport ↔ West Pit | $4,850 | 2 / 0 | 23s | — | — | Coal |
| Iron Hill ↔ Birch Camp | $3,380 | 2 / 0 | 9s | — | — | Timber |
| Iron Hill ↔ Meadow Farm | $2,480 | 0 / 0 | 6s | — | — | Grain |

## Cedar Bend

28 × 17 tiles · $9,500 starting cash · Serve all 8 towns and deliver 10 loads of Furniture.

Haul timber from Greenbank to Alder Mill. Bridge the river to supply Easton with lumber, then sell furniture to a farm or mine.

### Cedar Bend towns and industries

| Center | Tile | New riders | Sites | Makes | Accepts besides mail |
| --- | --- | ---: | --- | --- | --- |
| Westfield | 3, 3 | 3 | Coal mine | Coal | Timber, Grain, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Greenbank | 4, 9 | 5 | Logging camp | Timber | Grain, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Alder Mill | 10, 6 | 4 | Sawmill | Timber → Lumber | Timber, Grain, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Dale | 9, 14 | 2 | Farm | Grain | Lumber, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Easton | 18, 9 | 10 | Workshop | Lumber → Furniture | Lumber, Coal, Grain, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Larch | 20, 3 | 3 | Logging camp | Timber | Grain, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Granary | 25, 6 | 5 | Farm | Grain | Lumber, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Coal Bluff | 23, 14 | 2 | Coal mine | Coal | Timber, Grain, Furniture, Food, Merchandise, Fuel, Textiles, Paper, Automobiles, Metal, Fruit |
| Spruce Camp | 8, 2 | — | Logging camp | Timber | — |
| South Farm | 17, 14 | — | Farm | Grain | — |
| Hollow Mine | 3, 14 | — | Coal mine | Coal | — |

### Cedar Bend alternate depots

| Town | Depot tile | Added coverage | Lost coverage |
| --- | --- | --- | --- |
| Easton | 19, 8 | Coal mine (Coal) | — |
| Easton | 19, 9 | Coal mine (Coal) | — |
| Easton | 19, 10 | Coal mine (Coal) | — |

### Cedar Bend route quotes

| Town pair | Build | Bridge / mountain | One way | Per rider | First to second | Second to first |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Westfield ↔ Greenbank | $2,900 | 0 / 1 | 7s | $2.71 | — | Timber |
| Westfield ↔ Alder Mill | $3,410 | 0 / 2 | 9s | $3.02 | — | — |
| Westfield ↔ Dale | $3,950 | 0 / 1 | 15s | $4.16 | — | Grain |
| Westfield ↔ Easton | $5,210 | 2 / 2 | 18s | $5.30 | Coal | Furniture |
| Westfield ↔ Larch | $5,630 | 2 / 4 | 17s | $5.98 | — | Timber |
| Westfield ↔ Granary | $6,560 | 2 / 4 | 25s | $6.76 | — | Grain |
| Westfield ↔ Coal Bluff | $6,290 | 1 / 3 | 30s | $6.17 | — | — |
| Westfield ↔ Spruce Camp | $3,470 | 0 / 4 | 8s | — | — | Timber |
| Westfield ↔ South Farm | $4,910 | 1 / 1 | 21s | — | — | Grain |
| Greenbank ↔ Alder Mill | $2,780 | 0 / 0 | 9s | $2.56 | Timber | — |
| Greenbank ↔ Dale | $2,750 | 0 / 0 | 9s | $2.74 | — | Grain |
| Greenbank ↔ Easton | $4,220 | 2 / 0 | 15s | $4.90 | — | Furniture |
| Greenbank ↔ Larch | $4,880 | 2 / 0 | 20s | $5.33 | — | — |
| Greenbank ↔ Granary | $5,450 | 2 / 0 | 24s | $6.49 | — | Grain |
| Greenbank ↔ Coal Bluff | $5,750 | 2 / 2 | 27s | $5.30 | Timber | — |
| Greenbank ↔ South Farm | $4,790 | 4 / 0 | 17s | — | — | Grain |
| Alder Mill ↔ Dale | $2,960 | 0 / 0 | 10s | $3.02 | Lumber | Grain |
| Alder Mill ↔ Easton | $3,290 | 1 / 0 | 10s | $3.27 | Lumber | — |
| Alder Mill ↔ Larch | $3,800 | 2 / 0 | 12s | $3.78 | — | Timber |
| Alder Mill ↔ Granary | $4,370 | 2 / 0 | 18s | $4.74 | Lumber | Grain |
| Alder Mill ↔ Coal Bluff | $5,030 | 2 / 2 | 22s | $4.21 | — | — |
| Alder Mill ↔ Spruce Camp | $2,420 | 0 / 0 | 5s | — | — | Timber |
| Alder Mill ↔ South Farm | $3,530 | 1 / 0 | 11s | — | — | Grain |
| Dale ↔ Easton | $3,770 | 2 / 0 | 12s | $3.70 | Grain | Furniture |
| Dale ↔ Larch | $4,220 | 1 / 0 | 16s | $5.47 | Grain | — |
| Dale ↔ Granary | $4,790 | 1 / 0 | 21s | $5.51 | — | — |
| Dale ↔ Coal Bluff | $4,700 | 2 / 2 | 18s | $4.28 | Grain | — |
| Easton ↔ Larch | $2,720 | 0 / 0 | 11s | $2.07 | Furniture | — |
| Easton ↔ Granary | $2,930 | 0 / 0 | 10s | $2.80 | Furniture | Grain |
| Easton ↔ Coal Bluff | $3,230 | 0 / 2 | 10s | $2.54 | Furniture | Coal |
| Easton ↔ South Farm | $2,510 | 0 / 0 | 6s | — | — | Grain |
| Easton ↔ Hollow Mine | $4,670 | 2 / 0 | 18s | — | — | Coal |
| Larch ↔ Granary | $2,630 | 0 / 0 | 7s | $2.57 | — | Grain |
| Larch ↔ Coal Bluff | $4,010 | 0 / 2 | 17s | $3.33 | Timber | — |
| Larch ↔ South Farm | $3,530 | 0 / 0 | 16s | — | — | Grain |
| Granary ↔ Coal Bluff | $3,500 | 0 / 2 | 13s | $2.59 | Grain | — |
| Coal Bluff ↔ Spruce Camp | $5,570 | 2 / 2 | 23s | — | — | Timber |
| Coal Bluff ↔ South Farm | $3,080 | 0 / 2 | 10s | — | — | Grain |
