# Operating guide

[Handbook](README.md) · Current rules

## Two ways to start the same railway

In a fresh Iron Valley scenario, pause before the sixth simulation second. Choose Pine Ridge and Mill Creek using the town buttons. Compare the survey with placing the first depot one tile east of the Pine Ridge center and leaving Mill Creek centered. Use Clear to compare before buying. A built depot cannot be moved.

| Result | Town buttons | Eastern Pine Ridge depot |
| --- | ---: | ---: |
| New segments | 6 | 5 |
| Two depots plus track | $2,840 | $2,690 |
| Cash after buying a Sparrow with one coach | $4,060 | $4,210 |
| Seconds each way | 8 | 7 |
| Normal 1872 ticket per rider | $9.20 | $10.19 |
| Ticket quoted at opening, with the [new station](#new-stations) double rate | $18.40 | $20.38 |
| Timber, mail and passengers available | Yes | Yes |
| Grain available from Pine Ridge | No | Yes |

The eastern site reaches the outlying farm. It also shortens the track while the distance between the two towns stays fixed. This particular choice wins on both counts. A useful future map would put a second producer on the expensive side of a crossing so the extra traffic has to justify the investment.

## Follow the first coach

Use the centered route. In **Markets**, choose Mill Creek under Pine Ridge's waiting passengers. The **Trains** tab opens with one coach at each stop. Keep the Sparrow. The following trace starts at simulation time zero. Each row shows the state after boarding the next leg.

| Second | Waiting at Pine Ridge for Mill Creek | Waiting at Mill Creek for Pine Ridge | Aboard and heading to | Riders delivered | Total fares | Cash |
| ---: | ---: | ---: | --- | ---: | ---: | ---: |
| 0 | 10 | 20 | 20 to Mill Creek | 0 | $0 | $4,060 |
| 8 | 16 | 4 | 20 to Pine Ridge | 20 | $368 | $4,412 |
| 16 | 2 | 8 | 20 to Mill Creek | 40 | $736 | $4,758 |

Both stations are new, so these receipts are double the normal fare. Pine Ridge initially has 30 people bound for Mill Creek. Mill Creek has 20 headed back. Every six seconds those queues gain six and four people respectively. At second eight the coach finds 24 people, boards 20 and leaves four behind. At second sixteen the original ten left behind have been joined by twelve more. The next departure leaves two behind.

Cash also pays upkeep: $16 on second 5, then $11 on seconds 10 and 15. Pine Ridge is the first station, so it has an [engine shop](#stations-and-engine-shops). The train's first arrival at second 8 marks it serviced and cuts its bill from $7 a month to $2. Queues exist before track is built. If your totals differ, check how long the clock ran while you surveyed. The [controlled test](../test/passengers.mjs) also runs a separate case with replenishment turned off. That case starts with seven people on the return platform.

### What a ticket pays

Let D be the straight-line distance in tiles between town centers. Let L be the length of the chosen track between depots, counting a diagonal as the square root of two and each climb as [longer than it is](#hills-and-grades). Let C be the number of cars.

- Seconds for a leg = `ceil(L × (1 + extra time per car × (C − 1)) / engine speed)`. See [engines](#engines).
- Time for a rider = seconds since boarding, including any wait at a stop.
- Fare per rider comes from the [pay rules](#how-pay-is-set) for a full coach, divided by its 20 seats.
- Arrival receipt = riders on that leg × fare per rider, doubled if the destination is a [new station](#new-stations), or halved if it is in a [rate war](#rivals-and-rate-wars).

A Red Swift costs $2,900 against the Sparrow's $1,600. On the centered route its normal 1872 fare is $13.35 per rider, at five seconds each way. At 20 riders the fare advantage is $83 per paid leg, and $166 while the destination pays double. At normal rates, sixteen equally full legs would cover the $1,300 purchase premium from the fare difference alone. At double rates it takes eight. That comparison ignores time saved and higher upkeep, and assumes full coaches. Check the actual queues before buying.

In the long run, Pine Ridge sends 60 people per minute toward Mill Creek and Mill Creek sends 40 back. A single Sparrow coach can offer 75 seats per minute each way on this route. Even the slower train can eventually drain both initial queues. Adding coaches can reduce income by stretching the timetable and lowering the fare.

## The calendar and the books

Each scenario opens in January 1872. A month lasts five simulation seconds, so a year takes a minute at 1×. The date is shown above the title. The **Books** tab compares this year to date with the last one: opening cash, passenger fares, mail, freight, priority shipments, track and stations, trains, and closing cash. Money spent is negative. A receipt counts on the day the train arrives.

A fiscal period is two years. The first runs from January 1872 to December 1873, or 120 seconds at 1×. New station rates and maintenance shop service both end with the period.

### The two-year report

**Books** also shows a report on one fiscal period. It opens on the latest finished period. A list picks an earlier one, or the one still running. When a period ends, the Books button reads **new report** until you open the tab. The game does not pause. The mark is not saved, so a reload clears it.

The first table shows income and cash. It lists opening cash, the four kinds of receipts and their total, train upkeep, track and station upkeep, interest, the operating result, purchases, bonds, shares and closing cash. Money spent is negative. A finished period is set beside the one before it, with the change.

The second table is the balance sheet at the end of the period.

| Row | What it counts |
| --- | --- |
| Cash | The treasury |
| Track | Segments and bridges at their price in normal times, with second tracks |
| Stations, shops and towers | Their purchase price, including the free first engine shop |
| Trains | Engines at their price when new, and cars |
| Industries paid for | What you paid for them |
| Own shares in the treasury | What they would bring if sold |
| Shares of other railroads | What they would bring if sold |
| Less bonds | $4,000 for each bond outstanding |
| Net worth | The rows above together. The share price is set from it |
| Less stockholders’ money | Opening cash less the first bond |
| Profit since the start | Net worth less the stockholders’ money |

The sheet is taken at the end of the period, just before the stockholders set the new price. Your treasury shares are therefore valued at the old price. The running period shows the sheet as things stand today and no change, because part of a period cannot fairly be measured against a whole one. Before the first period ends, the report shows only the figures so far.

### New stations

Deliveries to a new station pay double from its opening until the current fiscal period ends, as in the original game (M 59, see the [inventory sources](inventory.md#sources-corrections-and-unresolved-evidence)). This covers passengers, mail and freight. Only the destination and the delivery date count. A load that arrives in the next period pays the normal rate, even if it was quoted double. A station built late in a period gets only the months left. A [rate war](#rivals-and-rate-wars) replaces the double rate with half. At the start of a new game every station you build is new.

The Markets tab names the new stations and the last month of the bonus. A route quote marked **double rate** already includes it.

Pay rates and the engines for sale depend on the year.

### The economy

The economy is in one of five states, shown on **Books**, **Markets** and **Build**. A game starts in Normal times. Each January there is a one in three chance of a change. Times usually improve a step, but can slip back, and a Boom can end in a Panic.

| State | Track price, goods, riders and rival income | Added to the bond rate |
| --- | --- | ---: |
| Panic | A third less | 2 |
| Recession | A sixth less | 1 |
| Normal times | As listed in this handbook | 0 |
| Prosperity | A sixth more | −1 |
| Boom | A third more | −2 |

Track price covers new segments, bridges, mountains and second track, so it is cheaper to build in bad times. Stations, towers, engines, cars, shops, upkeep and fares do not change. Raw materials and mail appear at the changed pace, and so do new passengers, rounded for each town. Buyers' orders and factory work keep their pace. Mail orders always fill up. Net worth counts track at its normal price. Figures in this handbook for track, supply, riders and rival income are for normal times.

### Running costs

Upkeep is billed at the end of each month, one twelfth of the yearly amount.

| Item | Per year |
| --- | --- |
| Engine | 4% of its price when new, plus 0.75% of its price for each year of age |
| Each car | $15 |
| Depot, station, terminal | $40, $80, $160 |
| Track segment | $4, or $8 with two tracks |

A one-car Sparrow costs $79 a year when new, $199 at ten years old and $319 at twenty. A train is charged for the most cars its route ever pulls. Upkeep is charged even if the train is idle. A maintenance or engine shop cuts the train's share to a quarter.

### Maintenance shops

The **Markets** tab builds a maintenance shop for $400 at any of your stations without an engine shop. An engine shop does the same job, so trains passing the first station are already serviced. A train that passes through either shop pays a quarter of its engine and car upkeep for the rest of that fiscal period (M 61–62). Stopping is not required. The discount is recorded when the train finishes a leg whose track touches the shop's station, including the station it left. It lapses when the period ends, until the train passes again. Months already billed are not refunded. Shops add no upkeep of their own, and station and track upkeep are unchanged.

A new one-car Sparrow drops from $79 to $20 a year, or from $7 to $2 a month. At $5 saved a month, one such train takes 80 months to repay a shop. Older engines, dearer engines and more trains repay it sooner. The shop's cost appears under track and stations in the books, and the roster marks a train **serviced**.

Upkeep can push cash below zero. Each December the company then pays 12% of the shortfall, as in the original game, on top of [bond interest](#bonds). Nothing can be bought without the cash to pay for it. To recover, retire trains that earn less than their upkeep.

### Engines

| Engine | For sale | Price | Speed | Extra time per car |
| --- | --- | ---: | ---: | ---: |
| Sparrow | 1848–1897 | $1,600 | 1.0 | 12% |
| Red Swift | 1868–1917 | $2,900 | 1.6 | 12% |
| Drover | 1877–1926 | $2,400 | 1.2 | 4% |
| Meteor | 1892–1941 | $4,200 | 2.1 | 10% |
| Ox | 1903–1952 | $3,800 | 1.7 | 3% |
| Blue Arrow | 1937–1986 | $5,500 | 2.7 | 6% |
| Titan | 1950–1999 | $5,600 | 2.4 | 2% |
| White Comet | 1964–2013 | $8,000 | 3.5 | 6% |

An engine that leaves the shop keeps running. Fast engines suit mail and passengers. Strong ones suit long freight trains.

Open a train in the roster to see its age, its upkeep and what it earned this year and last. **Replace engine** takes effect at once, wherever the train is. A moving train stays on the same stretch between signals. Loads stay aboard and are paid at delivery as usual. **Retire train** removes it. Loads aboard earn nothing and their buyers' orders reopen. Goods and riders still at their pickup station go back. Towns it served still count toward the goal. There is no refund for the old engine in either case.

## Stations and engine shops

A new station is a depot. **Markets** enlarges it, and the larger size costs its full price.

| Size | Price | Reach in tiles | Upkeep a year | New passengers |
| --- | ---: | ---: | ---: | --- |
| Depot | $850 | 1 | $40 | Town demand |
| Station | $1,700 | 2 | $80 | 1.5 times |
| Terminal | $3,400 | 3 | $160 | 2 times |

The sizes and price ratios follow the original game (M 56–58, see the [inventory sources](inventory.md#sources-corrections-and-unresolved-evidence)). The passenger and upkeep scales are ours. A wider reach can add industries, which bring their stock and orders with them. Passenger numbers are rounded for each destination. Pine Ridge's 6 new riders become 9 or 12, and Fairfield's 3 become 5 or 6. Enlarging does not restart the [new station](#new-stations) bonus.

### Mail

A town sends more mail as it grows. In every eight seconds it adds one load for each five people, counted as passengers per destination. A depot at Mill Creek, size 4, gets four loads every five intervals. A town of size 20 gets four loads each time. A station draws 1.5 times as much and a terminal twice as much, as with passengers. The [economy](#the-economy) scales the result. A town holds up to 12 loads, and **Markets** shows its current rate.

A town that takes mail has its mail orders filled to six every eight seconds, so demand does not hold back a busy line. Farms, camps and mines send and take none.

One train carries only so much. A larger town pays off when the waiting mail fills longer trains or more of them.

The areas of two stations may not share a tile. A survey reports **Too close to another station**, and Markets says when there is no room to enlarge.

Your first station, at the start of that survey, comes with an engine shop. More cost $1,700 each from **Markets** (M 61–62). Neither kind of shop can be added in a town at [war](#rivals-and-rate-wars). A new train is built at the first stop on its route that has one. If no stop does, it is built at the connected shop nearest by track to stop 1 and runs there empty. The Trains tab names the shop. A route with no connected shop cannot buy a train.

### Farms, camps and mines

Each map has three raw producers away from the towns, on Iron Valley Birch Camp, Meadow Farm and West Pit. Build a station there as you would in a town, at the same price. It loads timber, grain or ore, and nothing else: there are no passengers, no mail and no buyers, so trains come back empty unless the route has other stops.

They do not count toward the towns you must serve. Rivals, rate wars, priority shipments and offers to buy shares stay in the towns. A station there can limit how far a nearby town's station can grow, because their areas may not overlap.

## What to ship

The map shows what each place makes and buys. Every town also sends and takes passengers and mail. **Who makes what** at the top of Markets explains each industry.

**What to ship** at the top of Trains lists everything your track can carry now. It shows what a full car pays with the chosen engine and how much is ready. Cargo that is ready comes first, then what earns most for the length of the trip. It leaves out waiting at signals, and what cars cost. A mill or workshop with nothing to send names the cargo it needs. Choosing a line plans a new train. Freight that needs more track is listed below.

## Trains and routes

A route has two to four stops. Each stop has a list of cars and a rule for leaving: **At once, even if empty**, **With at least one load** or **When every car is full**. Leaving a stop's list empty means no change: the train keeps the cars it has, and loads any that this station can fill. The **Trains** tab builds the route. Choosing a station on the map adds a stop. A stop can repeat a town, but not twice in a row.

A stop with a list swaps empty cars for the listed ones. Loaded cars for later stops stay coupled, listed or not. A train can pull eight cars and a railroad can run 32 trains. Passengers and mail start out listed at both ends. Freight cars come back empty unless you list others at the far stop, and empty cars slow a train as much as full ones. A new route can offer only goods the station supplies and a later stop buys. Each train is bought separately, so two trains may run the same service.

One car carries one load, or 20 riders in a coach. A load goes to the next stop on the route that takes it. Riders and mail therefore always go to the next town on the route. The first car comes with the engine. Each further car in the route's longest train costs $240.

### Changing a route

Choose **Edit route and cars** beside a train in the roster. The change applies from the next station. Extra cars cost $240 each. Loads the new route still carries stay aboard and keep their pickup time. A moving train also delivers at the station ahead, even if the new route drops it. Loads for towns that are not on the new route are lost, and their buyers' orders reopen. A waiting train keeps what it loaded at this station only if the new route keeps a car for it here and takes it to the same town. The rest goes back to the station. The change is refused if the loads aboard would push the train past eight cars, or if no track leads from the train to the first stop of a route that does not include its station.

### How pay is set

Every kind of traffic belongs to one of five classes, as in the original game. The class decides how much distance, speed and the year matter.

| Class | Traffic | Supply |
| --- | --- | --- |
| Mail | Mail | Every town |
| Passengers | Passengers | Every town |
| Fast freight | Furniture | Workshop receiving lumber |
| Slow freight | Lumber, grain | Sawmill receiving timber, farm |
| Bulk freight | Timber, ore | Logging camp, mine |

These are normal 1872 rates for one carload, or one rider for passengers, with no waiting. A [new station](#new-stations) doubles them, which at the start of a new game means every destination. The short line is Pine Ridge to Mill Creek, about seven tiles, at 8 seconds by Sparrow and 5 by Red Swift. The long one is twenty tiles, at 22 and 14 seconds.

| Traffic | Short, Sparrow | Short, Red Swift | Long, Sparrow | Long, Red Swift |
| --- | ---: | ---: | ---: | ---: |
| Mail | $162 | $259 | $390 | $613 |
| Passengers | $9.20 | $13.35 | $18.97 | $27.11 |
| Furniture | $214 | $269 | $375 | $467 |
| Lumber and grain | $239 | $275 | $353 | $403 |
| Timber and ore | $260 | $284 | $318 | $347 |

Bulk is the best use of a short line. Mail and passengers repay long lines and fast engines.

**Rates fall every January.** All rates drift down, and customers also expect faster trains each year. An unchanged Sparrow on the short line earns $162 for mail in 1872, $89 in 1900 and $42 in 1950. Timber goes from $260 to $179 and $109. The Trains panel always quotes this year, including any double rate in force today.

Pay is worked out at delivery. It uses the rates of the pickup year and the time since pickup, including waiting. Distance is the straight line between the towns. Speed is that distance divided by the time, so waiting, a winding track or extra cars lower the pay. The equation is in [pay.ts](../src/pay.ts).

### When a train stops earning

| Roster message or symptom | What to inspect | Action |
| --- | --- | --- |
| Waiting for Timber, Grain or Ore | A raw producer adds one load every five seconds in normal [times](#the-economy), up to 12 | Check whether other trains took the stock first, or change the stop's leaving rule |
| Waiting for Lumber or Furniture | The processor needs an incoming delivery. Local customers remove one finished load every 24 seconds when available | Check the upstream train and its destination |
| Waiting for orders from a town | Each freight gets one new order every eight seconds, up to six. Mail orders fill up each time | Look for a second buyer |
| Waiting for warehouse space at a town | Finished goods and inbound raw loads can already account for all 12 spaces | Move the finished product to another town |
| Held at a town or a signal tower | Another train is in the block ahead | Add a tower, lay a second track or retire a train |
| Paused | The train was told to stop | Choose **Resume** in the roster |
| Few riders on the return | Each direction has its own demand | Compare both platforms under Markets before adding capacity |
| Furniture progress stays at zero | Making furniture fills a warehouse | Deliver the furniture to a buyer |

In Cedar Bend a complete chain runs from Greenbank to Alder Mill to Easton to Granary. You can dispatch lumber or furniture before the factory has an incoming service. The train then waits or runs empty until there is stock. Other towns can count toward the eight-town goal through passenger or mail service. The ten furniture deliveries remain a separate condition.

See the [simulation](../src/sim.ts), [route rules](../src/trains.ts), [freight rules](../src/market.ts) and [passenger rules](../src/passengers.ts) for the calculations.

## Priority shipments

A priority shipment is a one-off delivery with a falling fee (M 85–86, see the [inventory sources](inventory.md#sources-corrections-and-unresolved-evidence)). There is at most one at a time.

At the start of a month, while none is open, a request may appear between two connected towns. The chance is `(connected towns / all towns)² / 8`. With two of Iron Valley's five towns connected that is one month in 50, about four minutes at 1×. With every town on one network it is one month in eight.

The request asks for a [pay class](#how-pay-is-set) that the origin supplies and some station on its network takes. Any car of that class carries it, loaded or empty, beside its normal load. A train picks it up when it leaves a station that has it. Every station where that train then ends a leg has it too, so another train can take it on. More than one train can carry it. The first to reach the destination is paid.

The map marks pickup stations **P** and the destination **D**. A note above the roster gives the fee now, the cars that can carry it and where to pick it up. A carrying train is marked **Priority aboard**.

The fee depends on the straight-line distance, the months since the request appeared and the year. It is `150 × distance × 78 / (year − 1794) / (1 + months / 6)`, rounded. These values and the odds are ours.

| Months open | 5 tiles | About 7 tiles (Pine Ridge to Mill Creek) | 10 tiles | 20 tiles |
| --- | ---: | ---: | ---: | ---: |
| 0 | $750 | $1,082 | $1,500 | $3,000 |
| 3 | $500 | $721 | $1,000 | $2,000 |
| 6 | $375 | $541 | $750 | $1,500 |
| 12 | $250 | $361 | $500 | $1,000 |
| 24 | $150 | $216 | $300 | $600 |

The table uses 1872 rates. The same request on the seven-tile line opens at $796 in 1900 and $541 in 1950.

When the fee drops below $150 the request is withdrawn. For a request made in January 1872 on the seven-tile line, that is after 36 months. The fee is paid on arrival, on its own **Priority shipments** line in the books, and counts in that train's earnings. A new station does not double it. It does not count as a delivery for a town, the freight contract or the train's delivery count.

## Signals

Stations and [signal towers](#building-signals) divide the line into blocks (M 53–54, 88–93, see the [inventory sources](inventory.md#sources-corrections-and-unresolved-evidence)). A switch does not, so all its branches belong to one block until the next signal. One train may run in a block, in either direction, or two if the block has two tracks throughout.

A train waits at a signal until the block ahead has room. Any number can wait there, and a waiting train is clear of every block, so the line cannot lock up. This includes a station the train is only passing through. The longest wait enters first. Cargo class breaks a tie, with mail first and an empty train last. Waiting counts toward the time that sets pay.

**Pause at next signal** in the roster holds a train at the next station or tower. A train paused at one of its stops keeps loading. **Resume** releases it. The roster shows **Held** or **Paused** and where.

### Building signals

On the **Signals** tab, choose a piece of track or a station on the map to see the blocks there, their length, their tracks and which train is in them.

- A signal tower costs $425, half a depot as in the original. It cannot go on a switch, a sharp turn, a bridge or beside one. The original allows only straight track. We also allow 45-degree bends, because our surveyed lines bend by themselves.
- A second track is laid through a whole block for half that track's construction cost, and doubles its upkeep. The cost share is ours. Track added to the block later has one track.

A station built on a tower's tile replaces the tower.

Lamps on the map are green where another train may enter and red where it may not. **Use signals** can be switched off, like the original's No Collision option. Trains then pass through each other and never collide. The original instead makes the lower class wait in a siding. New games start with signals on.

### Hold, Proceed and collisions

Choose a station or tower on the **Signals** tab to set its signals by hand (M 91–92). Each direction out of it has its own.

- **Normal** lets a train in when the block has room.
- **Hold** stops every train until you change it. The lamp is red with a white ring.
- **Proceed** lets the next train in at once, whatever is in the block, then goes back to Normal. The lamp is yellow with a white ring.

Proceed helps when a slow train waits behind a faster one, or when two routes through the same block do not touch. It also carries the only risk of a collision. A train let in that way is lost, with every train it runs into, when they come within half a tile of each other on single track. Double track has room for two trains in one place, in either direction, but not for three. Any number may stand at a signal. A Proceed signal before a washed out bridge sends the train into the gap.

A collision has the same price as a lost bridge: the engines, cars and cargo are gone without compensation, and shippers withdraw every load of the same kinds of cargo from your trains and stations (M 80).

### A changing map

From the third year on, towns grow and industries come and go. All of it happens in January.

- **Towns.** The town that received your last load of the year may grow, and so may one town picked at random. Growth adds one passenger for each destination every six seconds, and a fifth of a load of [mail](#mail) every eight. The larger the town, the less often it grows, and 20 is the most. The map adds a house for every two steps.
- **Industries.** In at most one January out of six an industry opens near a town, closes, or becomes another kind. The last of each kind stays, and so do the farms, camps and mines with a name of their own. The news under the map says what happened. Open it to read the last twelve reports.

A route stays as it is when a supplier or buyer on it closes. Loads already under way are still paid for, and what is left in stock can be hauled away. After that the cars run empty, without waiting, until you change the route. The train list says which trains need it.

You can pay for an industry yourself. Open **Pay for a new industry** at a station on the **Markets** tab. Your engineers use the nearest open land within three tiles, so the site can be outside a depot's area. The panel warns you first.

| Industry | Price |
| --- | --- |
| Logging camp | $1,700 |
| Farm | $3,400 |
| Sawmill | $3,400 |
| Workshop | $6,800 |

Mines cannot be built. A second sawmill or workshop has to stand more than six tiles from the first. What you paid counts in the company's net worth until the industry closes. You earn from hauling its goods, not from the industry itself.

### Hills and grades

Trains slow down on every climb and lose nothing on the level or going down (M 51). While you survey, the numbers on the map are heights. One step up over one tile is a grade of 1%, and a diagonal is a little gentler. Bridges are level.

| Grade | Time against level track |
| ---: | ---: |
| 1% | 1.5 times |
| 2% | 3 times |
| 3% | 5.5 times |
| Steeper | 6 times at most |

The Build tab shows the steepest grade of the line you are planning. A bend around a hill often costs one more segment and saves seconds on every trip. Trains take the quickest way between two stations, not the shortest. The way up can take longer than the way back.

Mountains are the steepest ground and also cost $240 more for each segment. The first line, from Pine Ridge to Mill Creek, is level.

### Taking up track

Choose a piece of track on the **Signals** tab to remove it. A whole stretch goes at once, up to the next station, tower, switch or end of the line. As in the original (M 54), you get back only the value of the land: a third of what plain track costs [today](#the-economy). Bridges, mountain work and second tracks bring nothing.

Track stays while a train is on its way over it, while a train's route has no other way, or while its bridge is washed out. The panel names the train. Stations stay when their track goes. A tower goes with the last of its track.

### Bridges and floods

A line that crosses the river needs a bridge. Choose its kind on the **Build** tab when you survey the line. The price is for each segment over the river, on top of the track, and most crossings have two. It follows the [economy](#the-economy).

| Bridge | Price a segment | On sale | Tracks | Chance of a washout each year |
| --- | ---: | --- | --- | --- |
| Wooden trestle | $210 | Always | One | 1 in 8 |
| Steel girder bridge | $840 | From 1880 | One or two | 1 in 32 |
| Stone arch bridge | $1,680 | Always | One or two | 1 in 64 |

A block that crosses a trestle cannot get a second track. To replace a bridge with a better one, choose it on the map on the **Signals** tab. You pay the full price of the new bridge, and half as much again if it has two tracks.

From the fifth year on, a flood may wash out one bridge each January. It is rebuilt free of charge a year later, and cannot be replaced or doubled until then. Trains wait at the last signal before the gap, or take another way if your track offers one. A signal tower near each bank therefore protects your trains.

A train that has already passed that signal is lost with its cars and cargo. Shippers then withdraw every load of the same kinds of cargo from your other trains and your stations.

### Finding a jam

The game counts the time trains wait for other trains. A pause, a Hold signal and a washed out bridge do not count. Each train's details show the share of last year it spent waiting. When trains together wait half a year or more at one signal within a year, a notice above the train list names the signal and its direction, and **Show this signal** opens it. New track, a tower or a second track clears the count.

In simulated careers with nine trains on three single-track lines, trains spent 62% of their time waiting. A second track on the two main lines more than tripled receipts.

### What a tower or second track buys

Single-car Sparrow mail trains between Pine Ridge and Kingsport, all bought at once, for 600 seconds. The bridge is stone. The line is $5,130 to build with its two depots. The tower stands at tile (10, 6), 8 of the line's 18 tiles from Pine Ridge. These runs use normal rates, drop priority offers and start with $30,000.

| Line | Extra cost | Loads, 2 trains | Receipts, 2 trains | Loads, 4 trains | Receipts, 4 trains |
| --- | ---: | ---: | ---: | ---: | ---: |
| Single track | $0 | 30 | $4,226 | 30 | $2,389 |
| Single track with one tower | $425 | 50 | $11,799 | 50 | $6,178 |
| Two tracks | $3,015 | 60 | $16,164 | 60 | $8,452 |
| Signals off | $0 | 60 | $16,164 | 120 | $32,328 |

On single track the extra pair of trains only queues. Its loads age while it waits, so receipts fall. The tower brings in almost three quarters of what a second track does, for a seventh of the price.

## Difficulty and retirement

### Levels

Choose a level beside New game. It is fixed for that game.

| Level | Career | What a delivery pays | Rival earnings | Floods | Other railroads you may hold |
| --- | ---: | ---: | ---: | --- | ---: |
| Branch line | 40 years | Full | Full | Never | 1 |
| Main line | 60 years | 6/7 | 10/9 | Yes | 1 |
| Trunk line | 80 years | 5/7 | 10/8 | Yes | 2 |
| Continental | 100 years | 4/7 | 10/7 | Yes | 3 |

The smaller pay shows in route quotes as well. Priority shipment fees do not change. A rival you control earns the normal amount.

### The difficulty factor

Each year of service earns points. The level gives 2, 6, 10 or 14. Cutthroat rivals add 1, 1, 2 or 2, and so do signals. The factor is five times the average, so it runs from 10% to 90%. Signals count only for a year in which they were never off. Before the first year ends, the settings of the moment stand for the average.

### Retiring

The career ends when its last year does. You can also choose **Retire now** on Books at any earlier time. Either way the clock stops. Dismissal and takeover end the game as before. Books shows what retiring now would bring.

The retirement score takes these steps. Each rounds down to a whole dollar.

1. A tenth of net worth, times 100, divided by the years served plus 20. Less than one year counts as one.
2. A quarter more for one other railroad you control, half for two, double for three.
3. Three quarters of that if you were dismissed or taken over.
4. The difficulty factor.

A railway worth $123,456 after 30 years, with two other railroads, a takeover and a factor of 70%, scores $19,443. The steps are $24,690, $37,035, $27,776 and $19,443.

| Score at least | Post |
| ---: | --- |
| $0 | Crossing sweeper |
| $500 | Luggage porter |
| $1,000 | Signal lamp trimmer |
| $2,000 | Halt keeper |
| $4,000 | Yard foreman |
| $7,000 | District agent |
| $12,000 | Harbor commissioner |
| $20,000 | City treasurer |
| $35,000 | Senator |
| $60,000 | Governor of the Territory |

## Rivals and rate wars

The list beside **New game** sets the next game to **No rivals**, **Friendly rivals** or **Cutthroat rivals**. Friendly is the default for a fresh browser. Iron Valley can have one rival and Cedar Bend two.

### How a rival behaves

As in the original (M 107–110, see the [inventory sources](inventory.md#sources-corrections-and-unresolved-evidence)), a rival has money, stations and track, but its trains are only figures. It takes no cargo or riders from you. The numbers below are ours.

- None appears in the first year. After that, once you have a station, one opens with $8,500 in one month in six, if it can find and afford a line between two towns nobody serves.
- Each month it earns `1.5 × distance × the two towns' demand` for each route in normal [times](#the-economy), halved if either end is in a rate war. It pays no upkeep.
- In one month in three it looks to expand. It needs the price of the line, a depot and $1,600 for trains, and keeps $1,000 back.
- Friendly rivals build only to towns without a station. Cutthroat ones also build into yours, preferring a fight one time in four or when no empty town will do.
- Rivals do not fight each other. A company that has closed can open again.

Railroads cannot share or cross track. They meet only in a station. To build into a town a rival serves, end your line on its station tile. The survey warns that this starts a rate war, even against a friendly rival.

### A rate war

Deliveries to the town pay half, even to a new station, and no engine or maintenance shop can be built there. Shops already there keep working.

The town council meets at the end of each two-year [fiscal period](#the-calendar-and-the-books). It counts carloads delivered to the town and taken from it. A coach of 20 riders is one carload. The rival is credited `0.35 × (1 + its routes to the town)` carloads a month. From the second meeting of the war, two thirds of the total wins. Otherwise the count starts again.

- **If you win**, the war ends, deliveries to the town pay double for the next period and the rival loses every line that ends at or passes through its station there. It also loses stations left without a line.
- **If you lose**, everything you have within three tiles of the station is removed without payment: stations, shops, track, towers and trains. A moving train whose current leg touches that area goes too. Other trains drop the lost stops, and are removed if no route is left to run. Towns you served still count toward the goal.

The **Rivals** tab shows the latest news, each company with its towns and cash, and your share in each war. Rival track and stations have their own color, and a town at war shows **½**. Its [shares](#a-rivals-shares) are traded there too.

### Holding a contested town

In 20 trial games on Pine Ridge to Mill Creek, recorded in [research](research.md):

| What served the town | Result |
| --- | --- |
| No trains | Lost every war |
| One train, or two with a signal tower | About 60% of the vote. Nothing was settled |
| Two trains on double track | About 70% of the vote. Won every war |

Holding a town and winning it are different. Before the first vote, plan for enough trains and track to pass two thirds. If you cannot, expect to lose what is nearby.

## Bonds, stock and takeovers

These follow the original (M 95–98 and 111–112, see the [inventory sources](inventory.md#sources-corrections-and-unresolved-evidence)). [Research](research.md) lists what is ours. The **Books** tab has **Shares** and **Bonds** below the accounts. The rules are in [finance.ts](../src/finance.ts).

### Bonds

A new railway's opening cash is one $4,000 bond at 4% and the rest from stockholders: $4,500 in Iron Valley and $5,500 in Cedar Bend. There are 1,000 shares, so they open at $4.50 or $5.50. Interest is paid each December: $160 a year on the first bond.

The next bond's rate is 4%, plus 1 for each bond outstanding and each past bankruptcy, plus or minus the [economy](#the-economy). No one lends at 9% or more.

Selling a bond brings in $4,000. Repaying costs $4,000 and retires the most expensive one first. A bond keeps its rate.

### Shares

Every trade is for 100 shares. A purchase moves the price up by 100 divided by the shares the public holds, and is settled at the new price. A sale moves it back down and is settled there, so buying and selling straight back loses money. Shares you buy in your own company go to its treasury. Holding half of them means you cannot be replaced.

### Buying 600 shares

A new Iron Valley railway has $8,500 and 1,000 public shares at $4.50.

| Purchase | Public shares before | Price paid | Cost |
| ---: | ---: | ---: | ---: |
| 1 | 1,000 | $4.95 | $495 |
| 2 | 900 | $5.50 | $550 |
| 3 | 800 | $6.19 | $619 |
| 4 | 700 | $7.07 | $707 |
| 5 | 600 | $8.25 | $825 |
| 6 | 500 | $9.90 | $990 |
| Total | | | $4,186 |

That leaves $4,314. Five purchases, $3,196, already make the job safe from stockholders and from a [takeover](#takeovers). Selling all 600 at once would bring $3,646, so the company's net worth falls from $4,500 to $3,960. The price stays at $9.90 until another trade or the next meeting. The same six purchases from a newly opened rival at $4.50 give control of it for the same money.

### The stockholders

At the end of each [fiscal period](#the-calendar-and-the-books) the price is set again: net worth plus 2.5 times the period's receipts, divided by the shares, and never below $1. Net worth is cash, stations, shops, towers, track, engines and extra cars at what they cost, plus what your shares would sell for, less $4,000 a bond.

The stockholders keep a running average, seven parts old and one part the new price. They take how far the price is above that average, divided by the number of meetings so far up to four. At 10% or more their patience recovers by one step. Above 2% nothing changes. Otherwise they lose one. After three net bad meetings they warn you. After five they replace you and the game ends, unless your treasury holds half of the shares.

A price of $100 or more splits every share in two.

When a new station joins an existing railway and the stockholders are content, that town offers to buy 100 new shares at the current price. The offer lasts until the next meeting or until a newer one replaces it.

### Bankruptcy

**Declare bankruptcy** needs at least one bond. Cash repays as many as it can. Half of those left are written off, rounding in the lender's favor, and the cheaper ones remain. You lose your treasury shares, a rival loses any it holds in you without payment, the company is back to 1,000 shares, and each later bond costs a point more. While any bond is left you cannot borrow, lay track or add a second track. Repaying them all ends this.

### A rival's shares

The **Rivals** tab buys and sells rival shares by the same rules. A rival opens with 1,000 shares and one $4,000 bond. It repays the bond once it holds $12,000. It buys its own shares, 100 a month, when it holds $34,000 or when you hold more than it does, keeping $1,000 back. Once the public has none left, you can buy all the rest at twice the price.

More than half of a rival's shares gives control. It then waits for your orders. You can take or give $1,000, have it repay its bond, or order it to build from one of its towns to a town with no railroad. A controlled rival still earns, but it no longer competes in a rate war. The war and its half rates last until a council gives you the town, which takes some carloads of your own. If it loses its last line, your shares are gone.

Money you take from a controlled railroad lowers its share price at once by what it was worth to each share. Money you give raises it.

### Takeovers

Only cutthroat rivals buy your shares (M 107 and 111). A rival starts once its cash could pay for more than half of them, keeping $1,000 back. Then in about one month out of four it buys 100 at the new price. Only one rival does this at a time. Each purchase is announced, and **Books** shows the holding. More than half ends the game.

A treasury with half of your shares stops it. The rival then sells 100 a month, as does one whose control you have taken. A rival that can no longer afford the rest keeps what it has. Its holding counts in its share price.
