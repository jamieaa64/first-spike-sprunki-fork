# Release and playtest guide

[Handbook](README.md) · Current baseline and checks for future changes

## Before a release

Use a disposable browser profile for reset and save tests. Keep personal railways in a separate profile. Record the commit, Node version, browser, viewport, map and save version with each result.

| Command from repository root | What a pass tells us |
| --- | --- |
| `npm ci` | The committed lockfile can install its dependencies in a clean checkout |
| `npm test` | Simulation assertions, generated atlas, opening example and local documentation references pass |
| `npm run build` | TypeScript checks and the Vite production bundle complete |
| `node scripts/balance.mjs` | It runs for some minutes and prints six tables. Compare them with the [balance study](balance.md). Add a map's id to measure only that map |
| `npm run dev` | A local browser session is available for the checks below |

Use Node 24. Run `node --test test/passengers.mjs` for a quick passenger-only check. The production build does not exercise Vue event handlers. Review any bundle warnings separately from functional errors.

### Automated test map

| File | What to inspect when it fails |
| --- | --- |
| [board.mjs](../test/board.mjs) | Square contents on both maps, station reach, a delayed departure, first delivery, three bridge designs and a locomotive debut |
| [india.mjs](../test/india.mjs) | The India map: towns and first years, terrain, industries by year, jute, rivals, news and quiet years |
| [surprises.mjs](../test/surprises.mjs) | Embezzled money in the books, news from elsewhere, visitors, the circus, names, the drop aboard, dysentery on the trail, and how seldom the serpent appears |
| [sim.mjs](../test/sim.mjs) | Unaffordable construction, graph reuse, disconnected stops, and delivery timing |
| [markets.mjs](../test/markets.mjs) | Reservation arithmetic, production chains, processing capacity, and time advances |
| [resource-marks.mjs](../test/resource-marks.mjs) | What the Resources switch marks at each place, and a drawing for every freight |
| [supply.mjs](../test/supply.mjs) | Mail from towns of different sizes, station sizes, mail orders and split time advances |
| [population.mjs](../test/population.mjs) | The people of each city, how they follow history, the news of them and their count in a save |
| [passengers.mjs](../test/passengers.mjs) | Payment timing, trip direction, catchment and save continuity |
| [locals.mjs](../test/locals.mjs) | Where each type of train calls, what they carry there, new stations on the line and changing from one to the other |
| [services.mjs](../test/services.mjs) | Multi-stop routes, mixed cars, leaving rules and route changes |
| [stations.mjs](../test/stations.mjs) | New station double rates, station sizes, shops and fiscal period boundaries |
| [finance.mjs](../test/finance.mjs) | Bonds, bankruptcy, share trades, stockholder meetings and control of a rival |
| [rivals.mjs](../test/rivals.mjs) | Founding, expansion, trespass, rate wars and council results |
| [bridges.mjs](../test/bridges.mjs) | Bridge prices, years, upgrades, floods and wrecks |
| [breakdowns.mjs](../test/breakdowns.mjs) | Breakdown chances by age and service, the wait, the block behind and saves |
| [places.mjs](../test/places.mjs) | Stations at farms, camps and mines away from towns |
| [collisions.mjs](../test/collisions.mjs) | Hold and Proceed signals and train collisions |
| [grades.mjs](../test/grades.mjs) | Heights, climbs and the quickest way |
| [career.mjs](../test/career.mjs) | Difficulty levels, the end of a career, early retirement, the score and the posts |
| [arrivals.mjs](../test/arrivals.mjs) | Later industries, the maps they belong to, complete supply chains and coal to merchandise |
| [growth.mjs](../test/growth.mjs) | Growing towns, and industries that open, close, change or are paid for |
| [notices.mjs](../test/notices.mjs) | The words and choice of arrival notices, what each arrival reports, and the figures on the card when a period closes |
| [report.mjs](../test/report.mjs) | Period totals, stored balance sheets and net worth |
| [efficiency.mjs](../test/efficiency.mjs) | Carloads carried and lost, loaded and empty miles, and the change of period |
| [removal.mjs](../test/removal.mjs) | Taking up track, and trains that need it |
| [signals.mjs](../test/signals.mjs) | Blocks, waiting, right of way, towers, second track and pausing |
| [copies.mjs](../test/copies.mjs) | Which earlier copies are dropped |
| [priority.mjs](../test/priority.mjs) | Priority requests: pickup, hand-over, fee, withdrawal, rerouting and the saved seed |
| [scenarios.mjs](../test/scenarios.mjs) | Terrain, town placement, survey demand, scenario isolation and Cedar Bend victory |
| [laying.mjs](../test/laying.mjs) | Track without stations, branches, station sizes and the opening reserve |
| [anywhere.mjs](../test/anywhere.mjs) | Stations in open country, stations that serve a town from a distance, and the limit of 32 |
| [tunnels.mjs](../test/tunnels.mjs) | Where a tunnel fits, its price and speed, and what cannot join it |
| [shuffle.mjs](../test/shuffle.mjs) | Shuffled industries keep a playable first run on both maps |
| [handbook.mjs](../test/handbook.mjs) | First-year paid trips, opening quote changes or a stale [atlas](atlas.md) |
| [history.mjs](../test/history.mjs) | The log of when track and stations came and went, achievements, saves without either, bad entries and the size of both |
| [send.mjs](../test/send.mjs) | Sending a train on the line or at a station, selling off its route, orders that are refused and random orders with signals |
| [africa-engines.mjs](../test/africa-engines.mjs) | South African locomotives: a choice in every year, prices, speeds and which jobs each suits |
| [australia-engines.mjs](../test/australia-engines.mjs) | The same for Australian locomotives |
| [india-engines.mjs](../test/india-engines.mjs) | The same for Indian locomotives |
| [japan-engines.mjs](../test/japan-engines.mjs) | The same for Japanese locomotives |
| [southamerica-engines.mjs](../test/southamerica-engines.mjs) | The same for South American locomotives |
| [australia.mjs](../test/australia.mjs) | The Australia map: land, sea, climbs, industries and first years |
| [europe.mjs](../test/europe.mjs) | The Central Europe map: cities, later industries, engines and a first line in pounds |
| [japan.mjs](../test/japan.mjs) | The Japan map: four islands, ferries, mountains and industries |
| [south-africa.mjs](../test/south-africa.mjs) | The South Africa map: projection, terrain, the climb inland and industries |
| [south-america.mjs](../test/south-america.mjs) | The South America map: terrain, climbs, industries and first years |
| [region.mjs](../test/region.mjs) | Rules every large map shares, tested on Eastern USA: terrain, first years, ferries and dealt industries |
| [frontier.mjs](../test/frontier.mjs) | The Western USA map: which side each town is on, pay by direction and bond rates |
| [homes.mjs](../test/homes.mjs) | Industries that keep to one part of a map, and ports that never move |
| [economy.mjs](../test/economy.mjs) | What towns buy, and industries the player pays for |
| [costs.mjs](../test/costs.mjs) | Upkeep, interest on an overdraft, and which engine wins with few or many cars |
| [pay.mjs](../test/pay.mjs) | How distance, speed and the year set pay for each class |
| [books.mjs](../test/books.mjs) | Months close once, and the books explain every dollar |
| [hotels.mjs](../test/hotels.mjs) | Restaurants and hotels: receipts, price and limits |
| [names.mjs](../test/names.mjs) | Speed records and what a named train earns |
| [press.mjs](../test/press.mjs) | Headlines, which story leads and what is never printed |
| [pages.mjs](../test/pages.mjs) | Which page covers the map, the clock and the Back button |
| [roster.mjs](../test/roster.mjs) | Groups of trains, searching and sorting |
| [lesson.mjs](../test/lesson.mjs) | Every lesson can be played through from its opening railway |
| [handbook-pages.mjs](../test/handbook-pages.mjs) | The in-game Handbook: chapters, search, and agreement with `docs/handbook` |
| [opening.mjs](../test/opening.mjs) | The title tune and the painted opening |
| [units.mjs](../test/units.mjs) | Miles and miles per hour on screen |
| [files.mjs](../test/files.mjs) | Railways saved to a file and read back, and files that are refused |
| [carry.mjs](../test/carry.mjs) | Moving a railway to another device: codes, expiry and what the service accepts |
| [review.mjs](../test/review.mjs) | Saves that must be refused, labels that agree with the route search, and exact resumption |
| [documentation.mjs](../test/documentation.mjs) | Local file links, simple heading fragments and chapters missing from the handbook index |

