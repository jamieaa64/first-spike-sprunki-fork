# Handoff: trains stand longer at each stop

The owner asked for longer stops after the original was timed: an American on nine squares made about 2.1 round trips a year there and 3 in ours.

A train now stands 15 seconds at each stop on its list and 8 at a station where it only calls on the way, plus a second for each car changed. The values are `stopTime` and `callTime` in `src/trains.ts`, used by the trains and by the route quote. The same train now makes 2.2 round trips. This holds on every map. Reasons are in [research](../docs/research.md#standing-at-stations).

On six first lines played for ten years with two trains, cash at the end differed by between 12% less and 5% more than without the wait, because most of these lines carry all that their towns send. A Local still earned more than a Limited from New York to Baltimore with Philadelphia on the way.

All tests, the type check and the build pass. Tests that counted on trains leaving at once were changed to allow for the wait. Nobody has played it yet.

Open: only one line was timed in the original, so 15 seconds may change with more readings.
