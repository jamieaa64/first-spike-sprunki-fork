# Iron Valley Railway • design brief

**Decision under review** — Make time matter before enlarging the map. The next playable milestone should let a player explain why a once-profitable line is struggling and choose whether to modernize it.

This is a proposal for an original single-player browser game. The [feature inventory](inventory.md) records the shipped baseline, historical evidence and unresolved questions. Only the existing behavior described below is in the audited build. The proposed sequence and balancing decisions are open for playtesting. Amounts in this brief predate the tenfold price cut in save version 7.

For detailed examples see [calendar and accounts](modernization.md), [local industry](world.md), [train orders and signals](dispatch.md) and [companies and capital](companies.md). The [handbook](README.md) identifies which systems are playable.

## What the player does

Start with a small treasury. Choose between connecting two towns with passenger demand and serving a producer and its buyer. Survey the likely traffic in each direction. Compare crossings, build stations, buy equipment and watch the first train arrive. Reinvest the proceeds. Over a career, decide when to replace an aging engine, when to keep a lightly used branch open and when to borrow for a new market. Let routine trains run without attention. Interrupt the player when a decision matters.

Keep Iron Valley as the five-town teaching map. Cedar Bend tests whether a network can sustain a longer manufacturing chain and a delivery contract. Keep both useful for regression tests as new systems arrive. Large maps need their own navigation and performance work. Neither map currently demonstrates that scale.

## Why the current game never reaches 1950