An atlas failure can indicate a real change to a route cost. Read the diff after regenerating. Do not blindly approve new numbers. The local link check covers inline links and the heading style in this handbook. It does not visit external references or validate their claims.

## Browser checks

These are repeatable procedures. The table does not imply that every case has already run on every browser.

Unless a check says otherwise, add `?scenario=iron-valley&layout=standard` to the address, or `cedar-bend` for that map, before starting a new game. New games shuffle industries without it.

| ID | Action | Expected observation |
| --- | --- | --- |
| B01 | Open a fresh Iron Valley game, which starts paused. Start at Pine Ridge and lay the shortest line to Mill Creek | Track costs $320,000. A depot at each end brings the total to $420,000 |
| B02 | Clear. Start on the tile immediately east of Pine Ridge center and lay the shortest line to Mill Creek | Track falls to $280,000. A depot on that tile reaches both the farm and the logging camp |
| B03 | Build the eastern line. Open Trains and remove the listed car. Add a coach at both stops | Stop 1 offers timber, grain, mail and coach. An American coach quotes $2,166.64 per rider, marked double rate |
| B04 | Buy the train. Open the train from the list and add a second coach at both stops with **+ Car** | Nothing is charged. The second coach appears from the next station, after a second's stop |
| B05 | Resume. Reload on a return trip | Coach still runs, paid journeys persist and the next arrival adds one receipt |
| B06 | Open Trains and schedule timber on the same line | Timber deliveries add paper at Mill Creek. The passenger ledger stays separate |
| B07 | Pause and compare the account and roster after a wait | No new trips or receipts. A reload opens paused |
| B08 | Hide the tab during a trip, then return | No continuous background simulation or full wall-clock catch-up. The browser driver caps one update at one real second before scaling |
| B09 | Switch to fresh Cedar Bend and survey Easton to Westfield | The yearly riders, mail and freight are listed. $870,000 survey. No construction cost until confirmation |
| B10 | Return to Iron Valley | Both previously bought trains are present. Cedar Bend survey points have been discarded |
| B11 | With a disposable save only, press **New game** and **Lay the first rail**, cancel the question, then try again and accept it | Cancel leaves the railway intact. Confirmation resets only the selected map |
| B12 | Try a narrow touch viewport and a desktop keyboard | Inspect alignment at the edges, clipped prices, wrapping, focus order and whether controls remain reachable |
| B13 | After the first build, open Stations. Build a maintenance shop at the second station | The first station already has an engine shop and offers no maintenance shop. $25,000 is charged once. A train on the line is marked serviced after an arrival |
| B14 | Connect towns and run the clock until a priority request appears | A notice over the map names the fee and cars, the map shows P and D, and the fee falls. A carrying train is marked Priority aboard |
| B15 | Enlarge a station, then add an engine shop there | $100,000 is charged for each. The station's page names the new size and the added industries. A new train that stops there first is built there |
| B16 | Run two trains on one line. Open Signals, choose the track, build a tower mid-line | $25,000 is charged once. The block splits in two, lamps turn red behind a running train and a held train says so in the roster |
| B17 | Choose Pause at next signal for a train, then Resume | It stops at the next station or tower and leaves again after Resume |
| B18 | Start a new game with cutthroat rivals and run past a year with one station built. Open Rivals | A company appears with its towns, cash and colored track. No crossing its track is allowed |
| B19 | Survey into a rival station and build | The survey warns of a rate war. The town shows a half badge, shop buttons are disabled and Rivals shows your share |
| B20 | On Shares & bonds, sell a bond, repay it, then buy and sell 10,000 shares | Cash, the Bonds and Shares rows and the yearly cost agree. The round trip loses money |
| B21 | Buy more than half of a rival and order a line | Cash, give and repay buttons appear. The rival builds with its own cash |
| B22 | Run no trains until the stockholders warn and then replace you | The panel says you have been replaced, time stops and New game starts over |
| B23 | Play cutthroat rivals with no shares in the treasury until one buys, then buy half | Each purchase is announced and shown on Books. The rival sells and the game goes on |
| B24 | Run until the economy changes and survey the same line | Shares & bonds names the new state, and the track price differs while station prices do not |
| B25 | Run past December 1875 from another tab, then open Books at 390 px width | The Books button is marked **new**. The report shows 1874–75 beside 1872–73 with the change, nothing runs off the side, and the list reaches the earlier and the running period |
| B26 | Dispatch timber from Pine Ridge, pause mid-trip and inspect the engine, Mill Creek and track | The close-up freezes, the station lists the approaching train and the block offers a second track |
| B27 | Resume through delivery, choose Show buyers on the map for paper, then inspect the map with reduced motion | Mill Creek supplies paper, Kingsport buys it and train details remain available without animation |
| B28 | Open Books after two complete periods | History switches between net worth, revenue, operating result and share price. The fiscal period selector highlights the chosen period |
| B29 | Start at 1×, then try Pause, 2× and 5× | February starts after 20 seconds of active play at 1×. Pause stops the clock. At 2× and 5× a full month takes 10 and 4 seconds respectively |
| B30 | Open Locomotives, compare two and six cars, then close the guide | Time stops in the guide and the prior speed resumes on close. The Atlantic is faster than the Mikado with two cars and slower with six |
| B31 | Plan a one-car centered Pine Ridge to Mill Creek shuttle. Use Compare locomotives to select Ten-Wheeler | The guide opens at one car, with the American at 40 mph and the Ten-Wheeler at 64. Cash stays unchanged until purchase |
| B32 | Toggle Grid in Build and Inspect. Point at Pine Ridge, then focus the map and press Right | Lines toggle independently of the square cursor. Square 3, 3 shows a logging camp. The next square is 4, 3. A centered route still costs $420,000 |
| B33 | Start the first timber train, pause during departure, resume and let it deliver | The train moves past a station clock and the scene freezes on pause. The first payment triggers fireworks. Dismissing the scene leaves the game running |
| B34 | Cross a stone bridge twice, then reach January 1894 | One stone arch scene plays. The Atlantic appears in the workshop. With reduced motion the captions remain and the moving scenes are hidden |
| B35 | Turn off Grid on each map. Follow the river through its bends, including rows 12 and 13 on Cedar Bend | Water stays connected. The readout says River and Bridge required at the center of each unbridged water square. On Cedar Bend the river moves from column 12 to 14 between those rows |
| B36 | At 320 × 568 on Cedar Bend, turn off Grid, dispatch timber from Greenbank to Alder Mill and pause during departure. Press Build track and immediately tap Greenbank, then lay a line to Dale | The first tap hits 4, 9 even as the toolbar wraps. The line ends at 9, 14. The scene sits clear of the map. Resume and dismiss it. The $300,000 survey remains ready to build |
| B37 | Read the speed buttons, Locomotives, Trains, Stations and the building panels | Speeds are in mph, track in miles and passenger traffic as light, steady or heavy. A moving train reads like 37 mph, bound for Mill Creek. No trip shows a duration, a length or a number per year. An American shows 40 mph, and 22 mph with eight cars. Nothing is measured in tiles or simulation seconds |
| B38 | In Build, drag a line with a detour, tap an earlier square of it, tap a distant square, then finish with taps. Repeat with Shift and the direction keys, and by touch | Track follows the drag. Tapping an earlier square takes up the rest. The distant square is refused with a message. The cost under the map follows each piece |
| B39 | Lay Pine Ridge to Mill Creek and build it. Compare the three station sizes at Mill Creek, place depots at both, then branch off the middle of the line | The Station tool opens with Mill Creek chosen. The blue outline grows with the size. After the second depot the panel suggests timber from Pine Ridge. The branch needs no station |
| B40 | Start several new games without the layout setting | Towns make different goods. The hint names towns that fit the map, and the first train suggested carries that timber |
| B41 | Choose a depot with the Station tool and upgrade it twice. Then use Second track on the line and build a tower with Signals, and try each on a square without track | The outline shows the next size, $100,000 and then $200,000 are charged, and a terminal is the largest size. The map marks the track to be doubled. A tower divides the block. Squares without track are refused with a reason |
| B42 | Open a station's page and compare it with the lines under its name on the map while a train loads there | Both list the same goods, mail and riders, and fall as the train loads. A mill with nothing ready shows 0 Paper on the map and None on its page |
| B43 | Run a timber shuttle and a coach for a year, then open Books and each train | Efficiency shows the freight train at about half of its cars filled. The trains are listed by net, and choosing one opens its page with the same measure |
| B44 | Open Great Divide. Zoom with the wheel over Halloway, drag empty land in Build, choose a spot in the overview, then press Whole map | Great Divide opens in full. The square under the pointer stays under it. The drag moves the map and starts no line. The overview moves the view and changes corner at the right edge |
| B45 | Zoomed in, drag from Harrow in Build. Pinch and drag by touch. Click a town, a train and a signal in Inspect | Track follows the drag from the town. Two fingers zoom and one moves the map. Each click opens what is under it. A drag opens nothing |
| B46 | Place a depot on open track, then a terminal within three squares of a town, and open the page of each. Run a train between two of your stations by choosing them on the map | The first is named after the nearest place and shows no passengers. The second takes the town's name and its passengers. Both can be chosen as stops |
| B47 | On Great Divide, lay a straight line across the western mountains and choose Tunnel under Hills. Build it and send a train through | The price changes with the choice. The map shows two portals and a dashed line, and the train disappears between them |
| B48 | Open the game without a scenario in the address. Choose Baltimore under Start at, lay track to Washington with Shift and the direction keys, build it and place a depot | Eastern USA opens in full in January 1830. The map moves to Baltimore. Both cities can be served and the line is priced |
| B49 | On Eastern USA with about thirty trains, run at 5× and open each page, then zoom in and move around | Names do not cover each other from afar. Drawing stays smooth, no page freezes the browser, and Stations lists only your stations |
| B50 | On a new Eastern USA game, look for Chicago on the map and under Start at. Run past January 1833 | It is on neither at first. Then the news says it was founded, and its name, town squares and entry appear |
| B51 | On a new game, build stations at two towns. Click the name at the top, type another, press Enter and reload | The name starts as New railroad, then joins the two towns. The new name stays after the reload. Escape leaves it alone, and clearing it brings back the suggested one |
| B52 | Choose Western USA in the map list. Zoom in on the Rockies and on the plains, then look for a coal mine, a packing plant and a ranch | It opens in January 1866 with the Pacific on the left. The Rockies are mountains and the plains are flat. All three industries are on the map |
| B53 | On Eastern USA press **New game**, choose 1930 as the first year and start. Look at the date, the treasury and Locomotives, then open the map again without a year in the address | It opens in January 1930 with $1,000,000, and Hudson and Berkshire are on sale. The same railway returns. Iron Valley offers no first year |
| B54 | Choose England in the map list. Look at the coast and the Pennines, open the locomotive guide, and find a harbor, a brewery and a textile mill | It opens in January 1828 with money in pounds and only the Royal George on sale. Ireland and France have no towns. All three industries are on the map |
| B55 | Choose Japan in the map list. Look at the four islands and the mountains north of Nagoya, then plan a line from Aomori to Hakodate and one from Shimonoseki to Kokura | It opens in January 1872 with money in yen. Open water parts the islands, and both lines need a ferry. Korea and Sakhalin are not on the map |
| B56 | Choose South Africa in the map list. Look at the mountains behind Durban and Cape Town and at the Karoo, find a diamond mine and a harbor, then start again from 1975 | It opens in January 1886 with money in pounds. Johannesburg, Maseru and Lourenço Marques are there. Mountains part the coast from flat high plains. From 1975 the money is in rand and Johannesburg is the largest city |
| B57 | Choose Australia in the map list. Look at the whole map, the mountains behind Sydney and Tasmania, then start again from 1955 | It opens in January 1855 with money in pounds. Broken Hill and Canberra are not there yet. Lake Torrens is land. From 1955 Canberra is there and the money is still in pounds |
| B58 | Join three towns in a row. Plan a coach between the two ends as a Local, then as a Limited, buy the Local and later change it | The Local names the middle town under both stops and quotes a fare to it. The Limited quotes a higher fare to the far end. The train list says which is which. A new station on the line appears in the route by itself |
| B59 | Lay a line over a trestle. Choose **Second track**, start on the line and drag along it over the bridge, go back a little, then build | Only squares of the line can be chosen. Everything but the bridge gets two tracks, lamps stand at both ends of it, and trains wait there for each other |
| B60 | On a large map, add a car the station does not make to a train, then look at the station list and open a station | The car is accepted with a note that it runs empty. The map has no freight under the names. The list shows a box for each carload waiting, and the station what it buys |
| B61 | On Eastern USA from 1830, run at 5× until 1836 or so, once with a line half drawn | The new locomotive rolls in on a card while the date keeps moving, and the card leaves by itself. The yellow notice stays. With a line half drawn, the card is in the panel |
| B62 | In the menu start Eastern USA with one cutthroat rival, then press **New game** and choose **No rivals** | The page opens showing the choices made. With no rivals the number disappears. Iron Valley never shows a number |
| B63 | Choose India in the map list. Look at the whole map, the climb behind Bombay and the Bengal delta, find a jute farm and a harbor, then start again from 1951 | It opens in January 1856 with money in rupees. Ceylon is not there and no borders are drawn. Jamshedpur appears only in later years. From 1951 it is there |
| B64 | Open a train and choose **Buy another like this**. Then search the list for an engine, open **New engines for these trains** and choose a newer one | The copy opens and has the same route and cars. Only the trains in the list change, for the price on the button |
| B65 | Click a train between stations with **Inspect** and **Signals** open, then a station where several wait | The train opens each time. At the station the page lists every train standing there. With **Build track** open the station's square starts a line as before |
| B66 | With more than eight trains, click one in the strip at the top of the panel, press the down arrow until the strip scrolls, then **End**. Open each panel. Repeat on a phone | The train opens each time, the strip keeps it in sight and the page does not jump. The strip is on every panel. On a phone it starts folded and opens in place |
| B67 | Start a new game, open **Signals** and choose **Signals on**, then **Signals off** | They are off at first. Lamps appear on the map with signals on and go with them off |
| B68 | On a train's page add a car, choose **Undo**, set two stops in a row to the same town, then take away the stop where a load aboard is going | The bar at the foot of the window confirms the car and takes it back. It explains why the same town is not a route, and the train keeps its old one. It names the load and changes nothing until **Change anyway** |
| B69 | With **Station** open, choose a square of your track near a town or an industry, then build there and open the station's page | Before you pay, the panel lists what the station would buy and the industries in reach. The page starts with the same list, and says how much of each is wanted |
| B70 | Zoom in on a town with a mill and click the small building beside its marker. Then follow **Take … to** from town to town | The building is clear of the track and the name. Its page says what it makes. Each click opens the next town and moves the map there |
| B71 | In the list of stations choose **Most Coal** and then **Most wasted**, open **Trains** and come back | The station with the most comes first. A line says what was wasted. The order is still the one you chose |
| B72 | Open a station and go on with **›** and the key **]**, past the last one. Click a train in **Trains that call here** | The panel and the page stay where they are and the map follows. The count of trains agrees with the list of stations. The train opens |
| B73 | Choose **Loads** above the map, from far and near. Reload the page. Turn it off and choose one freight | Boxes under your stations agree with the list of stations, four a cargo at most. The choice is remembered. With one freight chosen, only its boxes show |
| B74 | Play past a new year, start over with **New game**, then **Menu**, **Earlier copies** and the newest one | The list has a copy for the year and one marked replaced. The railway comes back as it was, with its trains |
| B75 | Open the same map in a second tab, look at the first, then choose **Play here instead** there | The first tab stopped and says why. After the button it goes on from the save, and the second tab has stopped |
| B76 | Open **Menu**, choose **Save to file** and look at the line under it. Start a new game and look again | It tells the date in the game of the last file. A new railway has no file yet |
| B77 | With a railway under way, click a station. Resize the window, click again, lay track by dragging, then open a page and close it | The map reaches the foot of the window. Each click finds its square. The place in view stays |
| B78 | With two notices waiting, use **1 of 2**, the cross and **Show notices**. Repeat at 375 pixels wide | One notice at a time lies over the map, clear of the overview, with its buttons. On the narrow screen they start folded |
| B79 | Run trains at 1×, zoom in and out, point at a notice, click one, then set **Arrival notices** to Off and reload | Each notice names train, station, cargo and money, sits clear of the overview and stays while pointed at. The click opens that train. Off shows none, and the choice is remembered |
| B80 | Play over the end of a fiscal period with a paused train. Use the card's lines, **Full report** and **Close**, at 1280 and 375 pixels wide | The card stays while the date moves on. Each line opens its train or panel. Nothing scrolls sideways, and Close removes it |
| B81 | With rivals on, play some years, open **Books** and read **Achievements**. Click a station and a named train there | Newest first under their years, ten at first and then all. The station or train opens. A railway saved before the list says from when it runs |
| B82 | Choose **Replay your history**. Pause, drag the year, play again, then **Close**. Repeat with reduced motion and at 375 pixels | The game is stopped while it is open and then runs at its former speed. Lines appear year by year, rivals dashed and named. With reduced motion it waits for **Play**. Nothing scrolls sideways |
| B83 | On Eastern USA turn on **Resources**, look at the whole map, zoom in twice more at a time, then reload. Also try England and Iron Valley, and a narrow window | The scenery fades. From far off only what is made shows, closer in the framed drawings join it, and none covers a name or another. The switch is still on after the reload |
| B84 | With **Resources** on, lay a line with **Build track** by clicking on and beside the marks. Choose a freight, turn on **Loads** and open a station | Track is laid as without it. Only that freight is marked. The waiting loads under the names stay in sight |
| B85 | On a phone, upright and on its side, pinch, drag, tap a square twice with **Build track** open, then drag a line from it. Turn the phone | The map starts close to the railway. The line follows the finger, and the map keeps its place when the phone turns |
| B86 | Pause while a new locomotive is on its card | The card leaves by itself. One yellow notice stays, and no other message covers the map |
| B87 | On the published game choose **Menu**, **Continue on another device**, **Send this railway**. Scan the picture with a phone and choose **Open it here**. Then try the same code again | The phone names the map, date and trains before it opens them. The second try finds nothing. The first device says that the railway was sent, until **Go on here** |
| B88 | Start the clock, open **Handbook** in the menu, find a word, open a result, then **Close**. Use **?** on each panel and page. Repeat from the main menu and at 390 pixels wide | The clock stands still while it is open. Each **?** opens the chapter for its panel. On the phone the contents and the chapter take turns. Closing returns to where you were |
| B89 | In **Menu**, **Lessons**, play each lesson by its cards alone. Skip a step, reload partway, and finish. Repeat at 390 pixels wide, and on its side | Each step ends when the thing is done, and one already done is passed over. A line is drawn around the button to press. A reload keeps the place. A railway under way in Iron Valley is asked about and kept as a copy |
| B90 | On Western USA open the page of a small town and of a large one. Build a station at each and look at what waits | Both buy passengers and mail. The small town says that it is too small to buy goods for its people. Both stations open with next to nothing waiting |
| B91 | Watch a train reach a stop on its route, and a Local reach a station on the way | The train's line says **At the platform** at the first and **Calling** at the second, and it stands longer at the first |
| B92 | In a short window, turn the wheel over the map past full zoom both ways, then over the side panel to its ends, then start over the page and keep turning as the map slides under the pointer | Over the map only the zoom changes and the page stays. Over the panel only the panel scrolls. The turn begun over the page goes on scrolling the page |
| B93 | On Western USA compare a small town with a large one, zoomed in and on the whole map | Each step of size is a square: cottages for village squares, paved and built up for city squares, scattered around the marker. On the whole map they are small and solid dots |
| B94 | With a train on the line, use **Go here now** on the stop behind it, then **Send to…** a station off its route | It runs on to where it can turn, without jumping, and comes back. It sells what the town buys, then takes up its route |
| B95 | On a real iPad and a real iPhone in Safari, held upright and then on its side, open a large map, tap the **All freight** list and a name field, then press **Whole map** | Every tool is in sight, except that on an upright phone they slide sideways. Nothing else runs off the screen, and the page does not stay zoomed in. Until now this was only checked in Chrome at the sizes of both |
| B96 | With several trains, open one from the list, then use ‹, › and the keys **[** and **]**. Edit a route and press **]** | The next train opens each time. While a route is being changed the key does nothing |
| B97 | Press **Build track**, then **Remove track**, and choose a square, then one where several lines meet, with **One square** and with **Whole section**. Repeat at 390 pixels wide | The track that would go is red. The directions and any refusal are in sight above the button |
| B98 | Lay a branch with a switch, send a train down it and then **Send to…** a station behind it. Join the branch in a triangle and send it again | The train runs on to a station or tower before it turns. With the triangle it can go around instead. A stop that cannot be reached is refused with a reason |
| B99 | Control a rival, take or give cash, then try to trade its shares. Declare bankruptcy with bonds left, then again | Trade waits for the next stockholders' meeting. The second bankruptcy is refused until the bonds are repaid |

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
| Explain why the paper counter stayed at zero | Can someone distinguish production from a completed delivery? |
| Find the money earned by a single train | Can someone distinguish its receipts from company cash and fares? |

### Recording a defect

Use a short title naming the decision that failed. Include map, starting cash, origin and destination tiles, intermediate points, route stops with their cars and leaving rules, engine, speed and save version. Give the smallest sequence that reproduces it. State the predicted and observed values and the first simulation second at which they diverge. For a financial error include the last known correct cash figure, the disputed receipt and whether reloading changes it.

## New checks as time enters the game

The first calendar release needs tests for a leap across multiple closes, a tariff change during a journey, replacement on return, reserved cash during reload and a low-cash recovery path. The [modernization fixtures](modernization.md) supply the expected behavior. Keep these future tests distinct from the current release evidence.

Last updated: 2026-12-28 by Claude
