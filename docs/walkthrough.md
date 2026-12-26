# Code walkthrough

[Handbook](README.md) · Current implementation

This page follows the code in the order things happen in a game. For a file-by-file list of responsibilities, see [Architecture](architecture.md).

## The big picture

The game has three parts.

The **simulation** is [sim.ts](../src/sim.ts), its parts in `src/sim/` and the helper files beside it. It holds the rules. It has no Vue, Phaser or browser code. A railway is one plain object, called `s` throughout, that survives `JSON.stringify` and `JSON.parse`.

[App.vue](../src/App.vue) creates that object, drives the clock, saves it, and holds the panels and buttons.

[map.ts](../src/map.ts) draws the object on a Phaser canvas and reports clicks and drags back to `App.vue`.

Because of this split, tests can play years of the game in Node, saving is just serializing the state, and drawing cannot change money. Only `tick` advances the game.

Functions that need the game state take it as their first argument.

## How the simulation is divided

`createSimulation(scenario)` in `sim.ts` joins seventeen parts and runs the clock. Each part is one file with one `create` function. That function takes the helpers it needs from earlier parts, and returns its own. A part can only use parts above it in this list, so nothing goes in circles.

| Part | What it holds |
| --- | --- |
| [land.ts](../src/sim/land.ts) | The fixed map: squares, water, heights, distances and where places are |
| [coverage.ts](../src/sim/coverage.ts) | What a station at a square would reach, and the industries a new game starts with |
| [state.ts](../src/sim/state.ts) | `fresh`, the `State` type, `version`, and the helpers `post`, `year`, `random` and `report` |
| [places.ts](../src/sim/places.ts) | Towns, farms and stations as they are now: names, people and markets |
| [routes.ts](../src/sim/routes.ts) | Path search, tunnels, climbs and travel time |
| [signals.ts](../src/sim/signals.ts) | Blocks, towers and which train goes next |
| [track.ts](../src/sim/track.ts) | Laying track, bridges, tunnels and second track, with their prices |
| [stations.ts](../src/sim/stations.ts) | Placing and enlarging stations, shops, and the start of a rate war |
| [industries.ts](../src/sim/industries.ts) | Industries opening and closing, cities being founded and growing |
| [schedules.ts](../src/sim/schedules.ts) | Checking a route, planning its cars and forecasting a lap |
| [priority.ts](../src/sim/priority.ts) | Priority shipments |
| [trains.ts](../src/sim/trains.ts) | Buying, loading, moving, delivering and pay |
| [removal.ts](../src/sim/removal.ts) | Taking up track |
| [finance.ts](../src/sim/finance.ts) | Bonds, shares, stockholders, monthly bills and the career |
| [rivals.ts](../src/sim/rivals.ts) | Rival railroads, town councils and raids |
| [accidents.ts](../src/sim/accidents.ts) | Floods, washouts and collisions |
| [saves.ts](../src/sim/saves.ts) | `restore` and its checks |

Two names can look alike. `src/rivals.ts` holds plain figures and formulas about rivals, which need neither the map nor the state. `src/sim/rivals.ts` holds the rules that act on a game. The same goes for `finance.ts`, `priority.ts`, `signals.ts`, `stations.ts` and `trains.ts`.

If a new rule needs something from a later part, move the shared helper to an earlier part, or put the rule in the later one. When both fail, call it from `tick`.

Most player actions come in pairs. A quote or error function (`trackQuote`, `stationQuote`, `service`, `rerouteError`) changes nothing and returns a price and a message. The action function (`layTrack`, `placeStation`, `dispatch`, `reroute`) runs the same check again, returns `false` if it fails, and otherwise changes the state. The panels show the first and call the second.

## Starting up

[main.ts](../src/main.ts) mounts `App.vue`. The setup script in `App.vue` then does the following.

1. It picks a scenario from the `?scenario=` part of the URL, using the list in [scenarios.ts](../src/scenarios.ts), and falls back to the first one. Changing maps (`switchMap`) saves and reloads the page with a new URL.
2. It calls `createSimulation(scenario)`.
3. `newGame` calls `fresh` with a random seed, deals the town industries out again with `shuffleIndustries` (unless the URL has `layout=standard`), and applies the chosen rivalry and difficulty.
4. It wraps the result in Vue's `reactive`, so panels update when the simulation changes a field.
5. It reads the scenario's save from local storage. If there is one, `restore` parses and checks it, and `Object.assign` copies it over the new game.
6. In `onMounted` it calls `launch` in `map.ts` and starts two timers: a clock every 40 milliseconds and a save every two seconds.

