# Handoff: a reason to keep growing

The owner found that a railway running Milwaukee, Chicago and Peoria made money with no reason to expand, which was never so in the original. The owner also said that there is still a lot of money flying around, that the race is now overemphasized, that losing money early or at times was common, that a rival had built a bridge from a bridge, and that the mouse wheel was awful.

## Built

| Change | Where |
| --- | --- |
| Stockholders want growth: the average is half old and half new, no division by meetings, no stored goodwill | `src/finance.ts` |
| Each step of a town's size is a real square of the map, and a station takes in the squares in its area: 3 × 3, 5 × 5 or 7 × 7. Land costs more by the square. Two earlier versions with a limit or a share for each station size were dropped | `src/sim/coverage.ts`, `src/supply.ts`, `src/sim/track.ts` |
| Places are called Village, Town, City or Large city. Village and city squares are drawn differently | `src/supply.ts`, `src/Supply.vue`, `src/board.ts`, `src/map.ts` |
| A train can be sent to any station out of turn. Save version 54 | `src/sim/trains.ts`, `test/send.mjs` |
| Small maps have village blocks, and their farms, camps and mines give twice as much, not four times | `src/supply.ts` |
| Rivals open and build far less often, pay for two trains a route, and earn more on small maps | `src/rivals.ts`, `src/sim/rivals.ts` |
| No junction in the middle of a bridge or ferry | `src/sim/track.ts`, `src/sim/rivals.ts` |
| South Africa opens in 1886, with 1870 still a choice | `src/scenarios.ts` |
| The wheel belongs to the part of the page it began over | `src/map.ts` |

The stockholder rule departs from R, at the owner's wish. The reason is in [research](../docs/research.md). The rules are in the [operating guide](../docs/operations.md), and the Handbook and atlas tests were brought up to date.

## Measured

Current policy: success is not measured by the money a script makes. The measure is agreement with what was seen in the original ([play notes](../docs/original-play-notes.md)) and its manual. The figures in the [balance study](../docs/balance.md) are history and are not being refreshed.

## Open

- Town squares are now spread as R spreads them. A town of nine has about six city squares against R's 1.5. See the [research](../docs/research.md).
- The new screens have a page for each subject and all buttons in the header. Some docs may still use older names for them.
- Pay for one load is still higher than what was seen in one line of the original. See the [play notes](../docs/original-play-notes.md).
- Buying half of your own shares still makes you safe from the stockholders for about $355,000.
- Iron Valley has only five towns, so no railway there can go on adding stations.
- The contested town trials in the operating guide were not run again.

## Later the same day

- Cars listed only at a later stop now join the train when it leaves the engine shop, and a car you add stays on all the way round (`firstCars` in `src/trains.ts`, `src/RouteEditor.vue`).
- Towns dealt anew by chance were tried and set aside. Real cities at their real sizes stay.
- The owner played Western USA and said that this version felt the closest to the original so far. Reaching St. Louis from Chicago and Milwaukee took a bond, and friendly rivals took free cities close by.
- Settled by the owner: cars are free, and money stays stable, with no inflation or exchange rates.
- Discussed and not built: big cities that open mostly as village squares, and a gap between friendly rivals and your stations, as R has. A longer game of the original is being played to compare. See the [economy page](../docs/economy.md).
