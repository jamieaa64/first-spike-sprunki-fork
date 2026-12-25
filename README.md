# Iron Valley Railway

Original browser-based freight management game built with Vue, Phaser, TypeScript and Vite. Use Node 24 and npm.

- Install with `npm ci`.
- Start with `npm run dev` and open the printed URL.
- Run simulation tests with `npm test`.
- Build with `npm run build`. Serve dist over HTTP.

## First run

1. In Build, pick Pine Ridge and Mill Creek. Town buttons place centered stations. To choose a custom site, tap any land tile inside a highlighted town before connecting it. Tap intervening tiles to add bends.
2. Review the estimate. Undo removes the last waypoint. Clear discards the survey. Build pays for both new stations and track.
3. Dispatch a Sparrow with a log flat. Timber deliveries feed the Mill Creek sawmill. Watch the roster for trip counts and earnings.
4. Once you have enough cash, build from Mill Creek to Kingsport. Dispatch a stake car carrying lumber. It waits for stock if the sawmill has none.
5. In Markets, choose a connected buyer for Kingsport furniture. A boxcar can carry it back to Pine Ridge via Mill Creek. Expand to Fairfield and Iron Hill. Serve all five towns with completed deliveries to win.

## Freight operations

| Origin | Output | Requires | Buyers |
| --- | --- | --- | --- |
| Pine Ridge | Timber | Logging camp | Mill Creek, Iron Hill |
| Mill Creek | Lumber | Timber | Fairfield, Kingsport |
| Fairfield | Grain | Farm | Pine Ridge, Mill Creek, Kingsport, Iron Hill |
| Kingsport | Furniture | Lumber | Pine Ridge, Fairfield, Iron Hill |
| Iron Hill | Ore | Mine | Kingsport |

Every pair also supports mail. The first car is included in the engine price. Each additional car costs $2,400 and adds 12% to the base travel time before rounding. A train carries one commodity in up to four cars. Payout is based on the commodity and direct town distance. Only loaded cars earn revenue. Trains return empty.

Stock and orders are counted in carloads. Raw materials replenish every five simulation seconds. Mail and open orders replenish every eight. Each commodity has space for 12 loads and up to six open orders per town. A departure reserves stock, orders and any required processing space. Manufacturing converts one load to one finished load on arrival. Local consumption removes one finished load every 24 seconds. Trains leave with partial loads and wait when nothing can be shipped.

## Construction and saves

Each station costs $8,500. Orthogonal and diagonal segments cost $1,500 and $2,100 respectively. Bridging adds $3,800 per affected segment and mountain construction adds $2,400. Shared edges are free. Tracks join at common tile centers. Crossing between tiles does not create a junction.

The game autosaves per browser and origin. Save version 3 imports either earlier format without overwriting the old key. Existing trains retain per-car rates, with unsupported services reassigned to mail. The fleet ledger and delivery objective start fresh on conversion. Company cash, loads and freight income carry forward. New game replaces the current save after confirmation.

## Implementation

Use Node 24. The simulation in src/sim.ts and industry definitions in src/market.ts have no browser dependencies. src/map.ts renders the valley, track and trains. src/App.vue handles surveys, dispatch, the clock and storage.

The 22 × 14 test valley supports one station per town and one train per directed pair per commodity. Routes use the shortest track distance at purchase. Existing trains keep their paths when shortcuts open. Trains can share track without collision checks. Prices are fixed and there are no operating expenses yet.
