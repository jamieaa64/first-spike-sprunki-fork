# Scenario atlas

[Handbook](README.md) · [Scenario authoring](scenarios.md)

Generated with `node scripts/atlas.mjs` using [scenario data](../src/scenarios.ts) and the [simulation](../src/sim.ts). Edit the source or generator and regenerate this file.

Coordinates are column, row from the top left, starting at zero. New riders are added per destination every six seconds, subject to the queue cap. Alternate depot rows show land tiles where coverage differs from the town center.

Each route uses a fresh treasury, centered stations, no bends and one American 4-4-0 coach. Fares are normal 1872 rates, without the bonus for new stations. Build includes track and two depots. Add $30,000 to start the train. Bridge and mountain counts are charged segments. A blank time and fare mean construction failed the opening survey.

The last two columns show matching freight markets, including goods that need an upstream service first. Farms, camps and mines appear only with places that buy their goods, and have no riders. Every pair of towns also supports mail and passengers once connected. Figures use the survey in the listed direction.

## Great Divide

64 × 40 tiles · $1,000,000 starting cash · Serve all 20 towns.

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
| Harrow ↔ Stillwater | $420,000 | 0 / 0 | 8s | $1,147.33 | Timber | — |
| Harrow ↔ Colby | $580,000 | 0 / 0 | 12s | $1,558.62 | — | Grain |
| Harrow ↔ Marlow | $760,000 | 0 / 0 | 16s | $1,890.16 | — | Furniture |
| Harrow ↔ Redfield | $860,000 | 0 / 0 | 20s | $2,346.24 | — | — |
| Harrow ↔ Ashford | $1,140,000 | 0 / 0 | — | — | Timber | — |
| Harrow ↔ Port Lomas | $1,560,000 | 0 / 0 | — | — | — | Furniture |
| Harrow ↔ Cutler | $1,300,000 | 0 / 0 | — | — | — | Grain |
| Harrow ↔ Norwood | $820,000 | 0 / 5 | 19s | $2,243.74 | — | — |
| Harrow ↔ Brandt | $960,000 | 0 / 4 | 22s | $2,225.83 | Timber | — |
| Harrow ↔ Linden | $1,140,000 | 0 / 0 | — | — | Timber | — |
| Harrow ↔ Eastmoor | $1,450,000 | 2 / 5 | — | — | — | Grain |
| Harrow ↔ Halloway | $1,670,000 | 2 / 5 | — | — | — | Furniture |
| Harrow ↔ Dunmore | $1,770,000 | 2 / 4 | — | — | — | — |
| Harrow ↔ Vesper | $2,065,000 | 1 / 3 | — | — | Timber | — |
| Harrow ↔ Quarry Bend | $1,790,000 | 2 / 5 | — | — | Timber | — |
| Harrow ↔ Sable Creek | $1,950,000 | 2 / 4 | — | — | Timber | — |
| Harrow ↔ Union Fork | $2,290,000 | 2 / 5 | — | — | — | Grain |
| Harrow ↔ Garrison | $2,550,000 | 2 / 7 | — | — | — | — |
| Harrow ↔ Cape Orchard | $2,690,000 | 2 / 6 | — | — | — | Furniture |
| Harrow ↔ Long Acre | $1,000,000 | 0 / 0 | — | — | — | Grain |
| Harrow ↔ Prairie Farm | $2,210,000 | 2 / 4 | — | — | — | Grain |
| Harrow ↔ Low Meadow | $1,890,000 | 2 / 0 | — | — | — | Grain |
| Stillwater ↔ Colby | $440,000 | 0 / 0 | 9s | $1,169.98 | Lumber | Grain |
| Stillwater ↔ Marlow | $440,000 | 0 / 0 | 9s | $1,130.90 | Lumber | — |
| Stillwater ↔ Redfield | $700,000 | 0 / 0 | 15s | $1,755.58 | — | Timber |
| Stillwater ↔ Ashford | $820,000 | 0 / 0 | 18s | $2,044.36 | — | — |
| Stillwater ↔ Port Lomas | $1,240,000 | 0 / 0 | — | — | Lumber | — |
| Stillwater ↔ Cutler | $1,060,000 | 0 / 0 | — | — | Lumber | Grain |
| Stillwater ↔ Norwood | $780,000 | 0 / 5 | 17s | $1,892.35 | — | Timber |
| Stillwater ↔ Brandt | $680,000 | 0 / 5 | 15s | $1,706.21 | — | — |
| Stillwater ↔ Linden | $820,000 | 0 / 0 | 18s | $2,135.48 | — | — |
| Stillwater ↔ Eastmoor | $1,290,000 | 2 / 5 | — | — | Lumber | Grain |
| Stillwater ↔ Halloway | $1,390,000 | 2 / 5 | — | — | Lumber | — |
| Stillwater ↔ Dunmore | $1,490,000 | 2 / 0 | — | — | — | Timber |
| Stillwater ↔ Vesper | $1,810,000 | 2 / 0 | — | — | — | — |
| Stillwater ↔ Quarry Bend | $1,750,000 | 2 / 5 | — | — | — | — |
| Stillwater ↔ Sable Creek | $1,670,000 | 2 / 5 | — | — | — | — |
| Stillwater ↔ Union Fork | $2,050,000 | 2 / 5 | — | — | Lumber | Grain |
| Stillwater ↔ Garrison | $2,270,000 | 2 / 9 | — | — | — | Timber |
| Stillwater ↔ Cape Orchard | $2,410,000 | 2 / 6 | — | — | Lumber | — |
| Stillwater ↔ Pike Camp | $440,000 | 0 / 0 | 9s | — | — | Timber |
| Stillwater ↔ Long Acre | $680,000 | 0 / 0 | 14s | — | — | Grain |
| Stillwater ↔ Fen Camp | $1,270,000 | 2 / 2 | — | — | — | Timber |
| Stillwater ↔ Prairie Farm | $1,930,000 | 2 / 5 | — | — | — | Grain |
| Stillwater ↔ Tall Pines | $2,510,000 | 2 / 8 | — | — | — | Timber |
| Stillwater ↔ Low Meadow | $1,570,000 | 2 / 0 | — | — | — | Grain |
| Colby ↔ Marlow | $500,000 | 0 / 0 | 10s | $1,358.91 | Grain | Furniture |
| Colby ↔ Redfield | $460,000 | 0 / 0 | 9s | $1,259.98 | Grain | — |
| Colby ↔ Ashford | $740,000 | 0 / 0 | 16s | $1,909.68 | Grain | Lumber |
| Colby ↔ Port Lomas | $1,200,000 | 0 / 0 | — | — | Grain | Furniture |
| Colby ↔ Cutler | $900,000 | 0 / 0 | 20s | $2,239.99 | — | — |
| Colby ↔ Norwood | $1,120,000 | 0 / 6 | — | — | Grain | — |
| Colby ↔ Brandt | $900,000 | 0 / 0 | 20s | $2,366.39 | Grain | Lumber |
| Colby ↔ Linden | $960,000 | 0 / 0 | 21s | $2,319.20 | Grain | — |
| Colby ↔ Eastmoor | $1,630,000 | 2 / 0 | — | — | — | — |
| Colby ↔ Halloway | $1,530,000 | 2 / 0 | — | — | Grain | Furniture |
| Colby ↔ Dunmore | $1,630,000 | 2 / 0 | — | — | Grain | — |
| Colby ↔ Vesper | $1,950,000 | 2 / 0 | — | — | Grain | — |
| Colby ↔ Quarry Bend | $2,090,000 | 2 / 0 | — | — | Grain | — |
| Colby ↔ Sable Creek | $1,930,000 | 2 / 0 | — | — | Grain | Lumber |
| Colby ↔ Union Fork | $2,390,000 | 2 / 0 | — | — | — | — |
| Colby ↔ Garrison | $2,410,000 | 2 / 5 | — | — | Grain | — |
| Colby ↔ Cape Orchard | $2,550,000 | 2 / 5 | — | — | Grain | Furniture |
| Marlow ↔ Redfield | $500,000 | 0 / 0 | 10s | $1,358.91 | Furniture | — |
| Marlow ↔ Ashford | $480,000 | 0 / 0 | 10s | $1,325.18 | — | Lumber |
| Marlow ↔ Port Lomas | $900,000 | 0 / 0 | 20s | $2,163.64 | — | — |
| Marlow ↔ Cutler | $840,000 | 0 / 0 | 19s | $2,012.27 | Furniture | Grain |
| Marlow ↔ Norwood | $840,000 | 0 / 0 | 18s | $2,146.83 | Furniture | — |
| Marlow ↔ Brandt | $580,000 | 0 / 0 | 12s | $1,476.99 | — | Lumber |
| Marlow ↔ Linden | $560,000 | 0 / 0 | 12s | $1,385.21 | Furniture | Coal |
| Marlow ↔ Eastmoor | $1,310,000 | 2 / 0 | — | — | Furniture | Grain |
| Marlow ↔ Halloway | $1,170,000 | 2 / 0 | — | — | — | — |
| Marlow ↔ Dunmore | $1,230,000 | 2 / 0 | — | — | Furniture | — |
| Marlow ↔ Vesper | $1,550,000 | 2 / 0 | — | — | Furniture | Coal |
| Marlow ↔ Quarry Bend | $1,770,000 | 2 / 0 | — | — | Furniture | Coal |
| Marlow ↔ Sable Creek | $1,610,000 | 2 / 0 | — | — | — | Lumber |
| Marlow ↔ Union Fork | $2,070,000 | 2 / 0 | — | — | Furniture | Grain |
| Marlow ↔ Garrison | $2,010,000 | 2 / 5 | — | — | Furniture | — |
| Marlow ↔ Cape Orchard | $2,125,000 | 1 / 5 | — | — | — | — |
| Marlow ↔ Upper Pit | $600,000 | 0 / 0 | 12s | — | — | Coal |
| Marlow ↔ Long Acre | $340,000 | 0 / 0 | 6s | — | — | Grain |
| Marlow ↔ Gray Pit | $1,450,000 | 2 / 0 | — | — | — | Coal |
| Marlow ↔ Prairie Farm | $1,750,000 | 2 / 0 | — | — | — | Grain |
| Marlow ↔ Low Meadow | $1,290,000 | 2 / 0 | — | — | — | Grain |
| Redfield ↔ Ashford | $480,000 | 0 / 0 | 10s | $1,222.80 | Timber | — |
| Redfield ↔ Port Lomas | $960,000 | 0 / 0 | 22s | $2,225.83 | — | Furniture |
| Redfield ↔ Cutler | $540,000 | 0 / 0 | 11s | $1,458.53 | — | Grain |
| Redfield ↔ Norwood | $1,220,000 | 0 / 0 | — | — | — | — |
| Redfield ↔ Brandt | $980,000 | 0 / 0 | — | — | Timber | — |
| Redfield ↔ Linden | $760,000 | 0 / 0 | 17s | $2,044.52 | Timber | — |
| Redfield ↔ Eastmoor | $1,710,000 | 2 / 0 | — | — | — | Grain |
| Redfield ↔ Halloway | $1,570,000 | 2 / 0 | — | — | — | Furniture |
| Redfield ↔ Dunmore | $1,390,000 | 2 / 0 | — | — | — | — |
| Redfield ↔ Vesper | $1,710,000 | 2 / 0 | — | — | Timber | — |
| Redfield ↔ Quarry Bend | $2,170,000 | 2 / 0 | — | — | Timber | — |
| Redfield ↔ Sable Creek | $2,010,000 | 2 / 0 | — | — | Timber | — |
| Redfield ↔ Union Fork | $2,470,000 | 2 / 0 | — | — | — | Grain |
| Redfield ↔ Garrison | $2,290,000 | 2 / 5 | — | — | — | — |
| Redfield ↔ Cape Orchard | $2,310,000 | 2 / 5 | — | — | — | Furniture |
| Redfield ↔ Long Acre | $580,000 | 0 / 0 | 12s | — | — | Grain |
| Redfield ↔ Prairie Farm | $2,150,000 | 2 / 0 | — | — | — | Grain |
| Redfield ↔ Low Meadow | $1,450,000 | 2 / 0 | — | — | — | Grain |
| Ashford ↔ Port Lomas | $580,000 | 0 / 0 | 12s | $1,486.10 | Lumber | — |
| Ashford ↔ Cutler | $500,000 | 0 / 0 | 10s | $1,358.91 | Lumber | Grain |
| Ashford ↔ Norwood | $1,180,000 | 0 / 0 | — | — | — | Timber |
| Ashford ↔ Brandt | $800,000 | 0 / 0 | 17s | $2,002.10 | — | — |
| Ashford ↔ Linden | $500,000 | 0 / 0 | 10s | $1,302.59 | — | — |
| Ashford ↔ Eastmoor | $1,450,000 | 2 / 0 | — | — | Lumber | Grain |
| Ashford ↔ Halloway | $1,335,000 | 3 / 0 | — | — | Lumber | — |
| Ashford ↔ Dunmore | $1,050,000 | 2 / 0 | — | — | — | Timber |
| Ashford ↔ Vesper | $1,355,000 | 3 / 0 | — | — | — | — |
| Ashford ↔ Quarry Bend | $1,935,000 | 3 / 0 | — | — | — | — |
| Ashford ↔ Sable Creek | $1,750,000 | 2 / 0 | — | — | — | — |
| Ashford ↔ Union Fork | $2,235,000 | 3 / 0 | — | — | Lumber | Grain |
| Ashford ↔ Garrison | $2,030,000 | 2 / 4 | — | — | — | Timber |
| Ashford ↔ Cape Orchard | $1,930,000 | 2 / 5 | — | — | Lumber | — |
| Ashford ↔ Pike Camp | $1,120,000 | 0 / 0 | — | — | — | Timber |
| Ashford ↔ Long Acre | $360,000 | 0 / 0 | 7s | — | — | Grain |
| Ashford ↔ Fen Camp | $1,030,000 | 2 / 0 | — | — | — | Timber |
| Ashford ↔ Prairie Farm | $1,890,000 | 2 / 2 | — | — | — | Grain |
| Ashford ↔ Tall Pines | $2,030,000 | 2 / 0 | — | — | — | Timber |
| Ashford ↔ Low Meadow | $1,070,000 | 2 / 0 | — | — | — | Grain |
| Port Lomas ↔ Cutler | $720,000 | 0 / 0 | 16s | $1,942.13 | Furniture | Grain |
| Port Lomas ↔ Norwood | $1,240,000 | 0 / 0 | — | — | Furniture | — |
| Port Lomas ↔ Brandt | $860,000 | 0 / 0 | 19s | $2,440.09 | — | Lumber |
| Port Lomas ↔ Linden | $520,000 | 0 / 0 | 11s | $1,428.46 | Furniture | Coal |
| Port Lomas ↔ Eastmoor | $1,430,000 | 2 / 0 | — | — | Furniture | Grain |
| Port Lomas ↔ Halloway | $1,090,000 | 2 / 0 | — | — | — | — |
| Port Lomas ↔ Dunmore | $810,000 | 2 / 0 | 16s | $1,890.16 | Furniture | — |
| Port Lomas ↔ Vesper | $850,000 | 2 / 0 | 18s | $2,146.83 | Furniture | Coal |
| Port Lomas ↔ Quarry Bend | $1,750,000 | 2 / 0 | — | — | Furniture | Coal |
| Port Lomas ↔ Sable Creek | $1,485,000 | 1 / 0 | — | — | — | Lumber |
| Port Lomas ↔ Union Fork | $1,945,000 | 1 / 0 | — | — | Furniture | Grain |
| Port Lomas ↔ Garrison | $1,765,000 | 1 / 4 | — | — | Furniture | — |
| Port Lomas ↔ Cape Orchard | $1,490,000 | 2 / 4 | — | — | — | — |
| Port Lomas ↔ Upper Pit | $1,120,000 | 0 / 0 | — | — | — | Coal |
| Port Lomas ↔ Long Acre | $660,000 | 0 / 0 | 14s | — | — | Grain |
| Port Lomas ↔ Gray Pit | $1,150,000 | 2 / 0 | — | — | — | Coal |
| Port Lomas ↔ Prairie Farm | $1,650,000 | 2 / 4 | — | — | — | Grain |
| Port Lomas ↔ Low Meadow | $590,000 | 2 / 0 | 11s | — | — | Grain |
| Cutler ↔ Norwood | $1,580,000 | 0 / 0 | — | — | Grain | — |
| Cutler ↔ Brandt | $1,200,000 | 0 / 0 | — | — | Grain | Lumber |
| Cutler ↔ Linden | $880,000 | 0 / 0 | 19s | $2,206.32 | Grain | — |
| Cutler ↔ Eastmoor | $1,830,000 | 2 / 0 | — | — | — | — |
| Cutler ↔ Halloway | $1,690,000 | 2 / 0 | — | — | Grain | Furniture |
| Cutler ↔ Dunmore | $1,430,000 | 2 / 0 | — | — | Grain | — |
| Cutler ↔ Vesper | $1,430,000 | 2 / 0 | — | — | Grain | — |
| Cutler ↔ Quarry Bend | $2,290,000 | 2 / 0 | — | — | Grain | — |
| Cutler ↔ Sable Creek | $2,155,000 | 3 / 0 | — | — | Grain | Lumber |
| Cutler ↔ Union Fork | $2,590,000 | 2 / 0 | — | — | — | — |
| Cutler ↔ Garrison | $2,385,000 | 1 / 4 | — | — | Grain | — |
| Cutler ↔ Cape Orchard | $2,110,000 | 2 / 4 | — | — | Grain | Furniture |
| Norwood ↔ Brandt | $480,000 | 0 / 0 | 10s | $1,325.18 | Timber | — |
| Norwood ↔ Linden | $860,000 | 0 / 0 | 19s | $2,265.09 | Timber | — |
| Norwood ↔ Eastmoor | $730,000 | 2 / 0 | 15s | $1,706.21 | — | Grain |
| Norwood ↔ Halloway | $925,000 | 1 / 0 | 19s | $2,328.94 | — | Furniture |
| Norwood ↔ Dunmore | $1,230,000 | 2 / 0 | — | — | — | — |
| Norwood ↔ Vesper | $1,630,000 | 2 / 0 | — | — | Timber | — |
| Norwood ↔ Quarry Bend | $1,070,000 | 2 / 0 | — | — | Timber | — |
| Norwood ↔ Sable Creek | $1,230,000 | 2 / 0 | — | — | Timber | — |
| Norwood ↔ Union Fork | $1,570,000 | 2 / 0 | — | — | — | Grain |
| Norwood ↔ Garrison | $1,830,000 | 2 / 0 | — | — | — | — |
| Norwood ↔ Cape Orchard | $1,945,000 | 1 / 4 | — | — | — | Furniture |
| Norwood ↔ Long Acre | $920,000 | 0 / 0 | 21s | — | — | Grain |
| Norwood ↔ Prairie Farm | $1,490,000 | 2 / 0 | — | — | — | Grain |
| Norwood ↔ Low Meadow | $1,555,000 | 3 / 0 | — | — | — | Grain |
| Brandt ↔ Linden | $480,000 | 0 / 0 | 10s | $1,325.18 | — | — |
| Brandt ↔ Eastmoor | $830,000 | 2 / 0 | 17s | $1,892.35 | Lumber | Grain |
| Brandt ↔ Halloway | $810,000 | 2 / 0 | 17s | $1,904.59 | Lumber | — |
| Brandt ↔ Dunmore | $910,000 | 2 / 0 | 18s | $2,276.70 | — | Timber |
| Brandt ↔ Vesper | $1,290,000 | 2 / 0 | — | — | — | — |
| Brandt ↔ Quarry Bend | $1,290,000 | 2 / 0 | — | — | — | — |
| Brandt ↔ Sable Creek | $1,130,000 | 2 / 0 | — | — | — | — |
| Brandt ↔ Union Fork | $1,590,000 | 2 / 0 | — | — | Lumber | Grain |
| Brandt ↔ Garrison | $1,690,000 | 2 / 4 | — | — | — | Timber |
| Brandt ↔ Cape Orchard | $1,830,000 | 2 / 2 | — | — | Lumber | — |
| Brandt ↔ Pike Camp | $800,000 | 0 / 4 | 17s | — | — | Timber |
| Brandt ↔ Long Acre | $540,000 | 0 / 0 | 11s | — | — | Grain |
| Brandt ↔ Fen Camp | $690,000 | 2 / 0 | 13s | — | — | Timber |
| Brandt ↔ Prairie Farm | $1,325,000 | 1 / 0 | — | — | — | Grain |
| Brandt ↔ Tall Pines | $1,930,000 | 2 / 5 | — | — | — | Timber |
| Brandt ↔ Low Meadow | $1,190,000 | 2 / 0 | — | — | — | Grain |
| Linden ↔ Eastmoor | $1,150,000 | 6 / 0 | — | — | — | Grain |
| Linden ↔ Halloway | $910,000 | 2 / 0 | 19s | $2,071.86 | Coal | Furniture |
| Linden ↔ Dunmore | $770,000 | 2 / 0 | 16s | $1,805.21 | — | Timber |
| Linden ↔ Vesper | $1,090,000 | 2 / 0 | — | — | — | — |
| Linden ↔ Quarry Bend | $1,510,000 | 2 / 0 | — | — | — | — |
| Linden ↔ Sable Creek | $1,350,000 | 2 / 0 | — | — | — | — |
| Linden ↔ Union Fork | $1,810,000 | 2 / 0 | — | — | — | Grain |
| Linden ↔ Garrison | $1,630,000 | 2 / 5 | — | — | — | Timber |
| Linden ↔ Cape Orchard | $1,690,000 | 2 / 5 | — | — | Coal | Furniture |
| Linden ↔ Pike Camp | $1,120,000 | 0 / 6 | — | — | — | Timber |
| Linden ↔ Long Acre | $320,000 | 0 / 0 | 6s | — | — | Grain |
| Linden ↔ Fen Camp | $630,000 | 2 / 0 | 12s | — | — | Timber |
| Linden ↔ Prairie Farm | $1,490,000 | 2 / 0 | — | — | — | Grain |
| Linden ↔ Tall Pines | $1,790,000 | 2 / 5 | — | — | — | Timber |
| Linden ↔ Low Meadow | $850,000 | 2 / 0 | 17s | — | — | Grain |
| Eastmoor ↔ Halloway | $480,000 | 0 / 0 | 10s | $1,325.18 | Grain | Furniture |
| Eastmoor ↔ Dunmore | $840,000 | 0 / 0 | 19s | $2,249.08 | Grain | — |
| Eastmoor ↔ Vesper | $1,200,000 | 0 / 0 | — | — | Grain | — |
| Eastmoor ↔ Quarry Bend | $560,000 | 0 / 0 | 12s | $1,412.87 | Grain | — |
| Eastmoor ↔ Sable Creek | $600,000 | 0 / 0 | 13s | $1,467.93 | Grain | Lumber |
| Eastmoor ↔ Union Fork | $940,000 | 0 / 0 | 21s | $2,467.75 | — | — |
| Eastmoor ↔ Garrison | $1,200,000 | 0 / 0 | — | — | Grain | — |
| Eastmoor ↔ Cape Orchard | $1,440,000 | 0 / 8 | — | — | Grain | Furniture |
| Halloway ↔ Dunmore | $500,000 | 0 / 0 | 10s | $1,358.91 | Furniture | — |
| Halloway ↔ Vesper | $820,000 | 0 / 0 | 18s | $2,163.84 | Furniture | Coal |
| Halloway ↔ Quarry Bend | $760,000 | 0 / 0 | 17s | $1,849.39 | Furniture | Coal |
| Halloway ↔ Sable Creek | $540,000 | 0 / 0 | 11s | $1,388.16 | — | Lumber |
| Halloway ↔ Union Fork | $1,000,000 | 0 / 0 | — | — | Furniture | Grain |
| Halloway ↔ Garrison | $980,000 | 0 / 4 | — | — | Furniture | — |
| Halloway ↔ Cape Orchard | $1,120,000 | 0 / 4 | — | — | — | — |
| Halloway ↔ Upper Pit | $1,030,000 | 2 / 0 | — | — | — | Coal |
| Halloway ↔ Long Acre | $1,090,000 | 2 / 0 | — | — | — | Grain |
| Halloway ↔ Gray Pit | $440,000 | 0 / 0 | 9s | — | — | Coal |
| Halloway ↔ Prairie Farm | $680,000 | 0 / 0 | 15s | — | — | Grain |
| Halloway ↔ Low Meadow | $920,000 | 0 / 0 | 21s | — | — | Grain |
| Dunmore ↔ Vesper | $500,000 | 0 / 0 | 10s | $1,302.59 | Timber | — |
| Dunmore ↔ Quarry Bend | $1,160,000 | 0 / 0 | — | — | Timber | — |
| Dunmore ↔ Sable Creek | $840,000 | 0 / 0 | 18s | $2,146.83 | Timber | — |
| Dunmore ↔ Union Fork | $1,260,000 | 0 / 3 | — | — | — | Grain |
| Dunmore ↔ Garrison | $1,080,000 | 0 / 4 | — | — | — | — |
| Dunmore ↔ Cape Orchard | $1,020,000 | 0 / 5 | — | — | — | Furniture |
| Dunmore ↔ Long Acre | $990,000 | 2 / 0 | — | — | — | Grain |
| Dunmore ↔ Prairie Farm | $940,000 | 0 / 4 | 21s | — | — | Grain |
| Dunmore ↔ Low Meadow | $520,000 | 0 / 0 | 11s | — | — | Grain |
| Vesper ↔ Quarry Bend | $1,400,000 | 0 / 0 | — | — | — | — |
| Vesper ↔ Sable Creek | $1,080,000 | 0 / 0 | — | — | — | — |
| Vesper ↔ Union Fork | $1,400,000 | 0 / 5 | — | — | — | Grain |
| Vesper ↔ Garrison | $1,080,000 | 0 / 0 | — | — | — | Timber |
| Vesper ↔ Cape Orchard | $780,000 | 0 / 4 | 18s | $1,975.60 | Coal | Furniture |
| Vesper ↔ Pike Camp | $1,970,000 | 2 / 4 | — | — | — | Timber |
| Vesper ↔ Long Acre | $1,310,000 | 2 / 0 | — | — | — | Grain |
| Vesper ↔ Fen Camp | $760,000 | 0 / 0 | 16s | — | — | Timber |
| Vesper ↔ Prairie Farm | $1,060,000 | 0 / 6 | — | — | — | Grain |
| Vesper ↔ Tall Pines | $1,080,000 | 0 / 5 | — | — | — | Timber |
| Vesper ↔ Low Meadow | $400,000 | 0 / 0 | 8s | — | — | Grain |
| Quarry Bend ↔ Sable Creek | $420,000 | 0 / 0 | 8s | $1,321.71 | — | — |
| Quarry Bend ↔ Union Fork | $600,000 | 0 / 0 | 13s | $1,467.93 | — | Grain |
| Quarry Bend ↔ Garrison | $960,000 | 0 / 0 | 21s | $2,338.44 | — | Timber |
| Quarry Bend ↔ Cape Orchard | $1,360,000 | 0 / 0 | — | — | Coal | Furniture |
| Quarry Bend ↔ Pike Camp | $1,630,000 | 2 / 4 | — | — | — | Timber |
| Quarry Bend ↔ Long Acre | $1,715,000 | 3 / 0 | — | — | — | Grain |
| Quarry Bend ↔ Fen Camp | $1,020,000 | 0 / 0 | — | — | — | Timber |
| Quarry Bend ↔ Prairie Farm | $640,000 | 0 / 0 | 14s | — | — | Grain |
| Quarry Bend ↔ Tall Pines | $1,260,000 | 0 / 0 | — | — | — | Timber |
| Quarry Bend ↔ Low Meadow | $1,580,000 | 0 / 0 | — | — | — | Grain |
| Sable Creek ↔ Union Fork | $560,000 | 0 / 0 | 12s | $1,412.87 | Lumber | Grain |
| Sable Creek ↔ Garrison | $700,000 | 0 / 0 | 15s | $1,755.58 | — | Timber |
| Sable Creek ↔ Cape Orchard | $1,040,000 | 0 / 0 | — | — | Lumber | — |
| Sable Creek ↔ Pike Camp | $1,790,000 | 2 / 4 | — | — | — | Timber |
| Sable Creek ↔ Long Acre | $1,530,000 | 2 / 0 | — | — | — | Grain |
| Sable Creek ↔ Fen Camp | $820,000 | 0 / 0 | 18s | — | — | Timber |
| Sable Creek ↔ Prairie Farm | $360,000 | 0 / 0 | 7s | — | — | Grain |
| Sable Creek ↔ Tall Pines | $940,000 | 0 / 0 | 20s | — | — | Timber |
| Sable Creek ↔ Low Meadow | $1,260,000 | 0 / 0 | — | — | — | Grain |
| Union Fork ↔ Garrison | $560,000 | 0 / 0 | 12s | $1,531.51 | Grain | — |
| Union Fork ↔ Cape Orchard | $1,000,000 | 0 / 0 | — | — | Grain | Furniture |
| Garrison ↔ Cape Orchard | $580,000 | 0 / 0 | 12s | $1,558.62 | — | Furniture |
| Garrison ↔ Long Acre | $1,810,000 | 2 / 5 | — | — | — | Grain |
| Garrison ↔ Prairie Farm | $440,000 | 0 / 0 | 9s | — | — | Grain |
| Garrison ↔ Low Meadow | $1,380,000 | 0 / 3 | — | — | — | Grain |
| Cape Orchard ↔ Upper Pit | $2,050,000 | 2 / 2 | — | — | — | Coal |
| Cape Orchard ↔ Long Acre | $1,910,000 | 2 / 5 | — | — | — | Grain |
| Cape Orchard ↔ Gray Pit | $800,000 | 0 / 3 | 17s | — | — | Coal |
| Cape Orchard ↔ Prairie Farm | $820,000 | 0 / 0 | 18s | — | — | Grain |
| Cape Orchard ↔ Low Meadow | $1,080,000 | 0 / 4 | — | — | — | Grain |

