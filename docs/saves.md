# Save compatibility

[Handbook](README.md) · Version 13

## Finding the correct railway

[App.vue](../src/App.vue) reads browser local storage for the current origin. The scheme, host and port all matter. A different port, browser profile or device can show an empty game. Check the scenario selector and origin first. A confirmed New game replaces the selected scenario's active save. Avoid resetting while investigating lost progress.

| Lookup order | Key | Reader | Result |
| --- | --- | --- | --- |
| 1 | `iron-valley:13` or `cedar-bend:13` | restore | Current snapshot |
| 2 | Same scenario with suffix `:12` | restore | Adds bonds and stock, with no debt |
| 3 | Same scenario with suffix `:11` | restore | Adds rivals, switched off |
| 4 | Same scenario with suffix `:10` | restore | Adds signals, switched off |
| 5 | Same scenario with suffix `:9` | restore | Adds station sizes and engine shops |
| 6 | Same scenario with suffix `:8` | restore | Adds priority shipments |
| 7 | Same scenario with suffix `:7` | restore | Adds shops and station opening months |
| 8 | Same scenario with suffix `:6` | restore | Divides money by ten and gives trains stops |
| 9 | Same scenario with suffix `:5` | restore | Adds running costs, engine ages and served towns |
| 10 | Same scenario with suffix `:4` | restore | Adds IDs, owners, a calendar and an opening balance |
| 11 | Same scenario with suffix `:3` | restore | As above, and adds a passenger office if absent |
| 12 | `iron-valley:2` | migrate | Reconstructs markets and classifies older trains |
| 13 | `iron-valley:1` | upgrade then migrate | Rebuilds fixed routes using legacy line IDs |

Each older version also passes through every later step. The readers are in [legacy.ts](../src/legacy.ts). Steps 12 and 13 apply only to Iron Valley. Lookup falls back when the newer key is absent. A parse or validation failure blocks normal writes to protect existing data. The app displays a fresh state and a warning in that case. Choosing New game first copies the unreadable current save to a key ending in `:backup-` and a timestamp. If the copy fails, nothing is replaced. Do not interpret that screen as proof that the storage key was deleted. Save failures during play can also mean storage is unavailable. There is no cloud backup or in-game import screen.

The UI attempts writes after purchases, about every two seconds, on page hide and before switching scenarios. Conversion writes the current key. Earlier keys can remain as older snapshots. Running two tabs on the same scenario can overwrite the other tab's progress.

## Snapshot fields

