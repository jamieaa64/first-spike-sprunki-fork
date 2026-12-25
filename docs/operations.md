# Operating guide

[Handbook](README.md) · Current rules for save version 6

## Two ways to start the same railway

In a fresh Iron Valley scenario, pause before the sixth simulation second. Choose Pine Ridge and Mill Creek using the town buttons. Compare the survey with placing the first depot one tile east of the Pine Ridge center and leaving Mill Creek centered. Use Clear to compare before buying. A built depot cannot be moved.

| Result | Town buttons | Eastern Pine Ridge depot |
| --- | ---: | ---: |
| New segments | 6 | 5 |
| Two depots plus track | $28,400 | $26,900 |
| Cash after buying a Sparrow with one coach | $40,600 | $42,100 |
| Seconds each way | 8 | 7 |
| Ticket per rider in 1872 | $92 | $102 |
| Timber, mail and passengers available | Yes | Yes |
| Grain available from Pine Ridge | No | Yes |

The eastern site reaches the outlying farm. It also shortens the track while the distance between the two towns stays fixed. This particular choice wins on both counts. A useful future map would put a second producer on the expensive side of a crossing so the extra traffic has to justify the investment.

## Follow the first coach

Use the centered route and select **Trains → Service → Coach · Passengers**. Keep the Sparrow and one car. The following trace starts at simulation time zero. Each row shows the state after boarding the next leg.

| Second | Waiting at Pine Ridge for Mill Creek | Waiting at Mill Creek for Pine Ridge | Aboard and heading to | Riders delivered | Total fares | Cash |
| ---: | ---: | ---: | --- | ---: | ---: | ---: |
| 0 | 10 | 20 | 20 to Mill Creek | 0 | $0 | $40,600 |
| 8 | 16 | 4 | 20 to Pine Ridge | 20 | $1,840 | $42,287 |
| 16 | 2 | 8 | 20 to Mill Creek | 40 | $3,680 | $43,821 |

Pine Ridge initially has 30 people bound for Mill Creek. Mill Creek has 20 headed back. Every six seconds those queues gain six and four people respectively. At second eight the coach finds 24 people, boards 20 and leaves four behind. At second sixteen the original ten left behind have been joined by twelve more. The next departure leaves two behind.

Cash also pays $153 of upkeep on seconds 5, 10 and 15. Queues exist before track is built. If your totals differ, check how long the clock ran while you surveyed. The [controlled test](../test/passengers.mjs) also runs a separate case with replenishment turned off. That case starts with seven people on the return platform.

### What a ticket pays

Let D be the straight-line distance in tiles between town centers. Let L be the length of the chosen track between depots, counting a diagonal as the square root of two. Let C be the number of cars.

