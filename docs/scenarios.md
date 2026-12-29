# Authoring a scenario

[Handbook](README.md) · [Current atlas](atlas.md) · [Scenario definitions](../src/maps/scenarios.ts)

Start with one decision that the existing maps handle poorly. A new region could offer a cheap, slow riverside line and an expensive crossing that saves enough time to win passenger business. Write down the comparison you expect a player to make. Check it with the simulation before investing in the artwork.

## Map fields

| Field | How to choose it | Check |
| --- | --- | --- |
| id | Unique, stable URL and storage identifier | Opening another map leaves the original save alone |
| title, hint | Short selector label and a credible opening suggestion | A player can follow it from a fresh account |
| cols, rows | Number of tiles | Pixel dimensions are 40 times each value. Up to 28 × 17 fits at full size. A larger map opens zoomed out, best at 8 to 5 |
| seed | Reproducible scenery seed | Reloading preserves visual landmarks |
| cash | Starting dollars | Include two depots, track premiums and the cheapest locomotive |
| river | Function from vertical pixel coordinate to horizontal pixel coordinate | Preview water tiles and bridge segments, especially along bends |
| hills | Function of tile column and row. These are mountains | Review mountain charges at the boundary |
| knolls | Column, row, height and radius of each lower hill | Keep towns and the opening line level |
| towns | Ordered name, column, row and demand records | Placement squares do not overlap and centers are on land |
| places | Farms, camps and mines away from towns: ID, name, column, row and a raw producer | At least four tiles from every town, on dry land. A test checks this |
| sites | Other industries, in and beside the towns, with their own coordinates | At least one permitted depot can reach each intended producer |
| later | IDs of the industries that only some maps have, with the year each arrives. On a region those of the first year or before are there from the start | Every material has a maker and every product a buyer. A test checks this |
| contract | Optional commodity and required delivered loads | There is a complete supply chain and a buyer |

The river uses pixels while hills use tile coordinates. The simulation samples the river at a tile's vertical midpoint. A bridge charge can apply when a segment touches water or changes banks. A hill premium applies if either end of an edge is in the hills. Both charges can apply to the same edge.

## A region

**Current behavior.** Eastern USA, Western USA, England, Central Europe, Japan, South Africa, Australia, South America and India are regions: large maps of real places. They set these fields, and leave `river`, `hills`, `knolls`, `places` and `sites` empty.

| Field | What it holds |
| --- | --- |
| terrain | One string for each row and one character for each square. `0` to `9` is a height, `=` a river and `~` the sea or a lake. Heights of five and more are mountains |
| frontier | Optional. Turns on pay by direction and cheaper bonds, and lists the towns on each side and the bonus for joining them |
| stock, currency | Optional. Which list of engines the shop sells, and the sign shown before money |
| common | The kinds of industry there from the start |
| companies | Optional. Rivals with names of their own |
| milesPerSquare | How long a square reads on screen. The small maps use two |
| later | The year each other industry arrives |
| wants | What the people of its towns buy beside mail and passengers |
| mainland | Optional. Keeps industries to land with a town on it, be it one island or several |
| homes | Optional. For each kind of industry that keeps to one part of the map, the IDs of the towns it stands around. Kinds left out can go anywhere |
| newCurrency | Optional. A year and a sign, for games that begin in that year or later. The sign never changes during a game |

