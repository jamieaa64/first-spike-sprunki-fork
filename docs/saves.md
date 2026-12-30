# Saves

[Handbook](README.md) · Version 59

## Finding the correct railway

[keeping.ts](../src/screens/keeping.ts) keeps one save for each scenario in browser local storage, under its ID and `:save`, such as `eastern-usa:save`. The scheme, host and port all matter. A different port, browser profile or device can show an empty game. Check the scenario selector and origin first. A confirmed New game replaces the selected scenario's save. Avoid resetting while investigating lost progress.

The game writes after purchases, about every two seconds, on page hide and before switching scenarios.

**Two tabs.** A map can be played in one tab at a time. A tab that opens a map says so on a `BroadcastChannel`, and any other tab with that map stops its clock, saves nothing more and shows **Play here instead**, which reloads it from the save. The tab that stops can lose what happened since its last save, two seconds at most. A page brought back by the Back button reloads too, since its railway may be out of date.

**Room.** At the first click on a railway with track the game asks the browser to keep its data when space runs short (`navigator.storage.persist`). A browser may refuse, and some ask the player. It does not stop anybody from clearing the data.

## Files

**Save to file** in the menu downloads the railway as JSON. **Load from file** opens one, on any device, and goes to its map. Under **Save to file** the menu tells how far this railway had come at its last file, or that it has none. It is kept under the map's ID and `:filed`, and cannot tell whether the browser finished the download. [files.ts](../src/saving/files.ts) reads it through the same `restore` as a stored save, so a file from another version, for another map or with damage is refused and nothing changes. Loading asks before it replaces a railway that is under way, or a stored save that cannot be read. The railway it replaces is kept as an [earlier copy](#earlier-copies). Files above 20 MB are refused.

## Another device