## Iron Valley

22 × 14 tiles · $1,000,000 starting cash · Serve all 5 towns.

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
| Pine Ridge ↔ Mill Creek | $420,000 | 0 / 0 | 8s | $1,147.33 | Timber | — |
| Pine Ridge ↔ Fairfield | $460,000 | 0 / 0 | 9s | $1,259.98 | — | Grain |
| Pine Ridge ↔ Kingsport | $890,000 | 2 / 0 | 19s | $1,974.20 | — | Furniture |
| Pine Ridge ↔ Iron Hill | $670,000 | 2 / 0 | 13s | $1,830.07 | Timber | — |
| Pine Ridge ↔ Meadow Farm | $890,000 | 2 / 0 | 19s | — | — | Grain |
| Mill Creek ↔ Fairfield | $340,000 | 0 / 0 | 6s | $1,035.82 | Lumber | Grain |
| Mill Creek ↔ Kingsport | $570,000 | 2 / 0 | 11s | $1,317.03 | Lumber | — |
| Mill Creek ↔ Iron Hill | $535,000 | 3 / 0 | 9s | $1,221.60 | — | — |
| Mill Creek ↔ Birch Camp | $320,000 | 0 / 0 | 6s | — | — | Timber |
| Mill Creek ↔ Meadow Farm | $610,000 | 2 / 0 | 12s | — | — | Grain |
| Fairfield ↔ Kingsport | $690,000 | 2 / 0 | 14s | $1,737.07 | Grain | Furniture |
| Fairfield ↔ Iron Hill | $725,000 | 1 / 0 | 15s | $1,755.58 | Grain | — |
| Kingsport ↔ Iron Hill | $420,000 | 0 / 0 | 9s | $1,064.99 | Furniture | Coal |
| Kingsport ↔ Meadow Farm | $300,000 | 0 / 0 | 5s | — | — | Grain |
| Kingsport ↔ West Pit | $890,000 | 2 / 0 | 19s | — | — | Coal |
| Iron Hill ↔ Birch Camp | $490,000 | 2 / 0 | 9s | — | — | Timber |
| Iron Hill ↔ Meadow Farm | $320,000 | 0 / 0 | 6s | — | — | Grain |