[region.mjs](../scripts/region.mjs) writes [eastern-usa.ts](../src/maps/regions/eastern-usa.ts) and [western-usa.ts](../src/maps/regions/western-usa.ts). What differs between them, such as the center, scale, rivers and cities, is in [regions.mjs](../scripts/regions.mjs). The first lines of the script name the downloads it needs. Coasts, lakes, rivers and city positions come from [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/), and heights from [NOAA's ETOPO1](https://www.ncei.noaa.gov/products/etopo-global-relief-model). City sizes come from [United States Historical City Populations, 1790–2010](https://github.com/cestastanford/historical-us-city-populations), compiled at Stanford from the census. All three are in the public domain. The choice of cities is our own. The script keeps rivers one square wide, so one bridge crosses them, and moves nothing by hand.

[resources.ts](../src/rules/resources.ts) deals out about 260 farms, camps, mines and harbors for each new game, and a works in most cities. One town in ten has a farm, camp or mine beside it, and most have one or two a short way off, sometimes a field of them. The rest lie in open country, at least four squares from any town, and about a third of those places are fields of two to four of a kind. At least four of each kind are placed where the land allows. A city founded later brings only what is around it. Each city lists the year it was founded and its size at the start of the map and every tenth year for a century. A size grows with the 0.3 power of the people counted: 9 for New York in 1830, 5 for a city of 30,000, 3 for 5,000 and 1 for a village. The census leaves out places below 2,500, so the script assumes a village of 400 at the start or the founding, and an even rate of growth up to the first count. For Montréal, Toronto and Kingston it uses the Canada Year Book from 1861 on. The figures before that are rounded, and Kingston's is a guess. A founding year is the one in which a place was founded, laid out or first made a town. Most were checked against Wikipedia. Those for Milwaukee, Scranton, Lansing and Roanoke are from general knowledge, so check them before relying on them.

A region lists the years a new game can begin in as `starts`. `startingIn` in [scenarios.ts](../src/maps/scenarios.ts) makes the map for a later one: each city takes its size from its history. A city's `since` is the year its list of sizes begins.

### People of the cities

Each city of a region also lists its people in the same years as its sizes, to three figures. They come from the same counts, worked out in [population.mjs](../scripts/population.mjs). [people.mjs](../scripts/people.mjs) writes them and the sizes into maps that are already drawn. The American lists run on to 2010.

Between two counts a city grows at an even rate. Many counts outside America are our own estimates, as the notes on each region say. After its last count a city grows by half a percent a year, which is ours too. That covers the Canadian cities after 1900 and the English ones after 1931.

A city that was there from the start, but first counted up to ten years later, is taken back by its rate of growth after that count. Until 2026-12-28 it began as a village of 400, so Rio de Janeiro, counted in 1872, had one square in 1870. Now it has seven. This raised the first size of 63 cities, most of them in South America, South Africa and the United States.

Western USA differs in three ways. A height is measured from the low ground around the square, because the plains climb a mile without a hill. Sizes are for 1866, 1876 and so on, drawn between the census counts. Its founding years are from general knowledge and have not been checked.

England takes its coast from the finer 10 m Natural Earth land, adds the European river file, and reads heights every minute in place of every two. A height step is 100 meters there and 140 in America, so that the low English hills still count. Its towns, their places and their people are in [britain.mjs](../scripts/britain.mjs), which writes [england.ts](../src/maps/regions/england.ts). Sizes are for 1828, 1838 and so on, drawn between census years. **Many of those figures are estimates.** The file keeps two sets apart: 279 figures taken from Wikipedia, and 508 of our own from general knowledge, which have not been checked. 38 of the 109 towns have no checked figure at all. The places come from each town's Wikipedia article, but Oldham, Worcester and Chesterfield were placed by hand. Scottish and Welsh towns are sized the same way. The founding years of Middlesbrough, Crewe and Barrow are from general knowledge.

Three cities in four begin with a works, unless it would stand too close to another or to its supplier. High ground has more mines and timber, and low ground more farms. An industry can also keep to one or the other with `land` in [scenarios.ts](../src/maps/scenarios.ts). A harbor touches the sea or a lake and a landing touches a river, each within three squares of a city and at least eight from the next of its kind. There are up to 12 of each, as many harbors as we counted on the original's western map.

**Every map says where its industries belong**, in `homes`. The lists for the United States, England, Europe and Japan are in [homes.ts](../src/maps/homes.ts). The cities with a harbor or a landing are in [ports.ts](../src/maps/ports.ts). Each of those has exactly one, in the same place in every game. Keep them at least 7 squares apart, so that no station reaches two. They are our own simple picture, drawn from general knowledge without a source for each town. The original does not do this, as far as we know. `test/homes.mjs` checks every map at each first year and fifteen years on.

Central Europe's cities are in [europe.mjs](../scripts/europe.mjs) and written to [europe.ts](../src/maps/regions/europe.ts). Coasts, rivers and city positions come from Natural Earth and heights from NOAA's ETOPO1, as above. City sizes are described under [research](research.md#central-europe). Where a scenario sets `common` and `mainland`, industries are dealt only on land joined to one of its cities, so islands without a town get none.

Japan's cities, rivers and coast choices are in [japan.mjs](../scripts/japan.mjs), which writes [japan.ts](../src/maps/regions/japan.ts). It uses these settings of `region.mjs`, which the other maps leave out:

| Setting | What it does | In Japan |
| --- | --- | --- |
| `rotate` | Turns the map clockwise by some degrees | 15. The islands run slantwise, so a square is 4.35 miles. North up it would be about 5.5, and the cities would crowd |
| `islands` | Keeps only land around the listed points | The four main islands and a few smaller ones. Korea, Sakhalin and the Kurils are left out and read as sea |
| `straits` | Squares made water by hand | One, at column 32 and row 145, for the Kanmon strait, which is under a mile wide. The other straits stay open by themselves |
| `courses` | Rivers that Natural Earth lacks | Fifteen, laid by hand from town to town. Natural Earth has only the Ishikari, Tone and Mogami there |
| `lakes` | Lakes that Natural Earth lacks | Lake Biwa, in our own outline |
| `decades` | How many decades of city sizes to write | 14, so that a game from 1955 follows its cities to 2002. The others have 11 |

Its heights are NOAA's ETOPO1 at every minute, from the ERDDAP server `coastwatch.pfeg.noaa.gov`, dataset `etopo180.csv0`, latitude 30 to 46.5 and longitude 128 to 147, saved as `etopo-japan.csv`. [Research](research.md#japan) describes its city figures.

South Africa's cities, rivers and founding years are in [south-africa.mjs](../scripts/south-africa.mjs), which writes [south-africa.ts](../src/maps/regions/south-africa.ts). These points are its own:

- **South of the equator.** The map uses the same equal-area projection as the others, with parallels at 24 and 32 degrees south and its center at 28.6 south and 24.7 east. A square is 4.75 miles. The sums are in [projection.mjs](../scripts/projection.mjs), and a test takes squares of every region to degrees and back.
- **Rivers.** Natural Earth gives the Orange, Vaal, Limpopo, Caledon, Tugela, Great Kei, Gourits, Pongola, Maputo and the western Olifants. The Great Fish, Breede, Mzimvubu, Lepelle and Komati were laid by hand from town to town. Rivers that are dry for much of the year, among them the Molopo, Auob, Marico, Notwani and Mogalakwena, are left out along with the salt pans, because the game would make each of them a wall of water.
- **Decades.** It writes 16 decades of sizes, so a game from 1975 follows its cities to 2020.
- **Heights.** NOAA's ETOPO1 at every minute, from the ERDDAP server `coastwatch.pfeg.noaa.gov`, dataset `etopo180.csv0`, latitude −37 to −20 and longitude 12 to 38, saved as `etopo-africa.csv`.
- **Homes.** Kinds with a list there, such as gold, diamonds, coal, timber, farms and steel mills, stand only within 14 squares of the towns listed for them. At the start of a game, and when a town is founded, those kinds are placed first: raw producers at up to four of their towns, and one works of each kind. So Johannesburg brings gold when it is founded in 1886.

[Research](research.md#south-africa) describes its city figures.

Australia's towns, rivers and founding years are in [australia.mjs](../scripts/australia.mjs), which writes [australia.ts](../src/maps/regions/australia.ts). These points are its own:

- **Frame.** A square is 5.2 miles. The center is 34.55 south and 149.3 east, the parallels 25 and 42 south, and the map is turned 30 degrees clockwise. It reads Natural Earth's 10 m land.
- **Rivers.** The Murray, Murrumbidgee, Darling, Goulburn, Hunter, Hawkesbury, Clarence, Brisbane, Burnett, Fitzroy, Derwent, Tamar, Shoalhaven and Snowy, with Natural Earth's `ne_10m_rivers_australia`. Other inland streams are left out.
- **Salt lakes.** `skipLakes` leaves out Natural Earth's `Alkaline Lake` class here, so Lakes Torrens, Frome and Gairdner are land. They are dry in most years. Other regions keep the class, since Great Salt Lake carries it too.
- **Heights.** NOAA's ETOPO1 every two minutes, latitude −45 to −9 and longitude 112 to 155, as `latitude,longitude,meters` lines saved as `etopo-australia.csv`. A step of height is 110 meters, measured from the low ground around each square.
- **Decades.** 16, so a game from 1955 follows its towns to 2005.

[Research](research.md#australia) describes its town figures.

A new layout of industries is dealt again until every kind due by the first year is on the map. An industry with `city` stands in a city even though it needs a certain kind of land, such as a harbor by the sea.

A region has no goal of serving every town. It also changes how rivals plan, as described in the [operating guide](operations.md#eastern-usa).

## Add a map safely

1. Define a new scenario in [scenarios.ts](../src/maps/scenarios.ts), then include it in the exported scenarios array. Prefer a short lowercase ID with hyphens. Keep existing indexes stable in published scenarios.
2. Assign at least two towns, with center coordinates one or more tiles inside the boundary. Separate centers by at least three tiles on one axis so placement squares are disjoint. Check the actual cells against water.
3. Set demand as the **size of the town**, up to 20. It gives [riders and mail](operations.md#what-there-is-to-carry) for the year, however many towns there are.
4. Place sites independently. A centered depot reaches a one-tile radius. An eligible edge placement can reach two tiles from town center. Check the extra site against every nearby town. The simulation rejects stations whose areas share a tile. Leave room between towns for larger stations, which reach two and three tiles.
5. For each processor trace the upstream raw producer, intermediate service and final buyer. A cycle of processors with no initial stock or outside supplier cannot start. A destination buying a product must be a different town for a direct service.
6. Use `node scripts/atlas.mjs` to regenerate the [atlas](atlas.md). Review the diff for unintended changes to other maps. The generator rewrites the whole file, so keep commentary in this guide.
7. Add a victory test using normal starting funds and no direct state edits. Follow the [Cedar Bend example](../test/scenarios.mjs). Check a state just before victory as well as a reload afterward.
8. Run `npm test` and `npm run build`. Visit the running app with `?scenario=your-id`, try the hint, switch maps, return and reload. Verify that the roster, treasury and contract belong to the selected map.

## Shuffled industries

A new game shuffles the industries listed in `sites`. Those in `places` stay. See [the rules](operations.md#a-new-map-each-game). Give a new map enough towns within nine squares of each other, and at least one farm, camp or mine with works that use what it makes, or it falls back to the layout as drawn.

## A worked survey check

In Cedar Bend, choose Westfield and Easton in an otherwise empty survey on a fresh map. Westfield is of size three and Easton ten. The centered route quotes $870,000 for the two depots and construction in normal times. An American adds $30,000, leaving $100,000 of the opening $1,000,000.

The [atlas](atlas.md) lists what the two trade on the standard layout. Easton lists food as a potential return product, but the flour mill needs inbound grain before it has any to ship. The atlas lists market compatibility. Check current stock in Markets. Existing track or stations can also make an in-progress player's construction quote smaller.

## Limits to keep in mind

- The atlas lists each centered pair once. It does not optimize bends, compare every station combination or guarantee profitability.
- Maps can have their own engines and industries but share one list of commodities. Regional tariffs and dated technology need additional data structures.
- Width and town order are part of the [save format](saves.md). Use a new scenario ID for incompatible experiments or raise the save version.
- Provide different stable site identities before adding ownership, closures or investment. For those proposals see [the changing world](world.md).

Last updated: 2026-12-28 by Claude
