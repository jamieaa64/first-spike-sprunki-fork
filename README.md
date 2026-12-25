# Iron Valley Railway

Original browser-based freight management game built with Vue, Phaser, TypeScript and Vite. Use Node 24 and npm.

- Install with `npm ci`.
- Start with `npm run dev` and open the printed URL.
- Run simulation tests with `npm test`.
- Build with `npm run build`. Serve dist over HTTP.

## First run

1. In Construction, pick Pine Ridge and Mill Creek. Town buttons place centered stations. To choose a custom site, tap any land tile inside a highlighted town before connecting it. Tap intervening tiles to add bends.
2. Review the estimate. Undo removes the last waypoint. Clear discards the survey. Build pays for both new stations and track.
3. Choose a locomotive and buy it to start automatic round trips. Freight is paid on arrival, and trains return empty.
4. Expand to Fairfield and dispatch through Mill Creek to Pine Ridge. Trains use the shortest connected path available when ordered. Serve all five towns to win.

Each station costs $8,500. Orthogonal and diagonal segments cost $1,500 and $2,100 respectively. Bridging adds $3,800 per affected segment and mountain construction adds $2,400. Shared edges are free. Tracks join at common tile centers. Crossing between tiles does not create a junction.

The game autosaves locally per browser and origin. It reads the earlier seven-route save when no current save exists and leaves that original save intact. Converted services retain their freight rates, with routes and timing recalculated on the grid. New game replaces the current save after confirmation.

## Implementation

The simulation in src/sim.ts has no browser dependencies. src/map.ts renders the valley, track and trains. src/App.vue owns the survey, dispatch controls, clock and storage. This scenario supports one depot per town and one train per directed pair. Any destination accepts the origin's cargo. Trains share track without collision checks. Existing trains keep their assigned paths when you build shortcuts.
