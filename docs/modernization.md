# The modernization decision

[Handbook](README.md) · Release plan. All seven items are built in some form. The [operating guide](operations.md) has the actual rules. They follow the original game where this plan differs: replacement is immediate, there is no trade-in, and cash may go negative · [Design brief](design.md#first-playable-milestone--the-modernization-decision)

A player opens the annual report. The railroad carried more people this year but made less money. Did the fare fall? Did the engine get expensive to maintain? Did a second coach spend the year mostly empty? The first historical release should let the player answer those questions and decide whether to replace the engine.

The following dates, tariffs and expenses are **illustrative test data**, and their amounts predate the tenfold price cut in save version 7. They are independent design choices for Iron Valley. See [historical questions](inventory.md#questions-that-remain-open) for the unresolved evidence.

## Build sequence

| Work item | Player-visible result | Prerequisite | Inventory |
| --- | --- | --- | --- |
| 1. Persistent identifiers | Older railways reopen with the same trains and destinations | Freeze version 4 input fixtures | F13 |
| 2. Calendar and close | Date advances, pause holds it, one statement appears per completed month | Stable scenario and company identity | T01–T03, T13 |
| 3. Trip receipts | Inspect origin, destination, quantity, tariff date and arrival payment | Clock, service and trip IDs | T09–T10, W13 |
| 4. Catalog windows | The player can see what went on sale and which older models have left the catalog | Date and model IDs | T04–T05 |
| 5. Ownership and replacement | Compare keeping a locomotive with replacing it at the next home stop | Owned units, service assignments and reserved funds | T06–T07, R10 |
| 6. Operating costs | Cash and contribution reconcile, loss-making lines can be suspended | Period statements, recovery rules, idle services | F01–F05 |
| 7. Era comparison | Inspect the same railway under two rate tables and explain the change | All preceding items | T09, F03 |

Do not make a player wait a century to test this. Provide a short developer scenario with a catalog change, a tariff change and a month-end within two complete round trips. Keep the two ordinary maps available for old-save checks.

## Calendar contract

Use integer simulation seconds for business events. The existing fractional clock can continue to interpolate movement. A scenario supplies the opening year and month, seconds per month and its initial market conditions. One possible implementation numbers months from zero and adds the elapsed whole months to the start.

For a test opening in December 1849 with 30 seconds per month, seconds 0 through 29 belong to December. At second 30, close December, enter January 1850 and apply new rates. A delivery at second 30 posts to January. At second 60, close January and enter February. A single jump from 29.75 to 60.25 must produce the same two closes and ending balances as many small steps.

Persist the last closed month and enough information to rebuild any current report. Each entry needs a stable event identity. Closing a report, reloading, and reopening it cannot create a new charge. Only simulation events post entries.

### Boundary trace

| Second | Event | Expected effect |
| ---: | --- | --- |
| 22 | A timber car departs under the old schedule | Reserve stock and order. Lock $3,500 on the shipment |
| 29 | Save during the outward leg | No cash receipt yet |
| 30 | December closes, tariff changes, car arrives | Record $3,500 in January and add one lumber load |
| 30 | A waiting downstream train loads | It may take the new lumber under the January schedule |
| 38 | Original train reaches home | If supply and orders permit, its next car uses the January rate |
| 60 | January closes | Count the old shipment exactly once in January |

For this trace hold the train at the origin until second 22 or create the fixture then. Do not rely on an unrelated departure at game start. Compare a continuous run to reloads on both sides of second 30.

## The 1850 and 1950 experiment

Start two independent snapshots with identical geography, economy, route, train, order, travel time and load. Change the calendar and explicitly selected tariff schedule. Express multipliers as integer basis points, where 10,000 represents 100 percent. For these tests round once to the nearest whole dollar at settlement, with half dollars rounded upward.

| Test | 1850 | 1950 | Expected difference |
| --- | ---: | ---: | --- |
| One timber load, $3,500 base, flat control | 10,000 bp | 10,000 bp | $3,500 in both years |
| One timber load, declining tariff | 10,000 bp | 7,000 bp | $3,500 becomes $2,450 |
| Twenty riders at $90 each, separate schedule | 10,000 bp | 9,000 bp | $1,800 becomes $1,620 |
| One mail load at $1,420, unchanged schedule and duration | 10,000 bp | 10,000 bp | $1,420 in both years |

A flat control catches an accidental universal year multiplier. Passenger and mail schedules need independent controls. A price curve is one possible design for the full campaign. This fixture deliberately uses explicit steps so a failure can be traced to one input.

Then hold the calendar fixed and compare two engines. Bulk timber should keep its unit rate. Speed can change trips completed, fuel expense, labor and the number of loads waiting. Compare a train serving a growing market with one already blocked by storage in the [balance study](balance.md). The faster engine should not receive credit for fictional extra orders.

## A month that reconciles

Suppose a railway opens with $50,000. The following independent accounting fixture tests cash classifications. Its proposed costs and financing are absent from version 4.

| Posting | Cash movement | Cash afterward |
| --- | ---: | ---: |
| Two loads of timber | +$7,000 | $57,000 |
| Forty passenger journeys | +$3,600 | $60,600 |
| One mail delivery | +$1,420 | $62,020 |
| Train running costs | −$2,100 | $59,920 |
| Fleet maintenance | −$900 | $59,020 |
| Infrastructure maintenance | −$520 | $58,500 |
| Bond proceeds | +$20,000 | $78,500 |
| Purchase replacement engine | −$29,000 | $49,500 |
| Interest payment | −$100 | $49,400 |
| Principal repayment | −$2,000 | $47,400 |

Revenue is $12,020. Direct running costs leave $9,920 in trip contribution. Maintenance reduces company operating result to $8,500. Interest leaves $8,400 before taxes and depreciation, both outside this fixture. Outstanding debt rises by $18,000. The company ends with $2,600 less cash despite profitable operations. The report needs to explain both results.

### The replacement order

A service owns its stop sequence and car plan. A physical engine has its own commissioning date, model, distance traveled and maintenance history. Replacing an engine must preserve the train's orders and route statistics.

1. Show the price, credited trade-in if any, current load, estimated running cost and earliest effective stop. Flag a model too weak for the assigned cars.
2. Recheck available cash and reserve the net amount when the order is accepted. Deduct reserved funds from spending power. Treasury remains unchanged until settlement.
3. Let the current leg finish at its locked terms. At the home stop settle incoming riders, replace the engine, release the reservation, post one purchase and then board the next leg.
4. Cancellation before settlement releases the reservation. A service retired with a pending replacement needs an explicit cancellation. Replaying an already settled order must do nothing.
5. Removing a model from new sales leaves owned engines operational. For a reserved order, the proposed rule honors the accepted quote even if the model leaves the catalog before delivery.

For example, with $36,000 cash and a pending $29,000 purchase, only $7,000 is available. An $8,500 depot must be declined. Reload during the reservation. Completion leaves $7,000 cash if there were no other transactions. Cancellation instead restores $36,000 of spending power.

## Before enabling expenses

The current validator rejects negative cash. Decide how emergency credit works and how the player can stop an unprofitable service before introducing automatic debits. Test a company whose first maintenance charge exceeds its treasury. Its save must remain readable, its debt must appear in the report and at least one recovery action must be available. The game now follows the original here. See [bankruptcy](operations.md#bankruptcy).
