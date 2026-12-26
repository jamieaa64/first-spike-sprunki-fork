# Engine power on hills, 2026-12-26

## Current behavior

- What a climb costs now depends on the engine and the number of cars. `strain` in `src/engines.ts` multiplies the loss from `climb`. It comes from `drag`, the figure that already set how much each extra car slows an engine, so there is no new figure to balance. An American with three cars loses what every train lost before.
- A train's place on its leg depends on its own strain. `covered` takes the train, not its path.
- Every train still takes the quickest way for an ordinary train. A strong engine does not choose the hill by itself where a way around exists.
- The locomotive guide has a choice of level track or a climb of 1, 2 or 3%.

- From 1.5% up, a planned line gets a warning on the Build tab and in the bar under the map, and `steep` from the survey marks the pieces in red with their grade. Nothing has to be confirmed.

## Checked

- `npm test`: 351 pass. The build passes, and the guide was looked at in a browser.
