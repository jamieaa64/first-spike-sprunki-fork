# Rival railroads and company finance

[Handbook](README.md) · Partly built. Sections after **What is built** are proposals · Inventory F01–F12, R11 and W13

The first meaningful rival should change a route decision. Should the company build into a town another railroad serves, knowing that losing the vote removes what it has there?

## What is built

Save version 12 has [rivals and rate wars](operations.md#rivals-and-rate-wars). A rival has its own money, stations and track. Its trains are figures, so it takes no orders, stock or passengers. Railroads cannot share or cross track, and meet only in a contested station. A town council settles each war by carloads served.

Not built: access rights, rivals fighting each other, shares, takeovers, control of a rival and bonds. The sections below propose how finance could work.

## What belongs to whom

| Record | Owner | Shared consequences |
| --- | --- | --- |
| Town and destination queues | World | Rivals do not draw from them today |
| Station, track segment and fleet unit | Company | A rate war can remove them |
| Service, pending purchases and outstanding debt | Company | A change in shareholders leaves these obligations in place |
| Bonds and shares held | Investor or company | A transfer changes a holding and its corresponding cash balance |
| Career score and personal holdings | Player | Company receipts do not directly become personal funds |

## Debt and distress

Start with a single fixed-rate borrowing instrument. Store issuer, face value, outstanding principal, issue date, payment dates, maturity and coupon. Quote fees and early redemption terms before accepting. Loan proceeds increase cash and liabilities. Principal repayment reduces both. Interest reduces cash and the period result.

For a $20,000 bond at a nominal 6% annual coupon with equal monthly payments of interest only, monthly interest is $100. If new borrowing rises to 9%, the old bond still costs $100 and a new $20,000 issue costs $150 per month. Record any refinancing fee separately. A replacement issue and redemption must either both settle or leave the original debt intact.

A proposed recovery sequence is to warn before a shortfall, allow suspension and sale of idle equipment, offer disclosed temporary credit, then require restructuring if the credit limit is exceeded. Keep the save readable at every stage. The limit, grace period and consequences for shareholders remain design decisions.

## Shares, control and acquisitions

Introduce ownership after debt and operating reports reconcile. Separate buying existing shares from issuing new shares. Buying from a shareholder pays the seller. Issuing shares brings cash into the company and changes the denominator for every holder.

A control fixture starts with 1,000 voting shares and one investor holding 490. Buying 20 existing shares gives 510 of 1,000. Under a proposed strict-majority rule that grants control. If the company then issues 100 new voting shares to another investor, the original holder has 510 of 1,100 and loses the majority. Rounding the displayed percentage must never determine control.

A subsidiary remains a separate company with its own treasury and loans. A merger is a different transaction. Inventory the assets, transfer obligations, settle internal balances, redirect service ownership and retire the absorbed company ID exactly once. Test a merger with passengers aboard, a locomotive on order, a contested town and an interest payment due. Combined cash should change only by the declared consideration and fees paid outside the combined group.

### Decisions still open

- What can a controlling shareholder order a subsidiary to do? Can minority owners block asset sales?
- Which information about competitors is public and which requires a report or investment?
- Does a lost vote end a career, trigger a management review or simply remove control of one subsidiary?
- How should scenario goals, personal wealth, network quality and survival contribute to career results?

Historical evidence and original design choices remain separate in the [inventory](inventory.md#company-competitors-and-career).