The game starts paused. The clock is short:

```ts
const now = performance.now(),
  dt = Math.min(1, (now - last) / 1000)
last = now
if (speed.value && !guide.value && !document.hidden && !state.ending) {
  tick(state, dt * speed.value)
  frame.value = state.ending ? null : reel.advance(dt)
}
```

`reel` comes from [moments.ts](../src/moments.ts), which watches the state and queues the short illustrations for first departures, new engines, bridges and milestones.

## What is in the state

Read `fresh` in [state.ts](../src/sim/state.ts). It is the definition of the state, and the `State` type is derived from it. The main groups are:

- **Time and money:** `time` in simulation seconds, `calendar`, `cash`, `books` (one per month), `sheets` (one per finished fiscal period), `bonds`, `shares` and `holders`.
- **Geography:** `track` (tuples of two tiles, owner, double flag, and the bridge or tunnel), `towers`, `overrides` (hand-set signals), `washout`, and `sites` (the industries).
- **Places:** `stations`, `reach`, `opened`, `engineShops`, `shops`, `served`, `wars`, `markets` and `passengers.waiting`. Each has one entry per place.
- **Trains:** `trains`, each with its stops, cars, current path and progress.
- **The outside world:** `rivals`, `climate`, `priority`, `seed`, `news` and `ending`.

A tile is a single number, `column + row × cols`. A **place** is an index. The towns come first, then the scenario's farms, camps and mines, and then any stations built in open country, whose names are kept in `outposts`. A train stop's `town` field is such a place index, even when the place is not a town.

Terrain is not in the state. `land.ts` derives water, mountains and heights from the scenario, so a save only holds what the player and the world have changed. On a region such as Eastern USA they come from its `terrain` strings, and `sea` marks water that nothing can be built on.

## Laying track

The rules are in [track.ts](../src/sim/track.ts).

On the Build tab, clicking and dragging collect a list of squares in `points`, which belongs to the interface, not the state. `lay` in [board.ts](../src/board.ts) accepts only a square next to the end of the line, and going back over the line takes it up.

`App.vue` computes `sim.trackQuote` for that list as it changes. `trackQuote` calls `measure`, which lists the new edges and adds up `priceOfTrack` for each. Existing track is free. The price depends on diagonals, water, mountains, tunnels and the state of the economy. `trackError` then rejects crossing a rival, touching the inside of a tunnel, or a bridge not yet for sale, and `budgetError` keeps enough money back for a first engine.

`construct` in `App.vue` calls `layTrack`, which calls `addTrack` to push the new tuples and charges the cost with `post`. All changes to cash go through `post`, which also records the amount in the open month's book.

**Bridges** are not placed separately. Any segment that touches or crosses the river gets the bridge kind chosen when the line is laid, from [bridges.ts](../src/bridges.ts). `upgradeBridge` later replaces a whole crossing. **Tunnels** are an option on the same quote. `bores` looks along the line for straight runs where the ground between two mouths is high enough, and prices those segments from [tunnels.ts](../src/tunnels.ts). A tunnel carries one track, and nothing may join it between its mouths.

## Placing a station

The rules are in [src/sim/stations.ts](../src/sim/stations.ts). `stationQuote(s, square, size)` decides which place the station will be, using `slotFor`: the town beside it, else a town or place inside its area, else an outpost with a generated name. It rejects water, squares without your track, tunnels, overlapping areas and a rival's town. Sizes and prices are in [stations.ts](../src/stations.ts).

`placeStation` calls `openStation`, which adds an entry to every per-place array if this is a new outpost (`addSlot`), gives the first station a free engine shop, records the opening month, starts a rate war if a rival is in the town (`startWar`), and fills the newly reached markets (`openMarkets`).

What a station can ship and receive comes from the industries within its reach. `coverage`, in the file of that name, turns those into a catchment using [market.ts](../src/market.ts), and `areasOf(s)` does this for every place.

## Buying a train

Route checks are in [schedules.ts](../src/sim/schedules.ts), and buying is in [src/sim/trains.ts](../src/sim/trains.ts). A stop is small ([trains.ts](../src/trains.ts)):

