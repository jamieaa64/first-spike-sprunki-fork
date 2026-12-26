# Balance study • the first ten minutes

[Handbook](README.md) · Measurements from [cb287c4](https://github.com/keiserjb/first-spike/tree/cb287c467234a313c75694ee64ee9f84bfba9578)

**These figures predate the current pay rules and running costs.** They are kept as a baseline. Under the current rules, the same ten minutes on the same line end as follows. Rates fall during the run, which covers ten years.

| Traffic | Best purchase | Rate at the start | Receipts | Upkeep | Ending cash |
| --- | --- | ---: | ---: | ---: | ---: |
| Passengers | Ten-Wheeler, one coach | $13.35 | $15,106 | $1,664 | $16,202 |
| Timber | American, one car | $260 | $8,794 | $1,421 | $11,433 |
| Mail | Ten-Wheeler, two cars | $216 | $34,286 | $1,701 | $35,105 |

These runs use normal rates: the script treats both stations as long established, so the [new station](operations.md#new-stations) double rate is left out. A real opening earns more in its first two years. Priority shipments are dropped as they appear, since they are chance income. The script holds the [economy](operations.md#the-economy) at normal times. The first station's engine shop services the train, so its upkeep is a quarter after the first arrival. Timber is still held to 36 loads by the full sawmill. Coach and mail counts apply at both stops, so mail now loads in both directions. The rest of this page describes the baseline. Its amounts predate the tenfold price cut.

Which purchase makes the biggest difference on the same line? Run the following command from the project root with Node 24.

```sh
node scripts/compare-services.mjs
```

The [experiment](../scripts/compare-services.mjs) uses the production simulation without the UI or browser storage. Every row is a fresh run. Stop at exactly 600 simulation seconds. An arrival at 600 counts. A train still en route has yet to earn its receipt. The figures are game currency and simulated traffic.

## One line, three kinds of traffic

The first table uses centered depots at Pine Ridge and Mill Creek, the normal $85,000 starting treasury, one train and no other construction. The script prints all 18 combinations. These nine explain the most important differences.

| Traffic | Model | Cars | Unit receipt | People or loads delivered | Receipts | Ending cash |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Passenger | American | 1 | $90 | 1,026 | $92,340 | $132,940 |
| Passenger | Ten-Wheeler | 1 | $144 | 1,034 | $148,896 | $176,496 |
| Passenger | Ten-Wheeler | 2 | $120 | 1,034 | $124,080 | $149,280 |
| Timber | American | 1 | $3,500 | 36 | $126,000 | $166,600 |
| Timber | American | 4 | $3,500 | 36 | $126,000 | $159,400 |
| Timber | Ten-Wheeler | 4 | $3,500 | 36 | $126,000 | $146,400 |
| Mail | American | 1 | $1,420 | 38 | $53,960 | $94,560 |
| Mail | American | 4 | $1,420 | 75 | $106,500 | $139,900 |
| Mail | Ten-Wheeler | 2 | $1,420 | 77 | $109,340 | $134,540 |

**Passenger revenue is highly sensitive to speed.** The one-coach Ten-Wheeler earns $56,556 more than the one-coach American. Of that difference, $55,404 comes from charging the same 1,026 riders another $54 each. Only $1,152 comes from eight additional riders at $144. The second Ten-Wheeler coach carries no additional passengers over this interval and reduces revenue by $24,816.

**Timber hits a storage limit.** All six engine and car combinations deliver exactly 36 loads. The sawmill fills up. Local sales free space slowly. A player looking only at the waiting train could easily buy the wrong improvement.

**Mail rewards capacity up to a point.** The two-car Ten-Wheeler collects $2,840 more than the four-car American, yet finishes with $5,360 less cash. Its higher purchase outlay still matters at the end of the run. An upkeep model could change their relative merits again.

## What happens if the mill gets a customer?

For this experiment only, give the company $250,000 so it can start every service at second zero. Use two-car Americans. Extend from Mill Creek to Kingsport for lumber. Run furniture back to Pine Ridge on the existing two legs through Mill Creek. No direct shortcut is built.

| Active services | Initial outlay | Timber delivered | Lumber delivered | Furniture delivered | Lumber at mill | Furniture at workshop |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Timber | $46,800 | 36 | 0 | 0 | 11 | 0 |
| Timber and lumber | $96,600 | 66 | 36 | 0 | 6 | 11 |
| All three | $115,000 | 66 | 42 | 19 | 0 | 1 |

Adding the lumber service increases timber deliveries by 30 without changing the timber train. Adding furniture service allows another six lumber deliveries. The final link leaves the workshop nearly empty. These are endpoint snapshots. Local consumption and goods in transit also matter when reconciling stock.

## Implications for the next build

1. Show players whether a route loses potential traffic to an empty platform, a full warehouse, slow travel or a lack of orders. A fleet upgrade quote should use observed occupancy.
2. Keep the price paid per unit visible alongside receipts per month. A fare increase can conceal stagnant traffic.
3. Compare the same route before and after operating expenses. Report the month in which cumulative cash from the upgrade overtakes the cheaper service, or report that it never did within the trial.
4. Repeat with low demand, longer distances and a second buyer before tuning global constants. These runs cover one corridor. They establish a baseline for future comparisons.

For a change to the simulation, record the revision, scenario, starting funds, train configuration, interval and any unusual initial conditions. Preserve this baseline for comparison. If costs are introduced, update the script's reconciliation check to include them.
