# Named trains and series notes, 2026-12-26

## Current behavior

- A loaded trip that beats the railroad's record by a tenth earns its train a name. Riders pay a named train a quarter more. See [the guide](../docs/operations.md#named-trains).
- `timeTrip` and `nameTrain` are in `src/sim/trains.ts`. The state has `record`, and a train has `name`, `nameable` and `left`. The save format is 35.
- The offer is a notice under the map and a form on the train's page. Names show in the train list, which can search them, on the station page and in the efficiency report.

## Direction

[The series notes](../docs/series.md) hold what the owner supplied about every version of the series, and the direction we agreed on: features, engines and maps from any version, in the spirit of the original, with the look the game has now. `AGENTS.md` says the same.

## Checked

- `npm test` passes with three new tests in `test/names.mjs`. The build passes.
- In a browser: the notice, the form, and the name on the train's page and in the list.
- Not checked: how often records fall on a large map, and what the bonus does to a long career.

## Next

- Restaurants and hotels, then the order in the series notes.
