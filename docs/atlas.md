# Scenario atlas

[Handbook](README.md) · [Scenario authoring](scenarios.md)

Generated with `node scripts/atlas.mjs` using [scenario data](../src/maps/scenarios.ts) and the [simulation](../src/sim/sim.ts). Edit the source or generator and regenerate this file.

Coordinates are column, row from the top left, starting at zero. New riders are added per destination every six seconds, subject to the queue cap. Alternate depot rows show land tiles where coverage differs from the town center.

Each route uses a fresh treasury, centered stations, no bends and one American 4-4-0 coach. Fares are normal 1872 rates, without the bonus for new stations. Build includes track and two depots. Add $30,000 to start the train. Bridge and mountain counts are charged segments. A blank time and fare mean construction failed the opening survey.

The last two columns show matching freight markets, including goods that need an upstream service first. Farms, camps and mines appear only with places that buy their goods, and have no riders. Every pair of towns also supports mail and passengers once connected. Figures use the survey in the listed direction.

## Great Divide

64 × 40 tiles · $1,000,000 starting cash · Serve all 20 towns.

Start with timber from Harrow to Stillwater. Take the paper on to Marlow.

### Great Divide towns and industries

| Center | Tile | New riders | Sites | Makes | Accepts besides mail |
| --- | --- | ---: | --- | --- | --- |
| Harrow | 6, 5 | 5 | Logging camp | Timber | Food, Paper, Merchandise |
| Stillwater | 10, 11 | 4 | Paper mill | Timber → Paper | Food, Paper, Merchandise, Timber |
| Colby | 4, 16 | 3 | Farm | Grain | Food, Paper, Merchandise |
| Marlow | 13, 18 | 8 | Flour mill, Factory | Grain → Food, Steel → Merchandise | Food, Paper, Merchandise, Grain, Steel |
| Redfield | 6, 24 | 3 | Logging camp | Timber | Food, Paper, Merchandise |
| Ashford | 14, 27 | 4 | Paper mill | Timber → Paper | Food, Paper, Merchandise, Timber |
| Port Lomas | 23, 33 | 9 | Flour mill | Grain → Food | Food, Paper, Merchandise, Grain |
| Cutler | 8, 34 | 3 | Farm | Grain | Food, Paper, Merchandise |
| Norwood | 24, 5 | 4 | Logging camp | Timber | Food, Paper, Merchandise |
| Brandt | 23, 14 | 5 | Paper mill, Steel mill | Timber → Paper, Coal → Steel | Food, Paper, Merchandise, Timber, Coal |
| Linden | 22, 23 | 3 | Coal mine | Coal | Food, Paper, Merchandise |
| Eastmoor | 37, 8 | 5 | Farm, Factory | Grain, Steel → Merchandise | Food, Paper, Merchandise, Steel |
| Halloway | 38, 17 | 10 | Flour mill | Grain → Food | Food, Paper, Merchandise, Grain |
| Dunmore | 36, 26 | 4 | Logging camp | Timber | Food, Paper, Merchandise |
| Vesper | 40, 34 | 3 | Coal mine | Coal | Food, Paper, Merchandise |
| Quarry Bend | 47, 5 | 3 | Coal mine | Coal | Food, Paper, Merchandise |
| Sable Creek | 47, 13 | 4 | Paper mill | Timber → Paper | Food, Paper, Merchandise, Timber |
| Union Fork | 57, 10 | 6 | Farm, Steel mill | Grain, Coal → Steel | Food, Paper, Merchandise, Coal |
| Garrison | 58, 21 | 4 | Logging camp | Timber | Food, Paper, Merchandise |
| Cape Orchard | 56, 32 | 7 | Flour mill | Grain → Food | Food, Paper, Merchandise, Grain |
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
| Marlow | 12, 17 | — | Factory (Merchandise) |
| Marlow | 12, 18 | — | Factory (Merchandise) |
| Marlow | 12, 19 | — | Factory (Merchandise) |
| Port Lomas | 24, 32 | Farm (Grain) | — |
| Port Lomas | 24, 33 | Farm (Grain) | — |
| Port Lomas | 24, 34 | Farm (Grain) | — |
| Brandt | 22, 13 | — | Steel mill (Steel) |
| Brandt | 22, 14 | — | Steel mill (Steel) |
| Brandt | 22, 15 | — | Steel mill (Steel) |
| Eastmoor | 36, 7 | — | Factory (Merchandise) |
| Eastmoor | 36, 8 | — | Factory (Merchandise) |
| Eastmoor | 36, 9 | — | Factory (Merchandise) |
| Halloway | 39, 16 | Coal mine (Coal) | — |
| Halloway | 39, 17 | Coal mine (Coal) | — |
| Halloway | 39, 18 | Coal mine (Coal) | — |
| Union Fork | 56, 9 | — | Steel mill (Steel) |
| Union Fork | 56, 10 | — | Steel mill (Steel) |
| Union Fork | 56, 11 | — | Steel mill (Steel) |

### Great Divide route quotes

