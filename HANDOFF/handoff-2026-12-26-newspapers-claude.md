# Newspapers, shares and bonds

2026-12-26, Claude.

## Done

- Small newspapers land on the map when something happens. See [the guide](../docs/operations.md#newspapers). `src/press.ts` sorts and words them, `src/Newspaper.vue` draws them.
- Every report in the simulation now names its desk: trade, rivals, local, world, or notes for what is never printed. The save version stays 44, since news without a desk still opens.
- Shares and bonds moved from Books to a tab of their own, and the economy and share price stand at the top of the screen.
- South America is published with its own engines. News dated December now appears on every map.

## Next

- The owner approved a new supply of cargo on all maps: carloads per year shown for every station, far less freight, mail and riders, one yearly supply of riders for each town, waiting cargo that wastes away, stores that prevent it, and higher pay for each carload. The manual gives a coal mine about two carloads a year (M 57 to 59) and lists the stores (M 61 to 62). Ours makes about 48.
- India is being researched. Show the owner the recommendations before building.
