# Handoff: large map, arrivals, two-year card, history and resources

The owner chose 1 to 5 of the [recognition study](../docs/recognition-study.md), with the large map as a choice and not the only layout. Four subagents built them side by side, and the main session joined and checked them.

## Built

1. **Large map** switch, off at first: `src/large.ts`, `src/large.css`, `src/Notices.vue`. New game choices are now only on the menu's New railroad page.
2. **Arrival notices**: `src/Arrivals.vue`, `src/arrivals.ts`. Fast, slow or off, in the news under the map.
3. **Two-year card**: `src/PeriodCard.vue`, `src/periodcard.ts`. The clock reports both through an optional listener of `tick`, and nothing of it is saved.
4. **Achievements and history**: `src/sim/achievements.ts`, `src/sim/history.ts`, `src/Achievements.vue`, `src/History.vue`. Both fields are optional in a save, and an older railway starts them when it is opened.
5. **Resources** switch: `src/wares.ts`, `src/resource-marks.ts`, `src/cargo-icons.ts`, `src/ResourceLegend.vue`.

## Known limits

- The replay compares the network once a year, so track laid and removed within one year does not show.
- Where the map is crowded, some resource marks are left out. On a phone few fit on a whole continent.
- Notices over the large map hide while a scene plays.
- Not seen in a browser: the achievements for a rate war, a railroad taken over, both coasts joined and best receipts; touch gestures on the large map; the priority and stuck-train notices over it.

## Next, as agreed

- A hall of fame kept in the browser: five best retirements with a typed name.
- Not decided: keys, right click to center, a search over the map, job offers, pictures of presidents and posts.