| Town pair | Build | Bridge / mountain | One way | Per rider | First to second | Second to first |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Harrow ↔ Stillwater | $420,000 | 0 / 0 | 23s | $1,184.76 | Timber | Paper |
| Harrow ↔ Colby | $580,000 | 0 / 0 | 36s | $1,558.62 | — | — |
| Harrow ↔ Marlow | $760,000 | 0 / 0 | 48s | $1,890.16 | — | Food, Merchandise |
| Harrow ↔ Redfield | $860,000 | 0 / 0 | 58s | $2,407.73 | — | — |
| Harrow ↔ Ashford | $1,140,000 | 0 / 0 | — | — | Timber | Paper |
| Harrow ↔ Port Lomas | $1,560,000 | 0 / 0 | — | — | — | Food |
| Harrow ↔ Cutler | $1,300,000 | 0 / 0 | — | — | — | — |
| Harrow ↔ Norwood | $820,000 | 0 / 5 | 56s | $2,274.17 | — | — |
| Harrow ↔ Brandt | $960,000 | 0 / 4 | 64s | $2,277.62 | Timber | Paper |
| Harrow ↔ Linden | $1,140,000 | 0 / 0 | — | — | — | — |
| Harrow ↔ Eastmoor | $1,450,000 | 2 / 5 | — | — | — | Merchandise |
| Harrow ↔ Halloway | $1,670,000 | 2 / 5 | — | — | — | Food |
| Harrow ↔ Dunmore | $1,770,000 | 2 / 4 | — | — | — | — |
| Harrow ↔ Vesper | $2,065,000 | 1 / 3 | — | — | — | — |
| Harrow ↔ Quarry Bend | $1,790,000 | 2 / 5 | — | — | — | — |
| Harrow ↔ Sable Creek | $1,950,000 | 2 / 4 | — | — | Timber | Paper |
| Harrow ↔ Union Fork | $2,290,000 | 2 / 5 | — | — | — | — |
| Harrow ↔ Garrison | $2,550,000 | 2 / 7 | — | — | — | — |
| Harrow ↔ Cape Orchard | $2,690,000 | 2 / 6 | — | — | — | Food |
| Stillwater ↔ Colby | $440,000 | 0 / 0 | 25s | $1,239.53 | Paper | — |
| Stillwater ↔ Marlow | $440,000 | 0 / 0 | 25s | $1,197.69 | Paper | Food, Merchandise |
| Stillwater ↔ Redfield | $700,000 | 0 / 0 | 45s | $1,755.58 | Paper | Timber |
| Stillwater ↔ Ashford | $820,000 | 0 / 0 | 53s | $2,073.42 | Paper | Paper |
| Stillwater ↔ Port Lomas | $1,240,000 | 0 / 0 | — | — | Paper | Food |
| Stillwater ↔ Cutler | $1,060,000 | 0 / 0 | — | — | Paper | — |
| Stillwater ↔ Norwood | $780,000 | 0 / 5 | 51s | $1,892.35 | Paper | Timber |
| Stillwater ↔ Brandt | $680,000 | 0 / 5 | 44s | $1,735.21 | Paper | Paper |
| Stillwater ↔ Linden | $820,000 | 0 / 0 | 52s | $2,197.79 | Paper | — |
| Stillwater ↔ Eastmoor | $1,330,000 | 2 / 5 | — | — | Paper | Merchandise |
| Stillwater ↔ Halloway | $1,390,000 | 2 / 5 | — | — | Paper | Food |
| Stillwater ↔ Dunmore | $1,490,000 | 2 / 0 | — | — | Paper | Timber |
| Stillwater ↔ Vesper | $1,810,000 | 2 / 0 | — | — | Paper | — |
| Stillwater ↔ Quarry Bend | $1,790,000 | 2 / 5 | — | — | Paper | — |
| Stillwater ↔ Sable Creek | $1,670,000 | 2 / 5 | — | — | Paper | Paper |
| Stillwater ↔ Union Fork | $2,050,000 | 2 / 5 | — | — | Paper | — |
| Stillwater ↔ Garrison | $2,270,000 | 2 / 9 | — | — | Paper | Timber |
| Stillwater ↔ Cape Orchard | $2,410,000 | 2 / 6 | — | — | Paper | Food |
| Stillwater ↔ Pike Camp | $440,000 | 0 / 0 | 26s | — | — | Timber |
| Stillwater ↔ Fen Camp | $1,270,000 | 2 / 2 | — | — | — | Timber |
| Stillwater ↔ Tall Pines | $2,510,000 | 2 / 8 | — | — | — | Timber |
| Colby ↔ Marlow | $500,000 | 0 / 0 | 30s | $1,358.91 | Grain | Food, Merchandise |
| Colby ↔ Redfield | $460,000 | 0 / 0 | 27s | $1,259.98 | — | — |
| Colby ↔ Ashford | $740,000 | 0 / 0 | 47s | $1,940.39 | — | Paper |
| Colby ↔ Port Lomas | $1,200,000 | 0 / 0 | — | — | Grain | Food |
| Colby ↔ Cutler | $900,000 | 0 / 0 | 59s | $2,268.64 | — | — |
| Colby ↔ Norwood | $1,120,000 | 0 / 6 | — | — | — | — |
| Colby ↔ Brandt | $900,000 | 0 / 0 | 60s | $2,366.39 | — | Paper |
| Colby ↔ Linden | $960,000 | 0 / 0 | 63s | $2,319.20 | — | — |
| Colby ↔ Eastmoor | $1,630,000 | 2 / 0 | — | — | — | Merchandise |
| Colby ↔ Halloway | $1,530,000 | 2 / 0 | — | — | Grain | Food |
| Colby ↔ Dunmore | $1,630,000 | 2 / 0 | — | — | — | — |
| Colby ↔ Vesper | $1,950,000 | 2 / 0 | — | — | — | — |
| Colby ↔ Quarry Bend | $2,090,000 | 2 / 0 | — | — | — | — |
| Colby ↔ Sable Creek | $1,930,000 | 2 / 0 | — | — | — | Paper |
| Colby ↔ Union Fork | $2,390,000 | 2 / 0 | — | — | — | — |
| Colby ↔ Garrison | $2,410,000 | 2 / 5 | — | — | — | — |
| Colby ↔ Cape Orchard | $2,590,000 | 2 / 5 | — | — | Grain | Food |
| Marlow ↔ Redfield | $500,000 | 0 / 0 | 29s | $1,394.27 | Food, Merchandise | — |
| Marlow ↔ Ashford | $480,000 | 0 / 0 | 29s | $1,359.50 | Food, Merchandise | Paper |
| Marlow ↔ Port Lomas | $900,000 | 0 / 0 | 58s | $2,219.62 | Food, Merchandise | Food |
| Marlow ↔ Cutler | $840,000 | 0 / 0 | 55s | $2,066.87 | Food, Merchandise | Grain |
| Marlow ↔ Norwood | $840,000 | 0 / 0 | 53s | $2,177.59 | Food, Merchandise | — |
| Marlow ↔ Brandt | $580,000 | 0 / 0 | 35s | $1,508.62 | Food, Merchandise | Paper, Steel |
| Marlow ↔ Linden | $560,000 | 0 / 0 | 34s | $1,445.58 | Food, Merchandise | — |
| Marlow ↔ Eastmoor | $1,310,000 | 2 / 0 | — | — | Food, Merchandise | Grain, Merchandise |
| Marlow ↔ Halloway | $1,170,000 | 2 / 0 | — | — | Food, Merchandise | Food |
| Marlow ↔ Dunmore | $1,270,000 | 2 / 0 | — | — | Food, Merchandise | — |
| Marlow ↔ Vesper | $1,550,000 | 2 / 0 | — | — | Food, Merchandise | — |
| Marlow ↔ Quarry Bend | $1,810,000 | 2 / 0 | — | — | Food, Merchandise | — |
| Marlow ↔ Sable Creek | $1,610,000 | 2 / 0 | — | — | Food, Merchandise | Paper |
| Marlow ↔ Union Fork | $2,070,000 | 2 / 0 | — | — | Food, Merchandise | Grain, Steel |
| Marlow ↔ Garrison | $2,010,000 | 2 / 5 | — | — | Food, Merchandise | — |
| Marlow ↔ Cape Orchard | $2,125,000 | 1 / 5 | — | — | Food, Merchandise | Food |
| Marlow ↔ Long Acre | $340,000 | 0 / 0 | 17s | — | — | Grain |
| Marlow ↔ Prairie Farm | $1,750,000 | 2 / 0 | — | — | — | Grain |
| Marlow ↔ Low Meadow | $1,290,000 | 2 / 0 | — | — | — | Grain |
| Redfield ↔ Ashford | $480,000 | 0 / 0 | 28s | $1,287.44 | Timber | Paper |
| Redfield ↔ Port Lomas | $960,000 | 0 / 0 | 64s | $2,277.62 | — | Food |
| Redfield ↔ Cutler | $540,000 | 0 / 0 | 33s | $1,458.53 | — | — |
| Redfield ↔ Norwood | $1,220,000 | 0 / 0 | — | — | — | — |
| Redfield ↔ Brandt | $980,000 | 0 / 0 | — | — | Timber | Paper |
| Redfield ↔ Linden | $760,000 | 0 / 0 | 50s | $2,075.54 | — | — |
| Redfield ↔ Eastmoor | $1,710,000 | 2 / 0 | — | — | — | Merchandise |
| Redfield ↔ Halloway | $1,570,000 | 2 / 0 | — | — | — | Food |
| Redfield ↔ Dunmore | $1,390,000 | 2 / 0 | — | — | — | — |
| Redfield ↔ Vesper | $1,710,000 | 2 / 0 | — | — | — | — |
| Redfield ↔ Quarry Bend | $2,210,000 | 2 / 0 | — | — | — | — |
| Redfield ↔ Sable Creek | $2,010,000 | 2 / 0 | — | — | Timber | Paper |
| Redfield ↔ Union Fork | $2,470,000 | 2 / 0 | — | — | — | — |
| Redfield ↔ Garrison | $2,290,000 | 2 / 5 | — | — | — | — |
| Redfield ↔ Cape Orchard | $2,310,000 | 2 / 5 | — | — | — | Food |
| Ashford ↔ Port Lomas | $580,000 | 0 / 0 | 36s | $1,486.10 | Paper | Food |
| Ashford ↔ Cutler | $500,000 | 0 / 0 | 29s | $1,394.27 | Paper | — |
| Ashford ↔ Norwood | $1,180,000 | 0 / 0 | — | — | Paper | Timber |
| Ashford ↔ Brandt | $800,000 | 0 / 0 | 51s | $2,002.10 | Paper | Paper |
| Ashford ↔ Linden | $500,000 | 0 / 0 | 29s | $1,336.22 | Paper | — |
| Ashford ↔ Eastmoor | $1,450,000 | 2 / 0 | — | — | Paper | Merchandise |
| Ashford ↔ Halloway | $1,310,000 | 2 / 0 | — | — | Paper | Food |
| Ashford ↔ Dunmore | $1,050,000 | 2 / 0 | — | — | Paper | Timber |
| Ashford ↔ Vesper | $1,330,000 | 2 / 0 | — | — | Paper | — |
| Ashford ↔ Quarry Bend | $1,935,000 | 3 / 0 | — | — | Paper | — |
| Ashford ↔ Sable Creek | $1,750,000 | 2 / 0 | — | — | Paper | Paper |
| Ashford ↔ Union Fork | $2,210,000 | 2 / 0 | — | — | Paper | — |
| Ashford ↔ Garrison | $2,030,000 | 2 / 4 | — | — | Paper | Timber |
| Ashford ↔ Cape Orchard | $1,930,000 | 2 / 5 | — | — | Paper | Food |
| Ashford ↔ Pike Camp | $1,120,000 | 0 / 0 | — | — | — | Timber |
| Ashford ↔ Fen Camp | $1,030,000 | 2 / 0 | — | — | — | Timber |
| Ashford ↔ Tall Pines | $2,030,000 | 2 / 0 | — | — | — | Timber |
| Port Lomas ↔ Cutler | $720,000 | 0 / 0 | 47s | $1,973.45 | Food | Grain |
| Port Lomas ↔ Norwood | $1,240,000 | 0 / 0 | — | — | Food | — |
| Port Lomas ↔ Brandt | $860,000 | 0 / 0 | 57s | $2,440.09 | Food | Paper |
| Port Lomas ↔ Linden | $520,000 | 0 / 0 | 32s | $1,462.07 | Food | — |
| Port Lomas ↔ Eastmoor | $1,430,000 | 2 / 0 | — | — | Food | Grain, Merchandise |
| Port Lomas ↔ Halloway | $1,090,000 | 2 / 0 | — | — | Food | Food |
| Port Lomas ↔ Dunmore | $810,000 | 2 / 0 | 48s | $1,890.16 | Food | — |
| Port Lomas ↔ Vesper | $850,000 | 2 / 0 | 53s | $2,177.59 | Food | — |
| Port Lomas ↔ Quarry Bend | $1,750,000 | 2 / 0 | — | — | Food | — |
| Port Lomas ↔ Sable Creek | $1,485,000 | 1 / 0 | — | — | Food | Paper |
| Port Lomas ↔ Union Fork | $1,945,000 | 1 / 0 | — | — | Food | Grain |
| Port Lomas ↔ Garrison | $1,765,000 | 1 / 4 | — | — | Food | — |
| Port Lomas ↔ Cape Orchard | $1,490,000 | 2 / 4 | — | — | Food | Food |
| Port Lomas ↔ Long Acre | $660,000 | 0 / 0 | 41s | — | — | Grain |
| Port Lomas ↔ Prairie Farm | $1,650,000 | 2 / 4 | — | — | — | Grain |
| Port Lomas ↔ Low Meadow | $590,000 | 2 / 0 | 33s | — | — | Grain |
| Cutler ↔ Norwood | $1,580,000 | 0 / 0 | — | — | — | — |
| Cutler ↔ Brandt | $1,200,000 | 0 / 0 | — | — | — | Paper |
| Cutler ↔ Linden | $880,000 | 0 / 0 | 56s | $2,236.16 | — | — |
| Cutler ↔ Eastmoor | $1,830,000 | 2 / 0 | — | — | — | Merchandise |
| Cutler ↔ Halloway | $1,690,000 | 2 / 0 | — | — | Grain | Food |
| Cutler ↔ Dunmore | $1,430,000 | 2 / 0 | — | — | — | — |
| Cutler ↔ Vesper | $1,430,000 | 2 / 0 | — | — | — | — |
| Cutler ↔ Quarry Bend | $2,290,000 | 2 / 0 | — | — | — | — |
| Cutler ↔ Sable Creek | $2,130,000 | 2 / 0 | — | — | — | Paper |
| Cutler ↔ Union Fork | $2,590,000 | 2 / 0 | — | — | — | — |
| Cutler ↔ Garrison | $2,385,000 | 1 / 4 | — | — | — | — |
| Cutler ↔ Cape Orchard | $2,110,000 | 2 / 4 | — | — | Grain | Food |
| Norwood ↔ Brandt | $480,000 | 0 / 0 | 29s | $1,359.50 | Timber | Paper |
| Norwood ↔ Linden | $860,000 | 0 / 0 | 57s | $2,265.09 | — | — |
| Norwood ↔ Eastmoor | $730,000 | 2 / 0 | 43s | $1,765.56 | — | Merchandise |
| Norwood ↔ Halloway | $925,000 | 1 / 0 | 57s | $2,328.94 | — | Food |
| Norwood ↔ Dunmore | $1,230,000 | 2 / 0 | — | — | — | — |
| Norwood ↔ Vesper | $1,630,000 | 2 / 0 | — | — | — | — |
| Norwood ↔ Quarry Bend | $1,070,000 | 2 / 0 | — | — | — | — |
| Norwood ↔ Sable Creek | $1,230,000 | 2 / 0 | — | — | Timber | Paper |
| Norwood ↔ Union Fork | $1,570,000 | 2 / 0 | — | — | — | — |
| Norwood ↔ Garrison | $1,830,000 | 2 / 0 | — | — | — | — |
| Norwood ↔ Cape Orchard | $1,945,000 | 1 / 4 | — | — | — | Food |
| Brandt ↔ Linden | $480,000 | 0 / 0 | 29s | $1,359.50 | Paper | Coal |
| Brandt ↔ Eastmoor | $830,000 | 2 / 0 | 50s | $1,920.70 | Paper, Steel | Merchandise |
| Brandt ↔ Halloway | $810,000 | 2 / 0 | 49s | $1,962.90 | Paper | Food |
| Brandt ↔ Dunmore | $910,000 | 2 / 0 | 54s | $2,276.70 | Paper | Timber |
| Brandt ↔ Vesper | $1,290,000 | 2 / 0 | — | — | Paper | Coal |
| Brandt ↔ Quarry Bend | $1,330,000 | 2 / 0 | — | — | Paper | Coal |
| Brandt ↔ Sable Creek | $1,130,000 | 2 / 0 | — | — | Paper | Paper |
| Brandt ↔ Union Fork | $1,590,000 | 2 / 0 | — | — | Paper | — |
| Brandt ↔ Garrison | $1,690,000 | 2 / 4 | — | — | Paper | Timber |
| Brandt ↔ Cape Orchard | $1,830,000 | 2 / 2 | — | — | Paper | Food |
| Brandt ↔ Pike Camp | $800,000 | 0 / 4 | 51s | — | — | Timber |
| Brandt ↔ Upper Pit | $360,000 | 0 / 0 | 19s | — | — | Coal |
| Brandt ↔ Fen Camp | $690,000 | 2 / 0 | 39s | — | — | Timber |
| Brandt ↔ Gray Pit | $1,130,000 | 2 / 0 | — | — | — | Coal |
| Brandt ↔ Tall Pines | $1,930,000 | 2 / 5 | — | — | — | Timber |
| Linden ↔ Eastmoor | $1,150,000 | 6 / 0 | — | — | — | Merchandise |
| Linden ↔ Halloway | $910,000 | 2 / 0 | 56s | $2,099.60 | — | Food |
| Linden ↔ Dunmore | $770,000 | 2 / 0 | 46s | $1,863.99 | — | — |
| Linden ↔ Vesper | $1,090,000 | 2 / 0 | — | — | — | — |
| Linden ↔ Quarry Bend | $1,510,000 | 2 / 0 | — | — | — | — |
| Linden ↔ Sable Creek | $1,350,000 | 2 / 0 | — | — | — | Paper |
| Linden ↔ Union Fork | $1,810,000 | 2 / 0 | — | — | Coal | — |
| Linden ↔ Garrison | $1,630,000 | 2 / 5 | — | — | — | — |
| Linden ↔ Cape Orchard | $1,690,000 | 2 / 5 | — | — | — | Food |
| Eastmoor ↔ Halloway | $480,000 | 0 / 0 | 29s | $1,359.50 | Grain, Merchandise | Food |
| Eastmoor ↔ Dunmore | $840,000 | 0 / 0 | 56s | $2,279.60 | Merchandise | — |
| Eastmoor ↔ Vesper | $1,200,000 | 0 / 0 | — | — | Merchandise | — |
| Eastmoor ↔ Quarry Bend | $560,000 | 0 / 0 | 34s | $1,474.67 | Merchandise | — |
| Eastmoor ↔ Sable Creek | $600,000 | 0 / 0 | 38s | $1,496.57 | Merchandise | Paper |
| Eastmoor ↔ Union Fork | $940,000 | 0 / 0 | 63s | $2,467.75 | Merchandise | Steel |
| Eastmoor ↔ Garrison | $1,200,000 | 0 / 0 | — | — | Merchandise | — |
| Eastmoor ↔ Cape Orchard | $1,440,000 | 0 / 8 | — | — | Grain, Merchandise | Food |
| Halloway ↔ Dunmore | $500,000 | 0 / 0 | 30s | $1,358.91 | Food | — |
| Halloway ↔ Vesper | $820,000 | 0 / 0 | 54s | $2,163.84 | Food | — |
| Halloway ↔ Quarry Bend | $760,000 | 0 / 0 | 49s | $1,905.72 | Food | — |
| Halloway ↔ Sable Creek | $540,000 | 0 / 0 | 32s | $1,420.65 | Food | Paper |
| Halloway ↔ Union Fork | $1,000,000 | 0 / 0 | — | — | Food | Grain |
| Halloway ↔ Garrison | $980,000 | 0 / 4 | — | — | Food | — |
| Halloway ↔ Cape Orchard | $1,120,000 | 0 / 4 | — | — | Food | Food |
| Halloway ↔ Long Acre | $1,090,000 | 2 / 0 | — | — | — | Grain |
| Halloway ↔ Prairie Farm | $680,000 | 0 / 0 | 44s | — | — | Grain |
| Halloway ↔ Low Meadow | $920,000 | 0 / 0 | 61s | — | — | Grain |
| Dunmore ↔ Vesper | $500,000 | 0 / 0 | 29s | $1,336.22 | — | — |
| Dunmore ↔ Quarry Bend | $1,160,000 | 0 / 0 | — | — | — | — |
| Dunmore ↔ Sable Creek | $840,000 | 0 / 0 | 53s | $2,177.59 | Timber | Paper |
| Dunmore ↔ Union Fork | $1,260,000 | 0 / 3 | — | — | — | — |
| Dunmore ↔ Garrison | $1,080,000 | 0 / 4 | — | — | — | — |
| Dunmore ↔ Cape Orchard | $1,020,000 | 0 / 5 | — | — | — | Food |
| Vesper ↔ Quarry Bend | $1,400,000 | 0 / 0 | — | — | — | — |
| Vesper ↔ Sable Creek | $1,080,000 | 0 / 0 | — | — | — | Paper |
| Vesper ↔ Union Fork | $1,400,000 | 0 / 5 | — | — | Coal | — |
| Vesper ↔ Garrison | $1,080,000 | 0 / 0 | — | — | — | — |
| Vesper ↔ Cape Orchard | $780,000 | 0 / 4 | 53s | $2,003.52 | — | Food |
| Quarry Bend ↔ Sable Creek | $420,000 | 0 / 0 | 24s | $1,321.71 | — | Paper |
| Quarry Bend ↔ Union Fork | $600,000 | 0 / 0 | 37s | $1,526.76 | Coal | — |
| Quarry Bend ↔ Garrison | $960,000 | 0 / 0 | 62s | $2,366.92 | — | — |
| Quarry Bend ↔ Cape Orchard | $1,360,000 | 0 / 0 | — | — | — | Food |
| Sable Creek ↔ Union Fork | $560,000 | 0 / 0 | 34s | $1,474.67 | Paper | — |
| Sable Creek ↔ Garrison | $700,000 | 0 / 0 | 43s | $1,816.94 | Paper | Timber |
| Sable Creek ↔ Cape Orchard | $1,040,000 | 0 / 0 | — | — | Paper | Food |
| Sable Creek ↔ Pike Camp | $1,790,000 | 2 / 4 | — | — | — | Timber |
| Sable Creek ↔ Fen Camp | $820,000 | 0 / 0 | 52s | — | — | Timber |
| Sable Creek ↔ Tall Pines | $940,000 | 0 / 0 | 60s | — | — | Timber |
| Union Fork ↔ Garrison | $560,000 | 0 / 0 | 35s | $1,564.51 | — | — |
| Union Fork ↔ Cape Orchard | $1,000,000 | 0 / 0 | — | — | Grain | Food |
| Union Fork ↔ Upper Pit | $1,650,000 | 2 / 0 | — | — | — | Coal |
| Union Fork ↔ Gray Pit | $920,000 | 0 / 4 | 60s | — | — | Coal |
| Garrison ↔ Cape Orchard | $580,000 | 0 / 0 | 36s | $1,558.62 | — | Food |
| Cape Orchard ↔ Long Acre | $1,950,000 | 2 / 5 | — | — | — | Grain |
| Cape Orchard ↔ Prairie Farm | $820,000 | 0 / 0 | 54s | — | — | Grain |
| Cape Orchard ↔ Low Meadow | $1,080,000 | 0 / 4 | — | — | — | Grain |