| JSON path | Meaning | Coupling |
| --- | --- | --- |
| `version` | Save format, 13 | Absent before version 5. Versions 5 to 12 are converted. Any other value is rejected |
| `scenarioId` | Map identity | Missing IDs default to Iron Valley. A different ID is rejected |
| `towns[]` | Town IDs in the order used by stations, markets, queues and train stops | Must match the scenario. If towns are ever reordered, this list says how to convert a save |
| `calendar` | Opening year, seconds per month and the second on which the calendar starts | Each save keeps the pace it started with |
| `books[]` | One book per month: opening cash and the net amount for each account, now with `bonds` and `shares` | Each book must close at the next one's opening cash, and the last at `cash` |
| `seed` | State of the random generator for priority requests | Saved so that a reload cannot change what happens next. A new game in the app starts with a random seed |
| `priority` | The open request or null: pay class `kind`, `from`, `to`, `since` second and `stocked[i]` for each pickup station | The origin is stocked and the destination is not |
| `lastFee` | What the last request paid, or 0 if it was withdrawn or none has ended | Drives the message when a request closes |
| `nextTrain` | ID for the next train bought | Always above every train ID |
| `opened[i]` | Month the station opened, counted like the books. −1 if its age is unknown, null without a station | Decides the double rate |
| `reach[i]` | Tiles the station reaches: 1, 2 or 3, and 0 without a station | Sets catchment, upkeep and passenger numbers |
| `engineShops[i]` | Whether the station has an engine shop | Only true where a station exists |
| `shops[i]` | Whether the station has a maintenance shop | Only true where a station exists |
| `served[i]` | Whether the town has had a paid delivery | Outlives the trains that made it |
| `cash`, `earned`, `loads` | Treasury, which can be negative, lifetime freight and mail receipts, delivered carloads | Passenger fares affect cash but have their own totals |
| `time` | Elapsed simulation seconds including fractions | Whole seconds drive deliveries and replenishment |
| `stations[i]` | Tile index or −1 for unbuilt | Index i follows scenario town order |
| `stationOwners[i]` | Company that owns the station, or null | Only `player` exists today |
| `track[]` | Two neighboring tile indexes, the owner, then whether it has two tracks | Width determines how all tile indexes decode |
| `towers[]` | Tiles with a signal tower | On track, never on a station |
| `dispatcher` | Whether signals hold trains | Off in converted saves |
| `competition` | `off`, `friendly` or `cutthroat` | Fixed for the game. Off in converted saves |
| `rivals[]` | Company `id`, `name`, `president`, `cash`, `stations[i]` tile or −1, and `routes` of two town indexes and track `edges` | One station per town across rivals is assumed |
| `wars[i]` | Null, or the rival `id`, council meetings so far in `periods` and carloads for the player and rival in `service` | Present exactly where both have a station |
| `climate` | Economy from 0, Panic, to 4, Boom | Sets bond rates |
| `bonds[]`, `bankruptcies`, `receivership` | Rate of each $4,000 bond, past bankruptcies and whether track laying is stopped | |
| `shares` | Own `total`, `treasury` and `price` | Counts are multiples of 100 |
| `holders` | Stockholders' `average` price and `anger` | Anger can be negative |
| `offer` | Null, or `town` and `price` of an offer to buy new shares | The town must have a station |
| `dismissed` | Whether the president was replaced | Time no longer advances |
| Rival `revenue`, `bonds`, `shares`, `held` | Receipts since the last meeting, its bonds, its stock and the shares the player holds | `held` plus treasury cannot pass the total |
| `news` | Null, or `second` and `text` of the latest rival, council, economy or stockholder event | Drives the on-screen message |
| `markets[i]` | Stock, orders and lifetime delivered counts keyed by commodity | New commodities need defaults in every ledger |
| `passengers.waiting[a][b]` | People at a bound for b | Square matrix in town order, zero diagonal, range 0–120 |
| `passengers.riders`, `passengers.fares` | Completed journeys and passenger receipts | Excludes people still aboard |
| `trains[]` | Array of services in departure priority order | Sorting the saved array can change who gets scarce stock |

Each train stores the following.

| Field | Meaning |
| --- | --- |
| `id`, `owner`, `engine`, `bought` | Identity, engine ID and month of purchase, counted like the books |
| `stops[]` | Two to four entries of `town` index, `cars` list of traffic names and `wait`: `none`, `any` or `full` |
| `at`, `moving` | The stop the train is at or last left. After a route change −1 means a station not on the list, and −2 the way to one |
| `path[]`, `elapsed`, `duration` | Tiles of the current leg and progress along it in seconds. A waiting train keeps the leg that brought it |
| `cars[]` | Cargo and `load`, which is null or `from`, `to`, `amount` and `since`, the second of pickup. Loads from older saves also have `pay` |
| `last`, `held` | The station or tower tile a moving train last passed or stopped at, and the second it began waiting there. `held` is null while it runs | A running train must be between `last` and the next signal |
| `paused` | The player's order to stop at the next signal | |
| `serviced` | Month the train last passed a shop, counted like the books, or −1 | Cuts upkeep within the same fiscal period |
| `priority` | Whether the train is carrying the priority shipment | Only true while a request is open |
| `revenue`, `trips`, `receipts` | Lifetime receipts, paid arrivals, and receipts for this year and last |

