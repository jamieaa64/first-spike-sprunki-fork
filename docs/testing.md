# Release and playtest guide

[Handbook](README.md) · Current baseline and checks for future changes

## Before a release

Use a disposable browser profile for reset and save tests. Keep personal railways in a separate profile. Record the commit, Node version, browser, viewport, map and save version with each result.

| Command from repository root | What a pass tells us |
| --- | --- |
| `npm ci` | The committed lockfile can install its dependencies in a clean checkout |
| `npm test` | Simulation assertions, generated atlas, opening example and local documentation references pass |
| `npm run build` | TypeScript checks and the Vite production bundle complete |
| `node scripts/compare-services.mjs` | The two scenario experiments execute. Compare actual output with the [recorded baseline](balance.md) |
| `npm run dev` | A local browser session is available for the checks below |

Use Node 24. Run `node --test test/passengers.mjs` for a quick passenger-only check. The production build does not exercise Vue event handlers. Review any bundle warnings separately from functional errors.

### Automated test map

| File | What to inspect when it fails |
| --- | --- |
| [sim.mjs](../test/sim.mjs) | Unaffordable construction, graph reuse, disconnected stops, and delivery timing |
| [markets.mjs](../test/markets.mjs) | Reservation arithmetic, production chains, processing capacity, and time advances |
| [mail.mjs](../test/mail.mjs) | Mail from towns of different sizes, station sizes, mail orders and split time advances |
| [passengers.mjs](../test/passengers.mjs) | Independent queues, payment timing, trip direction, catchment and save continuity |
| [services.mjs](../test/services.mjs) | Multi-stop routes, mixed cars, leaving rules and route changes |
| [stations.mjs](../test/stations.mjs) | New station double rates, station sizes, shops and fiscal period boundaries |
| [finance.mjs](../test/finance.mjs) | Bonds, bankruptcy, share trades, stockholder meetings and control of a rival |
| [rivals.mjs](../test/rivals.mjs) | Founding, expansion, trespass, rate wars and council results |
| [bridges.mjs](../test/bridges.mjs) | Bridge prices, years, upgrades, floods and wrecks |
| [places.mjs](../test/places.mjs) | Stations at farms, camps and mines away from towns |
| [collisions.mjs](../test/collisions.mjs) | Hold and Proceed signals and train collisions |
| [grades.mjs](../test/grades.mjs) | Heights, climbs and the quickest way |
| [career.mjs](../test/career.mjs) | Difficulty levels, the end of a career, early retirement, the score and the posts |
| [growth.mjs](../test/growth.mjs) | Growing towns, and industries that open, close, change or are paid for |
| [report.mjs](../test/report.mjs) | Period totals, stored balance sheets and net worth |
| [removal.mjs](../test/removal.mjs) | Taking up track, and trains that need it |
| [signals.mjs](../test/signals.mjs) | Blocks, waiting, right of way, towers, second track and pausing |
| [priority.mjs](../test/priority.mjs) | Priority requests: pickup, hand-over, fee, withdrawal, rerouting and the saved seed |
| [scenarios.mjs](../test/scenarios.mjs) | Terrain, town placement, survey demand, scenario isolation and Cedar Bend victory |
| [handbook.mjs](../test/handbook.mjs) | Opening quote changes or a stale [atlas](atlas.md) |
| [documentation.mjs](../test/documentation.mjs) | Local file links, simple heading fragments and chapters missing from the handbook index |

An atlas failure can indicate a real change to a route cost. Read the diff after regenerating. Do not blindly approve new numbers. The local link check covers inline links and the heading style in this handbook. It does not visit external references or validate their claims.

## Browser checks

These are repeatable procedures. The table does not imply that every case has already run on every browser.