## Iron Valley

22 × 14 tiles · $1,000,000 starting cash · Serve all 5 towns.

Start with timber from Pine Ridge to Mill Creek. Kingsport buys the paper made from it.

### Iron Valley towns and industries

| Center | Tile | New riders | Sites | Makes | Accepts besides mail |
| --- | --- | ---: | --- | --- | --- |
| Pine Ridge | 3, 3 | 6 | Logging camp | Timber | Food, Paper, Merchandise |
| Mill Creek | 9, 7 | 4 | Paper mill, Flour mill | Timber → Paper, Grain → Food | Food, Paper, Merchandise, Timber, Grain |
| Fairfield | 5, 11 | 3 | Farm, Factory | Grain, Steel → Merchandise | Food, Paper, Merchandise, Steel |
| Kingsport | 18, 10 | 9 | Flour mill, Steel mill | Grain → Food, Coal → Steel | Food, Paper, Merchandise, Grain, Coal |
| Iron Hill | 16, 3 | 2 | Coal mine | Coal | Food, Paper, Merchandise |
| Birch Camp | 8, 2 | — | Logging camp | Timber | — |
| Meadow Farm | 20, 6 | — | Farm | Grain | — |
| West Pit | 1, 7 | — | Coal mine | Coal | — |

### Iron Valley alternate depots

