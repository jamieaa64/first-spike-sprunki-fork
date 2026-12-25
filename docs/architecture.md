# Simulation architecture

[Handbook](README.md) · Current implementation

## Trace a purchase

1. [App.vue](../src/App.vue) selects a scenario from the URL, creates a simulation and wraps the mutable state in Vue reactivity. Unbuilt survey points, panel selection, speed and feedback messages belong to the UI.
2. [map.ts](../src/map.ts) converts pointer coordinates to a tile. The same UI function handles town buttons. The first and last points of a survey snap to the town's existing depot. Bends stay on the tile that was clicked.
3. [sim.ts](../src/sim.ts) computes a survey. Only endpoints can place stations. It interpolates between stakes, deduplicates edges and quotes new costs. Build runs the survey again before committing. The first station gets an engine shop. A rejected build leaves the treasury untouched.
4. [RouteEditor.vue](../src/RouteEditor.vue) edits a list of stops. The service quote checks the engine, the route, the car and train limits and funds. Every pair of stops in a row must be joined by track, and every car needs a supplier and a later buyer. Dispatch deducts the engine and extra cars, picks an engine shop, appends the train and runs its first second there. It can begin idle. Reroute applies the same route checks to a running train.
5. The UI advances the simulation clock. Phaser asks for positions along each saved path. The rendering layer interpolates motion between whole seconds. It never awards receipts.

## Data boundaries

| Owner | Owns | Important constraint |
| --- | --- | --- |
| [scenarios.ts](../src/scenarios.ts) | Map dimensions, start funds, terrain, town demand, sites, optional contract | Town array order and width are part of the save format |
| [market.ts](../src/market.ts) | Commodity catalog, industry inputs, eligible orders and production | Stocks are carloads. Several sites can contribute to a single depot market |
| [grades.ts](../src/grades.ts) | Heights from a scenario's hills, and how much a climb slows a train | A train's place on its leg follows from the time of each segment, so use `covered` and not distance |
| [growth.ts](../src/growth.ts) | Rates and limits for growing towns and changing industries | `sim.ts` replaces the list of industries through `setSites`, so that station areas are worked out again |
| [engines.ts](../src/engines.ts) | Engine models, sale dates and upkeep rates | A model's ID never changes. Never remove one that a save could hold |
| [pay.ts](../src/pay.ts) | Pay classes and the rate for a load or rider | Pure function of traffic, distance, time and year. Called at delivery and for quotes |
| [trains.ts](../src/trains.ts) | Route, car and load types, limits, coupling and leaving rules | Loaded cars are never dropped by coupling |
| [stations.ts](../src/stations.ts) | Station sizes, shop prices and the shop discount | Reach is the size number, 1 to 3 |
| [bridges.ts](../src/bridges.ts) | Kinds of bridge, their prices, years and flood risk | A trestle never carries two tracks |
| [signals.ts](../src/signals.ts) | Blocks, tower price, second-track cost share and right of way | A switch never divides a block |
| [career.ts](../src/career.ts) | Difficulty levels, difficulty factor, retirement score and posts | Pure functions. [CareerScore.vue](../src/CareerScore.vue) shows the sum |
| [finance.ts](../src/finance.ts) | Bond rates, economy, share and trade prices, stockholder judgment | Pure functions. Money moves in sim.ts |
| [rivals.ts](../src/rivals.ts) | Rival and war types, companies, odds, incomes and council thresholds | Rivals have no simulated trains |
| [priority.ts](../src/priority.ts) | Priority request type, fee, odds, carrying cars and random generator | The generator state lives in the save |
| [passengers.ts](../src/passengers.ts) | Directional waiting counts, capacity, queue validation | Matrix row is origin, column is destination, diagonal stays zero |
| [books.ts](../src/books.ts) | Calendar, two-year fiscal periods, monthly books, yearly totals and their validation | Each month's closing cash is the next month's opening cash |
| [sim.ts](../src/sim.ts) | Company state, graph, services, settlement, objectives and import | Simulation tests run without Vue, Phaser or a browser |
| [App.vue](../src/App.vue), [RouteEditor.vue](../src/RouteEditor.vue), [ShipList.vue](../src/ShipList.vue) | Input, clock driver, autosave and scenario switching | Rendering and opening reports must not change market state |
| [map.ts](../src/map.ts) | Terrain cache, track, buildings, engines and coaches | Scenery randomness is independent of the economy |

### How geography becomes traffic

Tile index = column + row × scenario width. Coordinates start at zero. Each tile occupies 40 logical pixels. A town's placement square extends one tile in all directions, including diagonals. A station's collection square extends one, two or three tiles by size. They have different centers. A depot on a town's edge can reach a producer two tiles from the town center. No two collection squares may share a tile.

