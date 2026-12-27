# First Spike

Original browser-based railway management game built with Vue, Phaser, TypeScript and Vite. Use Node 24 and npm.

- Install with `npm ci`.
- Start with `npm run dev` and open the printed URL.
- Run simulation tests with `npm test`.
- Build with `npm run build`. Serve dist over HTTP.

## Documentation

Start with the [handbook](docs/README.md). It links the [operating guide](docs/operations.md), [simulation architecture](docs/architecture.md) and [save format](docs/saves.md). The [opening example](test/handbook.mjs) runs with the test suite.

Read the [design brief](docs/design.md) for the proposed historical progression and [feature inventory](docs/inventory.md) for the implementation audit, primary sources, corrections and book references. The [operating guide](docs/operations.md#the-calendar-and-the-books) describes the current calendar and accounts.

AI sessions follow the [Agent Handoff Protocol](https://github.com/cellear/agent-handoff) in [AGENT.md](AGENT.md): read `HANDOFF/` at the start and leave a new note there at the end. Lasting knowledge goes in `docs/`.

## Scenarios

See the [scenario atlas](docs/atlas.md) for town demand, depot locations, freight buyers and construction quotes. Use the selector above the map. Each scenario autosaves independently in the current browser. Switching maps reloads the game and discards unbuilt survey points. New game resets only the selected railway.

| Scenario | Map | Starting cash | Goal |
| --- | --- | --- | --- |
| Eastern USA | 256 × 192 | $8,900 | Build the best railway you can before you retire |
| Western USA | 256 × 192 | $12,200 | Build the best railway you can before you retire |
| England | 256 × 192 | £8,900 | Build the best railway you can before you retire |
| Central Europe | 256 × 192 | £9,000 | Build the best railway you can before you retire |
| Japan | 256 × 192 | ¥10,000 | Build the best railway you can before you retire |
| South Africa | 256 × 192 | £12,000 | Build the best railway you can before you retire |
| Australia | 256 × 192 | £12,000 | Build the best railway you can before you retire |
| Great Divide | 64 × 40 | $9,500 | Serve twenty towns |
| Iron Valley | 22 × 14 | $8,500 | Serve five towns |
| Cedar Bend | 28 × 17 | $9,500 | Serve eight towns and deliver ten carloads of furniture |

The game opens on [Eastern USA](docs/operations.md#eastern-usa) in 1830, with 91 real cities. Others, such as Chicago and Atlanta, appear in the year they were founded. Scroll or pinch to [zoom, and drag to move around](docs/operations.md#zooming-and-moving-around). [Western USA](docs/operations.md#western-usa) begins in 1866, with ranches and mines and most of its inland towns still to come. It rewards a line from the Mississippi to the Pacific. [Central Europe](docs/operations.md#central-europe) begins in 1900 with its own engines and industries, and ends the century with the TGV. [England](docs/operations.md#england) begins in 1828, with British engines, harbors, breweries and textile mills. [Japan](docs/operations.md#japan) begins in 1872 on four islands, with silk, tea and fish. [South Africa](docs/operations.md#south-africa) begins in 1870, with wool, sugar and diamonds, and gold still to be found. The smaller maps suit a short game.

A town counts after a paid passenger trip or freight delivery with that town as either endpoint. In Cedar Bend, start with Greenbank timber bound for Alder Mill. Extend across the river to Easton, then deliver furniture to Granary. Use mail to connect towns without matching industrial demand.

## First run in Iron Valley

Use **Grid** above the map to show or hide the squares. Point at a square to see its terrain, buildings and station coverage. The first departure, bridge crossings, locomotive introductions and railway milestones trigger [short animated scenes](docs/operations.md#railway-scenes).

Speeds are shown in miles per hour, [distances in miles](docs/operations.md#miles-and-speed). **Locomotives** pauses the clock and shows all ten engines. Use **Compare locomotives** when planning a service to see how each one handles your route.

Each new game deals the towns' industries out afresh, so towns make and buy different things each time. The towns, the river, the hills and the outlying farms, camps and mines stay where they are. The Build tab suggests a first run for the map you have. The steps below use the standard layout, which you can open with `?scenario=iron-valley&layout=standard` in the address before starting a new game.

1. In Build, press on Pine Ridge and drag a line to Mill Creek, or tap one square after another. You choose every square, so go around hills or take the short way over them. Press Build track to pay for it.
2. Place a station on your track at each town. Choose a depot, station or terminal. The blue outline shows what it would reach. Undo takes up the last piece of a line you have not paid for, and Clear discards it. Track can start on any land or branch off your own line.
3. Dispatch an American with a log flat. Timber deliveries feed the Mill Creek sawmill. Watch the animated train and check net earnings after upkeep. Select **Inspect map** to open trains, stations and track directly. Choose **Find buyers** after the mill produces lumber.
4. Once you have enough cash, build from Mill Creek to Kingsport. Dispatch a stake car carrying lumber. It waits for stock if the sawmill has none.
5. In Markets, choose a connected buyer for Kingsport furniture. A boxcar can carry it back to Pine Ridge via Mill Creek. Expand to Fairfield and Iron Hill. Serve all five towns with completed deliveries to win.

## Passenger shuttles

In Markets, pick a connected town under Passengers waiting. The Trains tab opens with a coach at both stops. Compare the waiting counts in both directions, then switch engines to see how travel time affects the fare. One shuttle serves both directions. Each coach seats 20 people. Riders who miss a train stay in their own destination queue, which grows through the year up to 120 people. With the default rule, a coach runs even when empty and earns nothing. The roster shows riders aboard, receipts and paid deliveries. Fares count toward cash separately from freight and mail. Passenger trips never satisfy the furniture contract.

## Station placement

Run track over a gold tile on the east edge of Pine Ridge and place the station there to collect grain from a nearby farm as well as timber. In Cedar Bend, Easton has a similar choice with a mine. Check the preview before building. A new depot serves its tile and the eight neighbors, and can later be [enlarged](docs/operations.md#stations-and-engine-shops). Markets shows center estimates until you place a station. The table below assumes town centers.

## Freight operations

On the standard layout:

| Origin | Output | Requires | Buyers |
| --- | --- | --- | --- |
| Pine Ridge | Timber | Logging camp | Mill Creek, Iron Hill |
| Mill Creek | Lumber | Timber | Fairfield, Kingsport |
| Fairfield | Grain | Farm | Pine Ridge, Mill Creek, Kingsport, Iron Hill |
| Kingsport | Furniture | Lumber | Pine Ridge, Fairfield, Iron Hill |
| Iron Hill | Ore | Mine | Kingsport |

Every pair also supports mail. A route has two to four stops, each with a list of cars and a rule for when to leave. A train pulls up to eight cars of mixed types, and a railroad runs up to 32 trains, or any number on the two USA maps. The first car is included in the engine price. Each additional car costs $240 and slows the train by an amount that depends on the engine. Pay depends on the kind of cargo, the direct distance between towns, the time since pickup and the year. Rates fall every January. Deliveries to a [new station](docs/operations.md#new-stations) pay double until the two-year fiscal period ends, which covers every station at the start of a new game. See [how pay is set](docs/operations.md#how-pay-is-set). Now and then a [priority shipment](docs/operations.md#priority-shipments) offers a falling fee for one delivery. Only loaded cars earn revenue. Freight comes back empty unless you add cars at the far stop.

Stock and orders are counted in carloads. Raw materials and open orders replenish through the year, and mail orders fill up. Mail arrives steadily too, and [larger towns send more](docs/operations.md#mail). Supply figures are for normal times. Each commodity has space for 12 loads and up to six open orders per town. A pickup reserves stock, orders and any required processing space. Manufacturing converts one load to one finished load on arrival. Local customers slowly use up finished loads. Each stop says whether to leave at once, with at least one load or with every car full.

## Construction and saves

Prices follow what a dollar bought in each year. In 1872 a depot costs $850, and enlarging it to a station or terminal costs $1,700 or $3,400. Your first station comes with an engine shop, where new trains are built. More cost $1,700. A signal tower costs $425. Lines over the river need a [bridge](docs/operations.md#bridges-and-floods), and cheap ones can wash out. [Rival railroads](docs/operations.md#rivals-and-rate-wars) can be friendly, cutthroat or absent. Building into their station starts a rate war that halves pay there until the town council picks a side. The company can [sell bonds and trade shares](docs/operations.md#bonds-stock-and-takeovers), take over a rival, or be taken from you by unhappy stockholders or a cutthroat rival. Booms and panics change [track prices and traffic](docs/operations.md#the-economy). Orthogonal and diagonal segments cost $150 and $210 respectively. Bridging adds $380 per affected segment and mountain construction adds $240. A [maintenance shop](docs/operations.md#maintenance-shops) costs $400. Shared edges are free. Tracks join at common tile centers. Crossing between tiles does not create a junction.

The game autosaves per browser and origin. A save from another format version cannot be read. See [saves](docs/saves.md).

## Implementation

Use Node 24. The simulation in src/sim.ts and src/sim/, the calendar and books in src/books.ts, pay in src/pay.ts, engines in src/engines.ts, train and route rules in src/trains.ts, blocks and right of way in src/signals.ts, kinds of bridge in src/bridges.ts, rival values in src/rivals.ts, bond and share rules in src/finance.ts, station sizes in src/stations.ts, priority shipments in src/priority.ts, and market logic in src/market.ts have no browser dependencies. src/map.ts renders the valley, track and trains. src/App.vue handles surveys, dispatch, the clock and storage, with the route form in src/RouteEditor.vue.

Define maps in src/scenarios.ts. Each scenario supplies dimensions, terrain, town and industry placement, starting capital, a visual seed and an optional delivery contract. Save files rely on stable scenario IDs and town order.

Stations go on any square of your track and serve what is in their area. Each departure takes the shortest built track, so a shortcut applies from the next departure. [Signals](docs/operations.md#signals) let one train at a time into each block of track, or two on double track. Trains, track and stations have [running costs](docs/operations.md#running-costs), and new [engines](docs/operations.md#engines) arrive over the years.

## License

Copyright (C) 2026 keiserjb. First Spike is free software under the [GNU General Public License](LICENSE), version 3 or any later version. You may use, change and share it, and what you share must stay under the same license. It comes with no warranty. The [credits](CREDITS.md) name the work of others in it.

First Spike is inspired by Sid Meier's Railroad Tycoon (1990). It is not connected with, or endorsed by, Sid Meier or the owners of the Railroad Tycoon games.