| Town | Depot tile | Added coverage | Lost coverage |
| --- | --- | --- | --- |
| Pine Ridge | 4, 2 | Farm (Grain) | — |
| Pine Ridge | 4, 3 | Farm (Grain) | — |
| Pine Ridge | 4, 4 | Farm (Grain) | — |
| Mill Creek | 10, 6 | — | Flour mill (Food) |
| Mill Creek | 10, 7 | — | Flour mill (Food) |
| Mill Creek | 10, 8 | — | Flour mill (Food) |
| Fairfield | 4, 10 | — | Factory (Merchandise) |
| Fairfield | 5, 10 | — | Factory (Merchandise) |
| Fairfield | 6, 10 | — | Factory (Merchandise) |
| Kingsport | 17, 9 | — | Steel mill (Steel) |
| Kingsport | 18, 9 | — | Steel mill (Steel) |
| Kingsport | 19, 9 | — | Steel mill (Steel) |

### Iron Valley route quotes

| Town pair | Build | Bridge / mountain | One way | Per rider | First to second | Second to first |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Pine Ridge ↔ Mill Creek | $420,000 | 0 / 0 | 23s | $1,184.76 | Timber | Paper, Food |
| Pine Ridge ↔ Fairfield | $460,000 | 0 / 0 | 27s | $1,259.98 | — | Merchandise |
| Pine Ridge ↔ Kingsport | $890,000 | 2 / 0 | 55s | $2,027.60 | — | Food |
| Pine Ridge ↔ Iron Hill | $670,000 | 2 / 0 | 39s | $1,830.07 | — | — |
| Mill Creek ↔ Fairfield | $340,000 | 0 / 0 | 18s | $1,035.82 | Paper, Food | Grain, Merchandise |
| Mill Creek ↔ Kingsport | $570,000 | 2 / 0 | 32s | $1,347.56 | Paper, Food | Food |
| Mill Creek ↔ Iron Hill | $510,000 | 2 / 0 | 26s | $1,256.80 | Paper, Food | — |
| Mill Creek ↔ Birch Camp | $320,000 | 0 / 0 | 17s | — | — | Timber |
| Mill Creek ↔ Meadow Farm | $610,000 | 2 / 0 | 35s | — | — | Grain |
| Fairfield ↔ Kingsport | $730,000 | 2 / 0 | 44s | $1,677.35 | Grain, Merchandise | Food, Steel |
| Fairfield ↔ Iron Hill | $725,000 | 1 / 0 | 44s | $1,785.56 | Merchandise | — |
| Kingsport ↔ Iron Hill | $420,000 | 0 / 0 | 25s | $1,127.14 | Food | Coal |
| Kingsport ↔ Meadow Farm | $300,000 | 0 / 0 | 15s | — | — | Grain |
| Kingsport ↔ West Pit | $890,000 | 2 / 0 | 57s | — | — | Coal |

