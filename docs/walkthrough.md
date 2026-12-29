# Code walkthrough

[Handbook](README.md) · Current implementation

This page follows the code in the order things happen in a game. Each section names the file it describes. For a list of files and what each one owns, see [Architecture](architecture.md). For the rules as a player meets them, see [Operations](operations.md).

## The big picture

The game has three layers.

- The **simulation** holds the rules: [sim.ts](../src/sim/sim.ts), its parts in `src/sim/`, and helper files beside it such as [pay.ts](../src/rules/pay.ts). It has no Vue, Phaser or browser code.
- **The interface** is in `src/screens/`, one file for each job. [App.vue](../src/App.vue) creates its parts, joins them and lays out the page. [How the interface is divided](#how-the-interface-is-divided) lists them.
- **The map**, [map.ts](../src/map/map.ts), draws the railway on a Phaser canvas and reports clicks and drags back to `App.vue`.

A railway is one plain object, the **state**, called `s` in the simulation and `state` in the interface. It survives `JSON.stringify` and `JSON.parse`. Because of this, tests can play years of the game in Node, and saving is just writing the object out.

Only `tick` moves time forward. Only the simulation's own functions change the railway. The map never does.

Most player actions come in pairs. A quote or error function (`trackQuote`, `stationQuote`, `service`, `rerouteError`) changes nothing and says what the action would cost or why it is refused. The action (`layTrack`, `placeStation`, `dispatch`, `reroute`) runs the same check again, returns `false` if it fails, and otherwise changes the state. The panels show the first and call the second.

## How the interface is divided

Until 2026-12-28 nearly all of this was in `App.vue`. Now a plain `.ts` file holds the logic of each part, in one function that `App.vue` calls once, and `.vue` files hold what is seen.

| Part | Logic | What is seen |
| --- | --- | --- |
| Starting a railway: the map, the first year, the settings of a new game | [railway.ts](../src/screens/railway.ts) | [Intro.vue](../src/screens/Intro.vue) |
| Saving, copies, files, carrying to another device, New game | [keeping.ts](../src/screens/keeping.ts), with helpers in `src/saving/` | the Menu and `Intro.vue` |
| The clock and the sounds of the trains | [clock.ts](../src/screens/clock.ts) | |
| The bar over the map | in the component | [HeaderBar.vue](../src/screens/HeaderBar.vue) |
| Building on the map | [building.ts](../src/screens/building.ts) | [BuildPanel.vue](../src/screens/BuildPanel.vue), with [TrackPanel.vue](../src/screens/TrackPanel.vue), [SecondTrackPanel.vue](../src/screens/SecondTrackPanel.vue), [StationPanel.vue](../src/screens/StationPanel.vue), [IndustryPanel.vue](../src/screens/IndustryPanel.vue) and [RemoveCard.vue](../src/screens/RemoveCard.vue) |
| Planning, buying and changing trains | [planning.ts](../src/screens/planning.ts) | [TrainsPage.vue](../src/screens/TrainsPage.vue), [PickStopsCard.vue](../src/screens/PickStopsCard.vue) |
| What is said of a train | [trainwords.ts](../src/screens/trainwords.ts) | wherever a train is named |
| Stations and towns | in the component | [StationsPage.vue](../src/screens/StationsPage.vue) |
| The newspaper and the news | [paper.ts](../src/screens/paper.ts) | [Newspaper.vue](../src/screens/Newspaper.vue) |
| Notices that wait for an answer | [notices.ts](../src/screens/notices.ts) | [MapNotices.vue](../src/screens/MapNotices.vue) |
| Paid trains and the period card | [arriving.ts](../src/screens/arriving.ts) | [Arrivals.vue](../src/screens/Arrivals.vue), [PeriodCard.vue](../src/screens/PeriodCard.vue) |
| Scenes that play over the map | [scenes.ts](../src/screens/scenes.ts), [moments.ts](../src/screens/moments.ts) | [RailwayMoment.vue](../src/screens/RailwayMoment.vue) |

`App.vue` keeps what the parts share: which page or tool is open, which train, station or square is chosen, clicks and keys on the map, and the start of the map itself.

The parts talk in three ways.

- **`useUi()`** in [ui.ts](../src/screens/ui.ts) gives any component the railway, the simulation and what many of them need, such as `money` and `openTrain`. Add to it only what several parts use.
- **A key of their own.** `useBuild()`, `usePlan()` and `useNoticeList()` give the components of one part the object that its `.ts` file returns.
- **Props and events**, for what only one component needs.

A part takes what it needs from the others as arguments. Hand it a `ref` or a function and not a value read once, or it will not see later changes. A variable that two files change belongs to one of them, with functions for the other: `keeping.ts` alone decides whether the save may be written.

## How the simulation is divided

`createSimulation(scenario)` in `sim.ts` creates the parts in order, joins them into one object, and adds `tick` and `objective`. The rest of the program calls it once for each map and uses the result, named `sim`.

| Part | What it holds |
| --- | --- |
| [sim/land.ts](../src/sim/land.ts) | The fixed map: squares, water, heights, distances and where places are |
| [sim/coverage.ts](../src/sim/coverage.ts) | What a station at a square would reach, and the industries a new game starts with |
| [sim/state.ts](../src/sim/state.ts) | `fresh`, the `State` type, `version`, and the helpers `post`, `year`, `random` and `report` |
| [sim/places.ts](../src/sim/places.ts) | Towns, farms and stations as they are now: names, people and markets |
| [sim/routes.ts](../src/sim/routes.ts) | Path search, where trains may turn, tunnels, climbs and travel time |
| [sim/signals.ts](../src/sim/signals.ts) | Blocks, towers and which train goes next |
| [sim/track.ts](../src/sim/track.ts) | Laying track, bridges, tunnels and second track, with their prices |
| [sim/stations.ts](../src/sim/stations.ts) | Placing and enlarging stations, shops, and the start of a rate war |
| [sim/industries.ts](../src/sim/industries.ts) | Industries opening and closing, cities being founded and growing |
| [sim/schedules.ts](../src/sim/schedules.ts) | Checking a route, planning its cars and forecasting a lap |
| [sim/priority.ts](../src/sim/priority.ts) | Priority shipments |
| [sim/trains.ts](../src/sim/trains.ts) | Buying, loading, moving, delivering and pay |
| [sim/removal.ts](../src/sim/removal.ts) | Taking up track |
| [sim/finance.ts](../src/sim/finance.ts) | Bonds, shares, stockholders, monthly bills and the career |
| [sim/rivals.ts](../src/sim/rivals.ts) | Rival railroads, town councils and raids |
| [sim/accidents.ts](../src/sim/accidents.ts) | Floods, washouts, breakdowns and collisions |
| [sim/saves.ts](../src/sim/saves.ts) | `restore` and its checks |

Each file exports one function, such as `createTrack`. It takes the helpers it needs from earlier parts by name, and returns the ones that others may use. The list at the top of the function shows what a part depends on, and the `return` at the bottom shows what it offers. A part can use only those above it in the table, so nothing goes in circles.

Functions that need the railway take the state as their first argument. Fixed facts about the map, such as `towns` and `water`, need no state.

Six names appear twice: `finance`, `priority`, `rivals`, `signals`, `stations` and `trains`. The file in `src/` holds types, prices and plain formulas that know nothing about a map or a game. The file in `src/sim/` holds the rules that act on a railway. Tune a number in the first, and change behavior in the second.

If a new rule needs something from a later part, move the shared helper to an earlier part or the rule to a later one. If neither fits, call it from `tick`, which can use every part.

## The map

A **scenario** in [scenarios.ts](../src/maps/scenarios.ts) describes a map: its size, starting year and cash, towns, industries, number of rivals and pace. [sim/land.ts](../src/sim/land.ts) turns it into the fixed facts that everything else asks for.

A square is a single number, `column + row × cols`. `x`, `y` and `cell` convert. `distance` is a straight line and `gap` counts squares, with a diagonal as one. `near(p)` is the town or place on or beside a square, or −1.

There are two kinds of map.

- **Small maps** give a formula for the river and the hills. Their towns and industries are listed by hand.
- **Regions**, the nine large maps of real places, have a `terrain` list with one string for each row: a digit is a height, `=` a river and `~` the sea or a lake. The files in [regions](../src/maps/regions/eastern-usa.ts) are written by [region.mjs](../scripts/region.mjs) from public map and census data and the choices in [regions.mjs](../scripts/regions.mjs), so change those and not the files.

Code that treats them differently checks `terrain`, which a small map does not have.

Each city of a region has a `history`: the year it was founded, and its size in each tenth year. A city not founded yet has 0 people. `settled(s, i)` in [sim/places.ts](../src/sim/places.ts) tells whether it exists, and anything that lists, draws or serves towns must ask it.

## Starting up

[main.ts](../src/main.ts) mounts `App.vue`, whose setup script then calls `useRailway` in [railway.ts](../src/screens/railway.ts) for steps 1 to 4 and `useKeeping` in [keeping.ts](../src/screens/keeping.ts) for step 5.

1. It picks a scenario from the `?scenario=` part of the URL, or else the first in the list, Eastern USA. Changing maps (`switchMap`) saves and reloads the page with a new URL.
2. It calls `createSimulation(scenario)`.
3. `newGame` calls `fresh` with a random seed, deals out the industries with `shuffleIndustries`, and applies the chosen rivalry and difficulty. Adding `layout=standard` to the URL skips the deal, so that checks see the same map every time.
4. It makes the view of the state that the screen reads, with `live` in [live.ts](../src/screens/live.ts), and wraps the player's orders with `through`, so that the view is fresh after each.
5. It reads this map's save from local storage. If there is one, `restore` checks it and `Object.assign` copies it over the new game.
6. Once mounted, it calls `launch` in `map.ts` and `startClock` in [clock.ts](../src/screens/clock.ts), which starts two timers: the clock every 40 milliseconds and a save every two seconds.

`shuffleIndustries` is in [sim/industries.ts](../src/sim/industries.ts). On a small map it swaps the listed industries among their sites. On a region it calls `dealResources` in [resources.ts](../src/rules/resources.ts), which places new ones around the cities. Either way it tries again until `fairStart` finds a short first run to a works that leaves money for an engine.

The game starts paused. The clock is short:

```ts
const now = performance.now(),
  dt = Math.min(1, (now - last) / 1000)
last = now
if (held() || document.hidden) return
const rate = clockSpeed(speed.value, page())
if (rate && !state.ending) engineRoom.tick(railway, dt * rate, hear)
```

`held` is true while a guide, the menu or the Handbook is open, or the map is open in another tab. `clockSpeed` is 0 while a page covers the map. The screen reads a copy of the state that [live.ts](../src/screens/live.ts) refreshes four times a second.

The scenes come from [moments.ts](../src/screens/moments.ts), which watches the state and queues the short illustrations for first departures, new engines, bridges and milestones.

## What is in the state

`fresh` in [sim/state.ts](../src/sim/state.ts) is the definition of the state, and the `State` type is derived from it. The main groups are:

- **Identity:** `version`, `scenarioId` and the railroad's `name`.
- **Time and money:** `time` in simulation seconds, `calendar`, `cash`, `books` (one for each month), `sheets` (one for each finished fiscal period), `work` (figures for efficiency), `bonds`, `shares` and `holders`.
- **Track:** `track` (each piece holds two squares, its owner, whether it is double, and its bridge or tunnel), `towers`, `overrides` (signals set by hand), `queues` (where trains waited) and `washout` (the bridge a flood took).
- **Places:** `stations`, `reach`, `opened`, `engineShops`, `shops`, `served`, `wars`, `markets` and `passengers.waiting`. Each has one entry for every place.
- **Growth:** `people` (the size of each town), `sites` (the industries), `active` and `lively` (who had deliveries lately).
- **Trains:** `trains`, each with its stops, cars, current path and progress.
- **The world:** `rivals`, `climate`, `priority`, `seed`, `news` and older `papers`.
- **The career:** `level`, `years`, `points` and `ending`.

A **place** is an index into those lists. The towns come first, then the scenario's farms, camps and mines, then any stations in open country, whose names are in `outposts`. A train stop's `town` field is such an index, even when the place is not a town.

The land is not in the state, since it never changes. A save holds only what the player and the world have changed.

The same file has four helpers that every part uses. `post` changes the cash and records the amount in the open month's book. `report` publishes a line of news. `random` draws from the saved seed. `year` gives the current year.

## Laying track

With **Build track** open, clicking and dragging collect a list of squares in `points`, which belongs to the interface and not to the state. `lay` in [board.ts](../src/map/board.ts) accepts only a square next to the end of the line, and going back over the line takes it up.

The rules are in [sim/track.ts](../src/sim/track.ts). `building.ts` asks for `trackQuote` as the line changes. It calls `measure`, which finds the pieces not yet built and adds up `priceOfTrack` for each. The price depends on diagonals, water, mountains, tunnels and the state of the economy. `trackError` rejects open water, a rival's track, the inside of a tunnel, a bridge not yet for sale, and any new track after a bankruptcy. `budgetError` keeps enough money back for a first engine and the stations it needs.

`construct` in [building.ts](../src/screens/building.ts) calls `layTrack`, which adds the pieces with `addTrack` and charges the cost. The interface then suggests a station, or a train if both ends have one.

**Bridges** come with the line. Any piece that touches or crosses a river gets the kind chosen at the time, from [bridges.ts](../src/rules/bridges.ts). `upgradeBridge` later replaces a whole crossing.

**Tunnels** are an option on the same quote. `bores` looks along the line for straight runs where the ground between two mouths is high enough. [tunnels.ts](../src/rules/tunnels.ts) has the limits and the price. A tunnel carries one track, and nothing may join it between its mouths.

**Second track** is laid square by square, or a whole block at a time with `doubleTrack`. `doublingError` refuses a block with a trestle or a tunnel in it.

**Taking up track** is in [sim/removal.ts](../src/sim/removal.ts). `stretches` finds the pieces that run from a square to the next signal, switch or end of the line, or only those on the square itself. `removalQuote` prices the land and refuses if a train needs the track. `removeTrack` does it.

## Placing a station

The rules are in [sim/stations.ts](../src/sim/stations.ts). Sizes, shops and their prices are in [stations.ts](../src/rules/stations.ts).

`stationQuote(s, square, size)` first decides which place the station will be, using `slotFor`: the town beside it, else a town or place inside its area, else an outpost with a name made from the nearest town. It rejects squares without your track, tunnels, squares that another station has and a rival's town. `claims` in the state lists each time a station was built or enlarged, in order, and `holder` in [sim/coverage.ts](../src/sim/coverage.ts) finds the first that took in a square.

`placeStation` calls `openStation`, which adds an entry to every list of places for a new outpost (`addSlot`), gives the first station a free engine shop, records the opening month, names the railroad after its first two places, starts a rate war if a rival is in the town (`startWar`), and fills the markets it reaches for the first time (`openMarkets`). On the large maps `opening` keeps that to a quarter of a year's supply.

`enlarge`, `buildEngineShop` and `buildShop` improve a station later. `invest`, in [sim/industries.ts](../src/sim/industries.ts), pays for a new industry at any suitable place.

What a station can ship and receive comes from the industries within its reach. `coverage` in [sim/coverage.ts](../src/sim/coverage.ts) works this out for any square, using [market.ts](../src/rules/market.ts), and remembers the answer. `makesOf` and `needsOf` there say what an industry sends and wants, and `becomes` what a delivery turns into, since a harbor or a power plant turns several goods into others. On the large maps the size of the town decides whether it buys passengers, mail and goods, and `sizesThatBuy` lowers those sizes where few towns are large. `areaOf(s, i)` in `places.ts` gives it for one place and `areasOf(s)` for all of them.

`survey` and `build` lay a line with a depot at each end in one step. Only tests and scripts use them to build. The interface lays track and places stations separately.

## Buying a train

A stop is small. It is defined in [trains.ts](../src/rules/trains.ts), with the limits on stops, cars and trains:

```ts
export type Wait = 'none' | 'any' | 'full'
// Cars lists what the train takes when it leaves this stop. Loaded cars for
// towns further on stay coupled whether or not they are listed.
export type Stop = { town: number; cars: Traffic[]; wait: Wait }
```

[RouteEditor.vue](../src/screens/RouteEditor.vue) edits the list of stops and [planning.ts](../src/screens/planning.ts) holds it in `plan`. The checks are in [sim/schedules.ts](../src/sim/schedules.ts).

- `routeError` checks the shape of the route, and that track joins each stop to the next.
- `planError` also checks that each listed car has a supplier at its stop, and that a later stop will take the cargo.
- `consists` plays the route through as if every car loads, to find the cars leaving each stop and the longest train needed.
- `forecast` estimates one lap with no delays: travel time for each leg and pay for each load. It is for display only.
- `service` returns the price (the engine, plus each car after the first) and any error.

The rest is in [sim/trains.ts](../src/sim/trains.ts). `dispatch` charges the price, finds an engine shop with `startingShop`, adds the train with no cars, and at once runs `stand` and `signalTrains`, so that it can load and leave in the same second.

`reroute` changes a running train's stops. `transfer` decides which loads it keeps, and `unload` returns the rest. `replaceEngine`, `pause` and `retire` are here too.

## Finding the way

[sim/routes.ts](../src/sim/routes.ts) finds the path for each leg with `route`. It looks for the quickest way and not the shortest. A climb costs time ([grades.ts](../src/rules/grades.ts)), so a train may go around a hill, while bridges and tunnels are level. A train turns by a right angle at most, except at a station or signal tower, so the search keeps track of the square a train came from, and a path can pass a square twice. `step` on the train says where on the path it is. If a flood has taken a bridge, it looks for a way around, and otherwise the train waits.

`tripTime` turns the path, the engine and the number of cars into whole seconds, using `travelSeconds` in [engines.ts](../src/engines/engines.ts). `covered` does the reverse: how far along the path a train is after part of that time.

## One second of simulation

`tick(s, seconds)` in [sim.ts](../src/sim/sim.ts) adds to `s.time`, then runs the steps below once for every whole second crossed. It calls into most of the parts, so it is the best place to see how they fit together.

1. **If this second starts a month:**
   - `closeMonth` (finance) bills upkeep, adds interest in December and opens a new book.
   - `seekPriority` (priority) may create a priority shipment.
   - `runRivals` (rivals) lets the other railroads act.
   - In January, `moveClimate` (finance), `flood` (accidents) and `develop` (industries) run.
   - `breakDown` (accidents) may stop old engines that are out on the line.
   - Every 24 months a balance sheet is kept, the efficiency figures start afresh and the stockholders `meet` (finance).
   - In January, `serveYear` (finance) adds difficulty points.
   - The president retires when the career is over. If the game has ended for any reason, everything stops here.
2. A priority shipment whose fee has fallen too low is withdrawn.
3. `production` fills station stocks and reopens orders. Every sixth second `replenish` adds waiting riders. `countLost` records what went to waste.
4. Trains that would run off a washed out bridge (`plunges`) or into each other (`collision`) are lost, through `wreck`.
5. Moving trains advance, then standing trains load, then signals let waiting trains go:

```ts
for (const t of s.trains)
  if (t.moving && t.held === null) advance(s, t, i)
for (const t of s.trains) if (!t.moving) stand(s, t, i)
signalTrains(s, i)
countWaits(s)
```

A train that arrives in `advance` gets its time to stand in `changing`: `stopTime` at a stop on its list and `callTime` at a station on the way, both in [trains.ts](../src/rules/trains.ts). A mill has its paper ready in the second the timber arrives, but the train that brought it loads only when that time is over. Trains earlier in `s.trains` get first claim on scarce stock.

`stand` couples the stop's cars, counts `changing` down with a second more for each car changed, and does nothing else until it reaches zero. Then it loads each car with `board` (limited by `available`), and checks `readyToLeave`. If the train may go, it takes the route to the next stop and sets `moving`, with `held` set to this second.

## Signals and blocks

Stations and towers are signals. A **block** is all the track connected without passing through a signal. A switch does not divide a block. `blocksOf` in [signals.ts](../src/rules/signals.ts) works them out, and the functions below are in [sim/signals.ts](../src/sim/signals.ts).

A train is in one of three conditions:

| Condition | Fields |
| --- | --- |
| Standing at a stop | `moving` false |
| Waiting at a signal | `moving` true, `held` is the second it began to wait |
| Running | `moving` true, `held` null |

`last` is the signal the train most recently reached. `marks` works out at which second of the leg it reaches each signal, and `segment` gives the current stretch. When `advance` reaches the next signal, the train waits there.

`signalTrains` considers waiting trains in `rightOfWay` order: a wait of half a year, then best cargo class, then longest wait, then ID. `clear` allows one train in a single-track block and two in a double-track one, and none toward a washed out bridge. `setSignal` sets a signal by hand. Hold stops trains. Proceed lets one in regardless and marks it `forced`, and only then can `collision` involve it. With the dispatcher off (`setDispatcher`), blocks do not hold trains and nothing collides. `pullOver` then marks the trains that stand `aside` for a higher class.

`countWaits` adds up the time trains spend waiting for each other, and `jam` names the worst signal for the interface to point out.

## A delivery and its pay

Cargo is committed when loaded. `board` takes riders from the queue for that destination, or takes goods from the origin's stock and reduces the buyer's order. The load records `from`, `to`, `amount` and `since`.

When `advance` reaches the end of the path it calls `arrive`, which records the run, marks the train serviced if the leg passed a shop, moves or pays a priority shipment, and calls `deliver` for each car bound here. All of this is in [sim/trains.ts](../src/sim/trains.ts).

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

`rate` in [pay.ts](../src/rules/pay.ts) pays for the straight line between the stations, so detours add time without adding distance. Slow trips pay less, more so for mail and passengers. `premium` halves pay in a rate war and doubles it at a newly opened station.

`deliver` then updates the totals, posts to the fares, mail or freight account, adds finished goods at a works, marks the towns as served and `lively`, and counts service toward any rate war.

## Months, years and fiscal periods

A month is `calendar.secondsPerMonth` simulation seconds. A fiscal period is 24 months.

[books.ts](../src/rules/books.ts) keeps one book for each month. Each holds an opening balance and a net amount for each account, so closing cash is their sum. Yearly and period reports are added up from these.

[sim/finance.ts](../src/sim/finance.ts) holds bonds, shares, takeovers, bankruptcy and the career. The formulas are in [finance.ts](../src/rules/finance.ts) and [career.ts](../src/rules/career.ts). `holdings` values everything but cash, and `worth` adds the cash. `meet` uses them to set new share prices, judge the president and possibly end the game.

## Towns and industries

Each January `develop` in [sim/industries.ts](../src/sim/industries.ts) changes the map. The rates are in [growth.ts](../src/rules/growth.ts). `countPeople` then counts the people of each city by [population.ts](../src/rules/population.ts), and [CityFacts.vue](../src/screens/CityFacts.vue) shows them.

- **On a region**, `growCities` compares each city with its size in history. One that is behind is likely to grow, more so after a delivery that year. A served city can also get ahead of history. In its founding year `foundCity` gives a city its first people and its own industries. A station already standing there serves it, and an outpost takes its name.
- **On a small map**, `growTowns` picks a town at random, and the one that received the last load.
- **On both**, `introduce` brings the kinds whose year has come and that the scenario lists in `later`.
- **On both**, `changeIndustry` may open, close or convert an industry, once the first two years are over. A region gets several tries a year, since it has far more industries.

`setSites` replaces the list of industries, and `openMarkets` then stocks whatever a station reaches for the first time.

## Rivals

Rivals have stations, track and money, but no trains on the map. Their rules are in [sim/rivals.ts](../src/sim/rivals.ts), and their names, odds and income formula are in [rivals.ts](../src/rules/rivals.ts).

Each month `runRivals` pays every company for its routes. It may then build another line (`expand`), manage its shares, or buy the player's if rivals are cutthroat (`raid`). A new company may open (`found`) once the player has a station. At the start of a fiscal period `councils` lets contested towns vote. The loser's lines there go, through `withdraw` for a rival or `evict` for the player.

`prospects` finds the best lines from a town. `rivalLinesTo` searches for the cheapest way over land, and `prospects` weighs its price against the income. That search is slow, so on a region `promising` first ranks towns by a quick estimate, and only a few of them are searched. A new company there starts from one of the better places, by chance.

A company the player controls waits for orders instead, through `orderQuote` and `orderTrack`.

## Accidents and priority shipments

[sim/accidents.ts](../src/sim/accidents.ts) has `flood`, which may take a bridge in January and rebuilds it a year later. `breakDown` sets `broken` on a train, and `advance` counts it down before the train moves again. After a wreck, `wreck` also takes the lost kinds of cargo off every other train and out of every station.

[sim/priority.ts](../src/sim/priority.ts) offers at most one priority shipment at a time, between two towns joined by track. The fee falls with time ([priority.ts](../src/rules/priority.ts)). Any suitable train that leaves a place holding it takes it along, so it can change trains on the way.

## Drawing and input

`launch` in `map.ts` creates a Phaser game with one canvas. Phaser calls `update` every frame. It asks `App.vue` for the current view through the `plan` callback (the chosen tool, the pending line, highlights), then draws everything again.

The ground comes from `board`, in [board.ts](../src/map/board.ts), which describes each square: its land, height, town block and industry. It is painted on a separate sheet, and painted again only when `board` gives a new result. A region is too large for one sheet. From far away `layLand` shows a small one, drawn by `sketch`. Closer in, it paints pieces of 16 × 16 squares as they come into view, and keeps the last 48.

Everything else is drawn on top each frame: track, buildings, labels, signals, the pending line, trains, the cursor and, when zoomed in, a small overview. Train positions come from `sim.position`, which fills in the movement within the current second.

While drawing, `update` also records clickable rectangles in `hits`. Input works like this:

- A press that moves more than a few pixels pans the map, unless it starts where a drag should lay track. Then each square crossed is sent to `drag`.
- The wheel and two fingers zoom. A turn of the wheel belongs to the part of the page it began over (map, panel or page) until it pauses for a quarter of a second. The camera is not saved.
- A release without movement is a click. While inspecting, `select` searches `hits` from the top down. While building, it sends the plain square. On a region seen from far away, the first click only comes closer.

A click arrives at `mapClick` in `App.vue`, which opens a train, town or signal panel, or passes the square to `choose`. `choose` picks a signal or a route stop, or hands the square to `chooseToBuild` in `building.ts`, for a station site or the next piece of track. On the keyboard, `moveSquare` does the same with the arrow keys and Shift.

[units.ts](../src/rules/units.ts) turns squares and seconds into miles and miles per hour for display. The simulation never uses them.

## Saving and restoring

`save` in [keeping.ts](../src/screens/keeping.ts) writes the railway with `JSON.stringify` to local storage under `<scenario id>:save`. It runs after actions, every two seconds and when the page is hidden.

`restore` in [sim/saves.ts](../src/sim/saves.ts) parses the text and rejects it unless the version and scenario match and a long list of checks pass. The larger checks have their own functions, such as `validRivals`, `validFinance` and `validPlace`. There are no converters. If `restore` throws, the app shows a new game, leaves the stored text alone, stops autosaving, and backs the old save up before **New game** replaces it. [Saves](saves.md) lists the fields.

## Tests

`npm test` runs `test/*.mjs` with Node's test runner. Node 24 runs the TypeScript directly, so files reachable from tests must import each other with the `.ts` extension.

Tests are grouped by feature. They call `createSimulation` and use the joined object, so they do not depend on which part holds a function. Many call `settle` from [support/settle.mjs](../test/support/settle.mjs), which switches off signals, rivals, bonds and new-station bonuses so that one rule can be measured alone. [region.mjs](../test/region.mjs) covers Eastern USA. [documentation.mjs](../test/documentation.mjs) checks that links resolve and that every page in `docs/` is listed in the handbook.

No test draws the map or mounts Vue, so check interface changes in a browser.

## Adding a small feature safely

Suppose you want to show how many priority shipments have been delivered.

1. In `src/sim/state.ts`, add `priorityDelivered: 0` to `fresh` and raise `version`. Write no converter.
2. In `src/sim/trains.ts`, increment it in `arrive`, where the fee is paid. Do not use `closePriority`, which also handles withdrawals.
3. In `src/sim/saves.ts`, check it in `restore` (a nonnegative safe integer).
4. Display it in `BooksPage.vue`. No drawing change is needed.
5. Add a test to [priority.mjs](../test/priority.mjs): the count rises on delivery, stays put on withdrawal and survives `restore`.
6. Update the version number and field table in [saves.md](saves.md), and the rule in [operations.md](operations.md).
7. Run `npm test` and `npm run build`, then try it in the browser.

If the new field had one entry for every place, you would also add it to `addSlot` in `src/sim/stations.ts` (new outposts) and `evict` in `src/sim/rivals.ts` (lost stations), and check its length against `count` in `restore`.

A new function that the interface or another part calls must be in the `return` of its own part. The part that uses it must name it in its list of helpers.

## Where do I look to change...?

| Change | Start here |
| --- | --- |
| Pay for a delivery | [pay.ts](../src/rules/pay.ts), `deliver` in [sim/trains.ts](../src/sim/trains.ts), `premium` in [sim/places.ts](../src/sim/places.ts) |
| Engines, speeds, upkeep | [engines.ts](../src/engines/engines.ts), advice text in [locomotives.ts](../src/engines/locomotives.ts) |
| A small map | [scenarios.ts](../src/maps/scenarios.ts) |
| A region's land and cities | [regions.mjs](../scripts/regions.mjs) and [region.mjs](../scripts/region.mjs), then [scenarios.ts](../src/maps/scenarios.ts) |
| Where a region's industries go | [resources.ts](../src/rules/resources.ts) |
| How cities and industries change | [growth.ts](../src/rules/growth.ts), `develop` in [sim/industries.ts](../src/sim/industries.ts) |
| What stations produce and buy | [market.ts](../src/rules/market.ts), `coverage` in [sim/coverage.ts](../src/sim/coverage.ts) |
| Passengers and mail | [passengers.ts](../src/rules/passengers.ts), `riders` and `mail` in [sim/places.ts](../src/sim/places.ts) |
| Track, bridge and tunnel costs | `edgeCost` in [sim/track.ts](../src/sim/track.ts), [bridges.ts](../src/rules/bridges.ts), [tunnels.ts](../src/rules/tunnels.ts) |
| Station sizes and shops | [stations.ts](../src/rules/stations.ts), [sim/stations.ts](../src/sim/stations.ts) |
| Which way trains go | `route` in [sim/routes.ts](../src/sim/routes.ts), [grades.ts](../src/rules/grades.ts) |
| Who goes first at a signal | `rightOfWay` in [signals.ts](../src/rules/signals.ts), `signalTrains` in [sim/signals.ts](../src/sim/signals.ts) |
| Rival behavior | [rivals.ts](../src/rules/rivals.ts), `runRivals` in [sim/rivals.ts](../src/sim/rivals.ts) |
| Stockholders, bonds, economy | [finance.ts](../src/rules/finance.ts), `meet` in [sim/finance.ts](../src/sim/finance.ts) |
| Difficulty and the final score | [career.ts](../src/rules/career.ts), `retirement` in [sim/finance.ts](../src/sim/finance.ts) |
| Floods, breakdowns and wrecks | [sim/accidents.ts](../src/sim/accidents.ts), risks in [bridges.ts](../src/rules/bridges.ts) and [engines.ts](../src/engines/engines.ts) |
| The order of events | `tick` in [sim.ts](../src/sim/sim.ts) |
| Panels and buttons | the table in [How the interface is divided](#how-the-interface-is-divided) |
| Saving and New game | [keeping.ts](../src/screens/keeping.ts) |
| The speed of the game | [clock.ts](../src/screens/clock.ts), `clockSpeed` in [pages.ts](../src/screens/pages.ts) |
| Where harbors and landings stand | [ports.ts](../src/maps/ports.ts) |
| How the map looks | [map.ts](../src/map/map.ts), ground types in [board.ts](../src/map/board.ts) |

## Traps

- **Reading state from Vue.** The `state` that the screen reads is reactive, and each read of it costs far more than a plain read. On a region, a loop over every pair of places or all track can stop the page for seconds. Copy what you need first, use `toRaw` as `ShipList.vue` does, or cache it as `route` does.
- **Place indexes.** Per-place arrays can be longer than the list of towns, because outposts are appended. `towns[i]` is undefined for an outpost. `people` and a rival's `stations` cover only the fixed places. In `src/screens/`, `towns` means `sim.places(state)`, which includes outposts, while `sim.towns` does not.
- **Cities that do not exist yet.** They are in `towns` from the start. Ask `settled(s, i)` before you list, name or serve one.
- **Caches keyed on arrays.** `coverage` uses a `WeakMap` keyed on the `sites` array and never checks its contents, so always assign a new array, as `setSites` does. The tunnel cache, in `routes.ts`, is keyed on `s.track` and rechecks only its length. The route cache also checks which `washout` array is current. The block cache checks track length, stations and towers, but not the double flag or bridge kind. So never edit a track tuple in place. Pushing new track is fine. Any other change should assign a new `s.track`, as `doubleTrack`, `upgradeBridge` and `removeTrack` do.
- **Seeded randomness.** Simulation chance must go through `random(s)`, which advances `s.seed`. `Math.random` there would make a reload play differently. Adding or reordering a draw changes later events and can change test results.
- **Money.** Use `post`, never `s.cash +=`, or the books stop balancing and the save fails to restore.
- **Signals added under trains.** New track, towers or stations call `settle` (in `src/sim/signals.ts`, not the test helper of the same name) so running trains are not placed behind a new signal.
- **Special stop values.** After a reroute, a train's `at` can be −1 or −2, meaning it is not at a listed stop.
- **Named exports of `sim.ts`.** The `fresh`, `tick` and similar exports at the bottom belong to Iron Valley. They are handy in tests. App code must use the instance for the chosen scenario.

Last updated: 2026-12-28 by Claude