| ID | Action | Expected observation |
| --- | --- | --- |
| B01 | Pause a fresh Iron Valley game. Select Pine Ridge, then Mill Creek | Preview shows 6 and 4 riders per destination, two stations and $2,840 total |
| B02 | Clear. Tap the tile immediately east of Pine Ridge center, then Mill Creek | Farm and logging camp both appear. Quote falls to $2,690 |
| B03 | Build the eastern line. Open Trains and remove the listed car. Add a coach at both stops | Stop 1 offers timber, grain, mail and coach. A Sparrow coach quotes seven seconds and $20.38 per rider, marked double rate |
| B04 | Buy the train. Choose Edit route and cars in the roster, add a second coach at both stops and confirm | $240 is charged once. The second coach appears from the next station |
| B05 | Resume. Reload on a return trip | Coach still runs, paid journeys persist and the next arrival adds one receipt |
| B06 | Open Markets and schedule timber on the same line | Timber deliveries add lumber at Mill Creek. The passenger ledger stays separate |
| B07 | Pause and compare the account and roster after a wait | No new trips or receipts. A reload starts with the default speed, so pause again if needed |
| B08 | Hide the tab during a trip, then return | No continuous background simulation or full wall-clock catch-up. The browser driver caps one update at one real second before scaling |
| B09 | Switch to fresh Cedar Bend and survey Easton to Westfield | 10 and 3 riders per destination. $5,550 survey. No construction cost until confirmation |
| B10 | Return to Iron Valley | Both previously bought trains are present. Cedar Bend survey points have been discarded |
| B11 | With a disposable save only, cancel New game and then try a confirmed reset | Cancel leaves the railway intact. Confirmation resets only the selected map |
| B12 | Try a narrow touch viewport and a desktop keyboard | Inspect map alignment at the edges, clipped prices, wrapping, focus order and whether controls remain reachable |
| B13 | After the first build, open Markets. Build a maintenance shop at the second station | The first station already has an engine shop and offers no maintenance shop. $400 is charged once. A train on the line is marked serviced after an arrival and shows a quarter of the upkeep |
| B14 | Connect towns and run the clock until a priority request appears | A note above the roster names the fee and cars, the map shows P and D, and the fee falls. A carrying train is marked Priority aboard |
| B15 | Enlarge a station, then add an engine shop there | $1,700 is charged for each. Markets names the new size and the added industries. A new train that stops there first is built there |
| B16 | Run two trains on one line. Open Signals, choose the track, build a tower mid-line | $425 is charged once. The block splits in two, lamps turn red behind a running train and a held train says so in the roster |
| B17 | Choose Pause at next signal for a train, then Resume | It stops at the next station or tower and leaves again after Resume |
| B18 | Start a new game with cutthroat rivals and run past a year with one station built. Open Rivals | A company appears with its towns, cash and colored track. No crossing its track is allowed |
| B19 | Survey into a rival station and build | The survey warns of a rate war. The town shows a half badge, shop buttons are disabled and Rivals shows your share |
| B20 | On Books, sell a bond, repay it, then buy and sell 100 shares | Cash, the Bonds and Shares rows and the yearly cost agree. The round trip loses money |
| B21 | Buy more than half of a rival and order a line | Cash, give and repay buttons appear. The rival builds with its own cash |
| B22 | Run no trains until the stockholders warn and then replace you | The panel says you have been replaced, time stops and New game starts over |
| B23 | Play cutthroat rivals with no shares in the treasury until one buys, then buy half | Each purchase is announced and shown on Books. The rival sells and the game goes on |
| B24 | Run until the economy changes and survey the same line | Books, Markets and Build name the new state, and the track price differs while station prices do not |
| B25 | Run past December 1875 from another tab, then open Books at 390 px width | The Books button read **new report**. The report shows 1874–75 beside 1872–73 with the change, nothing runs off the side, and the list reaches the earlier and the running period |

The [operating example](operations.md#follow-the-first-coach) uses time zero. For exact numerical comparisons run the automated case. A human can spend several simulated seconds navigating menus before pausing.

## Save checks

On a disposable origin, keep a copy of each stored value before changing it. See [saves](saves.md) for the keys.

- Test a return coach with a different number of riders in each direction. Compare an uninterrupted run to one that reloads on the way back.
- Change the stored `version`, then the map ID, then damage a queue. Each time the game says the railway could not be read and leaves the stored value alone. A browser storage failure should be visible to the player.
- Choose New game after that. A backup copy of the unread save appears beside the new one.

## Playtest questions

Give the player a goal before explaining the controls. Ask for a prediction before they spend money and a diagnosis after the train arrives. Record the first action they tried, the screen they consulted and which facts they could actually see.

| Prompt | What it tests |
| --- | --- |
| Connect two towns using passengers alone | Can a new player discover coaches and understand two-way service? |
| Find a second product near Pine Ridge | Can someone interpret the gold tiles and preview before committing? |
| Explain why a timber train is waiting | Can someone distinguish missing orders, warehouse limits and slow production? |
| Improve timber throughput without replacing the engine | Can someone connect a downstream buyer to an upstream bottleneck? |
| Explain why the furniture counter stayed at zero | Can someone distinguish production from a completed delivery? |
| Find the money earned by a single train | Can someone distinguish its receipts from company cash and fares? |

### Recording a defect

Use a short title naming the decision that failed. Include map, starting cash, origin and destination tiles, intermediate points, route stops with their cars and leaving rules, engine, speed and save version. Give the smallest sequence that reproduces it. State the predicted and observed values and the first simulation second at which they diverge. For a financial error include the last known correct cash figure, the disputed receipt and whether reloading changes it.

## New checks as time enters the game

The first calendar release needs tests for a leap across multiple closes, a tariff change during a journey, replacement on return, reserved cash during reload and a low-cash recovery path. The [modernization fixtures](modernization.md) supply the expected behavior. Keep these future tests distinct from the current release evidence.