## Cedar Bend

28 × 17 tiles · $1,000,000 starting cash · Serve all 8 towns and deliver 10 loads of Paper.

Haul timber from Greenbank to Alder Mill. Bridge the river to sell the paper in Easton.

### Cedar Bend towns and industries

| Center | Tile | New riders | Sites | Makes | Accepts besides mail |
| --- | --- | ---: | --- | --- | --- |
| Westfield | 3, 3 | 3 | Coal mine | Coal | Food, Paper, Merchandise |
| Greenbank | 4, 9 | 5 | Logging camp | Timber | Food, Paper, Merchandise |
| Alder Mill | 10, 6 | 4 | Paper mill | Timber → Paper | Food, Paper, Merchandise, Timber |
| Dale | 9, 14 | 2 | Farm, Factory | Grain, Steel → Merchandise | Food, Paper, Merchandise, Steel |
| Easton | 18, 9 | 10 | Flour mill | Grain → Food | Food, Paper, Merchandise, Grain |
| Larch | 20, 3 | 3 | Logging camp | Timber | Food, Paper, Merchandise |
| Granary | 25, 6 | 5 | Farm, Steel mill | Grain, Coal → Steel | Food, Paper, Merchandise, Coal |
| Coal Bluff | 23, 14 | 2 | Coal mine | Coal | Food, Paper, Merchandise |
| Spruce Camp | 8, 2 | — | Logging camp | Timber | — |
| South Farm | 17, 14 | — | Farm | Grain | — |
| Hollow Mine | 3, 14 | — | Coal mine | Coal | — |

