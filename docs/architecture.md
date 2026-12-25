# Simulation architecture

[Handbook](README.md) · Current implementation, save version 6

## Trace a purchase

1. [App.vue](../src/App.vue) selects a scenario from the URL, creates a simulation and wraps the mutable state in Vue reactivity. Unbuilt survey points, panel selection, speed and feedback messages belong to the UI.
2. [map.ts](../src/map.ts) converts pointer coordinates to a tile. The same UI function handles town buttons. The first and last points of a survey snap to the town's existing depot. Bends stay on the tile that was clicked.
3. [sim.ts](../src/sim.ts) computes a survey. Only endpoints can place stations. It interpolates between stakes, deduplicates edges and quotes new costs. Build runs the survey again before committing. A rejected build leaves the treasury untouched.
4. The service quote finds a shortest route by physical length across shared track. Dispatch checks equipment, cargo eligibility, duplicate service, upstream supply and funds. It deducts the purchase, boards the first load and appends the train. An eligible freight service can begin idle.
5. The UI advances the simulation clock. Phaser asks for positions along each saved path. The rendering layer interpolates motion between whole seconds. It never awards receipts.

## Data boundaries

| Owner | Owns | Important constraint |
| --- | --- | --- |
| [scenarios.ts](../src/scenarios.ts) | Map dimensions, start funds, terrain, town demand, sites, optional contract | Town array order and width are part of save compatibility |
| [market.ts](../src/market.ts) | Commodity catalog, industry inputs, eligible orders and production | Stocks are carloads. Several sites can contribute to a single depot market |
| [engines.ts](../src/engines.ts) | Engine models, sale dates and upkeep rates | A model's ID never changes. Never remove one that a save could hold |
| [pay.ts](../src/pay.ts) | Pay classes and the rate for a load or rider | Pure function of traffic, distance, time and year. Called when a train loads |
| [passengers.ts](../src/passengers.ts) | Directional waiting counts, capacity, queue validation | Matrix row is origin, column is destination, diagonal stays zero |
| [books.ts](../src/books.ts) | Calendar, monthly books, yearly totals and their validation | Each month's closing cash is the next month's opening cash |
| [sim.ts](../src/sim.ts) | Company state, graph, services, settlement, objectives and import | Simulation tests run without Vue, Phaser or a browser |
| [App.vue](../src/App.vue) | Input, clock driver, autosave and scenario switching | Rendering and opening reports must not change market state |
| [map.ts](../src/map.ts) | Terrain cache, track, buildings, engines and coaches | Scenery randomness is independent of the economy |

### How geography becomes traffic

Tile index = column + row × scenario width. Coordinates start at zero. Each tile occupies 40 logical pixels. A town's placement square and a depot's collection square each extend one tile in all directions, including diagonals. They have different centers. A station on a town's edge can reach a producer two tiles from the town center.

Unbuilt towns use center profiles. After construction, use the actual stations when calling `options(a, b, state.stations)`. Omitting stations silently gives a center estimate. Coverage is cached by tile for the lifetime of the simulation. Dynamic site changes will need cache invalidation and a way to attribute old inventory to the producer that made it.

An edge can connect orthogonal or diagonal neighbors. Two routes share a junction only at a common tile. Diagonals crossing between tile centers do not create a junction. Each train retains its purchased path even after a shorter route opens.

## One economic second

The clock accepts fractional advances. For each integer boundary crossed, the simulation does the following in order.

1. On the first second of a month, bill upkeep to the last book, add December interest on negative cash, then open a new book. Receipts on that second belong to the new month.
2. Update freight production and orders. Replenish passenger queues on multiples of six.
3. Move every active train by one second. Settle arrivals, credit the treasury, clear delivered loads and make any finished goods available.
4. Load eligible departures in train array order. This lets a mill receive timber and dispatch lumber in the same second. Earlier trains have priority when several departures compete for the same stock.

A freight train at elapsed zero with no load waits. At elapsed equal to duration it pays out and starts its empty return. At twice duration the counter wraps to zero. Passenger trains settle and board at both boundaries, including when a leg was empty. Only a paid leg increments the trip count.

### Accounting checks

- Loading removes freight stock and orders immediately. At a processor, count inbound loads against space for the finished product. Arrival must never consume the order again.
- Boarding removes riders from one directional queue. Arrival increases completed journeys and fares. Waiting people and people aboard do not count as delivered.
- For a fresh game, the sum of train revenues equals freight and mail receipts plus passenger fares. Legacy imports can have company receipts from before train statistics began.
- A paid trip serves both endpoints. Merely building through a town serves neither its industries nor its passengers.
- All cash changes go through `post` in sim.ts, which also records them in the open month. Never change `cash` directly.
- Cash changes on construction, dispatch, engine replacement, paid arrivals and month ends. Pause and repaint cannot generate money.

## A change checklist

| Change | Check first | Regression coverage |
| --- | --- | --- |
| Add a site | Verify placement range, nearby water, unique coverage, inputs, reachable buyers and depot preview | [Passenger and depot cases](../test/passengers.mjs) |
| Add a commodity | Update the catalog, market ledgers, eligibility, scenario recipes and migration defaults for every old market | [Market cases](../test/markets.mjs) |
| Change path costs or station rules | Recheck the first-engine reserve and whether the opening network can earn enough to expand | [Construction cases](../test/sim.mjs) |
| Add a map | Give it a unique ID, check placement squares, crossing costs, objectives and a viable opening route | [Scenario cases](../test/scenarios.mjs) |
| Change clock or settlement | Compare a single advance with irregular frames and a mid-trip reload | [Save compatibility](saves.md) |

Run `npm test` and `npm run build` under Node 24. The build runs TypeScript and Vite. Play through the changed controls in a browser as well. Simulation tests do not exercise Vue bindings or canvas input.
