# Feature inventory and evidence

Audit date 2026-12-24. Baseline [59402ea](https://github.com/keiserjb/iron-valley/tree/59402eae73b2a341607369545246c9da39111eeb). See the [design brief](design.md) for proposed behavior and release tests. The comparison scope is the original IBM PC game and its printed documentation. Deluxe, sequels, ports and later independent projects are outside that scope.

**Read down the status column for the actual game.** Working means the named Iron Valley capability exists. Partial names the smaller behavior that exists. Missing means no working equivalent was found. Open flags an evidence or design question. A historical reference identifies a topic for comparison, not a requirement to duplicate it. Source keys link to the bibliography below. Manual page numbers refer to printed pages, which differ from PDF positions.

## Time, technology and the economy

| ID | Capability | Status | Finding or missing decision | Evidence |
| --- | --- | --- | --- | --- |
| T01 | Pause and speed | Working | Pause, 1×, 2×, 5× and hidden-tab suppression. Whole-second steps drive markets and arrivals. | UI, SIM |
| T02 | Historical calendar | Missing | The 1872 label never advances. Distinguish world date, trip duration and accounting periods. | UI, SIM, M 150 |
| T03 | Financial close | Missing | No dated history, prior period comparison or close event. The historical game compressed service into multiyear accounts. | M 99–105, 150 |
| T04 | Dated engine catalog | Missing | Two original models are always on sale. No first sale, withdrawal or regional technology list. | SIM, M 151 onward |
| T05 | Engine performance | Partial | Model speed, route length and car count affect journey time. Weight, sustained grade, traction and load state do not. | SIM, M 51, 63–71, 82 |
| T06 | Aging and upkeep | Missing | No fleet purchase dates, usage costs or aging. The manual connects age to maintenance expense. | M 71, 101 |
| T07 | Replacement and retirement | Missing | No way to upgrade a working engine, sell one or withdraw a service. | UI, M 71 |
| T08 | Reliability | Open | No random equipment failure system. Age alone does not establish a historical breakdown probability. | M 71, 80 |
| T09 | Long-run rate changes | Missing | Service creation stores a fixed quote. Historical evidence establishes a general downward trend, not an annual schedule. | SIM, M 82 |
| T10 | Timeliness by freight class | Partial | Commodity and direct distance affect the price. Transit time does not. The manual distinguishes time-sensitive mail from bulk freight. | SIM, M 81–82 |
| T11 | Local rate changes | Missing | No opening incentives, temporary premiums or competitive rate cuts. | M 58–60, 109–110 |
| T12 | Business cycle | Missing | No economy-wide conditions. Documented effects include financing, construction and traffic supply. A direct universal multiplier on receipts is unverified. | M 96, 103 |
| T13 | Progression at different speeds | Partial | Existing timing tests cover freight. Future tests must cover fiscal closes, discoveries and event sequences as well. | TEST, M 150 |

## World, industry and service

| ID | Capability | Status | Finding or missing decision | Evidence |
| --- | --- | --- | --- | --- |
| W01 | Scenario selection | Working | Two original maps, distinct budgets and goals, separate browser saves. | WORLD, UI, TEST |
| W02 | Economic geography | Partial | The scenery seed controls artwork. Settlement and industry placement are fixed. The historical manual describes variation across starts. | WORLD, MAP, M 149–150 |
| W03 | Regional navigation | Missing | Whole map fits the canvas. No zoom levels, viewport indicator, city search or resource overlay. | MAP, M 19–31, 83, S 6 |
| W04 | Independent industrial sites | Missing | Each town has one permanent industry. Town, production site and station market are coupled by array position. | WORLD, MARKET |
| W05 | Population and service-led growth | Missing | No population, buildings added by growth or demand changes caused by service. | M 149, 171–173, S 6–8 |
| W06 | Industrial openings and losses | Missing | No new resources or loss of buyers after start. The manual gives examples of new extraction and destruction of a factory. | M 58, 86 |
| W07 | Player investment in industry | Missing | Construction buys track and stations only. The historical game allowed industrial investment subject to suitable sites. | M 86, A |
| W08 | Depletion and technology-driven closures | Open | No depletion model. Natural exhaustion, deterministic lifetimes and era-specific closure curves remain unverified. | M 58, 86 |
| W09 | Local news and disruptions | Missing | Dispatch confirmation exists. There is no event feed explaining a vanished buyer or a new supplier. | UI, M 19–28, 58 |
| W10 | Cargo and demand | Working | Six commodities, commodity-specific buyers, finite orders, shipment reservations and stock limits. Mail works between any two towns. | MARKET, SIM, TEST |
| W11 | Production chains | Working | Timber can become lumber and then furniture. The next train can load on the same step after delivery. | MARKET, SIM, TEST |
| W12 | Inventory aging and storage | Partial | Finished goods have local consumption. Other stock caps out. No general loss of waiting freight or protective facilities. | MARKET, M 61–62 |
| W13 | Passenger service | Missing | No coaches, waiting riders, fares or passenger station income. See the [passenger audit](#passenger-audit). | MARKET, SIM, UI, M 61–62, 69–72, 81–82 |
| W14 | Special consignments | Missing | Cedar Bend counts cumulative furniture deliveries. No expiring order, declining bonus or exceptional rerouting. | WORLD, SIM, M 77–78, 85 |
| W15 | Regional economies | Partial | Town mixes differ. Both maps share commodity rates and production rules. No imports, ports, regional price incentives or dated starting economies. | WORLD, MARKET, M 149–150, S 6–8, A |

### Passenger audit

W13 spans several systems. The following evidence expands that row without changing the inventory count. Printed page references use source M below.

| Historical observation | Iron Valley gap | Proposed verification |
| --- | --- | --- |
| The tutorial connects two towns that both originate and receive passenger traffic (p. 72). | Routes carry a single commodity and always return empty. | Run the [two-direction shuttle fixture](design.md#passenger-service-and-fares). Verify separate queues and return revenue. |
| Passenger equipment and train class affect service choices (pp. 69–70, 82). | The purchase screen offers freight equipment and postal vans only. | Select coaches, see capacity before purchase and verify that mail and freight stocks are untouched. |
| Travel time and distance influence fares. Skipping stops can improve long-distance passenger earnings (pp. 70–71, 81–82). | Current payment ignores journey time. There are no intermediate stop orders. | Compare engines on the same trip first, then compare stopping patterns once route editing exists. |
| Hotels and restaurants can earn income from arriving passengers (pp. 61–62). | No passenger facilities or ancillary revenue. | Later, attribute facility receipts to the destination and prevent double payment on reload. |
| Passenger receipts can be distinguished in company reporting (p. 101). | The header shows freight income and loads. | Report passengers carried, occupancy and fares separately from mail receipts and freight carloads. |

The manual supports these distinctions. Individual rider queues, seat counts and fare timing in the design brief are proposed Iron Valley rules. A century-long decline in passenger fares cannot be inferred from a statement about freight rates.

## Construction and operations

| ID | Capability | Status | Finding or missing decision | Evidence |
| --- | --- | --- | --- | --- |
| R01 | Survey and build | Working | Waypoints, diagonals, live estimates, undo before purchase and charges only for new edges. | SIM, UI, TEST |
| R02 | Bridges and difficult terrain | Partial | River and mountain surcharges. No bridge materials, elevation profile, tunnels, ferries or weather damage. | SIM, MAP, M 49–54 |
| R03 | Removal and rebuilding | Missing | Survey undo cannot remove completed track. Need a policy for trains using removed edges. | SIM, UI, M 54 |
| R04 | Station placement | Partial | One depot per town within a fixed area. No size choices or collection from several nearby sites. | SIM, M 56–60 |
| R05 | Station improvements | Missing | No shops, yards, storage or passenger amenities. | M 61–64 |
| R06 | Pathfinding | Working | Shortest built distance at dispatch. Tile centers make junctions. New shortcuts do not update current assignments. | SIM, TEST |
| R07 | Equipment purchase | Working | Two engine choices and one to four cars of a single type. One service per directed pair and commodity. | SIM, UI, TEST |
| R08 | Recurring train orders | Partial | Automatic outward and empty home legs. No intermediate stop list, through service, return load or per-stop car changes. | SIM, M 69–78 |
| R09 | Loading policy | Partial | Wait for any load and accept partial quantities. No full-load choice, station dwell, timetable or configurable priority. | SIM, M 75–78, 82 |
| R10 | Train management | Partial | Numbered roster, cargo, wait status, trips and gross revenue. No naming, individual pause, editing or temporary diversion. | UI, M 65–78, 92 |
| R11 | Capacity and signals | Missing | Overlapping paths share infrastructure without occupancy constraints. No dispatch blocks, passing capacity, signals or double track. | SIM, M 53, 88–93 |
| R12 | Accidents and repair | Missing | No wrecks, washouts, recovery costs or temporary closure. | M 52, 80, 88–93 |

## Company, competitors and career

| ID | Capability | Status | Finding or missing decision | Evidence |
| --- | --- | --- | --- | --- |
| F01 | Treasury | Partial | Purchases deduct cash and receipts add cash. The first-engine reserve protects startup. No equity, debt or balance sheet. | SIM, M 95–99 |
| F02 | Operating profitability | Missing | Train earnings are gross receipts. Running costs, staff, rolling stock and infrastructure upkeep are absent. | SIM, UI, M 99–101 |
| F03 | Financial reporting | Partial | Company and train totals exist. No period statements, performance trend, efficiency report or annual replay. | UI, M 99–105 |
| F04 | Bonds and refinancing | Missing | No interest, debt capacity, loan calls or refinancing choices. | M 96–98, 103 |
| F05 | Financial distress | Missing | No short-term credit, bankruptcy or recovery. Negative balances fail restore. IBM notes also describe consequences after bankruptcy. | SIM, M 98, S 5 |
| F06 | Stock and control | Missing | No shareholder ledger, new issues, stock splits, buybacks, broker, valuation or votes. | M 95–97, 102, 111–112 |
| F07 | Rival companies | Missing | All trains belong to one implicit owner. No independent planning, rival capital or personalities. Equal accounting rules are an Iron Valley proposal. | SIM, M 107–108, 103 |
| F08 | Geographic rivalry | Missing | No access rights, contested stations, service comparisons or rate wars. | M 107–110 |
| F09 | Takeovers and subsidiaries | Missing | No purchase of control, parent-company orders, transfers or dissolution. | M 111–112, S 5 |
| F10 | Shareholder confidence | Missing | No dismissal, return-on-investment history or change in management. | M 32, 96 |
| F11 | Difficulty and simulation options | Missing | Speed is independent of difficulty. No selectable operations, market complexity or rival aggression. | M 16–18, S 14 |
| F12 | Winning and retirement | Partial | Served towns and optional delivery goal. No career cutoff, retirement evaluation, leaderboard or forced loss. | WORLD, SIM, M 32, S 14 |
| F13 | Save continuity | Working | Scenario-specific local autosaves and legacy migrations. No named slots, portable export or cloud sync. | UI, SIM, TEST |
| F14 | Learning tools | Partial | Scenario hints, market screen and README walkthrough. No interactive tutorial or contextual explanation of financial changes. | UI, M 35–48 |

## Code and test index

- [SIM](../src/sim.ts) — createSimulation, survey, build, pathBetween, service, available, dispatch, deliver, tick, objective, restore and migrations.
- [MARKET](../src/market.ts) — goods, buyer eligibility, stock, orders and production. [WORLD](../src/scenarios.ts) — scenario data, sites, hints and objectives.
- [UI](../src/App.vue) — time controls, save selection, market view and train purchase. [MAP](../src/map.ts) — rendering and input.
- TEST — [construction and service](../test/sim.mjs), [market and migration](../test/markets.mjs), [scenarios](../test/scenarios.mjs). Sixteen tests passed at audit. A row citing code alone is an inspection finding. These tests do not establish historical fidelity.

## Sources, corrections and unresolved evidence

**M** — MicroProse, [Railroad Tycoon manual](https://openretro.org/file/0b731eb2df7236fb5e83b1fe81f6416cc81e914a/Manual%20%28en%29.pdf), 1990. Consult the gameplay chapters and world notes separately from the illustrated history of railroading. The historical introduction of a real locomotive does not establish its exact first year in the game's shop. The designer notes on printed pp. 171–173 explain why company management and train operations use different time scales.

**S** — MicroProse, [IBM PC technical supplement](https://www.dosdays.co.uk/media/games/rails/RailroadTycoon-TechnicalSupplement.pdf), especially printed pp. 5 and 14. **Correction to earlier research** — the manual ties retirement to difficulty and permits a later increase. The IBM correction allows up to 100 years at any starting difficulty and locks that difficulty. This supersedes the manual on this point for the IBM documentation reviewed. It does not establish behavior in every executable or port. The proposed Iron Valley career length remains undecided.

**A** — MicroProse, [player aid cards](https://dosdays.co.uk/media/games/rails/RailroadTycoon-PlayerAidCards.pdf), 1990. Useful for identifying regional cargo relationships. Text extraction loses graphical relationships. No numerical production table was inferred from its reading order.

**Historical context** — [Sid Meier interview, Video Game History Foundation](https://gamehistory.org/ep-8-sid-meiers-episode-of-the-video-game-history-hour/) and [Bruce Shelley interview, Arcade Attack](https://www.arcadeattack.co.uk/bruce-shelley/). Useful for design intent and influences. Neither is a pricing specification.

### Contemporary books

David Mitton's [Railroad Tycoon FAQ](https://gamefaqs.gamespot.com/pc/564633-sid-meiers-railroad-tycoon/faqs/1529), revision 1 draft, February 9, 1994, section 6, identifies both books. The FAQ covers multiple versions. Contemporary advertising independently corroborates their titles and authors. The books predate Deluxe. The bibliographic evidence below does not verify their contents.

| Book | Publication and lookup | Evidence reviewed | Questions for a copy |
| --- | --- | --- | --- |
| Russell Sipe, *The Official Guide to Sid Meier’s Railroad Tycoon* | COMPUTE Books, 1991. [ISBN 0-87455-244-3](https://search.worldcat.org/search?q=bn%3A0874552443) | [Computer Gaming World 85, scan p. 33](https://www.cgwmuseum.org/galleries/issues/cgw_85.pdf#page=33), [COMPUTE 130, scan p. 87](https://www.commodore.ca/gallery/magazines/compute/Compute-130-02.pdf#page=87) and FAQ | Does the author distinguish long-term pricing from economic climate? Does he identify dated changes in equipment or industry? |
| Shay Addams, *Railroad Tycoon: Master Strategies for Empire Builders* | Osborne/McGraw-Hill, 1991. [ISBN 0-07-881728-5](https://search.worldcat.org/search?q=bn%3A0078817285) | [Computer Gaming World 90, scan p. 111](https://www.cgwmuseum.org/galleries/issues/cgw_90.pdf#page=111) and FAQ | Are fleet replacement, changing traffic and rival decisions described as observed play, author advice or documented rules? |

The ISBN links are catalog searches. No holding or complete readable edition was verified. Neither book was read in full. Record edition, page, platform and whether a claim is observation or advice before citing either for mechanics.

### Questions that remain open

1. **Era and payment.** M 82 describes a tendency. It does not establish an exact 1850 or 1950 receipt, a uniform decline by commodity, or whether calendar date or elapsed career time drives it. The original scenarios start in different years. Comparing two worlds without controlling geography and cargo would confound the result.
2. **Equipment.** M 71 and 151 onward support replacement and changing availability. Exact sale windows, age-to-cost curves and any reliability rules need stronger evidence. Historical engine biographies are insufficient.
3. **Industry.** M 58 and 86 document changing local supply and demand and deliberate investment. The relative effects of traffic, time, event chance and population remain uncertain. Distinguish an example of a fire from a guaranteed lifecycle.
4. **Cycles.** M 103 supports changes in construction, traffic supply and financing. The transition probabilities and any additional effects on unit prices are unresolved.
5. **Scale and rivals.** Original map dimensions and rival decision algorithms remain unverified. Neither screen resolution nor visible AI behavior establishes the internal model.

When new evidence changes a finding, keep the dated correction, add a source locator and update affected design tests. Preserve the difference between a historical observation and an original game rule.
