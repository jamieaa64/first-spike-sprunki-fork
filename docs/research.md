# Original game research

[Handbook](README.md) · Evidence and recommendations, not current behavior

This page checks the First Spike plan against the 1990 IBM PC game. **Authenticity is the goal.** The owner wants a game inspired by Railroad Tycoon that plays authentically. Where this plan and the original differ, prefer the original's rule unless there is a stated reason. Names, art, text and code remain our own. It extends the [feature inventory](inventory.md), whose source keys M and S are used here. Page numbers are printed manual pages.

**R** is [bluddy/rails](https://github.com/bluddy/rails) at commit 6487ea2, an MIT-licensed OCaml remake of the DOS game. Its comments compare it with the original's behavior. It is one author's reconstruction and has not been checked against the DOS program here. Treat R as strong evidence, not proof. Use it to understand the original's rules. Write the code and set the values independently.

## Direction

The plan covers the right systems. The largest gaps are below.

| Topic | Original | First Spike today | Recommendation |
| --- | --- | --- | --- |
| Trains | Two to four scheduled stops, up to eight mixed cars, car changes at each stop, optional wait until full (M 64–79) | Built, with the same limits | Add the other station buildings later |
| Pay | Sensitivity to time and distance falls from mail, through passengers, to bulk. The manual calls bulk a flat fee by the ton (M 82) | Built. Five classes, with mail the most sensitive and bulk the least | See [pay as built](#pay-as-built) |
| Falling rates | Rates tend to fall over time (M 82). In R the calendar year and the scenario's start year both reduce pay | Rates follow consumer prices, and only the demand for speed lowers them. See [money over time](#money-over-time) | Built with dated engines, so that players can keep up |
| Time | One simulated 24-hour day stands for a two-year fiscal period, so an hour of train movement is a month (M 150). Bond interest is charged each December | Monthly books and a yearly report | A monthly close is an First Spike choice, not a historical rule |
| Costs | Train, track and station maintenance, and interest (M 101) | Built. Upkeep for trains, track and stations, interest on an overdraft, and maintenance shops that save 75 percent (M 61–62) | Add bonds later |
| Stations | Depot, station and terminal reach 1, 2 and 3 squares. Their areas may not overlap (M 56–58) | Built, on any square of the player's track, up to the original's 32 on small maps. Enlarging a station costs the full price of the new size | Built with a choice of size at placement. Count each city square in reach instead of the whole town |
| Track | Single or double. With the dispatcher on, one train per single-track block, and class sets right of way (M 53, 69, 88–93) | Built, with signal towers and double track by the block and orders to hold or proceed | |
| Rivals | Up to three. Rate wars, stock and takeovers (M 107–112) | Up to three, depending on the map, with rate wars, stock and takeovers | Playtest the pace of a takeover |

The designer notes say that without competition the game was "just a puzzle, or a race to accumulate cash" (M 172–173). First Spike's current goals, serving towns and delivering a quota, are close to that description.

## How the original paid for a delivery

R computes pay per car from distance, average speed, cargo class, calendar year, scenario start year and difficulty. See `car_delivery_money_and_speed` in its `src/rails_lib/backend/train.ml`. In outline:

- Distance matters most for mail and progressively less for each class below it. Speed matters for every class, but a constant added for the lower classes makes it matter less for them.
- The year appears in two divisors, so rates fall throughout the game. The first of them hits mail and passengers hardest.
- The economic climate does not appear. It affects construction costs, cargo supply and borrowing instead (M 103).
- A successful rate war doubles pay, and an ongoing one halves it.

R and the manual disagree about bulk cargo. The manual says distance and speed do not matter. R keeps a small effect from both.

This answers the first part of [open question 1](inventory.md#questions-that-remain-open) to the extent that R is accurate: the decline follows the calendar year, adjusted for the scenario's start year, and differs by cargo class.

## Design history

**D** is Jimmy Maher, [Railroad Tycoon](https://www.filfre.net/2017/03/railroad-tycoon/), The Digital Antiquarian, March 17, 2017. It is a secondary source that draws on Soren Johnson's interviews with Sid Meier and Bruce Shelley and on Russell Sipe's book.

| Finding in D | What it means here |
| --- | --- |
| Hauling only passengers and mail was the best way to earn, and players could ignore production chains | **A risk in the agreed pay change.** Mail and passengers need limited demand, and bulk needs enough volume to compete. Test the best passenger, mail and freight openings against each other before settling values |
| The whole game runs at the pace of the economy. An early trip from Baltimore to Washington could take six months, and each train stands for many | Choose the calendar pace before pay and costs, because everything else is balanced against it |
| The game has two halves, running trains and running the company. Settings let players lean toward either | Keep both. Let a player automate dispatching or turn off aggressive rivals |
| Priority shipments give players a reason to keep running trains once routes are set | Built |
| Meier says the three rivals were written in the last two weeks. They do not run real trains | A first rival can be simple. It needs its own money, track and stations, but not simulated trains |
| Limits of 32 trains and 32 stations were enough, and the fixed 100 years avoided a long, already decided ending | Supports leaving large maps until last and giving a career a fixed end |

### DOS map and animation observations

**Observed 2026-12-25.** In [ClassicReload’s playable DOS edition](https://classicreload.com/play/railroad-tycoon.html) the startup screen identified version 455.02 and 1990. With VGA and the eastern USA scenario, the opening news appeared over a regional map. Displays offered regional, area, local and detail views. The F4 detail view had a white cursor spanning one square, repeated terrain symbols, a small overview and no always-visible lines between squares. The display options observed were station boxes and a resource map. The Game menu listed animations among its features. This check does not establish every shortcut or default in other editions.

Major Thriftwood’s DOS longplay shows the [square cursor and clustered terrain around Baton Rouge at 4:41](https://www.youtube.com/watch?v=bekpo1o6rh4&t=281s), [annual car supply and demand at 5:25](https://www.youtube.com/watch?v=bekpo1o6rh4&t=325s), [waiting and accepted goods at 5:51](https://www.youtube.com/watch?v=bekpo1o6rh4&t=351s), [a train alongside the terminal at 6:31](https://www.youtube.com/watch?v=bekpo1o6rh4&t=391s) and [river bends at 8:31](https://www.youtube.com/watch?v=bekpo1o6rh4&t=511s).

**Zooming.** The manual has four displays: regional, area, local and detail. Each new one centers on the pointer. A small window shows the world with a box around the part on screen (M 23–24, 28–30). The area display leaves out the terrain, and building needs the detail display. **Current behavior** follows the pointer and the boxed overview. Our zoom is continuous, keeps the terrain at every scale and allows building at any of them.

**Map size.** Eastern USA is 256 × 192 squares with 109 cities, of which 91 exist in 1830. A square is 6.25 miles across, and the coasts, rivers and heights are real. See [how it is made](scenarios.md#a-region). The original's limits of 32 trains and 32 stations do not apply on the two USA maps, at the owner's request. They stay on the smaller maps. Memory in a PC of 1990 may explain them, but we have found no source that says so. City sizes follow the census. The choice of cities and the places of industries are our own. How the original settled its map is not established by our sources, so the founding years and the pace of growth are our choice. Fares still use the same length for a square as on the smaller maps, so a short line can pay from the start.

Western USA is as large, with 110 cities, of which 68 exist at its start in 1866, and a square is 8 miles across. The original's western world also begins in 1866 and runs from the Mississippi to the Pacific (M 12, 149–150).

**Starting years and opening money.** The original gives each world one first year (M 149–150). Later starts are at the owner's request, as in the Deluxe version ([W](series.md)), so that a short career can also reach late engines. The manual names one opening sum, $1,000,000, half from bonds and half from stockholders, and no exception for any world (M 95). R (`player.ml`) also opens with the same sum everywhere. The owner recalls that it differed by region, and we have found no source for that. Ours does differ, by map and by first year, because our prices follow the value of the dollar and the original's do not.

**Restaurants and hotels** (M 61–62). Both earn from passengers delivered to their station, and a hotel earns twice as much for four times the price. R (`backend_low.ml`) pays a fixed sum for each passenger car, whatever the distance, and books it as other income. Ours does the same for each rider. The sums are our own. A restaurant costs as much as a maintenance shop, as in the original, and pays for itself after 20 full coaches, where R's needs five. Our trains arrive more often. In R a hotel also keeps waiting passengers from leaving, which the manual does not mention, and ours does not.

**Named trains** (M 68). A train that sets a speed record between two stops can be named, in up to 24 letters, and earns 25% more from passengers. The name can change only after another record, and goes with the train. Ours follows all of that. R (`player.ml`, `backend_low.ml`) keeps one record for the whole railroad and asks for a clear margin. We do the same, with a margin of 10% chosen by us. The original interrupts play to ask for the name. Ours offers it and lets the game go on.

**The original's rules for the West** (M 82, 97, 150). East–west cargo pays double and north–south half, bond rates are lower, and a line from east of the Mississippi to the Pacific earns $1,000,000. Ours has all three on Western USA. The bonus is $10,000 in 1872 dollars, because both it and the original's equal one opening treasury. As in R (`player.ml`), the bond rate counts bonds in pairs. These points differ or are our own:

- Pay by direction follows the manual's figures. R (`train.ml`) counts one and a half times the distance across and half the distance up or down, and stops once the line is joined. Ours stays, since the manual names no end.
- R pays the bonus when stations stand far enough east and west, joined or not (`backend.ml`). We ask for connected track, as the manual's words do, and list the cities that count.
- Rivals gain from the direction of a route but cannot earn the bonus.

**First Spike today.** A switchable grid makes placement explicit, and the cursor still identifies individual squares with the lines off. See [operating rules](operations.md#inspect-the-railway). Original station, bridge, workshop and fireworks scenes keep the railway visible while play continues. Their triggers and timing are our choices. The footage does not establish DOS equivalents for all four.

### Laying track

**Current behavior.** The player chooses every square of a line, as in the original. R's map view (`mapview.ml`) moves a cursor with eight direction keys and lays one piece of track when Shift is held. Ours does the same with the arrow keys and Q, E, Z and C, and adds dragging and tapping. Until December 25, 2026 the game drew a straight line between two chosen towns, which took the decision away from the player.

Track can run anywhere on land and branch off the player's own line. A station of any of the three sizes is then placed on that track, as R requires (`trackmap.ml`). These points are our own:

- A line is priced as a whole and paid for when the player presses Build track. R charges for each piece as it is laid.
- A station can stand on any square of the player's track, as in the original, as long as its area does not overlap another's (M 56–58). Ours takes in a whole town when the town's middle is within reach. The original counts the city squares in the area one by one. Fares follow the distance between the stations.
- R asks for straight track under a station. We allow bends and switches.

### Tunnels

**Current behavior.** The original offers a tunnel when a straight piece of track would be steep enough. Its engineers work out how long it must be to come out at the height it went in. It is straight, level and cannot be double tracked (M 53–54). R limits it to nine segments and charges $20,000 a mile, with two miles to a square, refuses to pass under water or other track, and needs high ground to start from (`check_build_tunnel` in `tilemap.ml`, `constants.ml`). We keep the shape, the length, those refusals and the single track. These points are our own:

- The tunnel is found along the line the player has drawn, and either end may be the lower one.
- The price is $340 a square. It keeps R's ratio to a wooden trestle, which costs $50,000 for two segments (M 52).
- The hill must rise two steps above the mouths, in place of R's minimum height.
- Rivals do not build tunnels.

### Different maps

The manual describes variation across starts (M 149–150). **Current behavior.** Each new game deals the towns' industries out afresh. The rules for a playable start are ours, and so is the choice to leave towns, rivers, hills and outlying places alone. In 3,000 deals for each map, Iron Valley gave 159 different layouts and Cedar Bend 2,528, and every one met the rules.

### Calendar pace

The opening route takes 8 seconds each way. These figures come from arithmetic, not playtesting.

| Seconds per month | One-way opening trip | A century at 1× | A century at 5× |
| ---: | ---: | ---: | ---: |
| 30, the test value in [modernization](modernization.md#calendar-contract) | About a week | 10 hours | 2 hours |
| 20, current | 0.4 months | 6 hours 40 minutes | 1 hour 20 minutes |
| 5, earlier | 1.6 months | 1 hour 40 minutes | 20 minutes |
| 1.5 | 5.3 months | 30 minutes | 6 minutes |

**Current behavior.** The 1990 manual describes relative speeds from Frozen through Turbo (M 21–22) and maps a day of train operation to two financial years (M 150). D reports an early trip could consume six months. First Spike keeps the two-year reporting period. We chose 20 seconds per month to give the player time to watch trains and make several deliveries before the year turns. This is our pacing choice. We have no measurement of DOS wall-clock speed.

The interface shows mph and miles for flavor. We chose two miles per map square and 40 mph for the American. No trip shows a duration, a length or a number per year, because calendar time in this game is not literal running time. The scale and speeds are ours, and they change only what is displayed.

**What the original shows.** This follows R's screens, which have not been compared with the DOS program for this point. The engine shop lists speed in mph, horsepower and price (`choose_engine.ml`). The engine page gives a top speed and rated speeds by train and grade (`engine_info.ml`). A moving train reads "Speed: 40 mph, bound for" and a station, and one that is not moving gives the reason (`train_report.ml`). Miles count the track a railroad owns (`balance_sheet_view.ml`). None of these screens gives a trip a duration or length. The owner wants the same, and rejected trip times in seconds, minutes and hours, and trips per year. We leave out horsepower.

In [first-year runs](../test/handbook.mjs) starting at second zero with one American, one car, centered stations and rivals off, the five-second month gave two paid coach arrivals between Pine Ridge and Kingsport. A third at second 60 belonged to January 1873. At 20 seconds per month the same line pays 11 times before January. The Pine Ridge to Mill Creek timber run rises from 4 to 15 loads. Its empty return still takes eight seconds. The earlier financial experiments below predate this change. Annual upkeep and rival activity now span more trips.

### Locomotives

**Current behavior.** The original sold historical engines (M 64, 151–160). Ours were invented until the owner asked for real ones. The guide now lists twenty-two types that ran in the United States, in our own drawings and paint. Prices, speeds, the penalty for extra cars and last years on sale are ours, chosen so that each type has a use in its time.

| Engine | First sold here | Why that year |
| --- | --- | --- |
| Best Friend | 1830 | Entered service in South Carolina at the end of 1830 ([Smithsonian](https://gutenberg.org/cache/epub/51976/pg51976-images.html)). Sold from January, so that a game starting then has an engine |
| Grasshopper | 1832 | The Atlantic, built by Phineas Davis for the Baltimore and Ohio ([Wikipedia](https://en.wikipedia.org/wiki/Atlantic_(locomotive))) |
| Norris 4-2-0 | 1836 | The George Washington climbed the Belmont incline that July ([American-Rails](https://www.american-rails.com/4-2-0.html)) |
| American 4-4-0 | 1845 | First built in 1837. Sold from the year Baldwin bought a license to build it ([Wikipedia](https://wikipedia.com/wiki/4-4-0)) |
| Camel 0-8-0 | 1848 | Ross Winans, for the Baltimore and Ohio ([B&O Railroad Museum](https://www.borail.org/collection/bo-no-305/)) |
| Mogul 2-6-0 | 1860 | First with a swiveling front truck. Earlier rigid ones date from 1852 ([American-Rails](https://www.american-rails.com/moguls.html)) |
| Consolidation 2-8-0 | 1866 | Lehigh Valley Railroad ([American-Rails](https://www.american-rails.com/consolidation.html)) |
| Ten-Wheeler 4-6-0 | 1868 | First built in 1847 ([Wikipedia](https://en.wikipedia.org/wiki/Septimus_Norris)). **The later year is ours**, because the figures describe a fast passenger engine |
| Shay | 1880 | Lima built the first that year, and the last in 1945. About 18 mph at most ([Wikipedia](https://en.wikipedia.org/wiki/Shay_locomotive), [American-Rails](https://american-rails.com/shay.html)) |
| Atlantic 4-4-2 | 1894 | Atlantic Coast Line ([Wikipedia](https://en.wikipedia.org/wiki/4-4-2_(locomotive))) |
| Pacific 4-6-2 | 1902 | Missouri Pacific ([Wikipedia](https://wikipedia.com/wiki/4-6-2)) |
| Mikado 2-8-2 | 1904 | Northern Pacific, the first to order many. Single ones came a little earlier ([American-Rails](https://www.american-rails.com/npsteam.html)) |
| Berkshire 2-8-4 | 1925 | Lima's A-1 demonstrator ([American-Rails](https://american-rails.com/articulated.html), [Encyclopedia.com](https://www.encyclopedia.com/history/dictionaries-thesauruses-pictures-and-press-releases/locomotives)) |
| Hudson 4-6-4 | 1927 | New York Central ([Encyclopedia.com](https://www.encyclopedia.com/history/dictionaries-thesauruses-pictures-and-press-releases/locomotives)) |
| GG1 | 1934 | Pennsylvania Railroad, 100 mph in passenger service, retired in 1983 ([Wikipedia](https://en.wikipedia.org/wiki/Pennsylvania_Railroad_class_GG1)) |
| Mallet 4-6-6-4 | 1936 | Union Pacific Challenger, built until 1944 ([Wikipedia](https://en.wikipedia.org/wiki/Union_Pacific_Challenger)). The original calls the same type a Mallet. A true Mallet uses its steam twice, and this one does not |
| E-unit | 1937 | [Wikipedia](https://en.wikipedia.com/wiki/EMD_E-unit) |
| F-unit | 1939 | The FT demonstrator ([Wikipedia](https://www.wikipedia.com/wiki/F_unit)) |
| Big Boy 4-8-8-4 | 1941 | Union Pacific, 25 built until 1944, in service until 1962 ([Wikipedia](https://en.wikipedia.org/wiki/Union_Pacific_Big_Boy)) |
| GP7 | 1949 | [American-Rails](https://american-rails.com/gp7.html) |
| SD40 | 1966 | [Production figures](https://www.hazegray.org/rail/product.htm) |
| FP45 | 1967 | Santa Fe ([Wikipedia](https://en.wikipedia.org/wiki/EMD_FP45)) |

The years were checked in search results and not in the full articles. The Shay, GG1, Mallet, Big Boy, Rocket, Deltic and Eurostar were added on 2026-12-26 at the owner's request. Electric engines need no wires here, as on the map of Central Europe. England has [its own list](#british-locomotives).

### British locomotives

**Current behavior.** England's shops sell these fifteen types, in our own drawings and paint. Prices, speeds, the penalty for extra cars and last years on sale are ours. Each is priced and set beside the American engine of the same years, and each period has a quick engine and a strong one. The original starts England with the Planet alone (M 151–160). Ours starts with the Royal George, since the Planet did not run until 1830.

| Engine | First sold | Why that year |
| --- | --- | --- |
| Royal George 0-6-0 | 1828 | Timothy Hackworth built it in 1827 for the Stockton and Darlington ([Wikipedia](https://en.wikipedia.org/wiki/Timothy_Hackworth)) |
| Rocket 0-2-2 | 1829 | Won the Rainhill trials that October. Its top speed there is given as 29 or 30 mph ([Science Museum](https://collection.sciencemuseumgroup.org.uk/objects/co26704)). Sold from January |
| Planet 2-2-0 | 1830 | Robert Stephenson, for the Liverpool and Manchester ([Wikipedia](https://en.wikipedia.org/wiki/Planet_(locomotive))) |
| Patentee 2-2-2 | 1834 | The type that followed the Planet. Stephenson supplied early ones by 1835 ([Wikipedia](https://en.wikipedia.org/wiki/2-2-2)). **The exact year is from general knowledge** |
| Iron Duke 4-2-2 | 1847 | Great Western, built from 1846 ([Wikipedia](https://en.wikipedia.org/wiki/GWR_Iron_Duke_class)) |
| DX Goods 0-6-0 | 1858 | London and North Western, built 1858 to 1874 ([Wikipedia](https://en.wikipedia.org/wiki/LNWR_DX_Goods_class)). The manual says 1855 |
| Stirling Single 4-2-2 | 1870 | Great Northern ([Wikipedia](https://en.wikipedia.org/wiki/GNR_Stirling_4-2-2)) |
| Midland Spinner 4-2-2 | 1887 | Midland Railway ([Science Museum](https://collection.sciencemuseumgroup.org.uk/objects/co205779/steam-locomotive-number-673)) |
| Webb Compound 0-8-0 | 1893 | London and North Western ([Wikipedia](https://en.wikipedia.org/wiki/LNWR_Class_A)) |
| Claud Hamilton 4-4-0 | 1900 | Great Eastern ([Wikipedia](https://en.wikipedia.org/wiki/GER_Classes_S46,_D56_and_H88)) |
| Gresley A1 4-6-2 | 1922 | Great Northern ([Wikipedia](https://en.wikipedia.org/wiki/LNER_Gresley_Classes_A1_and_A3)) |
| Stanier 8F 2-8-0 | 1935 | London, Midland and Scottish ([Wikipedia](https://en.wikipedia.org/wiki/LMS_Stanier_Class_8F)) |
| A4 4-6-2 | 1935 | London and North Eastern ([Wikipedia](https://en.wikipedia.org/wiki/LNER_Class_A4)) |
| Deltic | 1961 | British Rail Class 55, 100 mph, withdrawn by the end of 1981 ([Wikipedia](https://en.wikipedia.org/wiki/British_Rail_Class_55)) |
| Class 47 | 1962 | British Rail's most numerous main line diesel ([Wikipedia](https://en.wikipedia.org/wiki/British_Rail_Class_47)) |
The years were checked in search results and not in the full articles. Central Europe has its own list, below.

## Central Europe

**Current behavior.** The original sold its European engines from a separate list (M 151–160). Ours is our own choice of real continental types, so that something is for sale in every year from 1900 to 2000, with a quick engine and a strong one in most periods. Prices, speeds, drag and last years are ours.

| Engine | First sold here | Why that year |
| --- | --- | --- |
| Prussian G 7 | 1893 | First of the G 7.1 ([Wikipedia](https://en.wikipedia.org/wiki/Prussian_G_7.1)) |
| de Glehn Atlantic | 1900 | Nord Atlantics ([Wikipedia](https://en.wikipedia.org/wiki/List_of_Chemins_de_Fer_du_Nord_locomotives)) |
| Prussian P 8 | 1906 | Ordered that year ([Wikipedia](https://en.wikipedia.org/wiki/Prussian_P_8)) |
| Bavarian S 3/6 | 1908 | [Wikipedia](https://en.wikipedia.org/wiki/Bavarian_S_3/6) |
| Swiss Crocodile | 1920 | SBB Ce 6/8 II delivered ([Wikipedia](https://en.wikipedia.org/wiki/SBB_Ce_6/8_II)) |
| DRG 01 | 1926 | [Wikipedia](https://en.wikipedia.org/wiki/DRG_Class_01) |
| DRG E 18 | 1935 | [Wikipedia](https://en.wikipedia.org/wiki/DRG_Class_E_18) |
| DRG 50 | 1939 | [Wikipedia](https://en.wikipedia.org/wiki/DRB_Class_50) |
| SNCF 242 A 1 | 1946 | In service that year ([Locomotive Wiki](https://locomotive.fandom.com/wiki/SNCF_242.A.1)). Other sources date the rebuilding from 1942 |
| DB V 200 | 1956 | Series production; the prototype ran in 1953 ([Wikipedia](https://en.wikipedia.org/wiki/DB_class_V_200)) |
| DB E 40 | 1957 | Sources differ between 1955 and 1957 ([Wikipedia](https://en.wikipedia.org/wiki/DB_Class_E_40)) |
| Swiss Re 6/6 | 1972 | Prototypes ([Wikipedia](https://en.wikipedia.org/wiki/SBB_Re_620)) |
| TGV Sud-Est | 1978 | **A liberty.** The two pre-production sets left the works in July 1978 ([Wikipedia](https://en.wikipedia.org/wiki/Development_of_the_TGV)). The first production set was delivered in April 1980 ([Wikipedia](https://en.wikipedia.org/wiki/TGV)) and service began in 1981 ([Wikipedia](https://en.wikipedia.org/wiki/SNCF_TGV_Sud-Est)). Selling it from 1978 lets an eighty-year career from 1900 reach it |
| Eurostar | 1994 | Passenger service began that November, at 186 mph ([Wikipedia](https://en.wikipedia.org/wiki/British_Rail_Class_373)). It joined London to Paris and Brussels. Ours is sold in Central Europe, since England's engines stop with British types |

The years were checked in search results and not in the full articles. The paint in our drawings follows general knowledge of each railway and was not checked against sources.

- **Only one 242 A 1 was built.** Selling as many as the player likes is a liberty.
- **British engines.** The original also sold the Webb Compound, Claud Hamilton, A1 and A4 on its European map. We leave British types to the England map. That is our own choice, agreed with the owner.
- **Electric engines** need no wires here. This is a simplification.
- **The TGV is the high point**, at the owner's request: much faster and dearer than any engine before it. The Eurostar of 1994 goes a little beyond it. On test runs of five years it earned 30 to 80 percent more than the Re 6/6 with two cars of passengers or mail, and 8 to 30 percent more with four, over lines of 45 to 75 squares.

### Japanese locomotives

**Current behavior.** Twenty-one real types are sold on the Japan map. The original has none, so there was nothing to follow. Their prices, speeds and drag come from the real figures, by the relation that the engines of the other maps show. [Research for Japan](research-japan.md#4-locomotives-and-trainsets) has the table, the sources, the method and what is unverified.

### Australian locomotives

**Current behavior.** Twenty-three real types, from 1855 to the Pilbara diesel of 2005, are in the shops of the Australia map. The original has no figures for them, so railway history is the source, by the same method as Japan's. [Research for Australian locomotives](research-australia-engines.md) has the table, the sources, the changes made by judgment and what is unverified. Most early steam engines have no recorded top speed, and much of the early paint is not known.

### South American locomotives

**Current behavior.** Twenty-six real types, from the first engines of Chile to a train of 2024, are in the shops of the South America map. The original has no map of South America, so railway history is the source, by the same method as Japan's. [Research for South American locomotives](research-south-america-engines.md) has the table, the sources, the changes made by judgment and what is unverified. Most steam engines there have no recorded top speed, and little of the paint is known.

### South African locomotives

**Current behavior.** Twenty-one real types, from 1859 to the Gautrain, are sold on the South Africa map. The original has none, so railway history is the source. Their prices, speeds and drag come from the real figures by the same method as Japan's. [Research for South Africa](research-south-africa.md#4-locomotives) has the table, the sources, the changes made by judgment and what is unverified. Most steam engines there have no recorded top speed, so ours are estimates.

### Money, rivals and economy

The remake's `region.ml` (R) gives Britain and Europe the same money sign, stored as `\`, and the United States `$`. We read this as the place where the original's font holds the pound sign, and use £ on Central Europe. Amounts still follow the American price index, so a pound here buys what a dollar does. No exchange rates or European inflation are modeled. R's European map starts in 1900, as ours does. R also doubles distances there; we do not.

The goods follow the original's European economy (M, supplement and reference card) and R: wool to textiles, grapes to wine, nitrates to fertilizer and steel to arms. Each of our industries makes one thing, so R's forts and power plants are left out. Towns buy arms and wine instead. The world wars are not modeled.

### City figures

The populations are for each city proper, from census and official figures as given by Wikidata, the English Wikipedia and the Wikipedias in the cities' own languages. A figure may be from up to five years from the year shown. Boundary changes show in the figures. A `*` in [europe.mjs](../scripts/europe.mjs) marks each figure that is our estimate, most of them filling a missing census. The choice of 109 cities is our own.

## Japan

**Current behavior.** The original has no map of Japan. The owner asked for one, and [later games of the series](series.md) have it. What we read beforehand, with corrections, is in [the research for Japan](research-japan.md).

**The map.** It is turned by 15 degrees, which lets a square be 4.35 miles in place of about 5.5. Coasts come from Natural Earth and heights from ETOPO1. [Scenario authoring](scenarios.md#a-region) lists what was done by hand: one square of water, fifteen rivers and Lake Biwa.

**Industries.** Silk, tea, fish, rice and sake are Japan's own here, and the rest is shared with the other maps. The [research](research-japan.md#5-industries) cites sources for silk, coal and steel. The other trades are general knowledge. These points are ours:

- The arrival years are close to real events and mostly not checked. Steel follows the Yawata works of 1901. Textile mills are there from the start, because a spinning mill ran at Kagoshima in 1867.
- Industries are dealt out anew in each game, so silk or coal can turn up where Japan had none. High ground, low ground and the sea are the only limits.
- Silk shrinks after 1930, when its price collapsed in the Depression. The rate is ours: each silk farm, mill or weaver has an 8% chance of closing each year, and none open by themselves. The month of the news line is ours too. As on the other maps, later kinds also slowly take the place of old ones.
- Silk, tea, sake and fish are paid as fast freight, and cocoons and rice as slow freight.

**Money.** Yen on screen, on the American price index, as with pounds in England. In 1872 a yen was worth about a dollar. The great inflation after 1945 is left out, because it would wipe out every debt. This is a deliberate liberty.

**Rivals.** Morning Coast, Inland Sea Union and Snow Country, and their presidents, are invented. They were not checked against real firms or people. The nationalization of 1906 is ignored.

**War and disaster.** The wars are not modeled, there is no arms cargo, and no game begins between 1937 and 1950. The game makes no jokes in those war years or in 1954. That is a choice of ours.

**Wars on the other maps.** The original's manual speaks of the world wars only in the histories of its engines (M), and we found nothing in R that makes a war happen. In Europe arms are an ordinary cargo in both. Ours stays the same: a war changes no trains, prices or cargo. As an addition of our own, each map has quiet years and plain news lines for its wars, the American Civil War included, see [surprises](operations.md#surprises).

### Japanese city figures

The figures are in [japan.mjs](../scripts/japan.mjs), in three sets that are kept apart:

| Set | Figures | Where they come from |
| --- | ---: | --- |
| Counted | 938 | From 1920, the census as given in the Japanese Wikipedia's [table of city populations](https://ja.wikipedia.org/wiki/都道府県庁所在地と政令指定都市の人口順位), each for the city's bounds of that year. Before 1920, registration counts from [Demographics of the Empire of Japan](https://en.wikipedia.org/wiki/Demographics_of_the_Empire_of_Japan), the [list for 1889](https://en.wikipedia.org/wiki/List_of_Japanese_cities_by_population_(1889)) and the tables for 1873 and about 1875 in the Japanese Wikipedia's [early city populations](https://ja.wikipedia.org/wiki/近代以前の日本の都市人口統計) |
| Later bounds | 112 | 28 smaller cities from 1970 to 2000, from the [Cabinet Office's census file](https://www5.cao.go.jp/keizai-shimon/kaigi/special/future/keizai-jinkou_data/csv/file01.csv). They count the land each city had in 2014, so they are too high |
| Estimated | 58 | Ours, rounded, from general knowledge. They fill 1872 for cities without an early count, and 1950 for the 28 smaller ones |

Sizes between those years are drawn evenly. The counts of 1945 are not used. Kokura stands for the five towns that became Kitakyushu in 1963, and Takada for Joetsu. The founding years of the seven Hokkaido towns are from their articles in the Japanese Wikipedia, and mark the first settlers or the first village office. The choice of 109 cities is our own.

## South Africa

**Current behavior.** The original has no map of southern Africa. [Later games of the series](series.md) go there. What we read beforehand, with corrections, is in [the research for South Africa](research-south-africa.md).

**What the game leaves out.** Much of this railway was built and run by people working under coercion and discrimination: convicts, indentured workers, and Black workers who did most of the heavy labor and were pushed out for white ones after 1924. Its trains and stations were segregated, and it carried migrant workers to the mines. This light game does not model any of that, and it does not claim that the story was otherwise. So people are never a cargo, there is no migrant, convict or removals mechanic, and passengers have no classes by race. The game makes no jokes about these things. No colonial figure is a hero, a president or a portrait. The sources are in [telling it honestly](research-south-africa.md#9-telling-it-honestly).

**Industries.** The places are close to where each trade stood, by the lists of towns in [scenarios.ts](../src/scenarios.ts). These points are ours:

- The [research](research-south-africa.md#5-industries-and-cargo) cites sources for gold, diamonds, steel and coal fuel. Most other arrival years are from general knowledge and not checked. Coal starts in 1880, steel in 1934 with the Pretoria works, and coal fuel in 1955 with Sasolburg.
- A gold mine crushes its own ore on the spot, so it sends metal and needs no smelter. Copper, iron and platinum are all "ore".
- Sugar goes to a jam factory, so that a first game has a chain with a finished product.
- Diamonds travelled in tiny amounts. Here they come in carloads like everything else.
- Sugar and diamonds are paid as fast freight and cane as slow freight, with diamonds a class higher than sugar.

**Money.** Pounds on screen, on the American price index, as in England. The rand replaced the pound in February 1961 at two to the pound. A game that begins before then keeps pounds to its end, and one from 1975 has rand from its start. The figures are never doubled. This is a deliberate liberty.

**Rivals.** Aloe Coast, Karoo Star and Thornveld Junction, and their presidents, are invented. One web search for each set of names found no railway and no known person, which is not proof. After 1910 the railways were a state concern, so private rivals are a liberty.

**Names.** Each city has one name, the one it had for most of the years the map covers. So the map says Lourenço Marques, Pietersburg and Port Elizabeth in every year. The [list of later names](research-south-africa.md#9-telling-it-honestly) is not used.

**News.** The months come from the year pages listed in [the research](research-south-africa.md#8-easter-eggs-and-newspaper). Jack the baboon did work the signals at Uitenhage in the 1880s with James Wide, by [most accounts](https://en.wikipedia.org/wiki/Jack_(baboon)), but the month and year shown are ours. The figure of 69 dead at Sharpeville is the official one of the time, and later work puts it higher.

### South African city figures

The figures are in [south-africa.mjs](../scripts/south-africa.mjs), and with a source for each in [south-africa-cities.csv](data/south-africa-cities.csv). They are kept in three sets:

| Set | Figures | Where they come from |
| --- | ---: | --- |
| Counted | 596 | The [Cape census of 1891](https://archive.org/details/cu31924030434561), Table XVIII, for 1875 or 1877 and 1891. The 1911 Encyclopædia Britannica for the census of 1904. Union and South African censuses as compiled at populstat.info. United Nations yearbooks. For 2001 and 2011, urban areas from the census by way of [citypopulation.de](https://www.citypopulation.de/en/southafrica/). Some from Wikipedia |
| Other bounds | 18 | Counts for a larger or smaller area than the years before. Johannesburg's of 2001 and 2011 take in the whole Witwatersrand |
| Estimated | 279 | Ours, rounded, from general knowledge |

- **Everyone is counted.** Several old tables give white residents apart, and some give only them. Those figures are never used as a town's total. Where only such a figure was found, as for early Swaziland, the town has an estimate instead.
- **Townships belong to their city.** Soweto is in Johannesburg, Mdantsane in East London, Soshanguve in Pretoria, and Evaton and Sebokeng in Vereeniging. Some figures of 1970 still leave out townships that the law had placed in a homeland, as at Newcastle and King William's Town, so those sizes are too low.
- 43 of the 117 towns have no count at all up to 1970. Their early sizes rest on estimates.
- populstat.info, by Jan Lahmeyer, states no license. Its [remarks](http://populstat.info/remarks.html) offer the raw data of one country free of charge, and sell larger sets. Only 288 figures for this one country were taken from it, and they were not checked against the printed census.
- Sizes between those years are drawn evenly, and stay level after the last count. The choice of 117 cities is our own. Founding years mark the town or its municipality, not the first people there, who in most places came long before.

### Choosing an engine

The manual compares a Ten-Wheeler hauling a short passenger train with a Consolidation hauling six coal cars (M 63). It illustrates the purchase decision and regional engines (M 64, 151–160). Our guide lets the player try both lengths on level track or compare an actual route. The Atlantic and Mikado demonstrate the reversal with our own timings. The comparisons are by service role. Each model in First Spike uses the same grade calculation with its own strength, and steam and diesel upkeep both depend on price, age and the longest consist. The game never mentions the original on screen, at the owner's request. The closest manual pages by role are American M 152, Ten-Wheeler M 153, Consolidation M 152, Atlantic M 154, Mikado M 153, Blue Arrow M 155, Titan M 156, White Comet M 160.

### Pay as built

[pay.ts](../src/pay.ts) follows the structure described above: a distance term that weakens from mail to bulk, a speed compared with a standard that rises every year, and a general decline. Lumber stands beside the original's slow freight, furniture beside manufactured goods, and grain, timber and ore keep the classes R gives grain, wood and coal.

Three values are ours. A full car of any class earns on one scale, so the original's 25 percent bonus for mail is left out. One tile counts as four of the original's, because our maps are small. Without that, bulk beats mail even on the longest line.

Both maps were tested with every pair of towns, for ten minutes each, using the best engine and train length for each traffic. Bulk earned most on most lines under about nine tiles, and mail on most lines over thirteen. Passengers came close behind on lines between large towns. No traffic was best everywhere.

### Does modernizing pay?

`node scripts/century.mjs` runs one nine-train network from 1872 to 1972 and replaces engines at a fixed age. It starts with $30,000, which pays for a stone bridge and a second track. The economy, the industries and the towns are held still.

| Shops | Replace at | Operating result, 1872–81 | 1912–21 | 1962–71 | Cash in 1972 |
| --- | --- | ---: | ---: | ---: | ---: |
| One | 10 years | $55,408 | $37,688 | $21,152 | $13,423 |
| One | 15 years | $55,408 | $30,143 | $21,629 | $81,452 |
| One | 20 years | $55,408 | $36,317 | $3,985 | $116,165 |
| One | 30 years | $55,408 | $20,494 | $21,197 | $84,026 |
| One | Never | $55,408 | −$7,131 | −$233,019 | −$289,986 |
| Three | 10 years | $59,720 | $44,182 | $32,764 | $80,217 |
| Three | 15 years | $59,720 | $40,940 | $31,232 | $157,911 |
| Three | 20 years | $59,720 | $43,531 | $22,187 | $204,795 |
| Three | 30 years | $59,720 | $32,423 | $30,003 | $186,736 |
| Three | Never | $59,720 | $4,053 | −$30,616 | $49,749 |

One shop means only the engine shop that comes with the first station. Three adds a maintenance shop at two more towns. The results include priority shipments.

With one shop, replacing engines about every 20 years leaves the most cash. With three, 20 to 30 years does best. A railway that never modernizes loses money in the last decade, and ends with much less money or none. Earnings are well below those measured before signals, because nine trains now wait for each other.

### Changing cars

Cars are free, and changing them takes time. The owner remembers the original this way. The manual agrees as far as it goes: it speaks of the time needed to change cars, which a switching yard cuts by 75% (M 61–62), and names no price. R does charge, $5,000 a car, returned when a car is dropped (`constants.ml` and `train_station.ml`), and its time also grows with each car added or removed. We follow the owner and the manual. A second for each car is our own value. Until 2026-12-26 an extra car cost $240. The figures in [balance](balance.md) were measured with that price.

## Finance reference

- A railroad starts with $1,000,000: a $500,000 bond at 4 percent and 100,000 shares at $5 (M 95–96).
- New bonds cost more with each bond outstanding and in worse climates. None can be sold once the rate reaches 9 percent (M 96–97).
- Shareholders judge the average return on investment over five years. The president cannot be fired while the treasury holds at least half the stock (M 96).
- Cash may go negative. A company that ends the year below zero is charged 12 percent of the shortfall (M 98). This is a simple model for the emergency credit rule that [modernization](modernization.md#before-enabling-expenses) leaves open.
- Bankruptcy is available at any time. It bars new track until cash is positive and the remaining bonds are repaid (M 98).

## Recommended changes to the build order

The [milestones](design.md#subsequent-milestones) have not been changed. These are proposals for the owner.

1. **Split milestone 1.** Start with persistent IDs, a calendar and dated cash entries. Next add pay by elapsed time and era. Then add operating costs, dated engines and replacement. Each part can be played and tested by itself.
2. **Design train movement once.** Return trips are currently worked out from a train's elapsed time across two endpoints. Multi-stop service and signal blocks both break that. Give each train an ordered stop list, a current leg and a position on the track when service editing is built, even though signals come later.
3. **Bring service editing forward if milestone 1 grows.** It is the activity the player repeats most.
4. **Put an owner on trains, track and stations with the new IDs.** Rivals can stay in milestone 6, but adding ownership later would mean another save conversion.
5. **Keep large maps last.**

## Agreed on 2026-12-24

The owner accepted the split of milestone 1 above and the change of pay. The first part was IDs, calendar and books. The pay rules followed, then running costs and engines. That completes milestone 1. Service editing came next. It stores each train's current leg, as recommended above.

The owner also found the opening prices too high for 1872, so all money was divided by ten. The balance between prices, pay and upkeep is unchanged.

### Money over time

On 2026-12-26 the owner found that the opening still paid too well, and asked for a dollar to be worth in the game what it bought in each year. Costs had been the same in every year while pay fell by the calendar, so a first line repaid itself in three to nine months in the 19th century and far more slowly in the 20th.

**This departs from the original on purpose.** There, rates tend to fall over time (M 82), and in R both the calendar year and the start year reduce pay. Ours follow the Federal Reserve Bank of Minneapolis's [consumer price index](https://www.minneapolisfed.org/about-us/monetary-policy/inflation-calculator/consumer-price-index-1800-), and so do costs. Customers still expect faster trains each year, which lowers the real pay of slow ones, most of all for mail and passengers. Pay at the start is a third of what it was in 1872, so that a first line repays its cost in about two years.

The index is of consumer prices, not of railway costs or freight rates, and is an estimate before 1913.

An automatic player ran each map twice for 40 years, against friendly rivals. It was never dismissed. See [balance](balance.md#forty-years-on-each-map).

**Stations and shops.** Stations pay double when new, and maintenance shops cut upkeep. The manual gives a new station double rates until the current fiscal period ends (M 59), and a period is two years (M 150). There are three station sizes (M 56–58) and engine shops, where new trains start (M 61). The first station comes with one (M 57).

**Signals** (M 53–54, 88–93). Right of way follows the original's classes (M 69). Ours differ from the original in these ways:

- Signal towers may stand on 45-degree bends. The original asks for straight track. On the Pine Ridge to Kingsport line, no tile would have qualified.
- A second track is laid through a whole block at once, not tile by tile.
- A train that has waited half a year goes before every class. The manual has no such limit, and on a busy line bulk freight could otherwise wait forever.
- With signals switched off, the lower class waits in a siding, as with the original's No Collision option (M 93). Two tracks let both run, and trains of one class settle it by age. The manual mentions neither.

New track can join two blocks that each hold a train. Both trains then finish their run, passing through each other if they meet, and the limit applies from the next train on.

Signals make busy lines a real limit. In ten minutes on Pine Ridge to Kingsport, two mail trains carry 33 loads on single track, no more than one train alone. One tower near the middle raises that to between 55 and 61, and a second track to 66.

**Rivals and rate wars** (M 107–110). As in the original, rivals have money, stations and track, but no real trains. The council's vote, half and double rates, the ban on new facilities during a war and the three-tile loss follow the manual. These points differ or are our own:

- Votes compare total carloads. The manual says the council looks at every cargo the town supplies or demands, but gives no formula.
- A rival's route never brings in more than $130 a month in 1872 dollars, about what a good train of the player's earns. Without this limit, trial games on Eastern USA gave rivals six times the player's cash.
- On Eastern USA a rival builds about once in 18 months. At the pace of the smaller maps, trial rivals had taken 100 of 106 cities by 1850.
- A rival's income, its service to a contested town and its timing are our own values. On Pine Ridge to Mill Creek, over 20 games, a neglected town was always lost, one train held about 60% of the vote without settling the war, and two trains on double track held about 70% and always won.
- Cutthroat rivals run extra trains in one war at a time and pay for them. Before this, rivals brought at most 1.5 carloads a month against 1 to 20 of the player's, and in 18 trial games they won one war and bought no shares. The owner remembers the original as easy to win once you knew how, but now and then it went bad, and that is the aim here. A player that never answered an attack or bought its own shares was then taken over in 5 of 13 forty-year games: both on Eastern USA, both on Great Divide and one of two in England, but none elsewhere. It won 88 wars and lost 65. Stronger trains and quicker raids were tried and were too harsh. Later, new stations got two quiet years. On Eastern USA a player who bought back its shares then won 8 wars and lost 12 in two games, against 1 and 22 before. One who did nothing was still taken over in 5 of 6 games on the three hardest maps. In R the rival's side of the vote grows with what the player leaves uncollected (`backend.ml`), which we do not copy.
- The original keeps stations of different railroads at least five squares apart (M 108). We have one station for each town, so a railroad enters a rival's town through the rival's station.
- Iron Valley has at most one rival, Cedar Bend and Great Divide two, and each region three. Rivals do not fight each other.
- R starts rate wars only with cutthroat competition. We follow that. Our friendly setting is the default.

**Bonds, stock and takeovers** (M 95–98, 111–112). These follow the manual: opening capital split between a bond and stockholders, a 4% first bond, rates that rise with each bond and in bad times, no sales at 9%, interest each December, trades of a tenth of the opening shares, a split at $100, stockholders who judge the price each fiscal period, safety for a president whose treasury holds half the shares, new shares offered by a newly served town, bankruptcy, control above half of a rival's shares, a tender at twice the price, and orders to a controlled railroad. R supplied the share price and stockholder formulas (`player.ml` and `stock_market.ml`): net worth plus 2.5 times the period's receipts, divided by the shares, and dismissal after five more bad meetings than good ones. Points that differ or are our own:

- Stockholders are never pleased by a price below the last one. R looks only at the average, which called a falling price a success in a trial game. The manual says a fall makes them angry (M 96).
- Taking money from a controlled railroad lowers its share price at once, and giving money raises it. Without this a player could buy control, empty the treasury and sell the shares at the old price.
- An order moves the price by its share of what the public holds. That matches the manual's 10% on the opening issue, and grows as public shares run out.
- The economy changes each January, by our own odds. It affects bond rates, construction costs and cargo supply.
- A bond is $4,000 and there are 1,000 opening shares, to suit our opening cash.
- A town always offers to buy shares when its first station joins an existing railway and stockholders are content. The manual says it may.
- Fees on bond sales, which the manual mentions without a figure, are left out.

Over 20 simulated games of up to 30 years on Cedar Bend, a president who ran no trains was replaced every time, at the median in 1888. One train was enough to keep the job.

**Losing the railway to a rival.** A cutthroat rival can take the player over (M 107, 111), and the economy changes track costs, cargo supply and rivals' income (M 103). R (`ai.ml`, `station.ml` and `tilemap.ml`) shows that only cutthroat rivals buy the player's stock, one rival at a time and never against a treasury with a majority, and that costs and supply both follow the factor 4 plus the climate, from 0 in a panic to 4 in a boom. These points differ or are our own:

- A rival starts only when its cash and a year of receipts could pay for control, and then buys 100 shares in about one month out of four. R weighs the two companies' values instead.
- A rival sells its holding, one order a month, once your treasury holds half of the shares or you control the rival.
- Only track costs follow the economy. Stations, towers and engines keep their prices. Orders from buyers keep their pace.
- A rival the player controls does not compete in a rate war.

In 20 simulated games on each map against cutthroat rivals, a player with one or two trains who ignored the purchases always lost the railway, at the median between 1880 and 1884, about 18 months after the first purchase. One who bought shares from the first purchase on kept it in 14 to 20 games of 20. Buying half of the shares in the first year always worked, and costs about $3,200 at the opening price on Iron Valley.

Rivals can fill a small map within a few years. After that a player can only grow through rate wars.

**Bridges, floods and wrecks** (M 52–54, 80). There are three kinds of river bridge. From the manual: prices in the ratio 1 to 4 to 8, a trestle that can carry only one track, a steel girder bridge that comes later, stone that hardly ever washes out, upgrades, no work on a bridge while it is out, and a wreck that costs the train and every load of the same cargo on the railway. R (`player.ml` and `constants.ml`) shows one possible washout a year from the fifth year on, repaired a year later, with girders at a quarter of a trestle's risk and stone at an eighth. These points differ or are our own:

- A trestle has a 1 in 8 chance of washing out each year. R's odds come to about 1 in 64 for each bridge, which suits its large maps. Ours have few crossings.
- Girders go on sale in 1880. The manual gives no year. It dates the first all-steel railroad bridge in America to 1879 (M 131).
- Trains stop at the last signal before the gap, or leave by another way if there is one. A train already past that signal is lost.
- Any line over the river gets a bridge. The original allows only straight bridges over one river square.
- Rivals build trestles, as in R, but floods spare them.

**Ferries** (M 52–53). From the manual: a ferry is built like track over an ocean or large lake, may curve, carries one track, is very slow and cannot be damaged. In R it costs what track costs (`backend.ml`) and moves at 5 mph with any engine (`backend_low.ml`). These points are our own:

- Ours go 10 mph, since at 5 a crossing of a few squares would take most of a year.
- A line through a river mouth joins a ferry and a bridge. In R such a line cannot be built.
- Rivals never use ferries.

**Breakdowns.** These are our own addition, made at the owner's request. In the manual an aging engine only costs more to maintain (M 71, 175), and a train that misses its service only runs up larger bills (M 62). Mechanical failure appears as a cause of real wrecks, not as a rule (M 80). A search of machine-read text of the manual, technical supplement and player aid cards on 2026-12-26 found no breakdowns or boiler explosions. That does not rule out an undocumented event in the program. Ours delay a train and never destroy it. The ages, chances and repair time are ours.

**Country stations.** A railway can build stations at farms, camps and mines away from towns, as the original does (M 56–58). Where those places are is ours. The original lets a station go on any suitable track whose area does not overlap another station's, and adds up whatever that area holds. Ours do the same since December 25, 2026. One with no town in reach has no passengers or mail, but a works there takes its material.

**Hold and Proceed signals, and collisions** (M 80, 89–92). The orders, the return to normal after one train, and the losses follow the manual. As in R (`backend_low.ml`), trains collide when more share a place than its tracks allow, in either direction. These points differ or are our own:

- Only a train let in by Proceed can start a collision. New track can join two occupied blocks, and switching signals back on can leave several trains in one block. Those trains pass each other safely, because the player gave no order.
- Trains collide within half a tile of each other. R compares map squares.
- Trains stop by themselves before a washed out bridge. In the original the player has to set those signals to Hold (M 174).

Track can be taken up for the value of its land (M 54). The original removes one section at a time and sets the land's value by the terrain. We remove a stretch up to the next signal or switch, and pay a third of plain track's price. Unlike the original, we refuse to remove track that a train needs.

**Cargo and later industries** (M 82–85, A). The original has 11 kinds of cargo in each world. Coal alone becomes steel, steel becomes manufactured goods, livestock becomes food, and one carload makes one carload. Ours follow those chains, and the pay classes follow the order of the list on M 73. Petroleum makes goods in the original. These points differ or are our own:

- We found no cargo or industry tied to a date in the manual. Ours arrive by year at the owner's request, so that the economy changes during a game. The original's 1832 tutorial already has a steel mill (M 42).
- The years are ours, near events known from general knowledge and not checked: Drake's oil well in 1859, Chicago's Union Stock Yards in 1865, Carnegie's Edgar Thomson steel works in 1875 and the Ford Model T in 1908. The cotton and paper years are rough.
- Lumber, furniture, fuel and automobiles are our own cargo. Cotton and textiles belong to England in the original, and we have them in the United States.
- The original's worlds differ slightly in resources and industries (M 149). In ours, only Western USA has ore, metal and fruit. Those three, their years and the later western dates are our own and rough.
- Harbors, river landings and power plants on the USA maps follow R (`tile.ml`): a harbor supplies manufactured goods and buys grain and coal, a landing buys grain and coal, and a power plant buys petroleum, wood and coal. The original has them from the start. Our power plants arrive in 1882 in the east, the year Edison's Pearl Street station opened, from general knowledge and not checked, and in 1892 in the west, which is ours.
- Small maps get few later kinds. The owner wants small maps kept simple and continents diverse.

**England** (M 82, 149–151, and the World Economies Chart on the player aid card). The original's England carries mail, passengers, beer, livestock, manufactured goods, hops, textiles, steel, chemicals, cotton and coal. Harbors supply cotton and hops and buy goods. Ours follows that list and those chains. As in R (`freight.ml`), beer is fast freight, hops slow freight and chemicals bulk. These points differ or are our own:

- An industry here makes one thing, so harbors bring only cotton. Hops come from hop gardens, which England had.
- R's steel mill, factory and glass works are there from the start, and so are ours. Salt mines and chemical works arrive in 1840 and automobile plants in 1905. Those years are ours and not checked. Automobiles are not an English cargo in the original.
- Glass works make merchandise, the same cargo as factories, and no separate pottery.
- Every town buys beer and livestock. In R villages take beer and cities livestock.
- Harbors also buy coal, which the manual's supplement says went by sea.
- Cotton keeps the slow freight class it has on the American maps, though R counts it as bulk.
- The rivals keep the names they have on every map.

**A changing map** (M 58, 86–87). Industries open, close and change type, also those the player paid for, and engineers look for a site within three tiles. As in R (`tile_develop.ml`), development favors the place a train last served, larger towns resist growth more, and mines cannot be bought. Prices keep R's ratio to the opening treasury, so a sawmill costs 40% of it. These points are our own:

- Changes come once a year, at rates we chose. Before the later industries were added, in six simulated centuries a map saw 12 to 18 changes to its industries. The original's far larger map can lose one more often without closing a railroad's only line.
- The last industry of each kind never closes, so that the Cedar Bend contract always stays possible.
- Loads under way are still paid for after their buyer closes.

Before the later industries were added, of 60 games of Cedar Bend run without any reaction to these changes, 48 still delivered the ten loads of furniture within 25 years.

**Heights and grades** (M 51, 53). As in R (`backend_low.ml`), only climbs cost time, the loss grows with the square of the grade, and bridges are level. These points are our own:

- The size of the loss. An ordinary train takes half as long again up a grade of 2% and twice as long up 3%. Until 2026-12-26 it took three and five and a half times as long. The DOS game, version 455.00, played that day in a browser, rates the Grasshopper on its engine page as below, and the formulas in R's `engine_info.ml` give the same figures. R's column marked 3% is worked out for 4%. In R a moving train loses about as much, by a rule of squares (`backend_low.ml`).

  | Cars | Level | 2% | 3% |
  | --- | ---: | ---: | ---: |
  | 1 | 20 mph | 13 mph | 10 mph |
  | 2 | 15 mph | 10 mph | 8 mph |
  | 3 | 12 mph | 8 mph | 7 mph |

- The warning. The original stops and asks whether to go ahead with each section of 1.5% or more (M 51). We use the same limit but only mark the pieces and warn, because a line is planned as a whole here and nothing is paid until it is built.
- How power counts. In R, speed is horsepower divided by weight and grade together, up to the engine's top speed (`train.ml`), so a strong engine with a light train loses nothing on a small climb. We have no horsepower. The time each extra car adds on the level (`drag`) also sets the loss on a climb, by `strain` in `engines.ts`. An American with three cars loses what every train did before. Empty cars count like full ones, as on the level.
- Every train takes the same way, the quickest for that ordinary train, even where a strong engine would be quicker over the hill.
- Trains choose the quickest way. R looks for the shortest.
- Curves cost nothing. In the original they slow trains too.
- The slope under the engine counts, not the steepest under the whole train.

**The efficiency report.** The manual describes carloads available and carried with their percentage, ton-miles traveled and delivered with theirs, and revenue for each ton-mile (M 104–105). It covers the open fiscal period and the one before. R counts what is available as what was picked up plus what was lost (`efficiency_report.ml`). We follow both, with these differences. We count carloads and car-miles because our cars have no weight. Carloads count at delivery, not at pickup. Loaded miles follow the track, not the straight line, so a detour does not look like empty cars. The two periods have a column each. The list of trains below the report is ours. R also shows tons for each mile of track, which the manual does not mention and we leave out.

**The two-year report.** The manual gives a balance sheet and an income statement by fiscal period (M 99–101). Its assets are cash, treasury stock, other railroads' stock, facilities, industries, real estate, track and rolling stock, valued mostly at cost, with stock at what it would bring and track at its price in normal times. Loans and stockholders' equity are set against them to give the profit. R lists the same rows (`balance_sheet_d.ml`), and keeps upkeep and interest apart from purchases (`income_statement_d.ml`). We follow those rules, except that we have no real estate. These are our own choices: the period is set beside the one before it, where the original sets this period beside the lifetime; the sheet is stored at the end of each period; freight is one line, not three; and track miles, the efficiency report (M 104–105) and the stock price graph (M 102–103) are left out.

Mail grows with towns, as current behavior. In the original, houses and city blocks supply both mail and passengers. A station adds up the supply within its radius, so a larger station reaches more of both (M 56–57, 83). R (`tile.ml`) gives a city tile 24 units of mail to 32 of passengers, and a village tile 4 to 12. A station only has demand for a cargo or not (M 40, `station.ml`), with no count of orders. We follow those points: mail rises with a town's size, larger stations draw more in the passenger proportions, and mail orders refill in full. The scale is ours. Each town has a single size, so we do not separate the city and village ratios, and a town of five keeps the earlier one load every eight seconds. The limit of six open orders and 12 loads in stock is also ours. In a 20-year test with one eight-car American from Pine Ridge to Mill Creek, towns of size 3, 5, 10 and 20 gave 183, 302, 478 and 478 loads. Every size gave about 302 before. Three such trains took 1,186 loads at size 20. One car carries the same 150 loads at any size, so growth only matters where the trains can take it.

**Jam notice.** The game counts the time trains wait for each other and points out the worst signal. This is our own aid. The original leaves the player to see it on the map.

We also checked whether the Continental level is too harsh, over 20 simulated careers for each case. The robots replaced engines after 20 years.

| Plan, all between Pine Ridge and Mill Creek | Jam notice | Outcome | Middle years served | Middle score |
| --- | --- | --- | ---: | ---: |
| Two trains, one track | Ignored | All dismissed | 76 | $1,492 |
| Two trains, one track | Followed | All retired | 100 | $11,002 |
| Four trains, two tracks | Ignored | All dismissed | 60 | $1,474 |
| Four trains, two tracks | Followed | All retired | 100 | $7,834 |

Following it meant one second track in the first plan, and usually a second track and one signal tower in the other. Waiting costs twice, since a late train makes fewer trips and is paid less for each. Easier levels pay enough to hide this. With dismissal switched off, the crowded railways only fell deeper into debt, so the stockholders were not the cause. We kept the original's pay for the level.

A stop with no list leaves the train's cars as they are, as the original's "no changes" does (M 75–76). Until December 25, 2026 ours took the empty cars off instead.

**Priority shipments** (M 85–86). R shows that a request asks for a class of cargo, that any car of the class carries it beside a normal load, and that requests become more common as the network grows. Its file is `src/rails_lib/backend/priority_shipment.ml`. The fee and the odds are our own values. Unlike R, a request always joins two connected towns and asks for a class its origin supplies, because our small maps would otherwise offer many that cannot be delivered.

Passengers are part of every stage: coaches need IDs, dated fare entries, running costs and scheduled stops along with freight.

## Difficulty and careers

Following M 16, there are four levels with careers of 40, 60, 80 and 100 years. The level changes what a delivery pays. A career can be ended at any time, and Books shows what that would bring (M 32). Signals and cutthroat rivals raise a difficulty factor that scales the result (M 17–18).

The numbers come from R. `src/rails_lib/backend/train.ml` multiplies pay by seven less the level. `ai.ml` divides rival earnings by ten less the level. `player.ml` washes out no bridge on the easiest level, limits how many other companies you may hold, and adds up difficulty points each year. `retirement_bonus.ml` has the steps of the score, including three quarters for a president who was forced out.

Our own choices are these. The level names, posts, thresholds and words are ours. The thresholds are set for our smaller sums of money. We have no complex economy, so we leave its share out and the factor stops at 90%, though M 18 says 100%. A year counts signals only if they were on all of it, so switching them on just before January gains nothing. The manual lets a president raise the level and play on. We end the game.

R also halves height differences on the two easier levels. We have not done this, because routes and their times are worked out without the game's level. Its other level effects concern things we do not have or model differently: slums, the opening share price, interest after bankruptcy, supplies lost in a rate war and a rival's appetite for takeovers.

## Still unverified

- Rival behavior, industry opening and closing odds, map dimensions, and engine prices and speeds.
- R's accuracy against the DOS program. [Wikipedia](https://en.wikipedia.org/wiki/Railroad_Tycoon_(video_game)) says the MS-DOS version was released as freeware in 2006. D describes the publisher's free download as the 1993 Deluxe edition, so check which edition a copy is. Timed deliveries in DOSBox could settle the pay questions. Freeware can be played for research, but its art, text and code are still under copyright and must not be copied into First Spike.
- A [VOGONS thread](https://www.vogons.org/viewtopic.php?t=105451) that reportedly decompiles the revenue routine. The site refused automated access, so it needs to be opened in a browser.
- The two 1991 strategy books listed in the inventory.

## Retirement score

First Spike caps the calculated retirement score at lifetime operating receipts. This is our own balance rule. The first playtest review found that a president could earn a substantial post simply by retiring with the opening treasury. The cap leaves the previous calculation intact once receipts cover the score.

## South America

**Current behavior.** [Later versions of the series](series.md) have South America. The map follows [the research](research-south-america.md), which is now background. Its town figures, as the map uses them, are in [south-america-cities.csv](data/south-america-cities.csv) and [south-america.mjs](../scripts/south-america.mjs).

**Choices and departures.**

- **Frame and scale** are as proposed: 7.45 miles a square, center 56.9 W 30.8 S, parallels 23 and 38 S.
- **Heights** use uneven steps, fine near the sea and wide above 900 m. With even steps the whole Andes came out as 9 and there was no pass.
- **Rivers.** The Iguaçu and Jacuí are not in Natural Earth and are drawn by hand, roughly. The Paraguay River is there under the name Paraná. Two lagoons of the south coast are widened by hand.
- **Towns.** 111 of the research's 129. One of each close pair is left out: Tafí Viejo, Campana, Mercedes in both countries, Talcahuano, Quillota, San Felipe, La Serena, Niterói, Jundiaí, São Carlos, São José dos Campos, Barra Mansa, Santana do Livramento, Gualeguaychú, San Fernando, Linares and Necochea.
- **Figures.** 284 are counts, 28 cover a wider area and 387 are estimates of ours. 111 of those estimates are a 1990 size for every town, so that a game begun in 1950 still grows. Most towns simply got their last figure times 2.2; fifteen large cities got a rounded guess of their own. None is a count.
- **Brazil's municipal counts** of 1872 to 1920 took in the country around a town. For 23 towns they are replaced by estimates, worked back from the town count of 1940.
- **Towns with no count.** 21 still have none, mostly Argentine. A short search on 2026-12-26 found no town figures to replace the guesses.
- **Cargo.** Coffee is new, and yerba mate as one small producer. Nitrates, copper as "ore", quebracho as timber and soy as grain use what the game has.
- **Vineyards** of this map may stand on high ground, since Mendoza is too high for the other maps' kind.
- **Dates.** Cars wait until 1946, not 1919, because a car plant here needs steel. Coffee estates close after 1929, which the research did not propose. Nitrates fade after 1920.
- **Engines.** The British ones are sold until the map has its own.
- **News.** A line whose month we could not confirm is given November in the list, so that it is printed in December. The news and the quiet years follow the research. The tales are a rhea, capybaras and a parrot of our own. The seventh-son tale is left out.
- **Rivals.** Cordillera Austral, Tres Ríos and Serra & Mar, and their presidents, are invented. One search for "Serra & Mar" found no such company, which is not proof.

## Australia

**Current behavior.** The original has no map of Australia. [Later games of the series](series.md) go there. What we read beforehand is in [the research for Australia](research-australia.md). The map is the south-east with Tasmania, by the owner's choice, and not the continent.

**Whose land this is.** This is the land of many Aboriginal peoples, who had shaped it for thousands of years, the grasslands that made the wool trade among it. It was taken by force, and the killing went on well into the years the game covers. Much of the wealth was made by their work, by that of Pacific Islanders in the Queensland cane, some of them kidnapped or tricked, and by miners and laborers, the Chinese among them, who were attacked and later kept out. Children were taken from their families. This light game has people only as passengers, and leaves nearly all of this out. The [research](research-australia.md#10-telling-it-honestly) has the sources. The news tells a few of these things in plain lines that say who did what, and the game never calls the land empty.

**Choices and departures.**

- **Gauges** are left out. One company would not have built three of them. The news has a line when rails meet at Albury and when one gauge joins the capitals.
- **No new cargo.** Wool, wheat, coal, ore, gold, sugar, wine, fruit and the rest are already in the game. Silver, lead and zinc are "ore". Rice is left out.
- **Factories wait until 1915.** The research proposed 1901, but a factory here needs steel, and the first steel mill comes in 1915.
- **Harbor.** Australia has a harbor of its own, like South Africa's without diamonds, so that no harbor offers to buy what the map does not have.
- **Gold** fades after 1918, and woolen mills after 1975. The second year is an estimate. Wool itself does not fade.
- **Money.** Pounds, and dollars for a game begun in 1966 or later, as the South African map changes to rand. No first year is that late, so every game keeps pounds, although the news reports the change. The figures are never doubled.
- **Wars** get one plain line at each end, and their years have no fun. There is no line about the war of 1899 to 1902, which was fought elsewhere.
- **News.** A line whose month we could not confirm is printed in December. The lines the research marked unchecked were checked against the saved articles, and the Eureka line is left out because it falls before the first year. The tales are about a drop bear, a platypus and kangaroos, and none touches war, violence or disaster.
- **Rivals.** Murray & Pacific, Great Dividing and Bass & Coral, and their presidents, are invented. One search for each found nothing, which is not proof. Most real Australian railways belonged to governments, so private rivals are a liberty.
- **Names.** Each town has one name. Bendigo is Bendigo and Peterborough is Peterborough in every year.
- **Engines.** The map sells [its own types](#australian-locomotives).

### Australian town figures

The figures are in [australia.mjs](../scripts/australia.mjs), and with a source for each in [australia-cities.csv](data/australia-cities.csv). The choice of 126 towns is our own.

| Set | Figures | Where they come from |
| --- | ---: | --- |
| Counted | 1,585 | 893 from population tables in [Wikipedia](https://en.wikipedia.org) articles, 317 from [Victorian Places](https://www.victorianplaces.com.au/), 118 from [Queensland Places](https://www.queenslandplaces.com.au/) and 257 from colonial and Commonwealth census volumes and yearbooks on [archive.org](https://archive.org/details/census-1854-1) |
| Other bounds | 50 | A larger area, usually a capital with its suburbs, or a figure its source does not trace to a census. 35 from Wikipedia, 14 from archive.org and 1 from Victorian Places |
| Estimated | 218 | Ours, rounded, from general knowledge and not checked against any table |

- **Many of the old counts left Aboriginal people out**, and the figures were not corrected for it. The New South Wales table of 1871 to 1901 [says so](https://archive.org/details/nsw-census-1901-part-6), and until 1967 the constitution excluded Aboriginal people from the published totals of the Commonwealth.
- **No figure from populstat.info is used.** The research had 596 of them. It states no licence. Where a year had no other count, the size is drawn between the counts around it, or rests on an estimate of ours.
- **Estimates matter most at the two ends.** 95 towns have no count by 1861, 18 none by 1901, and ten none at all, Canberra and the Gold Coast among them. The capitals after 1901 are mostly estimates.
- **Four counts are left out** because their bounds jump: Ballarat, Bendigo and Castlemaine of 1854, which count only a township, and Bendigo of 1911, which drops the area counted in 1901.
- Victorian Places and Queensland Places reserve all rights. Only single census figures were taken. Figures read from scanned census tables may have wrong digits.
- Sizes between the years are drawn evenly and stay level after the last count.

Last updated: 2026-12-26 by Claude
