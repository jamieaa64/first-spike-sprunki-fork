# Feature inventory and evidence

Audit date 2026-12-24. Findings that had gone out of date were corrected on 2026-12-28, without a new audit of every row. Baseline [75130bf](https://github.com/keiserjb/first-spike/tree/75130bf756175471026a1008a42290535358e25f). See the [design brief](design.md) for proposed behavior and release tests. The comparison scope is the original IBM PC game and its printed documentation. Deluxe, sequels, ports and later independent projects are outside that scope.

**Read down the status column for the actual game.** Working means the named First Spike capability exists. Partial names the smaller behavior that exists. Missing means no working equivalent was found. Open flags an evidence or design question. A historical reference identifies a topic for comparison, not a requirement to duplicate it. Source keys link to the bibliography below. Manual page numbers refer to printed pages, which differ from PDF positions.

## Time, technology and the economy

| ID | Capability | Status | Finding or missing decision | Evidence |
| --- | --- | --- | --- | --- |
| T01 | Pause and speed | Working | Pause, 1×, 2×, 5× and hidden-tab suppression. At 1× each month takes 20 seconds. Whole-second steps drive markets and arrivals. | UI, SIM, M 21–22, 150 |
| T02 | Historical calendar | Working | Months advance with the simulation from the map's first year. The date sets pay rates and the engines for sale. It also sets which industries have arrived. | UI, SIM, M 150 |
| T03 | Financial close | Partial | Monthly books, a yearly comparison and a report on each two-year period beside the one before. Upkeep and interest are included. Two-year periods limit new station rates and shop service. The historical game compressed service into multiyear accounts. | M 99–105, 150 |
| T04 | Dated engine catalog | Working | 168 illustrated real types, each with its own first and last year. Each region sells its own. | UI, SIM, M 63–64, 151–160 |
| T05 | Engine performance | Partial | The guide compares timings on level track or the planned route. Model speed and strength, route length, grades, car count and right angle turns affect journey time. Gentle bends, traction and load state do not. | SIM, M 51, 63–71, 82 |
| T06 | Aging and upkeep | Working | Upkeep rises with age. A maintenance or engine shop halves it for trains that pass in the same fiscal period. It does not depend on use. The manual connects age to maintenance expense. | M 71, 101 |
| T07 | Replacement and retirement | Working | Replace an engine at once or retire a train, with no refund, as M 71 describes. | UI, M 71 |
| T08 | Reliability | Working | Engines over ten years old can break down and stand for a while, less often when serviced. This is our own addition: the manual gives aging engines only higher upkeep. | SIM, M 71, 80 |
| T09 | Long-run rate changes | Working | Rates fall each January, fastest for mail. Each load is paid at its pickup year's rates. Historical evidence establishes a general downward trend, not an annual schedule. | SIM, M 82 |
| T10 | Timeliness by freight class | Working | Five classes differ in sensitivity to distance and speed. The manual distinguishes time-sensitive mail from bulk freight. | SIM, M 81–82 |
| T11 | Local rate changes | Partial | Deliveries to a new station pay double until the fiscal period ends. A rate war halves it, and winning one doubles it for a period. No other temporary premiums. | SIM, M 58–60, 109–110 |
| T12 | Business cycle | Partial | A five-step economy changes each January and sets bond rates, track prices, goods and rider supply and rival income. It does not change station or engine prices, orders or fares. | M 96, 103 |
| T13 | Progression at different speeds | Partial | Existing timing tests cover freight. Future tests must cover fiscal closes, discoveries and event sequences as well. | TEST, M 150 |

## World, industry and service

| ID | Capability | Status | Finding or missing decision | Evidence |
| --- | --- | --- | --- | --- |
| W01 | Scenario selection | Working | Three small maps of our own and nine of real regions, with separate browser saves. | WORLD, UI, TEST |
| W02 | Economic geography | Partial | The scenery seed controls artwork. Each new game shuffles the towns' industries under rules that keep the first run playable. On the regions cities are founded in their historical year. Rivers and hills are fixed. The historical manual describes variation across starts. | WORLD, MAP, M 149–150 |
| W03 | Regional navigation | Partial | Zoom from the whole map to single squares, move by dragging, and an overview of the part shown. Eastern USA, Western USA, England, Central Europe, Japan, South Africa, Australia, South America and India are full regions with about 110 real cities each, and Build has a list to find one. The optional grid and keyboard or pointer cursor identify individual squares. Inspect trains, stations, industry and track. Freight overlays show suppliers, buyers and routes. No schematic view without terrain. | MAP, M 19–31, 83, S 6 |
| W04 | Independent industrial sites | Partial | Raw producers stand away from towns and can have their own stations. Sites near a town pool stock and orders at its depot. | WORLD, MARKET |
| W05 | Population and service-led growth | Partial | Towns send more passengers and mail as they grow, and the town served last is the likeliest to grow. On the regions cities follow their size in history, and service speeds them up. The map adds houses on neighboring land as town size increases. Freight orders do not grow. | M 149, 171–173, S 6–8 |
| W06 | Industrial openings and losses | Working | Industries open, close and change type, also those the player paid for. The last of each kind stays. Later kinds arrive by year, on the maps that list them. | M 58, 86–87 |
| W07 | Player investment in industry | Working | All but harbors, landings and a few others can be paid for at any suitable place on the map, once they have arrived. | M 86, A |
| W08 | Depletion and technology-driven closures | Open | No depletion model. Natural exhaustion, deterministic lifetimes and era-specific closure curves remain unverified. | M 58, 86 |
| W09 | Local news and disruptions | Partial | The news names each industry that opens, closes or changes, and towns as they grow. The last twelve reports are kept, and trains that need a new route are marked. Reports cannot be filtered by kind. | UI, M 19–28, 58 |
| W10 | Cargo and demand | Working | About nine kinds of freight on each map, commodity-specific buyers, finite freight orders, shipment reservations and stock limits. Mail orders refill in full, and mail supply follows town and station size. Mail works between any two towns. | MARKET, SIM, TEST |
| W11 | Production chains | Working | Timber becomes paper, and coal becomes steel and then merchandise. Harbors and power plants turn several goods into others. The next train can load on the same step after delivery. | MARKET, SIM, TEST |
| W12 | Inventory aging and storage | Working | Waiting cargo wastes away by class, and four kinds of store prevent it. | MARKET, M 61–62 |
| W13 | Passenger service | Partial | Coaches on routes of up to four stops, one supply of riders for each station and fares are playable. Riders board for the next stop that takes them. Larger stations draw more. See the [passenger audit](#passenger-audit). | MARKET, SIM, UI, M 61–62, 69–72, 81–82 |
| W14 | Special consignments | Partial | One priority shipment at a time, with a falling fee, withdrawal and hand-over between trains. No automatic rerouting. Cedar Bend's paper contract is a separate cumulative count. | SIM, UI, MAP, M 77–78, 85–86 |
| W15 | Regional economies | Partial | Each map lists its own industries and the years they arrive. The American maps have grain, livestock, timber, coal and oil, and Central Europe has wool, wine, nitrates and arms. England has hops, beer and salt, Japan silk, rice, sake and fish, South Africa diamonds, gold and wool, Australia wool, grain and gold, South America coffee and nitrates, and India jute, cotton and tea. All maps share commodity rates and production rules. Western USA pays by direction, lends more cheaply and has a coast-to-coast bonus. Harbors on the large maps bring in goods and buy others for export. | WORLD, MARKET, M 149–150, S 6–8, A |

### Passenger audit

W13 spans several systems. The following evidence expands that row without changing the inventory count. Printed page references use source M below.

| Historical observation | Current behavior | Proposed verification |
| --- | --- | --- |
| The tutorial connects two towns that both originate and receive passenger traffic (p. 72). | Shuttles board independently at both ends. | Run the [two-direction shuttle fixture](design.md#passenger-service-and-fares). Verify separate queues and return revenue. |
| Passenger equipment and train class affect service choices (pp. 69–70, 82). | Coaches have 20 seats each. There are no service classes. | Select coaches, see capacity before purchase and verify that mail and freight stocks are untouched. |
| Travel time and distance influence fares. Skipping stops can improve long-distance passenger earnings (pp. 70–71, 81–82). | Routes have up to four stops, but riders travel only to the next one. Fares reflect direct distance and time since boarding. | Compare engines on the same trip first, then compare stopping patterns once route editing exists. |
| Hotels and restaurants can earn income from arriving passengers (pp. 61–62). | Restaurants and hotels take a fixed sum from each arriving rider, on a line of their own in the books. | `test/hotels.mjs` checks the sums, the books and a reload. |
| Passenger receipts can be distinguished in company reporting (p. 101). | The header separates riders and fares from combined mail and freight. | Report passengers carried, occupancy and fares separately from mail receipts and freight carloads. |

The manual supports these distinctions. Individual rider queues, seat counts and fare timing in the design brief are First Spike design choices. A century-long decline in passenger fares cannot be inferred from a statement about freight rates.

## Construction and operations

| ID | Capability | Status | Finding or missing decision | Evidence |
| --- | --- | --- | --- | --- |
| R01 | Survey and build | Working | The player lays every square by drag, tap or keyboard. Diagonals, live estimates, undo before purchase and charges only for new edges. | SIM, UI, TEST |
| R02 | Bridges and difficult terrain | Partial | Three kinds of bridge, floods and wrecks. Heights and grades slow trains. Level tunnels through mountains. Slow ferries over open water. | SIM, MAP, M 49–54 |
| R03 | Removal and rebuilding | Working | Track comes up a square or a section at a time and its land is sold. Track that a train needs stays. Stations cannot be removed. | SIM, UI, M 54 |
| R04 | Station placement | Partial | Placed on the player's own track, in a chosen size. One station per town, farm, camp or mine. Depot, station and terminal reach one, two and three tiles, and take in the town squares inside that area. Areas may overlap, and a shared square stays with the first station. The original allows no overlap. | SIM, M 56–60 |
| R05 | Station improvements | Partial | Engine and maintenance shops, four kinds of store against waste, restaurants and hotels. No switching yards. | SIM, UI, M 61–64 |
| R06 | Pathfinding | Working | Quickest way at each departure, counting climbs and right angle turns. Trains turn back only at stations and signal towers. Tile centers make junctions. A new shortcut applies from the next departure. | SIM, TEST |
| R07 | Equipment purchase | Working | Engines for sale that year and up to eight cars of mixed types. New trains are built at an engine shop. Up to 32 trains on small maps. | SIM, UI, TEST |
| R08 | Recurring train orders | Partial | Two to four stops with a car list at each. Passengers and mail load both ways by default. Freight returns empty unless cars are added. Routes can be changed. | SIM, M 69–78 |
| R09 | Loading policy | Partial | Each stop leaves at once, with any load or with every car full. No timetable, maximum wait or configurable priority. | SIM, M 75–78, 82 |
| R10 | Train management | Partial | Numbered roster, cargo, wait status, trips, age, upkeep, yearly receipts and net after train upkeep. The animated train view opens from the map or roster. Replace, retire, pause at the next signal or change route and cars. Send it to any station out of turn, after which it takes up its route again. | UI, SIM, M 65–78, 92 |
| R11 | Capacity and signals | Partial | Blocks between stations and towers, one train or two on double track, and right of way by class then wait. Hold and Proceed orders for each signal. Can be switched off, and then the lower class pulls over. No train length. | SIM, UI, MAP, M 53–54, 88–93 |
| R12 | Accidents and repair | Working | Floods close a bridge for a year. Old engines break down and hold up the line. Trains are lost at a gap or by collision, with all cargo of their kind. | M 52, 80, 88–93 |

## Company, competitors and career

| ID | Capability | Status | Finding or missing decision | Evidence |
| --- | --- | --- | --- | --- |
| F01 | Treasury | Partial | Opening cash is a bond and stockholders' money. Each finished period has a balance sheet that adds up to net worth. No real estate or track miles. | SIM, M 95–99 |
| F02 | Operating profitability | Working | Yearly operating result after train, track and station upkeep and interest. Fuel and staff are not separate. | SIM, UI, M 99–101 |
| F03 | Financial reporting | Partial | Company and train totals, and an income statement and balance sheet for each period, with the change from the last. Graphs of worth, receipts, operating result and share price. An efficiency report for this period and the last. No lifetime column, split of freight by class or annual replay. | UI, M 99–105 |
| F04 | Bonds and refinancing | Partial | Fixed-rate $500,000 bonds, rates by debt, economy and bankruptcies, early repayment. No fees or loan calls. | M 96–98, 103 |
| F05 | Financial distress | Partial | Overdraft at 12%, voluntary bankruptcy that halves unpaid bonds and stops track laying, and dismissal. Money given to a controlled rival comes back first, and it cannot be repeated until those bonds are repaid. | SIM, M 98, S 5 |
| F06 | Stock and control | Partial | Share prices, trades of 10,000, splits, offers of new shares and a treasury holding. No shareholder ledger or votes. | M 95–97, 102, 111–112 |
| F07 | Rival companies | Partial | Up to three computer railroads, depending on the map, with their own names, cash, stations and track. Trains are figures. No personalities or share of traffic. | SIM, M 107–108, 103 |
| F08 | Geographic rivalry | Partial | Contested stations, half rates and council votes on carloads served. A loss removes property within three tiles. No access rights. | M 107–110 |
| F09 | Takeovers and subsidiaries | Partial | Control above half of a rival's shares, a tender at twice the price, cash transfers, bond repayment and building orders. After a cash transfer its shares cannot be traded until the next meeting. No mergers with the player's company. Cutthroat rivals can buy the player out. | M 111–112, S 5 |
| F10 | Shareholder confidence | Partial | Stockholders judge the price every two years, warn and replace the president. No return history. | M 32, 96 |
| F11 | Difficulty and simulation options | Working | Four levels, no rivals, friendly or cutthroat, signals on or off, and a basic or complex economy, with a difficulty factor. Speed is independent. | M 16–18, S 14 |
| F12 | Winning and retirement | Partial | Served towns, optional delivery goal, dismissal by stockholders and takeover by a rival. A career of 40 to 100 years, early retirement, and a score that names a post. No leaderboard, and no raising the level to play on. | WORLD, SIM, M 32, S 14 |
| F13 | Save continuity | Working | One local autosave for each scenario, in the current format only. Earlier copies, files, and a short code that carries a railway to another device. No accounts or cloud sync. | UI, SIM, TEST |
| F14 | Learning tools | Partial | Four guided lessons, a Handbook in the game, hints and a written walkthrough. | UI, M 35–48 |

## Wiki cross-check

**W** — [Railroad Tycoon Series Wiki, Sid Meier’s Railroad Tycoon](https://railroad-tycoon.fandom.com/wiki/Sid_Meier%27s_Railroad_Tycoon), user-supplied text, reviewed 2026-12-24. The live revision and embedded tables were unavailable. Some sections discuss Deluxe or emulator software. Treat the article as a secondary source. The comparisons below expand existing IDs without changing implementation status. M and S refer to the printed sources below.

### Findings that affect design

| Feature | Evidence and interpretation | Consequence for First Spike |
| --- | --- | --- |
| W03 • map information | M 19–31, 83 corroborates a network schematic distinct from a geographic view. | Separate what the map shows from how far the camera is zoomed. A dispatcher may want to hide terrain without losing trains or station reports. |
| W04, R04 • station markets | M 56–58 describes combining activity from nearby settlements and industrial sites. Passing through an area alone does not establish pickup service. | Preview the people and sites reached by a proposed station. A station is a transfer point, not a synonym for a town. |
| W06–W08 • industrial change | M 86–87 explicitly allows an industry financed by the player to close **or change type**. Neither the frequency nor a rule for exhausting a resource follows from that statement. | Test conversion of an operating site as well as removal. Re-evaluate its inputs, products and train assignments. |
| T04, R02 • construction technology | M 52–54 connects bridge availability to technology and relates structure choice to exposure and track capacity. | Date infrastructure choices separately from locomotive sales. A new option should not automatically rebuild an old crossing. |
| T05, R01 • route geometry | M 49–53 and 88 distinguish gradients and tight bends from route length. | Compare estimated travel times for equal-length routes. Climbs and right angle turns slow trains today. |
| T06, R05 • facilities | M 56–57 and 61–64 distinguish building engines, servicing them, shortening car changes and protecting stock. The maintenance benefit is tied to a visit during a reporting period. | Record qualifying visits on individual engines. Check that a second visit does not accidentally apply the same benefit twice. |
| R11, W13 • traffic priority | M 69 and 93 describe contention even with automatic collision avoidance. A lower-priority train can yield and lose time. | Distinguish automatic dispatch from unlimited track capacity. A passenger express can delay a loaded freight train even when wrecks are disabled. |
| F01, F12 • career | M 95 distinguishes opening equity from borrowing. M 32 links the final evaluation to a suggested later occupation. S 14 confirms the IBM career correction above in F11. | Keep starting cash separate from net worth. A career summary could explain how the company performed beyond achieving a delivery target. |

### Conflicts and claims to keep open

- **Western geography.** W names the Missouri for the eastern end of a bonus route. M 150 names the Mississippi. Prefer the manual when describing the published rule. The executable trigger and the wiki's first-finisher condition remain unverified.
- **Bridge risk.** W describes flood immunity for masonry. M 52 uses qualified language. There is no verified zero-risk probability here.
- **Economic terminology and timing.** W uses different climate names in its station section from M 103. The manual supports a relationship between conditions and output. An annual production estimate does not establish quarterly release of inventory, or the exact timing of loading and processing.
- **Fleet roster.** M lists an EMD GP locomotive. W claims it was cut for space. A manual listing supports neither actual shop availability nor an explanation for omission. Treat the wiki roster, train and signal limits and exact equipment timing as unverified for a particular IBM build.
- **Rivals and difficulty.** M 16–18 and 107–112 distinguish competition settings from difficulty. The wiki's broader claim about easy play is imprecise. Terminal-only construction and exceptions to route constraints need separate evidence.
- **Local development and tables.** The evidence does not quantify a per-tile growth probability near stations. The pasted US industry price section is empty, some charts are absent and the retirement lists are incomplete. Do not infer prices, regional output schedules, naming rules or a complete career table from this copy.

## Code and test index

- [SIM](../src/sim/sim.ts) and its parts in [src/sim](../src/sim/state.ts) — createSimulation, survey, build, pathBetween, service, available, dispatch, reroute, runRivals, sellBond, declareBankruptcy, tradeStock, tender, orderTrack, meet, buildTower, doubleTrack, pause, enlarge, buildEngineShop, buildShop, fee, deliver, tick, objective and restore.
- [MARKET](../src/rules/market.ts) — goods, buyer eligibility, stock, orders and production. [WORLD](../src/maps/scenarios.ts) — scenario data, sites, hints and objectives.
- [UI](walkthrough.md#how-the-interface-is-divided) — time controls, save selection, market view and train purchase, one file each. [Route form](../src/screens/RouteEditor.vue) — stops and cars. [MAP](../src/map/map.ts) — rendering and input.
- TEST — [construction and service](../test/sim.mjs), [markets](../test/markets.mjs), [scenarios](../test/scenarios.mjs). The initial audit covered sixteen tests. Later coverage includes [passengers and depot reach](../test/passengers.mjs) and the [handbook opening](../test/handbook.mjs). A row citing code alone is an inspection finding. These tests do not establish historical fidelity.

## Sources, corrections and unresolved evidence

**Direct observation** — [DOS version 455.02 and gameplay footage](research.md#dos-map-and-animation-observations) checked on 2026-12-25. These observations concern map symbols, display menus, station reports and presentation.

**M** — MicroProse, [Railroad Tycoon manual](https://openretro.org/file/0b731eb2df7236fb5e83b1fe81f6416cc81e914a/Manual%20%28en%29.pdf), 1990. Consult the gameplay chapters and world notes separately from the illustrated history of railroading. The historical introduction of a real locomotive does not establish its exact first year in the game's shop. The designer notes on printed pp. 171–173 explain why company management and train operations use different time scales.

**S** — MicroProse, [IBM PC technical supplement](https://www.dosdays.co.uk/media/games/rails/RailroadTycoon-TechnicalSupplement.pdf), especially printed pp. 5 and 14. **Correction to earlier research** — the manual ties retirement to difficulty and permits a later increase. The IBM correction allows up to 100 years at any starting difficulty and locks that difficulty. This supersedes the manual on this point for the IBM documentation reviewed. It does not establish behavior in every executable or port. The proposed First Spike career length remains undecided.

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
3. **Industry.** M 58 and 86–87 document changing local supply and demand, deliberate investment and site conversion. The relative effects of traffic, time, event chance and population remain uncertain. Distinguish an example of a fire from a guaranteed lifecycle.
4. **Cycles.** M 103 supports changes in construction, traffic supply and financing. The transition probabilities and any additional effects on unit prices are unresolved.
5. **Scale and rivals.** Original map dimensions and rival decision algorithms remain unverified. Neither screen resolution nor visible AI behavior establishes the internal model.

When new evidence changes a finding, keep the dated correction, add a source locator and update affected design tests. Preserve the difference between a historical observation and an original game rule.

Last updated: 2026-12-28 by Claude