**Current behavior.** **Continue on another device** in the menu gives a code of eight letters and digits, and a picture of it for a camera. The other device looks the code up, tells what is there, and opens it after the player agrees. A railway already under way on that map is kept as an [earlier copy](#earlier-copies). The two railways are separate from then on, so the device that sent it says so until the player brings it back or chooses **Go on here**. That note is under the map's ID and `:carried`.

[carry.ts](../src/saving/carry.ts) packs the railway with gzip and [api/carry.js](../api/carry.js) keeps it. That file runs on Vercel only, with a private Blob store connected to the project, so in `npm run dev` or on another host the page says that the service cannot be reached.

- A code works for 15 minutes. Opening the railway deletes it. One that nobody opens is deleted by the store within two days, since a day is its shortest term.
- The code is the only key, so whoever has it can open the railway. There are 30 to the eighth power of them, about 656 billion.
- The service takes at most 4 MB, packed, from the game's own page, and does not look inside. The page reads what arrives through the same `restore` as a file. See [validation](#validation) for what that does not cover.
- On the free plan the store allows 2,000 railways a month at most. Past that it stops for 30 days, without a charge, and files still work.

## Earlier copies

**Earlier copies** in the menu lists railways that can be brought back. [copies.ts](../src/saving/copies.ts) keeps them in the browser's database, `first-spike` in IndexedDB, since local storage is too small for many.

| Copy | When | Kept for each map |
| --- | --- | ---: |
| Year | As each year of the game begins, once there is track | 5 |
| Replaced | Before **New game**, **Load from file**, another device's railway or an earlier copy takes the place of a railway under way | 3 |

Older ones make room for newer ones. The two kinds are counted apart, so a new game does not push out the last copies of the railway before it. When a copy cannot be written, the game asks before it replaces anything. A copy goes through the same `restore` as a save, so one from another version is refused. Copies are in the same browser as the save: clearing its data removes both, and only a file is safe from that.

## One format

[restore](../src/sim/saves.ts) reads the current format only. The version number goes up whenever the format changes, without a converter, so a save from before the change no longer loads. Nobody has played the game yet. Converters can be added when the game has players.

## A save that cannot be read

This covers another version, another scenario, damaged JSON and a failed check. The game shows a fresh railway and says that the saved railway could not be read. The stored save is not changed and autosave stays off. Choosing **New game** first copies it to a key ending in `:backup-` and the time, then replaces it. If the copy fails, nothing is replaced.

## Validation

Restore checks the version and scenario, town order, books, efficiency figures, finite and whole numbers, stations, track, rivals, finance fields, balance sheets, trains, routes and loads. A train's engine must be known and its path must follow built track. Books must each close at the next one's opening cash, and the last at `cash`. It does not reconcile every receipt. A file or code is opened only in the browser of the player who picked it, and the page shows its text as text. Restore is not a complete validator, so do not rely on it for files that reach other players.

## Snapshot fields

| JSON path | Meaning | Coupling |
| --- | --- | --- |
| `version` | Save format, 59 | Any other value is rejected |
| `scenarioId` | Map identity | A different or missing ID is rejected |
| `start` | The year the game began in | Must be the year the map was opened for. The app reads it from the save before it opens the map |
| `name` | The railroad's name | Text of up to 48 characters. Empty until two places have a station or the player picks one |
| `towns[]` | IDs of the towns, then of the farms, camps and mines, in the order used by stations, markets, queues and train stops | Must match the scenario. A list in another order is rejected |
| `outposts[]` | Names of the stations away from every town, farm, camp and mine | They follow the towns in every list that has one entry for each town, except `people` and a rival's `stations`. A lost station keeps its entry with −1 in `stations`, and the next one reuses it |
| `calendar` | Opening year, seconds per month and the second on which the calendar starts | Each save keeps the pace it started with |
| `books[]` | One book per month: opening cash and the net amount for each account | Each book must close at the next one's opening cash, and the last at `cash` |
| `sheets[]` | One balance sheet for each finished fiscal period: `track`, `facilities`, `trains`, `industries`, `treasury`, `stock` and `bonds`, in dollars. Cash comes from the books | One for every 24 finished months. Asset and bond values are nonnegative whole dollars. The sheet also stores a finite, nonnegative `sharePrice` before the meeting |
| `work` | Efficiency figures for the open fiscal period and the one before it: carloads `carried` and `lost`, and cars times squares `run` and `loaded` | Finite and nonnegative. `loaded` is never above `run` |
| `people[]` | The size of each town, which sets its riders and mail | 0 for farms, camps and mines, and at most 20 |
| `population` | The people of each town: `now`, the `most` there ever were, the squares it gained `ahead` of its history, a `census` of all from the first year and every fifth after, and which is the `largest` | Whole and nonnegative, one for each town. The census has a row for every five years played |
| `sites[]` | The industries on the map: tile `p`, `kind`, and what the player `paid` for it | One for each tile, on dry land. The list is replaced when it changes, never edited |
| `active` | The last town to receive a load this year, or null | Cleared each January |
| `lively` | Whether each town had a paid delivery this year | One entry for each town |
| `seed` | State of the random generator for priority requests | Saved so that a reload cannot change what happens next. A new game in the app starts with a random seed |
| `joined` | Whether the bonus for joining the two sides of the map has been paid | Boolean, and false on a map without that bonus |
| `priority` | The open request or null: pay class `kind`, `from`, `to`, `since` second and `stocked[i]` for each pickup station | The origin is stocked and the destination is not |
| `lastFee` | What the last request paid, or 0 if it was withdrawn or none has ended | Drives the message when a request closes |
| `nextTrain` | ID for the next train bought | Always above every train ID |
| `record` | The fastest trip so far, in squares a second between two stops, or 0 | Finite and nonnegative |
| `opened[i]` | Month the station opened, counted like the books. −1 counts as long established, null without a station | Decides the double rate |
| `reach[i]` | Tiles the station reaches: 1, 2 or 3, and 0 without a station | Sets catchment, upkeep and passenger numbers |
| `claims[]` | Each time a station was built or enlarged, in order: its place in the list and its reach then | The first to take in a square has it. A station's last claim must match its `reach`. Claims of a lost station are removed |
| `engineShops[i]` | Whether the station has an engine shop | Only true where a station exists |
| `shops[i]` | Whether the station has a maintenance shop | Only true where a station exists |
| `restaurants[i]`, `hotels[i]` | Whether the station has one | Only true where a station exists |
| `served[i]` | Whether the town has had a paid delivery | Outlives the trains that made it |
| `cash`, `earned`, `loads` | Treasury, which can be negative, lifetime freight and mail receipts, delivered carloads | Passenger fares affect cash but have their own totals |
| `time` | Elapsed simulation seconds including fractions | Whole seconds drive deliveries and replenishment |
| `stations[i]` | Tile index or −1 for unbuilt | Index i follows `towns[]` |
| `stationOwners[i]` | Company that owns the station, or null | Only `player` exists today |
| `track[]` | Two neighboring tile indexes, the owner, whether it has two tracks, then what carries it: `trestle`, `girder`, `masonry` or `tunnel`, or null on open land | Width determines how all tile indexes decode |
| `washout` | Tile pairs of the washed out bridge, or null | Always on built track over the river |
| `towers[]` | Tiles with a signal tower | On track, never on a station |
| `dispatcher` | Whether signals hold trains | A new game starts with it off |
| `competition` | `off`, `friendly` or `cutthroat` | Fixed for the game |
| `rivals[]` | Company `id`, `name`, `president`, `cash`, `stations[i]` tile or −1, `routes` of two town indexes and track `edges`, the rate of each of its `bonds`, the month it was `founded` and the `holders` of its shares, as for the player | One station per town across rivals is assumed |
| `feuds[]` | The `town` two rivals fight over, their ids in `sides`, meetings so far in `periods` and carloads for each in `service` | Two rivals share a town only here, at one station tile |
| `wars[i]` | Null, or the rival `id`, council meetings so far in `periods` and carloads for the player and rival in `service` | Present exactly where both have a station |
| `overrides[]` | Signal tile, the neighbor it guards the way to, then `hold` or `proceed` | At a station or tower, along built track, one for each direction |
| `queues[]` | Signal tile, the neighbor it guards the way to, then the seconds trains waited there this year and last | Emptied when track, a second track or a tower is built or lost |
| `climate` | Economy from 0, Panic, to 4, Boom | Sets bond rates, track prices, supply and rival income |
| `bonds[]`, `bankruptcies`, `receivership` | Rate of each $500,000 bond, past bankruptcies and whether track laying is stopped | |
| `shares` | Own `total`, `treasury` and `price` | Counts are multiples of 100 |
| `holders` | Stockholders' `average` price and `anger` | Anger can be negative |
| `offer` | Null, or `town` and `price` of an offer to buy new shares | The town must have a station |
| `ending` | Null, `dismissed`, `takeover` or `retired` | Once set, time no longer advances |
| `level` | `branch`, `main`, `trunk` or `continental` | Fixed for the game |
| `years` | Length of the career | At least the level's. A running game has served fewer |
| `complex` | Whether stations buy only what is needed there | True or false |
| `points`, `unsignalled` | Difficulty points for the years served, and whether signals were off at any time this year | No more than 20 points for each year served |
| Rival `given`, `moved` | Money the player gave it and has not taken back, and whether any moved since the last meeting | `given` is a whole number, 0 or more |
| Rival `revenue`, `bonds`, `shares`, `held`, `stake` | Receipts since the last meeting, its bonds, its stock, the shares the player holds and the player's shares it holds | `held` plus treasury cannot pass the total, nor can all stakes plus the player's treasury |
| `news` | Null, or `second` and `text` of the latest event, and its `stories` if any, each with a `desk` and `text` for the newspapers | Drives the on-screen message |
| `papers[]` | Up to 11 earlier reports in the form of `news` | Newest first |
| `markets[i]` | Stock, orders and lifetime delivered counts keyed by commodity | New commodities need defaults in every ledger |
| `passengers.waiting[i]` | People waiting at a town for any train | Range 0–240 |
| `passengers.riders`, `passengers.fares` | Completed journeys and passenger receipts | Excludes people still aboard |
| `trains[]` | Array of services in departure priority order | Sorting the saved array can change who gets scarce stock |
| `trains[].name`, `nameable`, `left` | The name or an empty text, whether a record has earned a name not yet given, and the second it last left a stop | At most 24 characters. `left` is never after `time` |
| `trains[].sent` | The town index of a station the train was sent to out of turn, or −1 | A town with a station. A moving train that was sent has a path that ends there |

Each train stores the following.

| Field | Meaning |
| --- | --- |
| `id`, `owner`, `engine`, `bought` | Identity, engine ID and month of purchase, counted like the books |
| `stops[]` | Two to four entries of `town` index, `cars` list of traffic names and `wait`: `none`, `any` or `full` |
| `at`, `moving` | The stop the train is at or last left. After a route change −1 means a station not on the list, and −2 the way to one |
| `type`, `via` | `local`, `through`, `express` or `limited`, and the town index of the one it is at or last left since the stop in `at`, or −1 |
| `path[]`, `elapsed`, `duration` | Tiles of the current leg and progress along it in seconds. A waiting train keeps the leg that brought it |
| `cars[]` | Cargo and `load`, which is null or `from`, `to`, `amount` and `since`, the second of pickup. |
| `step` | Where `last` is on the train's path, because a path can pass a square twice to turn around | While the train moves, the path has `last` there |
| `last`, `held` | The station or tower tile a moving train last passed or stopped at, and the second it began waiting there. `held` is null while it runs | A running train must be between `last` and the next signal |
| `forced` | Whether a running train entered its block on a Proceed signal | Always false for one that waits |
| `aside` | Whether the train has pulled over for one of a higher class | Only for a running train while signals are off |
| `broken` | Seconds until a broken engine runs again, or 0 | At most 10, and only for a running train |
| `paused` | The player's order to stop at the next signal | |
| `serviced` | Month the train last passed a shop, counted like the books, or −1 | Cuts upkeep within the same fiscal period |
| `priority` | Whether the train is carrying the priority shipment | Only true while a request is open |
| `upkeep` | Actual monthly train upkeep billed this year and last, two nonnegative integers |
| `waits` | Seconds spent waiting for other trains this year and last | |
| `run`, `loaded` | Squares run by all of the cars together this year and last, and the part of that with a load | |
| `revenue`, `trips`, `receipts` | Lifetime receipts, paid arrivals, and receipts for this year and last |

A load's `amount` counts riders in a coach and is one carload otherwise. Riders aboard have already left the queue. Arrival must credit them once. Rebuilding the train through dispatch would buy it again and board a second group. Restore checks each route against what its stations supply and buy, so changing an industry can invalidate a save.

## Before changing the format

1. Raise `version` in [state.ts](../src/sim/state.ts).
2. Add each new field to the checks in `restore`, and to the tables above.
3. Test that a running game reloads unchanged, partway through a trip, and that another version is rejected.


## Exporting a train run

In a train's details, **Export route** downloads a snapshot of the current run to the next call, or the next run if the train is standing. The file contains station and train labels, local track geometry, ground on either side and the train's place on the run. A square is 100 metres and a height step is one metre. Bridges use endpoint elevations. Ferry runs are unavailable. The file cannot restore a company. Use **Save to file** for that.

Last updated: 2026-12-30 by Codex
