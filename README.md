# Iron Valley Railway

Original browser-based freight management game built with Vue, Phaser, TypeScript and Vite. Use Node 24 and npm.

- Install with `npm ci`.
- Start with `npm run dev` and open the printed URL.
- Run simulation tests with `npm test`.
- Build with `npm run build`. Serve dist over HTTP.

Choose a concession on the map or in the list. Opening it funds a dedicated steam train. Each loaded arrival earns the listed net amount. The train returns empty. Invest the proceeds to open all seven routes. Progress is saved locally per browser and origin. New game replaces that save after confirmation.

The simulation in src/sim.ts has no browser dependencies. src/map.ts renders the landscape and trains. src/App.vue owns the controls, clock and storage. This initial scenario uses fixed corridors and payouts. Freeform tracks, competing companies and market pricing are future possibilities.