## Cedar Bend

28 × 17 tiles · $1,000,000 starting cash · Serve all 8 towns and deliver 10 loads of Furniture.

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
| Westfield ↔ Greenbank | $360,000 | 0 / 1 | 7s | $1,013.21 | — | Timber |
| Westfield ↔ Alder Mill | $440,000 | 0 / 2 | 9s | $1,130.90 | — | — |
| Westfield ↔ Dale | $660,000 | 0 / 1 | 14s | $1,638.32 | — | Grain |
| Westfield ↔ Easton | $870,000 | 2 / 2 | 18s | $1,981.34 | Coal | Furniture |
| Westfield ↔ Larch | $830,000 | 2 / 4 | 17s | $2,236.75 | — | Timber |
| Westfield ↔ Granary | $1,090,000 | 2 / 4 | — | — | — | Grain |
| Westfield ↔ Coal Bluff | $1,145,000 | 1 / 3 | — | — | — | — |
| Westfield ↔ Spruce Camp | $320,000 | 0 / 4 | 6s | — | — | Timber |
| Westfield ↔ South Farm | $905,000 | 1 / 1 | 19s | — | — | Grain |
| Greenbank ↔ Alder Mill | $400,000 | 0 / 0 | 8s | $1,042.52 | Timber | — |
| Greenbank ↔ Dale | $400,000 | 0 / 0 | 8s | $1,117.65 | — | Grain |
| Greenbank ↔ Easton | $710,000 | 2 / 0 | 15s | $1,832.67 | — | Furniture |
| Greenbank ↔ Larch | $910,000 | 2 / 0 | 19s | $2,071.86 | — | — |
| Greenbank ↔ Granary | $1,050,000 | 2 / 0 | — | — | — | Grain |
| Greenbank ↔ Coal Bluff | $1,010,000 | 2 / 2 | — | — | Timber | — |
| Greenbank ↔ South Farm | $820,000 | 4 / 0 | 16s | — | — | Grain |
| Alder Mill ↔ Dale | $440,000 | 0 / 0 | 9s | $1,221.60 | Lumber | Grain |
| Alder Mill ↔ Easton | $505,000 | 1 / 0 | 10s | $1,222.80 | Lumber | — |
| Alder Mill ↔ Larch | $610,000 | 2 / 0 | 12s | $1,412.87 | — | Timber |
| Alder Mill ↔ Granary | $750,000 | 2 / 0 | 16s | $1,935.65 | Lumber | Grain |
| Alder Mill ↔ Coal Bluff | $830,000 | 2 / 2 | 18s | $1,819.42 | — | — |
| Alder Mill ↔ Spruce Camp | $300,000 | 0 / 0 | 5s | — | — | Timber |
| Alder Mill ↔ South Farm | $585,000 | 1 / 0 | 11s | — | — | Grain |
| Dale ↔ Easton | $610,000 | 2 / 0 | 12s | $1,385.21 | Grain | Furniture |
| Dale ↔ Larch | $785,000 | 1 / 0 | 16s | $2,045.39 | Grain | — |
| Dale ↔ Granary | $925,000 | 1 / 0 | 20s | $2,138.10 | — | — |
| Dale ↔ Coal Bluff | $710,000 | 2 / 2 | 15s | $1,832.67 | Grain | — |
| Easton ↔ Larch | $380,000 | 0 / 0 | 8s | $965.88 | Furniture | — |
| Easton ↔ Granary | $440,000 | 0 / 0 | 9s | $1,130.90 | Furniture | Grain |
| Easton ↔ Coal Bluff | $400,000 | 0 / 2 | 8s | $1,117.65 | Furniture | Coal |
| Easton ↔ South Farm | $320,000 | 0 / 0 | 6s | — | — | Grain |
| Easton ↔ Hollow Mine | $850,000 | 2 / 0 | 18s | — | — | Coal |
| Larch ↔ Granary | $360,000 | 0 / 0 | 7s | $959.72 | — | Grain |
| Larch ↔ Coal Bluff | $600,000 | 0 / 2 | 13s | $1,509.87 | Timber | — |
| Larch ↔ South Farm | $600,000 | 0 / 0 | 13s | — | — | Grain |
| Granary ↔ Coal Bluff | $460,000 | 0 / 2 | 10s | $1,165.06 | Grain | — |
| Coal Bluff ↔ Spruce Camp | $990,000 | 2 / 2 | — | — | — | Timber |
| Coal Bluff ↔ South Farm | $340,000 | 0 / 2 | 7s | — | — | Grain |