Unbuilt towns use center profiles. After construction, use the actual stations when calling `options(a, b, state.stations)`. That call assumes depots, so pass `profiles` the reach as well when size matters. Omitting stations silently gives a center estimate. Coverage is cached by tile and reach for the lifetime of the simulation. Dynamic site changes will need cache invalidation and a way to attribute old inventory to the producer that made it.

An edge can connect orthogonal or diagonal neighbors. Two routes share a junction only at a common tile. Diagonals crossing between tile centers do not create a junction. Each departure finds the shortest built route to the next stop, so a shortcut applies from the next departure.

## One economic second

The clock accepts fractional advances. For each integer boundary crossed, the simulation does the following in order.

1. On the first second of a month, bill upkeep to the last book, add December interest on bonds and negative cash, then open a new book. Receipts on that second belong to the new month. If no priority shipment is open, one may appear. Then rivals act: councils vote at the start of a fiscal period, each rival earns, serves its contested towns and may expand, and a new one may open. In January the economy may change. Every second January the stockholders meet, and if they replace the president the clock stops. Rivals may also buy or sell the player's shares, and a takeover stops the clock before the meeting. Then, every second, withdraw a request whose fee is below the minimum.
2. Update freight production and orders. Replenish passenger queues on multiples of six. Supply and riders follow the economy. Orders do not.
3. Move every running train that is not waiting at a signal by one second. On reaching a signal inside its leg it starts waiting there. Settle arrivals, halving receipts at a town in a rate war: mark a train serviced if the leg touched an engine or maintenance shop, pass on or pay a priority shipment, double receipts at a new station, credit the treasury, clear delivered loads and make any finished goods available.
4. In train array order, each waiting train couples its stop's cars, loads what it can and leaves if the stop's rule is met. A departing train with a suitable car takes the priority shipment from a stocked station. Every departure first waits at its signal.
5. Let waiting trains into blocks with room, longest wait first, then cargo class, then ID. A train that is not held up passes a signal in the same second. Paused trains stay. This lets a mill receive timber and dispatch lumber in the same second. Earlier trains have priority when several departures compete for the same stock.

A train that stops loads again each second until it may leave. Only an arrival that delivers something increments the trip count.

### Accounting checks

- Loading removes freight stock and orders immediately. Unloading without delivery reopens the order, and returns goods or riders only at their pickup station. At a processor, count inbound loads against space for the finished product. Arrival must never consume the order again.
- Boarding removes riders from one directional queue. Arrival increases completed journeys and fares. Waiting people and people aboard do not count as delivered.
- For a fresh game, the sum of train revenues equals freight and mail receipts plus passenger fares and priority fees. Priority fees are not part of `earned`, `loads` or `passengers.fares`.
- A paid trip serves both endpoints. Merely building through a town serves neither its industries nor its passengers.
- The double rate is judged at delivery against the destination's `opened` month. A quote uses the current month, so it can differ from the receipt across a period boundary.
- A serviced train's yearly upkeep is rounded after taking a quarter, then billed by month.
- A contested town counts a load when it departs from there and again when delivered there. Rivals draw from the saved `seed`, so a reload gives the same moves.
- Blocks are derived from track, stations and towers and are not saved. Only running trains occupy them. A train's `held` second is saved, so a reload keeps the queue order.
- `priceOfTrack` follows the economy and prices purchases. `edgeCost` is the normal price used for net worth.
- A rival's cash is its own and is not in the books. Money between it and the player goes through the `shares` account.
- All cash changes go through `post` in sim.ts, which also records them in the open month. Never change `cash` directly.
- Station size sets upkeep and the riders added every six seconds. A delivery cannot fill finished goods past capacity.
- Cash changes on construction, towers, second track, enlargement, shops, dispatch, engine replacement, paid arrivals and month ends. Pause and repaint cannot generate money.

## A change checklist

| Change | Check first | Regression coverage |
| --- | --- | --- |
| Add a site | Verify placement range, nearby water, unique coverage, inputs, reachable buyers and depot preview | [Passenger and depot cases](../test/passengers.mjs) |
| Add a commodity | Update the catalog, market ledgers, eligibility, scenario recipes and restore checks | [Market cases](../test/markets.mjs) |
| Change path costs or station rules | Recheck the first-engine reserve and whether the opening network can earn enough to expand | [Construction cases](../test/sim.mjs) |
| Add a map | Give it a unique ID, check placement squares, crossing costs, objectives and a viable opening route | [Scenario cases](../test/scenarios.mjs) |
| Change route or car rules | Recheck quotes, rerouting with loads aboard and save validation | [Review cases](../test/review.mjs) |
| Change clock or settlement | Compare a single advance with irregular frames and a mid-trip reload | [Saves](saves.md) |

Run `npm test` and `npm run build` under Node 24. The build runs TypeScript and Vite. Play through the changed controls in a browser as well. Simulation tests do not exercise Vue bindings or canvas input.