```ts
export type Wait = 'none' | 'any' | 'full'
// Cars lists what the train takes when it leaves this stop. Loaded cars for
// towns further on stay coupled whether or not they are listed.
export type Stop = { town: number; cars: Traffic[]; wait: Wait }
```

A route is two to four stops and a train pulls at most eight cars. [RouteEditor.vue](../src/RouteEditor.vue) edits the list and `App.vue` holds it in `plan`.

- `planError` checks that stops in a row are joined by track, that each listed car has a supplier at its stop, and that a later stop will take the cargo.
- `consists` plays the route around assuming every car loads, to find the cars leaving each stop and the longest train needed.
- `forecast` estimates one lap with no delays: travel time for each leg and pay for each load. It is for display only.
- `service` returns the price (the engine, plus each car after the first) and any error.

`dispatch` charges the price, picks an engine shop with `startingShop`, pushes the train with no cars, and immediately runs `stand` and `signalTrains` so it can load and leave in the same second.

The path for a leg comes from `route` in [routes.ts](../src/sim/routes.ts), a shortest-path search by travel time, not distance. Climbing costs time ([grades.ts](../src/grades.ts)), so a train may go around a hill. `tripTime` turns that effort, the engine's speed and the number of cars into whole seconds ([engines.ts](../src/engines.ts)).

`reroute` changes a running train's stops. `transfer` decides which loads it keeps, and `unload` returns the rest.

## One second of simulation

`tick(s, seconds)` adds to `s.time`, then runs the loop body once for every whole second crossed. Its order is:

1. **If this second starts a month:**
   - `closeMonth` bills upkeep, adds December interest and opens a new book.
   - `seekPriority` may create a priority shipment.
   - `runRivals` lets the computer railroads act.
   - In January, `moveClimate`, `flood` and `develop` run.
   - Every 24 months, a balance sheet is pushed, the efficiency figures roll over and the stockholders `meet`.
   - In January, `serveYear` adds difficulty points.
   - The game may retire the president. If it has ended for any reason, the loop stops here.
2. A priority request whose fee has fallen too low is withdrawn.
3. `production` fills station stocks and reopens orders. Every sixth second `replenish` adds waiting riders. `countLost` records what overflowed.
4. Trains that would run into a washed-out bridge, or into each other, are wrecked.
5. Moving trains advance, then standing trains load, then signals let waiting trains go:

```ts
for (const t of s.trains)
  if (t.moving && t.held === null) advance(s, t, i)
for (const t of s.trains) if (!t.moving) stand(s, t, i)
signalTrains(s, i)
countWaits(s)
```

So a train that arrives in `advance` can load in the same second. A mill can receive timber and send lumber at once. Trains earlier in `s.trains` get first claim on scarce stock.

`stand` couples the stop's cars, loads each with `board` (limited by `available`), and checks `readyToLeave`. If the train may go, it takes the route to the next stop and sets `moving`, with `held` set to this second.

## Signals and blocks

Stations and towers are signals. A **block** is all the track connected without passing through a signal. `blocksOf` in [src/signals.ts](../src/signals.ts) computes them. A switch does not divide a block. The functions below are in [src/sim/signals.ts](../src/sim/signals.ts).

A train is in one of three conditions:

| Condition | Fields |
| --- | --- |
| Standing at a stop | `moving` false |
| Waiting at a signal | `moving` true, `held` is the second it began to wait |
| Running | `moving` true, `held` null |

`last` is the signal the train most recently reached. `marks` works out at which second of the leg it reaches each signal, and `segment` gives the current stretch. When `advance` reaches the next signal, the train waits there.

`signalTrains` considers waiting trains in `rightOfWay` order: longest wait, then best cargo class, then ID. `clear` allows one train in a single-track block and two in a double-track one. A hand-set Hold stops a train. Proceed lets it in regardless, marks it `forced`, and only then can `collision` involve it. With the dispatcher off, blocks do not hold trains and nothing collides.

## A delivery and its pay

Cargo is committed when loaded. `board` takes riders from the queue for that destination, or takes goods from the origin's stock and reduces the buyer's order. The load records `from`, `to`, `amount` and `since`.

When `advance` reaches the end of the path it calls `arrive`, which records the run, marks the train serviced if the leg passed a shop, moves or pays a priority shipment, and calls `deliver` for each car bound here.

`deliver` computes the pay:

```ts
const pay = rate(
  cargo,
  distance(spot(s, from), spot(s, to)),
  second - since,
  date(s.calendar, since).year,
)
const receipt = Math.round(
  amount * pay * premium(s, to, second) * revenueShare(s.level),
)
```

`rate` in [pay.ts](../src/pay.ts) pays for the straight-line distance between the stations, so detours add time without adding distance. Slow trips pay less, more so for mail and passengers. `premium` halves pay in a rate war and doubles it at a newly opened station. `deliver` then updates the totals, posts to the fares, mail or freight account, adds finished goods at a processor, and counts service toward any rate war.

## Months, years and fiscal periods

A month is `calendar.secondsPerMonth` simulation seconds. A fiscal period is 24 months.

[books.ts](../src/books.ts) keeps one book per month. Each holds an opening balance and a net amount per account, so closing cash is their sum. Yearly and period reports are added up from these.

[finance.ts](../src/finance.ts) holds the formulas for bond rates, the economy and share prices. `meet` in [src/sim/finance.ts](../src/sim/finance.ts) uses them to reprice every company, judge the president and possibly end the game. `holdings` values the balance sheet.

Rivals (`runRivals` in [src/sim/rivals.ts](../src/sim/rivals.ts)) have stations, track and money but no trains on the map. Each month they earn from their routes, may expand or open, and may trade shares. Town councils vote on contested towns at the start of each fiscal period.

Growth is in [industries.ts](../src/sim/industries.ts). On Eastern USA `growCities` runs each January. It founds cities in their year and moves each toward its size in history, faster if `s.lively` says it had a delivery. Until then `settled(s, i)` is false and the city is left out everywhere. On the other maps growth happens in `develop`, each January after the first two years. A town may gain passengers, and `changeIndustry` may open, close or convert an industry. Rates are in [growth.ts](../src/growth.ts).

## Drawing and input

`launch` in `map.ts` creates a Phaser game with one canvas texture. Phaser calls `update` every frame. `update` asks `App.vue` for the current view through the `plan` callback (selected tool, pending line, highlights), then draws.

Terrain is painted onto a separate off-screen canvas, and only repainted when the `tiles` value from `board` is a new object. A region is too large for one canvas. `layLand` shows a small sheet from far away. Closer in it paints pieces of 16 × 16 squares when they come into view and keeps the last 48. Everything else is drawn on top each frame: track, buildings, labels, signals, the pending line, trains, the cursor and, when zoomed in, a small overview. Train and car positions come from `sim.position`, which interpolates within the current second.

While drawing, `update` also records clickable rectangles in `hits`. Input works like this:

- A press that moves more than a few pixels pans the map, unless it starts where a drag should lay track. Then each square crossed is sent to `drag`.
- The wheel and two fingers zoom. The camera is not saved.
- A release without movement is a click. In inspection modes, `select` searches `hits` from the top down. In building modes it sends the plain tile.

The click arrives at `mapClick` in `App.vue`, which opens a train, town or signal panel, or passes the tile to `choose`. `choose` acts on the current tool: a signal square, a route stop, a station site or the next piece of track.

## Saving and restoring

`save` in `App.vue` writes `JSON.stringify(state)` to local storage under `<scenario id>:save`. It runs after actions, every two seconds and when the page is hidden.

`restore` in [saves.ts](../src/sim/saves.ts) parses the text and rejects it unless the version and scenario match and a long list of checks pass, helped by `validGrowth`, `validRivals`, `validFinance`, `validPlace` and others. There are no converters. If restore throws, the app shows a new game, leaves the stored text alone, stops autosaving, and backs the old save up before **New game** replaces it. [Saves](saves.md) lists the fields.

## Tests

`npm test` runs `test/*.mjs` with Node's test runner. Node 24 runs the TypeScript directly, so files reachable from tests must import each other with the `.ts` extension.

Tests are grouped by feature. Many call `settle` from [support/settle.mjs](../test/support/settle.mjs), which switches off signals, rivals, bonds and new-station bonuses so one rule can be measured alone. `documentation.mjs` checks that links resolve and every page in `docs/` is listed in the handbook. No test draws the map or mounts Vue, so check interface changes in a browser.

## Adding a small feature safely

Suppose you want to show how many priority shipments have been delivered.

