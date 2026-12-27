# Handoff: stations

The owner approved all five proposals of the [station study](../docs/station-study.md), in its order, each published by itself.

## Built

1. What a station buys and makes, in the planner and at the top of its page: `src/Trade.vue`.
2. Works in the middle of a town get a small building beside the marker, `beside()` in `src/map.ts`. `src/Chain.vue` lists the three nearest places for each step.
3. The station list sorts by one cargo or by waste. `depots()` in `src/roster.ts` works out the waste. Two loads of freight in a year count as trouble; a test railway of seven stations then flagged one. Both lists keep their order and search.
4. The station page has previous and next, the keys **[** and **]**, every train that calls and the share of service in a rate war. It uses `src/TrainStrip.vue` a second time.
5. **Loads** draws what waits on the map, off at first: `pilesAt()` in `src/map.ts`.

## Next

- The owner and a second player try it, and say whether two wasted loads is the right mark.
- On the whole map the boxes can crowd out a neighbor's name, such as Philadelphia beside New York.
- The rate war line on the station page was not seen in a browser.