A load's `amount` counts riders in a coach and is one carload otherwise. Riders aboard have already left the queue. Arrival must credit them once. Rebuilding the train through dispatch would buy it again and board a second group. Restore checks each route against what its stations supply and buy, so changing an industry can invalidate a save.

## What migrations preserve

- V12 keeps everything. Times are normal and there are no bonds, for the player or a rival. The player's treasury holds 500 of 1,000 shares, priced from net worth, so the stockholders cannot replace the president. Rivals get 1,000 shares.
- V11 keeps everything. There are no rivals, wars or news, and competition is off.
- V10 keeps everything. All track is single, there are no towers and signals are off. No train is paused or waiting, and each moving train is placed past the stations behind it.
- V9 keeps everything. Every station becomes a depot. Each separate network gets one engine shop, at its first station in town order, and trains passing it are serviced. Depots whose areas overlap stay as they are.
- V8 keeps everything. Each book gains a zero priority account. There is no open request, and the seed is the save's whole seconds plus one.
- V7 keeps everything. Existing stations get an unknown age, so they pay normal rates. There are no shops and no train is serviced. Stations built after conversion pay double as usual.
- V6 keeps trains, loads, stock, queues and time. Money is divided by ten and rounded: cash, books, freight and mail earnings, fares, train revenue and receipts. Rounding differences in a month go to its largest account. Each train gets two stops at its old endpoints. Coach trains list coaches at both and leave at once. Freight and mail trains list cars at the origin only, so they still return empty. Loads aboard keep their agreed rate, also a tenth. Per-direction rider totals are dropped.
- V5 keeps everything. Engines count as new on the day of conversion, and there is no bill for earlier years. Receipts for this year and last start at zero.
- V4 keeps money (before the division by ten), time, stock, queues and trains in motion. Trains are numbered in their saved order, and everything belongs to the player. The calendar starts at the scenario's opening date, whatever the age of the save, with current cash as the opening balance. Earlier receipts are not placed in the books. The version 4 key is left untouched.
- V3 freight saves retain their existing markets, time, money and train progress. Each new directional queue starts at five times its origin's demand up to the cap. The importer does not simulate years of missed boarding. A passenger train without a passenger office is rejected.
- V2 preserves company totals and existing train rates. It creates markets, assigns a single car, clears individual trip and revenue histories and attempts to load outward trains. Unsupported production chains can fall back to mail. This can restart progress measured by paid trips.
- V1 maps the seven historical line IDs to endpoints and rates, then applies the V2 path. The mapping is private to the [upgrade function](../src/sim.ts). Reordering towns would break it.

Validation checks many bounds, dimensions, routes, cars and loads. It requires a known engine, a payment of zero or more and a train path that follows built track. A version 6 save whose books are off by more than rounding is rejected. It does not reconcile every receipt. Do not treat restore as a complete validator for arbitrary user uploads.

## Before changing the schema

1. Freeze a small fixture with a partially loaded train, a multi-stop train, a return coach, an idle train, an unbuilt town and a custom depot. Record the old scenario width and the exact town and engine order.
2. Convert indexes to IDs using the source version's lists. Decode tile coordinates using the old width before moving them. Reject unknown mappings with an actionable message.
3. Preserve money, queues, in-flight reservations, prices and train direction. Keep the source snapshot untouched until a converted copy passes validation and can be read back.
4. Advance the original and converted simulations through the next arrival. Compare cash, stock, orders, passengers and objectives. Explain any intended difference.
5. Test malformed JSON, a wrong scenario, storage failure, and reloading the converted copy twice. A conversion must never replay historical revenue or charge for an existing engine.

Relevant tests cover [fixed lines](../test/sim.mjs), [legacy mail](../test/markets.mjs), [scenario isolation](../test/scenarios.mjs) and [mid-trip boarding](../test/passengers.mjs).

## Frozen examples

