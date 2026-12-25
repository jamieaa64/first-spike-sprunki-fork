# Operating guide

[Handbook](README.md) · Current rules for save version 5

## Two ways to start the same railway

In a fresh Iron Valley scenario, pause before the sixth simulation second. Choose Pine Ridge and Mill Creek using the town buttons. Compare the survey with placing the first depot one tile east of the Pine Ridge center and leaving Mill Creek centered. Use Clear to compare before buying. A built depot cannot be moved.

| Result | Town buttons | Eastern Pine Ridge depot |
| --- | ---: | ---: |
| New segments | 6 | 5 |
| Two depots plus track | $28,400 | $26,900 |
| Cash after buying a Sparrow with one coach | $40,600 | $42,100 |
| Seconds each way | 8 | 7 |
| Ticket per rider | $90 | $103 |
| Timber, mail and passengers available | Yes | Yes |
| Grain available from Pine Ridge | No | Yes |

The eastern site reaches the outlying farm. It also shortens the track while the distance between the two towns stays fixed. This particular choice wins on both counts. A useful future map would put a second producer on the expensive side of a crossing so the extra traffic has to justify the investment.

## Follow the first coach

Use the centered route and select **Trains → Service → Coach · Passengers**. Keep the Sparrow and one car. The following trace starts at simulation time zero. Each row shows the state after boarding the next leg.

| Second | Waiting at Pine Ridge for Mill Creek | Waiting at Mill Creek for Pine Ridge | Aboard and heading to | Riders delivered | Total fares | Cash |
| ---: | ---: | ---: | --- | ---: | ---: | ---: |
| 0 | 10 | 20 | 20 to Mill Creek | 0 | $0 | $40,600 |
| 8 | 16 | 4 | 20 to Pine Ridge | 20 | $1,800 | $42,400 |
| 16 | 2 | 8 | 20 to Mill Creek | 40 | $3,600 | $44,200 |

Pine Ridge initially has 30 people bound for Mill Creek. Mill Creek has 20 headed back. Every six seconds those queues gain six and four people respectively. At second eight the coach finds 24 people, boards 20 and leaves four behind. At second sixteen the original ten left behind have been joined by twelve more. The next departure leaves two behind.

Queues exist before track is built. If your totals differ, check how long the clock ran while you surveyed. The [controlled test](../test/passengers.mjs) also runs a separate case with replenishment turned off. That case starts with seven people on the return platform.

### What a ticket pays

Let D be the straight-line distance in tiles between town centers. Let L be the length of the chosen track between depots, counting a diagonal as the square root of two. Let C be the number of cars.

- One-way seconds = `ceil(L × (1 + 0.12 × (C − 1)) / engine speed)`.
- Fare per rider = `round((35 + 9 × D) × min(1.5, D / one-way seconds))`.
- Arrival receipt = riders on that leg × fare per rider.

A Red Swift costs $29,000 against the Sparrow's $16,000. On the centered route it quotes $144 per rider and five seconds each way. At 20 riders the fare advantage is $1,080 per paid leg. Thirteen equally full legs would cover the $13,000 purchase premium from the fare difference alone. That comparison ignores time saved and assumes full coaches. Check the actual queues before buying.

In the long run, Pine Ridge sends 60 people per minute toward Mill Creek and Mill Creek sends 40 back. A single Sparrow coach can offer 75 seats per minute each way on this route. Even the slower train can eventually drain both initial queues. Adding coaches can reduce income by stretching the timetable and lowering the fare.

## The calendar and the books

Each scenario opens in January 1872. A month lasts five simulation seconds, so a year takes a minute at 1×. The date is shown above the title. The **Books** tab compares this year to date with the last one: opening cash, passenger fares, mail, freight, track and stations, trains, and closing cash. Money spent is negative. A receipt counts on the day the train arrives.

A railway saved before the calendar existed starts in January 1872 with its cash as the opening balance. The date does not affect prices, and there are still no running costs.

## Freight and mail

One car carries one load. The first car comes with the engine, and each of the next three costs $2,400. A freight train leaves with as little as one load. On the way home the cars are empty. A passenger train continues running even if the platform is empty.

| Traffic | Base per load | Added per rounded tile | Supply |
| --- | ---: | ---: | --- |
| Timber | $1,400 | $300 | Logging camp |
| Grain | $1,600 | $300 | Farm |
| Ore | $1,850 | $300 | Mine |
| Lumber | $2,400 | $300 | Sawmill receiving timber |
| Furniture | $3,200 | $300 | Workshop receiving lumber |
| Mail | $650 | $110 | Every town |

Round D to the nearest tile before applying the increment. Pine Ridge to Mill Creek has D = √52, which rounds to seven. Each delivered timber load earns $3,500. A mail load earns $1,420. A detour earns no extra distance payment. Engines affect delivery frequency. The current game fixes the unit price when the train is bought.

### When a train stops earning

| Roster message or symptom | What to inspect | Action |
| --- | --- | --- |
| Waiting for Timber, Grain or Ore | A raw producer adds one load every five seconds, up to 12 | Check whether other trains took the stock first |
| Waiting for Lumber or Furniture | The processor needs an incoming delivery. Local customers remove one finished load every 24 seconds when available | Check the upstream train and its destination |
| Waiting for orders | Each eligible commodity gets one new order every eight seconds, up to six | Look for a second buyer |
| Warehouse full | Finished goods and inbound raw loads can already account for all 12 spaces | Move the finished product to another town |
| Few riders on the return | Each direction has its own demand | Compare both platforms under Markets before adding capacity |
| Furniture progress stays at zero | Making furniture fills a warehouse | Deliver the furniture to a buyer |

In Cedar Bend a complete chain runs from Greenbank to Alder Mill to Easton to Granary. Check the order of purchases. The game requires an inbound timber service before dispatching lumber from the sawmill, then an inbound lumber service before dispatching furniture from the workshop. Other towns can count toward the eight-town goal through passenger or mail service. The ten furniture deliveries remain a separate condition.

See the [simulation](../src/sim.ts), [freight rules](../src/market.ts) and [passenger rules](../src/passengers.ts) for the calculations.