- One-way seconds = `ceil(L × (1 + extra time per car × (C − 1)) / engine speed)`. See [engines](#engines).
- Fare per rider comes from the [pay rules](#how-pay-is-set) for a full coach, divided by its 20 seats.
- Arrival receipt = riders on that leg × fare per rider.

A Red Swift costs $29,000 against the Sparrow's $16,000. On the centered route it quotes $133 per rider and five seconds each way. At 20 riders the fare advantage is $820 per paid leg. Sixteen equally full legs would cover the $13,000 purchase premium from the fare difference alone. That comparison ignores time saved and assumes full coaches. Check the actual queues before buying.

In the long run, Pine Ridge sends 60 people per minute toward Mill Creek and Mill Creek sends 40 back. A single Sparrow coach can offer 75 seats per minute each way on this route. Even the slower train can eventually drain both initial queues. Adding coaches can reduce income by stretching the timetable and lowering the fare.

## The calendar and the books

Each scenario opens in January 1872. A month lasts five simulation seconds, so a year takes a minute at 1×. The date is shown above the title. The **Books** tab compares this year to date with the last one: opening cash, passenger fares, mail, freight, track and stations, trains, and closing cash. Money spent is negative. A receipt counts on the day the train arrives.

A railway saved before the calendar existed starts in January 1872 with its cash as the opening balance. Pay rates and the engines for sale depend on the year.

### Running costs

Upkeep is billed at the end of each month, one twelfth of the yearly amount.

| Item | Per year |
| --- | --- |
| Engine | 4% of its price when new, plus 0.75% of its price for each year of age |
| Each car | $150 |
| Station | $400 |
| Track segment | $40 |

A one-car Sparrow costs $790 a year when new, $1,990 at ten years old and $3,190 at twenty. Upkeep is charged even if the train is idle.

Upkeep can push cash below zero. Each December the company then pays 12% of the shortfall, as in the original game. Nothing can be bought without the cash to pay for it. To recover, retire trains that earn less than their upkeep.

### Engines

| Engine | For sale | Price | Speed | Extra time per car |
| --- | --- | ---: | ---: | ---: |
| Sparrow | 1848–1897 | $16,000 | 1.0 | 12% |
| Red Swift | 1868–1917 | $29,000 | 1.6 | 12% |
| Drover | 1877–1926 | $24,000 | 1.2 | 4% |
| Meteor | 1892–1941 | $42,000 | 2.1 | 10% |
| Ox | 1903–1952 | $38,000 | 1.7 | 3% |
| Blue Arrow | 1937–1986 | $55,000 | 2.7 | 6% |
| Titan | 1950–1999 | $56,000 | 2.4 | 2% |
| White Comet | 1964–2013 | $80,000 | 3.5 | 6% |

An engine that leaves the shop keeps running. Fast engines suit mail and passengers. Strong ones suit long freight trains.

Open a train in the roster to see its age, its upkeep and what it earned this year and last. **Replace engine** takes effect at once, wherever the train is. Its load still pays the rate it was picked up at. **Retire train** removes it. Anything aboard is lost, and towns it served still count toward the goal. There is no refund for the old engine in either case.

## Freight and mail

One car carries one load. The first car comes with the engine, and each of the next three costs $2,400. A freight train leaves with as little as one load. On the way home the cars are empty. A passenger train continues running even if the platform is empty.

### How pay is set

Every kind of traffic belongs to one of five classes, as in the original game. The class decides how much distance, speed and the year matter.

| Class | Traffic | Supply |
| --- | --- | --- |
| Mail | Mail | Every town |
| Passengers | Passengers | Every town |
| Fast freight | Furniture | Workshop receiving lumber |
| Slow freight | Lumber, grain | Sawmill receiving timber, farm |
| Bulk freight | Timber, ore | Logging camp, mine |

These 1872 quotes are for one load, or one rider for passengers. The short line is seven tiles and the long one twenty.

| Traffic | Short, Sparrow | Short, Red Swift | Long, Sparrow | Long, Red Swift |
| --- | ---: | ---: | ---: | ---: |
| Mail | $1,616 | $2,585 | $3,902 | $6,132 |
| Passengers | $92 | $133 | $190 | $271 |
| Furniture | $2,140 | $2,691 | $3,749 | $4,673 |
| Lumber and grain | $2,392 | $2,751 | $3,526 | $4,034 |
| Timber and ore | $2,595 | $2,841 | $3,181 | $3,471 |

Bulk is the best use of a short line. Mail and passengers repay long lines and fast engines.

**Rates fall every January.** All rates drift down, and customers also expect faster trains each year. An unchanged Sparrow on the short line earns $1,616 for mail in 1872, $886 in 1900 and $414 in 1950. Timber goes from $2,595 to $1,785 and $1,087. The Trains panel always quotes this year.

A load keeps the rate it was picked up at, even if the year turns before it arrives. Distance is the straight line between the towns. Speed is that distance divided by the trip time, so a winding track or extra cars lower the rate. The equation is in [pay.ts](../src/pay.ts).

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