Run `node --test test/save-fixtures.mjs test/books.mjs test/costs.mjs` to check the saved railways. [iron-valley-v5.json](../test/fixtures/iron-valley-v5.json) and [iron-valley-v6.json](../test/fixtures/iron-valley-v6.json) have a coach and a mail train running in the thirteenth month. Both are converted on load. [iron-valley-v7.json](../test/fixtures/iron-valley-v7.json) has four trains, one of them mixed on three stops, and is converted on load. [iron-valley-v8.json](../test/fixtures/iron-valley-v8.json) has a maintenance shop, a station still paying double and three moving trains, and is converted on load. [iron-valley-v9.json](../test/fixtures/iron-valley-v9.json) has a priority shipment under way and is converted on load. [iron-valley-v10.json](../test/fixtures/iron-valley-v10.json) is a current save with an enlarged station and a train running empty from the engine shop to its first stop, and is converted on load. [iron-valley-v11.json](../test/fixtures/iron-valley-v11.json) is a current save with a tower, a block of double track and two trains waiting at signals, and is converted on load. [iron-valley-v12.json](../test/fixtures/iron-valley-v12.json) is a current save in the middle of a rate war, and is converted on load. [iron-valley-v13.json](../test/fixtures/iron-valley-v13.json) is a current save and must reopen unchanged. The [finance tests](../test/finance.mjs) cover bonds, shares, meetings and control. The [rival tests](../test/rivals.mjs) cover founding, wars and council results. The [signal tests](../test/signals.mjs) cover blocks and waiting. The [priority tests](../test/priority.mjs) cover the request rules. The [cost tests](../test/costs.mjs) and [books tests](../test/books.mjs) check them. The version 3 and 4 examples are described below. All were generated with the simulation and contain no personal browser data. Keep these inputs frozen when adding new versions. Add a new example for each schema generation.

### An incoming timber train

[iron-valley-v3.json](../test/fixtures/iron-valley-v3.json) came from the [freight-only source](https://github.com/keiserjb/iron-valley/tree/6082b2222359749aa2cb08effd9ad650a27becac). The scenario starts with a depot at tile (4, 3) and a centered Mill Creek depot. Dispatch a two-car Sparrow carrying timber east and a one-car Red Swift carrying mail back. Advance 6.5 seconds and serialize. The mail train has already paid for its first load. Timber is still aboard.

| Second | Cash | Freight and mail receipts | Delivered loads | Lumber at Mill Creek | Timber trips | Mail trips |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 6.5 | $1,212 | $142 | 1 | 0 | 0 | 1 |
| 8 | $1,912 | $842 | 3 | 2 | 1 | 1 |
| 70 | $5,390 | $4,476 | 17 | 8 | 5 | 7 |

Loads already aboard settle at their saved rate, a tenth of the old figure. Later pickups use the current pay rules, and upkeep is billed from the day of conversion, so cash and later receipts differ from the original release. The freight train now drops its empties for the return, which makes that leg shorter. The newer map exposes the nearby farm on this station's service menu. Its additional inventory and passenger activity are outside the comparison.

### A coach coming home

[cedar-bend-v4.json](../test/fixtures/cedar-bend-v4.json) came from the [version 4 simulation](https://github.com/keiserjb/iron-valley/tree/d351cee007160ae4ff04ebb529a665ad5f579d10). Build centered Greenbank to Alder Mill. Dispatch a two-coach Sparrow and a one-car timber Sparrow, both from Greenbank. Advance 12.25 seconds. The coach has carried 25 people and is bringing 24 more home at $7.10 each.

| Second | Cash | Freight receipts | Fares | Riders delivered | People aboard |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 12.25 | $3,808 | $350 | $178 | 25 | 24 |
| 18 | $3,959 | $350 | $348 | 49 | 15 |
| 72 | $5,457 | $1,370 | $969 | 130 | 15 |

By second 18 the 24 people already on board have paid $170, and one month's upkeep has cost $19. The 15 new passengers will pay later. At second 72 the railway serves two towns and still owes all ten furniture loads.
