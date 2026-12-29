# Simulation architecture

[Handbook](README.md) · Current implementation

## Trace a purchase

1. [railway.ts](../src/screens/railway.ts) selects a scenario from the URL, and creates a simulation. The clock and the map work on the plain state. The rest of the screen reads it through a view made in [live.ts](../src/screens/live.ts), which refreshes four times a second and after each of the player's orders. An order that the screen gives has to be on the list in `railway.ts`, or the screen shows it late. Unbuilt survey points, panel selection, speed and feedback messages belong to the UI.
2. [map.ts](../src/map/map.ts) resolves hits in reverse drawing order for inspection. The building tools, choosing stops and Signals use the underlying tile. The camera lives here too. It is not saved, and the simulation never sees it. While building, it also reports each square a drag crosses. `lay` in [board.ts](../src/map/board.ts) accepts only a square beside the end of the line, and takes track up when the line doubles back. A line starts and ends exactly where it is laid.
3. The [simulation](../src/sim/sim.ts) prices track with `trackQuote` and a station with `stationQuote`. `layTrack` and `placeStation` run the same checks again before committing. The interface passes every square of the line. `survey` and `build` do both in one step, with a depot at each end, for scripts and tests. They may pass distant points, which are joined with a straight line. It deduplicates edges and quotes new costs. Build runs the survey again before committing. The first station gets an engine shop. A rejected build leaves the treasury untouched.
4. [RouteEditor.vue](../src/screens/RouteEditor.vue) edits a list of stops. The service quote checks the engine, the route, the car and train limits and funds. Every pair of stops in a row must be joined by track, and every car needs a supplier and a later buyer. Dispatch deducts the engine and extra cars, picks an engine shop, appends the train and runs its first second there. It can begin idle. Reroute applies the same route checks to a running train.
5. The UI advances the simulation clock. Phaser asks for positions along each saved path. The rendering layer interpolates motion between whole seconds. It never awards receipts.

## Data boundaries