1. In `src/sim/state.ts`, add `priorityDelivered: 0` to `fresh`.
2. Increment it in `arrive` in `src/sim/trains.ts`, where the fee is paid. Do not use `closePriority`, which also handles withdrawals.
3. Check it in `restore` in `src/sim/saves.ts` (a nonnegative safe integer).
4. Raise `version` in `src/sim/state.ts`. Write no converter.
5. Display it in `App.vue`. No drawing change is needed.
6. Add a test to [priority.mjs](../test/priority.mjs): the count rises on delivery, stays put on withdrawal, survives `restore`, and another version is rejected.
7. Update the version number and field table in [saves.md](saves.md), and the rule in [operations.md](operations.md).
8. Run `npm test` and `npm run build`, then try it in the browser.

If your new field had one entry per place, you would also add it to `addSlot` (new outposts) and `evict` (lost stations), and check its length against `count` in `restore`.

## Where do I look to change...?

| Change | Start here |
| --- | --- |
| Pay for a delivery | `rate` in [pay.ts](../src/pay.ts), `deliver` in [sim/trains.ts](../src/sim/trains.ts), `premium` in [sim/places.ts](../src/sim/places.ts) |
| Engines, speeds, upkeep | [engines.ts](../src/engines.ts), advice text in [locomotives.ts](../src/locomotives.ts) |
| Industries and maps | [scenarios.ts](../src/scenarios.ts), and [resources.ts](../src/resources.ts) for a region |
| How cities and industries change | [growth.ts](../src/growth.ts), `develop` in [sim/industries.ts](../src/sim/industries.ts) |
| What stations produce and buy | [market.ts](../src/market.ts), [sim/coverage.ts](../src/sim/coverage.ts) |
| Track, bridge and tunnel costs | `edgeCost` and `bores` in [sim/track.ts](../src/sim/track.ts), [bridges.ts](../src/bridges.ts), [tunnels.ts](../src/tunnels.ts) |
| Who goes first at a signal | [signals.ts](../src/signals.ts), `signalTrains` in [sim/signals.ts](../src/sim/signals.ts) |
| Rival behavior | [rivals.ts](../src/rivals.ts), `runRivals` in [sim/rivals.ts](../src/sim/rivals.ts) |
| Stockholders, bonds, economy | [finance.ts](../src/finance.ts), `meet` in [sim/finance.ts](../src/sim/finance.ts) |
| The order of events | `tick` in [sim.ts](../src/sim.ts) |
| Panels and buttons | [App.vue](../src/App.vue) and the other `.vue` files |
| How the map looks | [map.ts](../src/map.ts), ground types in [board.ts](../src/board.ts) |

## Traps

- **Reading state from Vue.** The state in `App.vue` is reactive, and each read of it costs far more than a plain read. On a region, a loop over every pair of places or all track can stop the page for seconds. Copy what you need first, use `toRaw` as `ShipList.vue` does, or cache it as `route` does.
- **Place indexes.** Per-place arrays can be longer than the list of towns, because outposts are appended. `towns[i]` is undefined for an outpost. `people` and a rival's `stations` cover only the fixed places. In `App.vue`, `towns` means `sim.places(state)`, which includes outposts, while `sim.towns` does not.
- **Caches keyed on arrays.** `coverage` uses a `WeakMap` keyed on the `sites` array and never checks its contents, so always assign a new array, as `setSites` does. The tunnel cache is keyed on `s.track` and rechecks only its length. The route cache also checks which `washout` array is current. The block cache checks track length, stations and towers, but not the double flag or bridge kind. So never edit a track tuple in place. Pushing new track is fine. Any other change should assign a new `s.track`, as `doubleTrack`, `upgradeBridge` and `removeTrack` do.
- **Seeded randomness.** Simulation chance must go through `random(s)`, which advances `s.seed`. `Math.random` there would make a reload play differently. Adding or reordering a draw changes later events and can change test results.
- **Money.** Use `post`, never `s.cash +=`, or the books stop balancing and the save fails to restore.
- **Signals added under trains.** New track, towers or stations call `settle` (in `src/sim/signals.ts`, not the test helper of the same name) so running trains are not placed behind a new signal.
- **Special stop values.** After a reroute, a train's `at` can be −1 or −2, meaning it is not at a listed stop.
- **Named exports of `sim.ts`.** The `fresh`, `tick` and similar exports at the bottom belong to Iron Valley. They are handy in tests. App code must use the instance for the chosen scenario.

Last updated: 2026-12-25 by Claude
