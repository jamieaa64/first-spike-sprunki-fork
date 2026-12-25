# Rival railroads and company finance

[Handbook](README.md) · Proposed systems · Inventory F01–F12, R11 and W13

The first meaningful rival should change a route decision. Imagine two companies looking at a sawmill that has room for one more load. Expanding upstream capacity is a poor investment if another carrier already has that order. Opening a downstream lumber line could create room for both.

## What belongs to whom

| Record | Owner | Shared consequences |
| --- | --- | --- |
| Town and destination queues | World | Everyone sees the same potential travelers |
| Industry stock, orders and processing space | World | A reservation by either company reduces what remains available |
| Depot, track segment and fleet unit | Company | Other companies require explicit access rights |
| Service, pending purchases and outstanding debt | Company | A change in shareholders leaves these obligations in place |
| Bonds and shares held | Investor or company | A transfer changes a holding and its corresponding cash balance |
| Career score and personal holdings | Player | Company receipts do not directly become personal funds |

Version 4 puts stock and orders in an array indexed by town. A second company cannot safely own a copy of that array. Introduce shared site inventories before competitive pickup. Likewise, the depot array currently allows only one depot per town. Decide whether a rival can build its own depot or buy access before opening a contested town.

## First rival

Start with one computer-controlled railway on a small map. Give it a published starting treasury, an initial region and the same construction and equipment quotes as the human company. Use observed activity and public information. Keep future random events and unrevealed decisions out of its forecasts.

At a planning interval, enumerate a bounded number of reachable producers, buyers and passenger pairs. Include improving an existing service and keeping cash. For each candidate, estimate the smaller of supply, buyer capacity and train capacity over a fixed horizon. Include both passenger directions. Subtract expected running costs, added upkeep and financing costs. Reject plans without capital for construction, rolling stock and a reserve. Recheck feasibility when placing the order.

### Worked planning example

Use a fixed test horizon of 12 months. The rival has $60,000 and wants $8,000 available after investment. Forecast contribution below already includes the new route's operating expenses. Assume no resale or financing for this example.

| Candidate | Initial outlay | Monthly contribution | Cash left immediately | Twelve-month contribution less outlay |
| --- | ---: | ---: | ---: | ---: |
| Timber branch | $42,000 | $3,000 | $18,000 | −$6,000 |
| Two-way coach | $49,000 | $4,600 | $11,000 | +$6,200 |
| Long bridge route | $56,000 | $6,000 | $4,000 | +$16,000 |
| Hold cash | $0 | $0 | $60,000 | $0 |

The coach wins under this simple rule. The bridge fails the reserve check. Now reduce the coach forecast to $3,900 per month. Its twelve-month result becomes −$2,200 and holding cash wins. This is a deterministic test for the first planner. A longer investment horizon and residual asset values would change the ranking.

For each decision record the month, candidates, traffic estimate, quoted investment, rejection reason and chosen plan. Persist the next planning date. Reloading must not buy a second train or let the rival reconsider a completed decision with new information.

## Shared demand and dispatch

Use the same reservation operation for all companies. Resolve simultaneous claims with a deterministic rule that rotates after a contested win. Saving only the current stock would lose the next company's turn. Track dispatch priority and customer allocation are separate decisions.

| Fixture | Required result |
| --- | --- |
| Two trains request the final timber order | One reserves the order. The other retains its cash and waits. Only one load leaves stock |
| Two coaches arrive for 25 waiting riders, 20 seats each | The first boards 20, the second five. No one appears on both manifests |
| One rival buys access to a bridge | Both obey the same occupied section. A toll debits the visitor and credits the owner once |
| An access agreement expires during a crossing | Allow safe exit, refuse new entry, and warn about affected routes |
| One company closes its station | Preserve world demand, other depots and shipments already under contract |

A rate war needs visible service choices and a measurable consequence. Before adding one, show the player recent wait times, delivered volume, passenger share and price at each contested town. Decide whether passengers choose on frequency, travel time, fare or a combination. Avoid silently reducing both companies' payments with a global modifier.

## Debt and distress

Start with a single fixed-rate borrowing instrument. Store issuer, face value, outstanding principal, issue date, payment dates, maturity and coupon. Quote fees and early redemption terms before accepting. Loan proceeds increase cash and liabilities. Principal repayment reduces both. Interest reduces cash and the period result.

For a $20,000 bond at a nominal 6% annual coupon with equal monthly payments of interest only, monthly interest is $100. If new borrowing rises to 9%, the old bond still costs $100 and a new $20,000 issue costs $150 per month. Record any refinancing fee separately. A replacement issue and redemption must either both settle or leave the original debt intact.

A proposed recovery sequence is to warn before a shortfall, allow suspension and sale of idle equipment, offer disclosed temporary credit, then require restructuring if the credit limit is exceeded. Keep the save readable at every stage. The limit, grace period and consequences for shareholders remain design decisions.

## Shares, control and acquisitions

Introduce ownership after debt and operating reports reconcile. Separate buying existing shares from issuing new shares. Buying from a shareholder pays the seller. Issuing shares brings cash into the company and changes the denominator for every holder.

A control fixture starts with 1,000 voting shares and one investor holding 490. Buying 20 existing shares gives 510 of 1,000. Under a proposed strict-majority rule that grants control. If the company then issues 100 new voting shares to another investor, the original holder has 510 of 1,100 and loses the majority. Rounding the displayed percentage must never determine control.

A subsidiary remains a separate company with its own treasury and loans. A merger is a different transaction. Inventory the assets, transfer obligations, settle internal balances, redirect service ownership and retire the absorbed company ID exactly once. Test a merger with passengers aboard, a locomotive on order, a borrowed bridge and an interest payment due. Combined cash should change only by the declared consideration and fees paid outside the combined group.

### Decisions still open

- What can a controlling shareholder order a subsidiary to do? Can minority owners block asset sales?
- Which information about competitors is public and which requires a report or investment?
- Does a lost vote end a career, trigger a management review or simply remove control of one subsidiary?
- How should scenario goals, personal wealth, network quality and survival contribute to career results?

Historical evidence and original design choices remain separate in the [inventory](inventory.md#company-competitors-and-career).
