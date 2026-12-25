# Save compatibility

[Handbook](README.md) · Version 4

## Finding the correct railway

[App.vue](../src/App.vue) reads browser local storage for the current origin. The scheme, host and port all matter. A different port, browser profile or device can show an empty game. Check the scenario selector and origin first. A confirmed New game replaces the selected scenario's active save. Avoid resetting while investigating lost progress.

| Lookup order | Key | Reader | Result |
| --- | --- | --- | --- |
| 1 | `iron-valley:4` or `cedar-bend:4` | restore | Current snapshot |
| 2 | Same scenario with suffix `:3` | restore | Adds passenger office and per-train direction totals if absent |
| 3 | `iron-valley:2` | migrate | Reconstructs markets and classifies older trains |
| 4 | `iron-valley:1` | upgrade then migrate | Rebuilds fixed routes using legacy line IDs |

Steps 3 and 4 apply only to Iron Valley. Lookup falls back when the newer key is absent. A parse or validation failure blocks normal writes to protect existing data. The app displays a fresh state and a warning in that case. Choosing New game first copies the unreadable current save to a key ending in `:backup-` and a timestamp. If the copy fails, nothing is replaced. Do not interpret that screen as proof that the storage key was deleted. Save failures during play can also mean storage is unavailable. There is no cloud backup or in-game import screen.

The UI attempts writes after purchases, about every two seconds, on page hide and before switching scenarios. Conversion writes the current key. Earlier keys can remain as older snapshots. Running two tabs on the same scenario can overwrite the other tab's progress.

## Snapshot fields

| JSON path | Meaning | Coupling |
| --- | --- | --- |
| `scenarioId` | Map identity | Missing IDs default to Iron Valley. A different ID is rejected |
| `cash`, `earned`, `loads` | Treasury, lifetime freight and mail receipts, delivered carloads | Passenger fares affect cash but have their own totals |
| `time` | Elapsed simulation seconds including fractions | Whole seconds drive deliveries and replenishment |
| `stations[i]` | Tile index or −1 for unbuilt | Index i follows scenario town order |
| `track[]` | Pairs of neighboring tile indexes | Width determines how all tile indexes decode |
| `markets[i]` | Stock, orders and lifetime delivered counts keyed by commodity | New commodities need defaults in every ledger |
| `passengers.waiting[a][b]` | People at a bound for b | Square matrix in town order, zero diagonal, range 0–120 |
| `passengers.riders`, `passengers.fares` | Completed journeys and passenger receipts | Excludes people still aboard |
| `trains[]` | Array of services in departure priority order | Sorting the saved array can change who gets scarce stock |

Each train stores endpoints `a` and `b`, its tile `path`, engine index, traffic label `cargo`, car count, `duration` per leg, `elapsed` within the round trip, `loaded`, quoted unit `pay`, completed `trips`, `revenue` and `ridersByLeg`. Loaded means people on a coach service and carloads on other trains. Direction totals are outbound then homebound.

A train with duration eight and elapsed eleven is three seconds into its return. If it carries seven people, they already left the destination queue. The remaining five seconds must credit seven fares once. Rebuilding the train through dispatch would buy it again and board a second group.

## What migrations preserve

- V3 freight saves retain their existing markets, time, money and train progress. Each new directional queue starts at five times its origin's demand up to the cap. The importer does not simulate years of missed boarding. A passenger train without a passenger office is rejected.
- V2 preserves company totals and existing train rates. It creates markets, assigns a single car, clears individual trip and revenue histories and attempts to load outward trains. Unsupported production chains can fall back to mail. This can restart progress measured by paid trips.
- V1 maps the seven historical line IDs to endpoints and rates, then applies the V2 path. The mapping is private to the [upgrade function](../src/sim.ts). Reordering towns would break it.

Validation checks many bounds, dimensions and path endpoints. It requires a known engine, a payment of zero or more and a train path that follows built track. It does not reconcile every receipt. Do not treat restore as a complete validator for arbitrary user uploads.

## Before changing the schema

1. Freeze a small fixture with a partially loaded train, a return coach, an idle train, an unbuilt town and a custom depot. Record the old scenario width and the exact town and engine order.
2. Convert indexes to stable IDs using the source version's lists. Decode tile coordinates using the old width before moving them. Reject unknown mappings with an actionable message.
3. Preserve money, queues, in-flight reservations, prices and train direction. Keep the source snapshot untouched until a converted copy passes validation and can be read back.
4. Advance the original and converted simulations through the next arrival. Compare cash, stock, orders, passengers and objectives. Explain any intended difference.
5. Test malformed JSON, a wrong scenario, storage failure, and reloading the converted copy twice. A conversion must never replay historical revenue or charge for an existing engine.

Relevant tests cover [fixed lines](../test/sim.mjs), [legacy mail](../test/markets.mjs), [scenario isolation](../test/scenarios.mjs) and [mid-trip boarding](../test/passengers.mjs).

## Frozen examples

Run `node --test test/save-fixtures.mjs` to check the [two saved railways](../test/save-fixtures.mjs). Both were generated with the simulation and contain no personal browser data. Keep these inputs frozen when adding new versions. Add a new example for each schema generation.

### An incoming timber train

[iron-valley-v3.json](../test/fixtures/iron-valley-v3.json) came from the [freight-only source](https://github.com/keiserjb/iron-valley/tree/6082b2222359749aa2cb08effd9ad650a27becac). The scenario starts with a depot at tile (4, 3) and a centered Mill Creek depot. Dispatch a two-car Sparrow carrying timber east and a one-car Red Swift carrying mail back. Advance 6.5 seconds and serialize. The mail train has already paid for its first load. Timber is still aboard.

| Second | Cash | Freight and mail receipts | Delivered loads | Lumber at Mill Creek | Timber trips | Mail trips |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 6.5 | $12,120 | $1,420 | 1 | 0 | 0 | 1 |
| 8 | $19,120 | $8,420 | 3 | 2 | 1 | 1 |
| 70 | $48,640 | $37,940 | 15 | 6 | 4 | 7 |

The original freight simulator and the version 4 importer produced these same results. The newer map exposes the nearby farm on this station's service menu. Its additional inventory and passenger activity are outside the comparison.

### A coach coming home

[cedar-bend-v4.json](../test/fixtures/cedar-bend-v4.json) came from the [version 4 simulation](https://github.com/keiserjb/iron-valley/tree/d351cee007160ae4ff04ebb529a665ad5f579d10). Build centered Greenbank to Alder Mill. Dispatch a two-coach Sparrow and a one-car timber Sparrow, both from Greenbank. Advance 12.25 seconds. The coach has carried 25 people and is bringing 24 more home at $71 each.

| Second | Cash | Freight receipts | Fares | Riders delivered | People aboard |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 12.25 | $38,075 | $3,500 | $1,775 | 25 | 24 |
| 18 | $39,779 | $3,500 | $3,479 | 49 | 15 |
| 72 | $59,530 | $17,500 | $9,230 | 130 | 15 |

At second 18 the treasury increases by $1,704 for the 24 people already on board. The 15 new passengers will pay later. At second 72 the railway serves two towns and still owes all ten furniture loads.