### Cedar Bend alternate depots

| Town | Depot tile | Added coverage | Lost coverage |
| --- | --- | --- | --- |
| Dale | 8, 13 | — | Factory (Merchandise) |
| Dale | 8, 14 | — | Factory (Merchandise) |
| Dale | 8, 15 | — | Factory (Merchandise) |
| Easton | 19, 8 | Coal mine (Coal) | — |
| Easton | 19, 9 | Coal mine (Coal) | — |
| Easton | 19, 10 | Coal mine (Coal) | — |
| Granary | 24, 5 | — | Steel mill (Steel) |
| Granary | 25, 5 | — | Steel mill (Steel) |
| Granary | 26, 5 | — | Steel mill (Steel) |

### Cedar Bend route quotes

| Town pair | Build | Bridge / mountain | One way | Per rider | First to second | Second to first |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Westfield ↔ Greenbank | $360,000 | 0 / 1 | 20s | $1,050.87 | — | — |
| Westfield ↔ Alder Mill | $440,000 | 0 / 2 | 25s | $1,197.69 | — | Paper |
| Westfield ↔ Dale | $660,000 | 0 / 1 | 41s | $1,668.25 | — | Merchandise |
| Westfield ↔ Easton | $870,000 | 2 / 2 | 53s | $2,009.36 | — | Food |
| Westfield ↔ Larch | $830,000 | 2 / 4 | 51s | $2,236.75 | — | — |
| Westfield ↔ Granary | $1,130,000 | 2 / 4 | — | — | Coal | — |
| Westfield ↔ Coal Bluff | $1,145,000 | 1 / 3 | — | — | — | — |
| Greenbank ↔ Alder Mill | $400,000 | 0 / 0 | 23s | $1,075.90 | Timber | Paper |
| Greenbank ↔ Dale | $400,000 | 0 / 0 | 22s | $1,193.51 | — | Merchandise |
| Greenbank ↔ Easton | $710,000 | 2 / 0 | 43s | $1,897.18 | — | Food |
| Greenbank ↔ Larch | $910,000 | 2 / 0 | 56s | $2,099.60 | — | — |
| Greenbank ↔ Granary | $1,050,000 | 2 / 0 | — | — | — | — |
| Greenbank ↔ Coal Bluff | $1,010,000 | 2 / 2 | — | — | — | — |
| Alder Mill ↔ Dale | $440,000 | 0 / 0 | 26s | $1,256.80 | Paper | Merchandise |
| Alder Mill ↔ Easton | $505,000 | 1 / 0 | 28s | $1,287.44 | Paper | Food |
| Alder Mill ↔ Larch | $610,000 | 2 / 0 | 34s | $1,474.67 | Paper | Timber |
| Alder Mill ↔ Granary | $750,000 | 2 / 0 | 47s | $1,966.85 | Paper | — |
| Alder Mill ↔ Coal Bluff | $830,000 | 2 / 2 | 52s | $1,871.11 | Paper | — |
| Alder Mill ↔ Spruce Camp | $300,000 | 0 / 0 | 15s | — | — | Timber |
| Dale ↔ Easton | $610,000 | 2 / 0 | 34s | $1,445.58 | Grain, Merchandise | Food |
| Dale ↔ Larch | $785,000 | 1 / 0 | 47s | $2,078.65 | Merchandise | — |
| Dale ↔ Granary | $925,000 | 1 / 0 | 59s | $2,165.24 | Merchandise | Steel |
| Dale ↔ Coal Bluff | $710,000 | 2 / 2 | 44s | $1,864.19 | Merchandise | — |
| Easton ↔ Larch | $380,000 | 0 / 0 | 23s | $996.33 | Food | — |
| Easton ↔ Granary | $440,000 | 0 / 0 | 26s | $1,163.01 | Food | Grain |
| Easton ↔ Coal Bluff | $400,000 | 0 / 2 | 23s | $1,153.93 | Food | — |
| Easton ↔ South Farm | $320,000 | 0 / 0 | 17s | — | — | Grain |
| Larch ↔ Granary | $360,000 | 0 / 0 | 19s | $1,033.99 | — | — |
| Larch ↔ Coal Bluff | $600,000 | 0 / 2 | 39s | $1,509.87 | — | — |
| Granary ↔ Coal Bluff | $460,000 | 0 / 2 | 29s | $1,194.52 | — | Coal |
| Granary ↔ Hollow Mine | $1,190,000 | 2 / 0 | — | — | — | Coal |