At [59402ea](https://github.com/keiserjb/iron-valley/tree/59402eae73b2a341607369545246c9da39111eeb), the header's 1872 is decorative. The clock counts simulation seconds. The catalog always offers the same two engines. A service stores a per-car payment at purchase. Delivery multiplies that number by loaded cars. Waiting for a century would have no effect on the rate.

For example, ship one car of timber from Pine Ridge to Mill Creek. Their centers are six columns and four rows apart. The direct distance rounds to seven. The current quote is $1,400 + 7 × $300 = **$3,500**. A longer route takes more time and a faster engine can earn more trips, but neither changes the $3,500. This calculation describes Iron Valley only. It is a useful baseline test.

Three effects need separate controls and separate explanations.

| Effect | What changes | Decision it creates |
| --- | --- | --- |
| Long-term change | Technology, equipment costs, passenger fares and freight rates by era | Can more capacity offset a lower price per car? |
| Business cycle | Supply, borrowing terms and the price of construction | Can the company afford to build while traffic is weak? |
| Local development | Buyers, producers and population in individual places | Should the player reroute, invest locally or abandon a branch? |

A downturn should not age a locomotive faster. A closed mill can remove a freight customer while local residents still need passenger service. A faster locomotive can improve annual profit even when it earns exactly the same amount per trip.

## First playable milestone • the modernization decision

Use a short, accelerated test scenario with an aging locomotive and a replacement about to enter the catalog. Keep the regular scenarios playable. Provide dated financial snapshots so a player can compare two years without waiting through a full career.

### Calendar and event order

- Move the scenario start date, initial treasury, calendar speed and optional end condition into scenario data. Express calendar speed in simulation seconds per month. Store elapsed ticks and derive the date from the start and elapsed time. The browser clock only supplies elapsed time.
- Keep the current whole-second simulation steps. On the first step of a new month, close the previous month exactly once before processing new events. Record the previous month's revenue, costs, debt service and closing cash. Then apply the new month's catalog, market conditions and effective rates.
- Within a step, replenish markets, process all arrivals, then reserve cargo for departures. Use stable IDs to order simultaneous claims. A shipment arriving on a boundary belongs to the new period. Pausing, backgrounding a tab and reloading must not post a second close.
- Trigger events from saved simulation state. Store the random generator state separately from the scenery seed. Browser frame rate, zoom and report viewing must never change the sequence of economic events.

### Locomotives and cars

Separate a model from a physical engine. The model has a stable ID, sale window, purchase price, speed, haul capacity and maintenance profile. An owned unit has a purchase date, usage, accumulated costs and assigned service. Use original models and independently chosen values. A catalog withdrawal stops new purchases. An existing train keeps running.

Show a comparison before purchase or replacement. Include route time under the current load and grade, expected maintenance, purchase outlay and the capacity of each option. A replacement order takes effect at the next home stop. Reserve funds once, preserve orders and cargo, and post the purchase only once. If a replacement cannot haul the assigned cars, explain how to shorten the train before committing.

Age should first affect upkeep. Add reliability only after the player can see and manage those costs. Model a fast, expensive engine and a slow, economical one so the newest model does not always win.

### Passenger service and fares

**Implemented in save version 4.** Two-way shuttles, separate queues, seat limits and travel-time fares work on both maps. The [simulation tests](../test/passengers.mjs) cover the round trip below. The simulation stores the quoted fare and current leg progress. Dated accounting entries, era adjustments and operating costs remain planned.

Give the player a passenger option on the opening map. A town with no industrial buyer can still support a passenger line. The first milestone should make it possible to buy a locomotive and coaches, complete a round trip and compare its operating result with a freight service. Keep mail, fares and freight receipts separate.

**First route.** Offer a two-stop shuttle between Pine Ridge and Mill Creek. Show waiting riders in each direction before purchase, seats per coach, expected journey time and a fare estimate. Start with scenario-defined demand for each direction. Later, let population and service reliability influence it. A busy origin does not guarantee a busy return.

**Boarding and settlement.** Each departure boards up to the available seats from its own queue. Leave excess riders waiting. Save the destination, departure tick, boarded count and fare basis with the leg. At arrival, record completed journeys and fare revenue exactly once. Then board from the other town. Once operating costs exist, an empty return should still cost money. A coach cannot carry timber, and riders never consume an industrial order. Count a town as served only after a paid arrival involving it. Passenger trips cannot fulfill a furniture contract.

**The modernization decision.** Hold distance and passenger count fixed and compare a slow engine with a faster one. Reward shorter travel time on passenger trips. Changing journey time alone should leave the bulk rate unchanged. Keep the long-run passenger fare schedule independent of freight tariffs. An exact historical passenger fare curve is unverified. Show riders, seats, occupancy, gross fares and operating costs by direction. Later, compare a local calling at intermediate towns with a limited-stop service. Extra stops can add riders while slowing through journeys.

**Acceptance fixture.** Start with 30 waiting outbound and 7 waiting inbound, 20 seats and no new arrivals. Carry 20 out, leave 10 behind and carry 7 back. Expect 27 completed journeys, two fare entries and no change to the freight ledger. Repeat with an empty return, competing departures from the same queue and a save mid-return. These numbers are original test inputs. The [simulation tests](../test/passengers.mjs) check the riders and total fares. Separate dated fare entries remain planned.

### Freight and pricing

The current train-level payment must become a shipment-level record. Quote estimated revenue before dispatch. At pickup, reserve the order and record the commodity, carloads, loading date, origin, buyer, direct distance and applicable rate schedule. Lock the base tariff at pickup for that shipment. Evaluate any time-sensitive service adjustment at arrival. Future loads use the new schedule even on a century-old route.

Keep direct market distance separate from actual track mileage. A detour should add cost without minting extra distance revenue. Make mail sensitive to elapsed transit time. Start with a flat time adjustment for bulk resources. Display the calculation on the arrival receipt. Use integer currency and one documented rounding step per receipt.

**Controlled comparison.** Run two independent fixtures dated 1850 and 1950. Hold the scenario geography, cargo, quantity, buyer, direct distance, journey duration and economic climate constant. With a declining test tariff, the later receipt should be smaller. Repeat with a flat tariff and require equal receipts. Then hold the era constant and change only the engine. Compare trips per year, costs and net income separately. These are proposed tests, not historical payout estimates.

### Operating accounts

Record dated entries with a company, transaction category, amount and optional train or line ID. Start with passenger fares, mail receipts, freight income, track and station construction, rolling stock purchases, running costs and periodic maintenance. A cash purchase is an investment. Do not also subtract its full price from each period's operating profit.

- Trip contribution = fare, mail and freight receipts minus attributable running costs.
- Company operating result = total trip contributions minus fleet and infrastructure upkeep.
- Closing cash = opening cash plus receipts and financing inflows minus operating payments, investment, interest and principal repayments.

Make the first report reconcile to the treasury. Distinguish an estimate based on a full train from actual earnings on partial loads. Show idle time, empty miles and cost per delivered car. A player looking at a loss should be able to tell whether the cause was a rate change, an empty train, aging equipment or network upkeep.

Do not introduce forced failure until the player can suspend service, sell equipment or obtain financing. The current save validator rejects negative cash. Define the emergency credit rule and update the validator together before expenses can take cash below zero.

## Subsequent milestones

Save version 7 builds most of milestone 2: route changes, car changes, leaving rules and return freight. Retirement came in version 6. Riders only board for the next stop, so through riders on a local or limited-stop service are not built. Save version 11 adds the signals and double track of milestone 5. Save version 12 adds the rivals and rate wars of milestone 6, without equity or control. Rival trains are not simulated, so they reserve no orders. Save version 13 adds the equity and control of milestone 6, and the debt and distress of milestone 4. Its economy changes only bond rates, and mergers are not built.

| Order | Playable change | Exit test |
| --- | --- | --- |
| 1 | Calendar, passenger shuttles, historical rates, fleet turnover and operating accounts above | Reconcile a passenger round trip and run the controlled era comparison. Replace one engine. Reconcile cash and reload across a monthly close. |
| 2 | Edit existing services, retire trains, change cars, choose full or partial loading, compare local and limited-stop passenger service, add return freight | Change a working service without duplicating stock, losing an order or charging twice. |
| 3 | Independent industrial sites and urban growth | A new buyer appears, a mill stops receiving and a previously idle route becomes useful. The player can recover. |
| 4 | Business cycles, debt and financial distress | A downturn changes demand or supply, project estimates and new borrowing terms. Existing fixed-rate debt retains its coupon. |
| 5 | Capacity, passing tracks and dispatch priorities | Two trains contend for a single section. Neither can occupy it simultaneously. A passing track improves throughput. |
| 6 | A rival railway, then equity and control | The rival pays for its own construction and uses the same order reservations. Acquisitions transfer assets and liabilities once. |
| 7 | Large regional scenarios, navigation and performance | Pan and zoom without changing simulation state. Benchmark both simulation and rendering before increasing the default world. |

### Local development and recovery

A town is a settlement. A site is a producer, processor or buyer with its own position and lifecycle. A station serves nearby sites. Give each a stable ID. Preserve the current single-industry towns as initial placements. Allow several sites per town and sites away from towns. Baseline growth can occur without any railroad. Reliable service may improve growth prospects within limits. Production and orders should reflect local activity.

Announce proposed closures and mark affected services. Honor cargo already reserved under an existing order, then stop taking new reservations. Release any unused capacity. Show why a train is idle and offer a compatible destination. If the only workshop required by a scenario closes, provide a replacement opportunity or an explicit alternate objective. Test save and reload during the notice period. Resource exhaustion is a design option with unresolved historical evidence.

### Acceptance cases for changing sites and shared track

These proposals follow the [wiki cross-check](inventory.md#wiki-cross-check). They apply to the later milestones above.

- **A buyer changes business.** A sawmill financed by the player becomes a grain elevator while a timber shipment is inbound. Keep the settlement, station and passenger queues intact. Settle the reserved shipment under its old contract once. Keep the old stock separate from the new product. Do not turn timber into grain. Stop new timber pickups for that buyer, tell the player which service lost its destination and offer rerouting. Reload immediately before and after the change and compare receipts and inventory.
- **A station reaches more than one site.** Survey a station near a village and two producers. Preview the passengers and freight it can reach. Moving the proposal out of range of one producer must remove only that producer's contribution. A second station must not duplicate waiting riders or goods.
- **Equipment and infrastructure improve separately.** Unlock a new bridge design while a train is crossing an older bridge. Existing track keeps its cost history and capacity. Quote the upgrade separately. For engine upkeep, compare two otherwise identical units with different maintenance visits and show the difference on the period statement.
- **An express meets a freight train.** With automatic dispatch, protect the occupied section. If both request a free section together, give the express precedence and show the freight train's delay. Let it proceed once clear. Compare with an upgraded passing section. An operations overlay should make the reason for the delay visible without covering the train with terrain detail.

### Competition and finance

The [operating guide](operations.md#rivals-and-rate-wars) describes the rivals as built. They differ from this proposal: they keep no trains or shared reservations. It also describes [bonds, stock and takeovers](operations.md#bonds-stock-and-takeovers).

Give each company its own treasury, network, fleet and obligations. Keep markets shared. Start with one rival choosing among feasible routes using expected traffic, construction outlay and a liquidity reserve. Record its reasoning in a developer log. It must not spend the player's funds or claim cargo twice. Any economic concessions to the AI require explicit difficulty settings.

Introduce debt before equity. Show loan proceeds, interest dates, repayment terms and refinancing costs. Introduce shares only when company valuation and ownership changes can be explained on a statement. Keep operating performance, voting control and the player's career score distinct. Competitive station access and takeover rules remain open design questions.

## Data compatibility and release checks

The current saves use ordered town and engine indexes. Add a versioned conversion to stable IDs before changing those lists. Preserve the old save until a converted copy validates. Distinguish scenario identity from save schema version. Never guess historical purchase dates from a train's position.

For an old save, propose starting the calendar at the scenario opening date, treating existing engines as newly commissioned and recording prior cash as an opening balance. Preserve lifetime receipts separately. Let in-transit legacy loads settle at their saved price. Apply current rates on the next pickup. Do not charge retroactive costs. Explain the conversion before replacing a player's active save.

Run the existing tests and production build. Add fixtures for month and year rollover, catalog boundaries, same-tick arrivals, aging, pricing, overdraw recovery and conversions. Compare one large advance against many small ones. Check both maps in a browser, including a reload, a hidden tab and a switch between scenarios. Update the inventory with evidence whenever a capability changes status.