| Owner | Owns | Important constraint |
| --- | --- | --- |
| [scenarios.ts](../src/maps/scenarios.ts) | Map dimensions, start funds, terrain, town demand, sites, optional contract | Town array order and width are part of the save format |
| [market.ts](../src/rules/market.ts) | Commodity catalog, what each industry needs and makes, eligible orders and production | Stocks are carloads. An industry may turn several goods into others (`turns`) or send a second raw good (`more`), so ask `makesOf`, `needsOf`, `turnsOf` and `rawOf`, and `becomes` for a delivery, and never read `input` and `output` alone. Several sites can contribute to a single depot market. No two works in one area may take the same material |
| [grades.ts](../src/rules/grades.ts) | Heights from a scenario's hills, and how much a climb slows a train | A train's place on its leg follows from the time of each segment, so use `covered` and not distance |
| [tunnels.ts](../src/rules/tunnels.ts) | The price and limits of a tunnel | Whether a segment is level depends on the track, so `effort` needs the state |
| [iron.ts](../src/rules/iron.ts) | Calls steel iron before 1870 | Only words on screen and in the news pass through `called`. Stored names stay Steel and `steelworks` |
| [growth.ts](../src/rules/growth.ts) | Rates and limits for growing towns and changing industries | The simulation replaces the list of industries through `setSites`, so that station areas are worked out again |
| [engines.ts](../src/engines/engines.ts) | Engine models, sale dates, upkeep rates and breakdown chances | A model's ID never changes. Never remove one that a save could hold |
| [pay.ts](../src/rules/pay.ts) | Pay classes and the rate for a load or rider | Pure function of traffic, distance, time and year. Called at delivery and for quotes |
| [trains.ts](../src/rules/trains.ts) | Route, car and load types, limits, coupling and leaving rules | Loaded cars are never dropped by coupling. `stopTime` and `callTime` are the seconds a train stands |
| [stations.ts](../src/rules/stations.ts) | Station sizes, shop prices and the shop discount | Reach is the size number, 1 to 3 |
| [bridges.ts](../src/rules/bridges.ts) | Kinds of bridge, their prices, years and flood risk | A trestle never carries two tracks |
| [signals.ts](../src/rules/signals.ts) | Blocks, tower price, second-track cost share and right of way | A switch never divides a block |
| [career.ts](../src/rules/career.ts) | Difficulty levels, difficulty factor, retirement score and posts | Pure functions. [CareerScore.vue](../src/screens/CareerScore.vue) shows the sum |
| [finance.ts](../src/rules/finance.ts) | Bond rates, economy, share and trade prices, stockholder judgment | Pure functions. Money moves in [sim/finance.ts](../src/sim/finance.ts) |
| [rivals.ts](../src/rules/rivals.ts) | Rival and war types, companies, odds, incomes and council thresholds | Rivals have no simulated trains. On the large maps they borrow to expand |
| [priority.ts](../src/rules/priority.ts) | Priority request type, fee, odds, carrying cars and random generator | The generator state lives in the save |
| [population.ts](../src/rules/population.ts) | The people of each city, and the round numbers the news tells of | For reading only. Supply goes by a town's size |
| [passengers.ts](../src/rules/passengers.ts) | Riders waiting at each station, and fares | One count for each station |
| [supply.ts](../src/rules/supply.ts) | Yearly supply, waste, stores and the record of what was carried | Carloads a year, spread evenly over whole seconds |
| [books.ts](../src/rules/books.ts) | Calendar, two-year fiscal periods, monthly books, yearly totals and their validation | Each month's closing cash is the next month's opening cash |
| [sim.ts](../src/sim/sim.ts) | Joins the parts below, runs the clock, checks the objective | Simulation tests run without Vue, Phaser or a browser |
| [sim/](../src/sim/state.ts) | Company state and every rule that acts on it, in parts, one file each | A part uses only parts created before it. The [walkthrough](walkthrough.md#how-the-simulation-is-divided) lists them |
| [App.vue](../src/App.vue), [RouteEditor.vue](../src/screens/RouteEditor.vue), [TrainList.vue](../src/screens/TrainList.vue) and [StationList.vue](../src/screens/StationList.vue) with [roster.ts](../src/screens/roster.ts), [ShipList.vue](../src/screens/ShipList.vue) | Pages, choices and input on the map. The [walkthrough](walkthrough.md#how-the-interface-is-divided) lists the other parts of the interface | Rendering and opening reports must not change market state |
| [keeping.ts](../src/screens/keeping.ts) | The save, earlier copies, files and New game | Nothing else writes a railway to storage, except the lesson notes of `Lesson.vue` |
| [clock.ts](../src/screens/clock.ts) | The clock and the save every two seconds | Moves the plain state, never the view |
| [resources.ts](../src/rules/resources.ts) | Places a region's industries for each new game | Draws only from the random source it is given, so a seed repeats a layout |
| [regions/](../src/maps/regions/eastern-usa.ts) | Generated terrain and cities | Change [regions.mjs](../scripts/regions.mjs) or [region.mjs](../scripts/region.mjs) and run it again. Do not edit by hand |
| [map.ts](../src/map/map.ts) | Terrain cache, track, buildings, engines and coaches | Scenery randomness is independent of the economy |

### How geography becomes traffic

Tile index = column + row × scenario width. Coordinates start at zero. Each tile occupies 40 logical pixels. Each step of a town's size is one square, laid out by `plan` in [sim/coverage.ts](../src/sim/coverage.ts) and counted for an area by `blocksWithin`. The layout follows the list of industries, which the squares avoid. A station's collection square extends one, two or three tiles by size. They have different centers. A depot on a town's edge can reach a producer two tiles from the town center. No two collection squares may share a tile.

Unbuilt towns use center profiles. After construction, use the actual stations when calling `options(a, b, state.stations)`. That call assumes depots, so pass `profiles` the reach as well when size matters. Omitting stations silently gives a center estimate. Coverage is cached by tile and reach for each list of sites. When an industry opens or closes, replace `s.sites` with a new array and never change it in place. Read one place with `areaOf`. Reading all of them with `areasOf` is slow on a region.

An edge can connect orthogonal or diagonal neighbors. Two routes share a junction only at a common tile. Diagonals crossing between tile centers do not create a junction. Each departure finds the quickest built route to the next stop, counting climbs and right angle turns, so a shortcut applies from the next departure. The search in [sim/routes.ts](../src/sim/routes.ts) works on a square and the one before it, because a train may turn back only at a station or tower. A path can therefore pass a square twice, and `step` on a train is its place in the path.

## One economic second

At 1× a second of foreground play advances one simulation second. Every scenario sets `secondsPerMonth` to 20. This changes how many trips fit into a year while preserving trip times, production intervals and fares for a given year. The clock accepts fractional advances. For each integer boundary crossed, the simulation does the following in order.

1. On the first second of a month, bill upkeep to the last book, add December interest on bonds and negative cash, then open a new book. Receipts on that second belong to the new month. If no priority shipment is open, one may appear. Then rivals act: councils vote at the start of a fiscal period, each rival earns, serves its contested towns and may expand, and a new one may open. In January the economy may change. Old engines out on the line may break down. Every second January the stockholders meet, and if they replace the president the clock stops. Rivals may also buy or sell the player's shares, and a takeover stops the clock before the meeting. Then, every second, withdraw a request whose fee is below the minimum.
2. Add what each place sends, and waste some of what waits as a month ends. Orders open again on multiples of eight. Supply follows the economy. Orders do not.
3. Move every running train that is not waiting at a signal by one second. On reaching a signal inside its leg it starts waiting there. Settle arrivals, halving receipts at a town in a rate war: mark a train serviced if the leg touched an engine or maintenance shop, pass on or pay a priority shipment, double receipts at a new station, credit the treasury, clear delivered loads and make any finished goods available.
4. In train array order, each waiting train couples its stop's cars, stands for its time at the stop, then loads what it can and leaves if the stop's rule is met. A departing train with a suitable car takes the priority shipment from a stocked station. Every departure first waits at its signal.
5. Let waiting trains into blocks with room, best cargo class first, then longest wait, then ID, with a wait of half a year before them all. With signals off, `pullOver` sets which trains stand aside in the next second. A train that is not held up passes a signal in the same second. Paused trains stay. A mill can receive timber and hand paper to another train in the same second. Earlier trains have priority when several departures compete for the same stock.

A train that stops loads again each second until it may leave. Only an arrival that delivers something increments the trip count.

### Accounting checks

- Loading removes freight stock and orders immediately. Unloading without delivery reopens the order, and returns goods or riders only at their pickup station. At a processor, count inbound loads against space for the finished product. Arrival must never consume the order again.
- Boarding removes riders from the station's count. Arrival increases completed journeys and fares. Waiting people and people aboard do not count as delivered.
- For a fresh game, the sum of train revenues equals freight and mail receipts plus passenger fares and priority fees. Priority fees are not part of `earned`, `loads` or `passengers.fares`.
- A paid trip serves both endpoints. Merely building through a town serves neither its industries nor its passengers.
- The double rate is judged at delivery against the destination's `opened` month. A quote projects each stop's pickup year and arrival month without waiting. Dispatch starts from the engine shop and edits start from the next applicable station.
- A serviced train's yearly upkeep is rounded after halving what age adds, then billed by month. Each bill accumulates on that train and rolls over alongside receipts each January. Shared infrastructure stays at company level.
- [board.ts](../src/map/board.ts) derives terrain and building symbols from the scenario, town sizes and current sites. The map caches the illustrated surface until these inputs change. A region would need too large a surface, so it keeps a small sheet for distant views and draws pieces of 16 × 16 squares as they come into view. Grid lines, the square cursor, track, labels and trains are separate layers. The square readout and the Stations page use the same station reach check.
- [HeaderBar.vue](../src/screens/HeaderBar.vue) has the pages and the map tools. When text wraps, the canvas can move without changing size. Refresh Phaser's input bounds on that layout change so the first tap after switching modes uses the new position.
- [moments.ts](../src/screens/moments.ts) observes the first moving train, changes in receipts and the year. The map passes the current track segment at the locomotive to identify bridge designs. [RailwayMoment.vue](../src/screens/RailwayMoment.vue) plays the queued illustrations with foreground time supplied by the existing clock. The shots share [Consist.vue](../src/engines/Consist.vue) with the train inspector. Only the game clock advances the railway.
- [units.ts](../src/rules/units.ts) turns squares and simulation seconds into miles and miles per hour for display. The simulation never reads it.
- [EngineGuide.vue](../src/screens/EngineGuide.vue) pauses the clock while open. It uses the simulation forecast for circuits and [travelSeconds](../src/engines/engines.ts) for level track. [Locomotive.vue](../src/engines/Locomotive.vue) draws the engine for both the guide and side view. The [profiles](../src/engines/locomotives.ts) supply operating advice, manual references and the paint used on the map.
- [TrainScene.vue](../src/engines/TrainScene.vue) uses simulation time for the side view of the selected train. The map's receipt labels use changes in train revenue. Neither animation stores state in the save.
- A contested town counts a load when it departs from there and again when delivered there. Rivals draw from the saved `seed`, so a reload gives the same moves.
- Blocks are derived from track, stations and towers and are not saved. Only running trains occupy them. A train's `held` second is saved, so a reload keeps the queue order.
- `priceOfTrack` follows the economy and prices purchases. `edgeCost` is the normal price used for net worth.
- A rival's cash is its own and is not in the books. Money between it and the player goes through the `shares` account. A rival's `given` is what the player has given it and not taken back, and `moved` closes trade in its shares until the next meeting.
- All cash changes go through `post` in [state.ts](../src/sim/state.ts), which also records them in the open month. Never change `cash` directly.
- Station size sets upkeep and which town squares give it riders and mail. A delivery cannot fill finished goods past capacity.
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

Last updated: 2026-12-28 by Claude
