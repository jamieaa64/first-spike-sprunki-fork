# Australia map research

**Note, 2026-12-28.** The trades proposed here were cut to about nine kinds of freight, as on the original's maps. [New industries](operations.md#new-industries) lists what the map has now.

**Background and proposals.** Gathered on 2026-12-26, before the map was built. What the game now does is in the [operating guide](operations.md#australia), and the choices and departures are in [research](research.md#australia). The engines are in [the research for Australian locomotives](research-australia-engines.md).

The table of towns is now [australia-cities.csv](data/australia-cities.csv). It drops every populstat figure described below, so the counts of section 3 are of the research table, not of the game's.

**How to read this.** **[F]** = fact with a source. **[E]** = my estimate or measurement. **[S]** = my suggestion. **[U]** = unchecked, from general knowledge. Most [F] links are Wikipedia articles, read as saved text. "Search" beside a link means that I read a search summary of the page, not the page.

## Verdict first

- **Size [S]: the south-east with Tasmania, at 5.2 miles a square, turned 30 degrees clockwise.** It runs from Adelaide and Port Augusta to Bundaberg, and south to Hobart. It loses Perth, Kalgoorlie, the Nullarbor, north Queensland and Mount Isa.
- **Gauges [S]: leave the rule out of the first build.** Tell the story in news lines. If a rule is wanted later, use the border wait in section 5.
- **Starting years [S]: 1855, 1885, 1925 and 1955.**
- **Biggest risk:** the history of dispossession must be told plainly, and the population figures leave people out. See sections 3 and 10.

---

## 1. Size

All of this is measured with the project's own `scripts/projection.mjs` at 256 x 192 squares [E]. "Useful" means at least 500 people in 1860, 1,000 in 1900 and 2,000 in 1950. The populations behind this comparison were my rough estimates, made before the city table existed. They are good enough to compare frames, not to quote.

| Frame | Miles a square | Useful towns that fit 3 squares apart, 1860 / 1900 / 1950 | Same, after nudging up to 2 squares | Sydney to Newcastle, Melbourne to Ballarat, Sydney to Melbourne (squares) |
|---|---|---|---|---|
| (a) Whole continent and Tasmania | 12.6 (11.8 if turned) | 43 / 102 / 119 | 54 / 123 / 143; 16 moved, 3 had no room | 6, 5, 35 |
| (c) South and east with Perth, to Townsville | 9.65 | 44 / 103 / 122 | 54 / 121 / 142 | 8, 7, 46 |
| (c) Perth to Brisbane | 9.55 (9.15 if turned) | 45 / 100 / 116 | 54 / 117 / 137 | 8, 7, 46 |
| (b) South-east to Brisbane, no Tasmania | 4.45 | 45 / 90 / 102 | 45 / 90 / 103 | 16, 14, 100 |
| (b) South-east to Brisbane, with Tasmania, north up | 6.2 | 48 / 92 / 104 | 50 / 97 / 111 | 12, 10, 71 |
| **(b) To Bundaberg, with Tasmania, turned 30 degrees** | **5.15** | **50 / 99 / 113** | the same | **14, 12, 86** |
| (b) To Rockhampton, with Tasmania, turned 40 degrees | 5.0 | 45 / 95 / 110 at the similar 5.05 frame | 52 / 106 / 123 | about 14, 12, 88 |

Neighbours within 12 squares:

| Frame | Sydney | Melbourne | Newcastle | Ballarat |
|---|---|---|---|---|
| Whole continent | 15 | 21 | 15 | 19 |
| With Perth, to Townsville | 11 | 13 | 9 | 13 |
| South-east with Tasmania, north up, 6.2 miles | 5 | 6 | 5 | 8 |

Dry land:

| Frame | Map that is land | Land under 250 mm of rain a year | Land more than 14 squares from a town of 500, in 1860 / 1900 / 1950 |
|---|---|---|---|
| Whole continent | 40% | 23% | 78 / 48 / 29% |
| With Perth, to Townsville | 56% | 27% | 78 / 50 / 38% |
| Perth to Brisbane | 46% | 32% | 71 / 38 / 31% |
| South-east with Tasmania, north up | 44% | 28% | 60 / 29 / 22% |
| South-east with Tasmania, turned 25 degrees | 45% | 7% | 48 / 10 / 9% |

The third column matters because an industry can only stand within 14 squares of a town.

### Why the south-east [S]

- **A bigger map gives no more early towns.** About 50 useful towns fit in 1860 whatever the frame, because nearly all of them were in the south-east.
- **It keeps the hard cities playable.** At 12.6 miles, Newcastle is six squares from Sydney. At 5.2 it is fourteen, and there is room for the Blue Mountains between Sydney and Bathurst.
- **Turning pays here.** The settled coast runs from south-west to north-east. Turned, the map loses desert and gains Queensland's sugar towns.
- **It holds five of the six colonies**, all the early break-of-gauge towns, and gold, wool, wheat, coal, steel, sugar, brown coal and Broken Hill.
- **The scale matches the other maps**: Japan 4.35, South Africa 4.75, Europe 5.5.

### The Perth crossing

It is a famous line, but dull here. Port Augusta to Kalgoorlie is 77 squares on the whole continent and 100 on the map with Perth. No town of size stands between, so there is nothing to carry and nowhere to put an industry. It also could not be played before the 1890s, when Coolgardie was found ([1893](https://eh.net/encyclopedia/the-economic-history-of-australia-from-1788-an-introduction/) [F]).

**[S]** If it is wanted, make it a second map later, "Across the Nullarbor", at about 9.5 miles a square. Western USA is 8, so the scale is not strange.

### Settings that worked in a draft

```js
milesPerSquare: 5.2,
center: [149.3, -34.55],
parallels: [-25, -42],
rotate: 30,
coast: 'ne_10m_land',
minutes: 2,
relief: true,
step: 110,
moreRivers: ['ne_10m_rivers_australia'],
```

I ran a copy of `scripts/region.mjs` with these, in draft. All 126 towns found room and none was dropped. Land is 45% of the map. The result is draft/src/maps/regions/australia.ts, for looking at only.

- **Corners that touch the edge:** Port Augusta is at column 28, Bundaberg at row 3, and Tasmania's south cape at row 190. There is little spare room.
- **Adjacent pairs at three squares:** Newcastle and Maitland, Maitland and Cessnock, Canberra and Queanbeyan, Lithgow and Katoomba, Brisbane and Ipswich, and nine more. Drop Queanbeyan, Katoomba, Beechworth, Kapunda and Zeehan if it feels tight.
- **Fallback:** north up at 6.2 miles, if a turned map is unwelcome. Japan is already turned by 15 degrees.
- **Lost besides the west:** Gladstone's aluminium, Mount Morgan's gold and Rockhampton's beef. A turn of 40 degrees brings them back but leaves the towns no better spaced.

---

## 2. Terrain and water

### Mountains

Distances in the last column are the longer of the two sides, not the diagonal.

| Climb | Facts | In the draft |
|---|---|---|
| Blue Mountains, east side | Lapstone Zig Zag, [1 in 33](https://en.wikipedia.org/wiki/Lapstone_Zig_Zag), closed December 1892 [F] | Sydney to Bathurst is 14 squares, from height 0 up to 8 and down to 3 |
| Blue Mountains, west side | [Lithgow Zig Zag](https://en.wikipedia.org/wiki/Lithgow_Zig_Zag), 18 October 1869 to 16 October 1910, then ten tunnels [F] | same line |
| Main Range, Toowoomba | [369 m in 26 km](https://en.wikipedia.org/wiki/Main_Line_railway,_Queensland), 1 in 50, felt as 1 in 41 on the curves [F] | Ipswich to Toowoomba is 8 squares, 1 up to 5 |
| Adelaide Hills | [1 in 45](https://www.atsb.gov.au/node/4476) [F, search] | Adelaide to Murray Bridge is 6 squares, 0 up to 4 |
| Melbourne to Ballarat | no figure found | 9 squares, 0 up to 4 |

The range is a long spine with few gaps, so it does the work that the Alps do on the Europe map. The straight line from Sydney to Melbourne runs through the highest country. The real line goes around by Goulburn and Albury, and players will find that for themselves.

### Rivers

Draw the Murray, Murrumbidgee, Darling, Goulburn, Hunter, Hawkesbury, Clarence, Brisbane, Snowy, Shoalhaven and Derwent [S]. All of these drew well, as a single square's width.

- The Murray has [dried up completely three times](https://en.wikipedia.org/wiki/Murray_River) in extreme droughts since records began [F].
- The Darling [dried up 45 times between 1885 and 1960](https://en.wikipedia.org/wiki/Darling_River), yet steamers carried wool on it in the later 1800s [F]. It was dry at Bourke [from April 1902 to May 1903](https://en.wikipedia.org/wiki/Drought_in_Australia) [F].
- One bridge a crossing is the only cost, so drawing the Darling is safe. It is a river people know by name.
- Leave out the Lachlan, Macquarie, Paroo, Warrego and other inland streams [S]. They would add bridges without adding choices.

### Salt lakes: one fault to fix

`region.mjs` always draws `ne_50m_lakes`. That file has Lake Eyre, Torrens, Gairdner and Frome in it, all marked `Alkaline Lake` [F, read from the file]. They would become open water that needs a ferry. Kati Thanda-Lake Eyre has filled [only three times between 1860 and 2025](https://en.wikipedia.org/wiki/Lake_Eyre) [F].

**[S]** Skip lakes marked `Alkaline Lake` for this region only. Utah's Great Salt Lake carries the same mark, so skipping them everywhere would change Western USA. My draft used a filtered copy of the file. In the chosen frame only the area north of Port Augusta is affected.

### Bass Strait

- The narrowest open water in the draft is 18 squares, off Wilsons Promontory. Melbourne to Devonport is about 30 squares of water.
- `ferrySpeed` is 0.25, so 30 squares of ferry take as long as 120 of level track. It will be possible, slow and rarely worth it before the cities are large [E]. That suits the facts.
- I found no record of a train ferry across the strait. [Princess of Tasmania](https://en.wikipedia.org/wiki/MS_Princess_of_Tasmania) began a drive-on car service from Melbourne to Devonport on 23 September 1959 [F, search].
- Tasmania has 12 towns in the table, so a player can also run it as a small railway of its own.
- `mainland: true` should be right, because it keeps industries to land with towns, and Tasmania has towns. King, Flinders and Kangaroo Islands stay empty of industry and need no change.

---

## 3. Towns

The town table has 126 towns with position, square, founding year and people near 1851, 1861, 1871 and so on to 2011. Each figure says its real year and its kind.

| Kind | Letter | Figures | Meaning |
|---|---|---|---|
| Counted | c | 1,585 | A census or yearbook figure for the town |
| Other bounds | b | 50 | A count of a larger area, usually a capital with its suburbs, or a figure Wikipedia does not trace to the census |
| Compiled | p | 596 | From populstat, which gives no bounds and few sources |
| Estimate | e | 96 | Mine, rounded, not checked against any table |

**Coverage.** 105 of 126 towns have a real count from 1901 or earlier. Around 1861, 26 have a count, 3 a compiled figure and 50 only my estimate. The other 47 were not founded, or have no figure there.

### What the counts leave out

- **Aboriginal people are missing from most of these figures.** The New South Wales table of 1871 to 1901 says that it excludes them ([census of 1901, part 6](https://archive.org/details/nsw-census-1901-part-6)) [F].
- **Section 127 of the constitution** excluded "aboriginal natives" when reckoning the people of the Commonwealth ([1967 referendum](https://en.wikipedia.org/wiki/1967_Australian_referendum_(Aboriginals))) [F]. In practice many were counted and then left out of the published totals. The bureau included people it classed as of mixed descent and left out those it did not ([AAP check](https://www.aap.com.au/factcheck/were-aboriginal-people-counted-in-the-census-before-1967), [Rowse](https://openresearch-repository.anu.edu.au/bitstream/1885/64632/2/01_Rowse_The_limits_of_'elimination'_in_2010.pdf)) [F, search].
- Torres Strait Islanders were treated in different ways in different years ([ABS](https://www.abs.gov.au/AUSSTATS/abs@.nsf/7d12b0f6763c78caca257061001cc588/d64fb3faf0713644ca2575d2001aa207!OpenDocument)) [F, search].
- I could not correct the town figures for this. **[S]** Say so in the documentation, in one plain sentence.
- **Bounds jump.** Wikipedia's census tables and the Places sites sometimes move from borough to urban area between years. Bendigo is 39,141 in 1901 with Eaglehawk and 17,883 in 1911 for the city alone. Smooth these before drawing. Hobart's 41,600 in 1891 and Ballarat's 71,900 in 1981 are compiled figures and look too high.

### Sources and terms

| Source | Used for | Terms |
|---|---|---|
| Colonial and Commonwealth census volumes and yearbooks, 1854 to 1954, on [archive.org](https://archive.org/details/census-1854-1) | Most figures up to 1911 | Old government works. The 1954 volumes are Commonwealth works over 50 years old. Public domain is likely but [U] |
| Wikipedia's population tables | New South Wales and part of South Australia, 1921 to 2021 | CC BY-SA. They cite the ABS |
| [Victorian Places](https://www.victorianplaces.com.au/) and [Queensland Places](https://www.queenslandplaces.com.au/) | Census figures by town | All rights reserved. I copied figures only, which are census facts |
| [populstat](http://www.populstat.info/Oceania/australt.htm) | Gaps, and cities with suburbs | No licence stated. Use only to check, if that worries you |
| [Natural Earth](https://www.naturalearthdata.com/), NOAA ETOPO1 | Coast, rivers, heights | Public domain |

Two better sources were out of reach. The ABS historical population tables answered 503 each time. The Historical Census and Colonial Data Archive is limited to selected networks until 4 January 2027, and I did not work around that. Both should replace the compiled figures if someone gets them.

The larger towns in the draft, by size on the map: Sydney 8, Melbourne 8 and Adelaide 6 in 1885; 11, 10 and 7 in 1925; 13, 12 and 9 in 1955.

---

## 4. Starting years [S]

| Year | What the player finds | Why it plays well |
|---|---|---|
| **1855** | Melbourne and the diggings are booming. The colonies have a few miles of line each. | A true beginning. Short gold runs from Melbourne to Geelong, Ballarat and Bendigo pay for the first climb over the range. |
| **1885** | Lines from Sydney and Melbourne meet at Albury. Broken Hill is two years old. | Wool, wheat, coal and silver are all rising. The crash of 1893 and the drought to 1902 follow. |
| **1925** | Steel at Newcastle, irrigation, cars at Geelong, brown-coal power. | The richest mix of trades. The Depression, the Harbour Bridge and the war lie ahead. |
| **1955** | Diesels replace steam. Suburbs and car works grow. | Through trains to Melbourne in 1962, dollars in 1966, oil and gas in 1969, and the slow end of country branch lines. |

1885 will be the best general game. 1855 is the hard one, with 73 towns in the draft and most of them tiny.

### Key lines

| Date | Event |
|---|---|
| May 1854 | Horse line from [Goolwa to Port Elliot](https://en.wikipedia.org/wiki/Rail_transport_in_South_Australia) [F for 1854, U for May] |
| 12 September 1854 | First steam railway, [Melbourne to its port](https://en.wikipedia.org/wiki/Rail_transport_in_New_South_Wales) [F] |
| 26 September 1855 | [Sydney to Parramatta Junction](https://en.wikipedia.org/wiki/Rail_transport_in_New_South_Wales) [F] |
| 1856 | [Adelaide to Port Adelaide](https://en.wikipedia.org/wiki/Rail_transport_in_South_Australia) [F] |
| 1857 | [Melbourne to Geelong](https://en.wikipedia.org/wiki/Rail_transport_in_Victoria); [Newcastle to East Maitland](https://en.wikipedia.org/wiki/Main_North_railway_line,_New_South_Wales) [F] |
| 1862, 1864 | [Bendigo and Ballarat, then Echuca](https://en.wikipedia.org/wiki/Rail_transport_in_Victoria) [F] |
| 31 July 1865 to 1867 | [Ipswich to Toowoomba](https://en.wikipedia.org/wiki/Main_Line_railway,_Queensland) in stages [F] |
| 1869 | [Goulburn](https://en.wikipedia.org/wiki/Main_Southern_railway_line,_New_South_Wales); [Lithgow Zig Zag](https://en.wikipedia.org/wiki/Lithgow_Zig_Zag) [F] |
| 10 February 1871 | [Launceston to Deloraine](https://en.wikipedia.org/wiki/Launceston_and_Western_Railway) [F] |
| 1 November 1876 | [Hobart to Launceston](https://en.wikipedia.org/wiki/South_railway_line,_Tasmania) [F] |
| 1878, 1883 | [Tamworth, Armidale](https://en.wikipedia.org/wiki/Main_North_railway_line,_New_South_Wales) [F] |
| 1881; 14 June 1883 | New South Wales reaches [Albury](https://en.wikipedia.org/wiki/Main_Southern_railway_line,_New_South_Wales); [Victoria crosses the Murray](https://en.wikipedia.org/wiki/Albury_railway_station) to meet it [F] |
| 1885 | [Bourke](https://en.wikipedia.org/wiki/Main_Western_railway_line,_New_South_Wales) [F] |
| 19 January 1887 | [Adelaide and Melbourne joined at Serviceton](https://en.wikipedia.org/wiki/Serviceton_railway_station) [F] |
| 12 January 1888 | [Silverton Tramway](https://en.wikipedia.org/wiki/Silverton_Tramway) opens, linking Broken Hill to Port Pirie [F] |
| 1888 | Sydney and Brisbane lines meet at [Wallangarra](https://en.wikipedia.org/wiki/Main_North_railway_line,_New_South_Wales) [F] |
| 1 May 1889 | [Hawkesbury River bridge](https://en.wikipedia.org/wiki/Hawkesbury_River_Railway_Bridge) joins Newcastle to Sydney [F] |
| 17 October 1917 | [Trans-Australian line](https://en.wikipedia.org/wiki/Trans-Australian_Railway) joined at Ooldea [F]. Off the map. |
| 1919 | First [electric suburban trains, Melbourne](https://en.wikipedia.org/wiki/Rail_transport_in_Victoria) [F] |
| 1927 | [Sydney to Broken Hill](https://en.wikipedia.org/wiki/Broken_Hill_railway_line) complete [F] |
| 1930, 1932 | [Coast line to South Brisbane](https://en.wikipedia.org/wiki/North_Coast_railway_line,_New_South_Wales); Clarence River bridged [F] |
| 19 March 1932 | [Sydney Harbour Bridge](https://en.wikipedia.org/wiki/Sydney_Harbour_Bridge) [F] |
| November 1937 | [Spirit of Progress](https://en.wikipedia.org/wiki/Spirit_of_Progress) [F] |
| July 1954; June 1957 | Main-line electric trains [to Warragul](https://en.wikipedia.org/wiki/Rail_transport_in_Victoria) [F] and [to Lithgow](https://www.railtram.com.au/nsw-major-events) [F, search] |
| January and April 1962 | [Through goods, then passenger trains](https://en.wikipedia.org/wiki/North_East_railway_line,_Victoria), Sydney to Melbourne [F] |
| 23 February 1970 | [Indian Pacific](https://en.wikipedia.org/wiki/Indian_Pacific) leaves Sydney for Perth [F] |
| 1995 | [Adelaide to Melbourne](https://en.wikipedia.org/wiki/Adelaide%E2%80%93Wolseley_railway_line) converted [F] |

---

## 5. Gauges

### Facts

| Colony | Gauge | From |
|---|---|---|
| New South Wales | 4 ft 8½ in | 1855 |
| Victoria | 5 ft 3 in | 1854 |
| South Australia | 5 ft 3 in, and 3 ft 6 in in the north and on some branches | 1856; first narrow line 1867 |
| Queensland | 3 ft 6 in | 1865 |
| Tasmania | 5 ft 3 in, then 3 ft 6 in | 1871; changed in 1888 |
| Western Australia | 3 ft 6 in | 1879 |

New South Wales first favoured 5 ft 3 in and persuaded the others, then went back to 4 ft 8½ in in 1853. Victoria had ordered its engines by then. All [F] from [Rail gauge in Australia](https://en.wikipedia.org/wiki/Rail_gauge_in_Australia).

**Where goods changed trains:**

| Town | Between | Years | On this map |
|---|---|---|---|
| [Albury](https://en.wikipedia.org/wiki/Albury_railway_station) | New South Wales and Victoria | 1883 to 1962 [F] | Yes |
| [Wallangarra](https://en.wikipedia.org/wiki/Wallangarra_railway_station) | New South Wales and Queensland | 1888 on, much less used after 1930 [F] | Beside Tenterfield |
| [Terowie](https://en.wikipedia.org/wiki/Terowie_railway_station) | Broad and narrow, South Australia | 1881 to 1970 [F] | Beside Peterborough |
| [Peterborough](https://en.wikipedia.org/wiki/Peterborough,_South_Australia), [Gladstone (South Australia)](https://en.wikipedia.org/wiki/Gladstone,_South_Australia), Port Pirie | Up to three gauges | Port Pirie from [1937](https://en.wikipedia.org/wiki/Commonwealth_Railways) [F] | Yes |
| [Broken Hill](https://en.wikipedia.org/wiki/Silverton_Tramway) | New South Wales and South Australia | 1919 or 1927 to 1970 [F] | Yes |
| [Hamley Bridge](https://en.wikipedia.org/wiki/Rail_transport_in_South_Australia) | Broad and narrow | From 1878, the state's first [F] | Near Gawler |
| [Tocumwal](https://en.wikipedia.org/wiki/Tocumwal) | New South Wales and Victoria | 1908 on [F] | Near Deniliquin |

- Serviceton was a border and customs station, not a break of gauge. Both sides were 5 ft 3 in.
- [Deniliquin](https://en.wikipedia.org/wiki/Deniliquin_and_Moama_Railway_Company) had a 5 ft 3 in line from Victoria from 4 July 1876 [F].
- In 1939 there were 14 break-of-gauge places. In the war about 1,600 service people moved 1.8 million tons of freight across them ([source](https://en.wikipedia.org/wiki/Rail_gauge_in_Australia)) [F].
- Harold Clapp's report of March 1945 proposed one gauge. The man is Clapp, not "Clapham" [F, same source].
- Five [bogie exchange centres](https://en.wikipedia.org/wiki/Bogie_exchange) swapped wheels under wagons from 1961 to 1995 [F].

### Rule 1 [S]: a wait at the border

> Until the gauges are joined, a loaded train that crosses a colony border waits at its next station while its goods change trains.

- **Player sees:** the train's state reads "Changing trains", and the news line says when a border opens. Pay already falls with time, so the delay costs money without a new charge.
- **Strength of it:** one or two seconds for each loaded car. The normal change of cars is one second a car.
- **Borders:** New South Wales and Queensland until 1930. New South Wales and Victoria until 1962. New South Wales and South Australia until 1970. Victoria and South Australia have none. Tasmania has none, being an island of its own.
- **In code:**
  - A field on the scenario, such as `zones` (town to colony) and `joined` (pair of colonies to year).
  - In `src/sim/trains.ts`, where a train arrives, add the wait to `t.changing` if the last station was in another zone and the year is early.
  - `t.changing` may not go above `maxCars` in `src/sim/saves.ts`. Raise that limit or keep the wait within it.
  - The same wait in `src/sim/schedules.ts`, so that forecast times agree.
  - One line of text, a save version, and tests.
- **Fault:** it charges at the next station, not at the border. Checking the colony at each stop is far simpler than checking each square, and few players would notice.

### Rule 2 [S]: a choice of gauge

> At the start the company picks a gauge. Track in a colony of another gauge costs more until that colony joins.

It needs a choice screen, a price rule for each square and a colony for each square. It is more work, and it only makes one part of the map dearer. **I would not build it.**

### Is leaving it out better?

**Yes, for the first build.** The muddle came from governments that each built their own lines. One player building one railway would not choose three gauges, so any rule feels imposed. South Africa's gauges were left out for the same reason. Rule 1 is small and could be tried later as a mark of this map alone. Try it in the 1885 start, where it lasts longest.

---

## 6. Industries

No new cargo is needed.

| Trade | Where on this map | Arrives | Fades | Existing industry |
|---|---|---|---|---|
| Wool | Riverina, western slopes, New England, Western District, Darling Downs, Midlands of Tasmania | Before 1855. Wool passed whale oil in the [1830s](https://eh.net/encyclopedia/the-economic-history-of-australia-from-1788-an-introduction/) [F] | Never quite. Sheep fell from [106 million in 1891 to under 54 million in 1902](https://en.wikipedia.org/wiki/Drought_in_Australia) [F]. The floor price ended in [February 1991](https://en.wikipedia.org/wiki/Australian_Wool_Reserve_Price_Scheme) [F] | `sheepfarm` |
| Woollen mills | Geelong, Ballarat, Launceston [U for the last two] | [1868](https://en.wikipedia.org/wiki/Geelong) at Geelong [F] | About 1975 [E] | `woolmill` |
| Wheat | Adelaide plains and mid-north first, then Wimmera and the slopes | Before 1855 near Adelaide [U]. Drought-hardy wheat from [about 1900](https://eh.net/encyclopedia/the-economic-history-of-australia-from-1788-an-introduction/) [F] | No | `farm`, `flourmill` |
| Gold | Ballarat, Bendigo, Castlemaine, Stawell, Beechworth, Bathurst, Young, Gympie | [1851](https://en.wikipedia.org/wiki/Victorian_gold_rush); Victoria's best year was 1856 [F]. Gympie 1867 | **1918 [S].** Ballarat and Bendigo fell silent in the [1920s](https://resources.vic.gov.au/geology-and-data/minerals/metals/gold/gold-mining-in-victoria) [F, search] | `goldmine` |
| Copper | Burra, Wallaroo and Moonta, Cobar | [1845](https://en.wikipedia.org/wiki/Burra,_South_Australia) and [1861](https://en.wikipedia.org/wiki/Moonta,_South_Australia) [F] | Burra closed in 1877 and Moonta in 1923 [F]. Cobar came back in the 1960s [U] | `orepit`, `smelter` |
| Black coal | Newcastle, Maitland, Cessnock, Wollongong, Lithgow, Ipswich, Wonthaggi | Before 1855. Cessnock [1903 to 1923](https://en.wikipedia.org/wiki/Cessnock,_New_South_Wales), Wonthaggi [1909 to 1968](https://en.wikipedia.org/wiki/State_Coal_Mine) [F] | No | `mine` |
| Silver, lead, zinc | Broken Hill, smelted at Port Pirie, zinc at Hobart | [1883](https://en.wikipedia.org/wiki/Broken_Hill); [1889](https://en.wikipedia.org/wiki/Port_Pirie) [F]; Hobart about 1917 [U] | No | `orepit`, `smelter` |
| Iron and steel | Lithgow; Newcastle; Port Kembla by Wollongong; Whyalla | [1915](https://en.wikipedia.org/wiki/Newcastle_Steelworks); [1928](https://en.wikipedia.org/wiki/Australian_Iron_%26_Steel); [1941 blast furnace](https://en.wikipedia.org/wiki/Whyalla_Steelworks), steel 1965 [F, U for the last] | Newcastle closed on 30 September 1999 [F]. That is one town, so use no `fades` | `steelworks` |
| Iron ore | Iron Knob, by Whyalla | [1901](https://en.wikipedia.org/wiki/Iron_Knob) [F] | 1998 [F] | `orepit` |
| Sugar | Bundaberg, Maryborough, the northern rivers at Lismore, Grafton and Casino | Maryborough's first refinery [1867](https://en.wikipedia.org/wiki/Maryborough,_Queensland); Bundaberg grew in the [1880s](https://en.wikipedia.org/wiki/Bundaberg,_Queensland) [F] | No | `canefield`, `sugarmill` |
| Cattle and meat | Downs, New England, Gippsland, Hunter | Frozen meat reached London in [February 1880](https://austehc.unimelb.edu.au/tia/090.html) [F, search] | No | `ranch`, `packer` |
| Butter | Gippsland, northern rivers, Warrnambool | Exports from the [1890s](https://eh.net/encyclopedia/the-economic-history-of-australia-from-1788-an-introduction/) [F] | Shrinks after 2000 | No milk in the game. Let `ranch` and `packer` stand for it |
| Timber | North coast, Gippsland, Tasmania, south coast | Before 1855 [U] | No | `camp`, `sawmill` |
| Paper | Burnie, Maryvale by Traralgon, Boyer by New Norfolk | [1936](https://en.wikipedia.org/wiki/Associated_Pulp_and_Paper_Mills), [1939](https://en.wikipedia.org/wiki/Australian_Paper_Manufacturers), [1941](https://en.wikipedia.org/wiki/Boyer,_Tasmania) [F] | No | `papermill` |
| Wine | Barossa by Gawler, Hunter by Cessnock, Rutherglen by Albury, Griffith | Hunter [1830](https://en.wikipedia.org/wiki/Australian_wine); Barossa vines from [1847](https://en.wikipedia.org/wiki/Barossa_Valley_(wine)) [F] | No, but Geelong's vines were destroyed after [1875](https://en.wikipedia.org/wiki/Geelong) [F] | `vineyard`, `winery` |
| Fruit | Mildura, Renmark, Shepparton, Griffith, Tasmania | Mildura [1887](https://en.wikipedia.org/wiki/Mildura); Murrumbidgee scheme [1912](https://en.wikipedia.org/wiki/Murrumbidgee_Irrigation_Area) [F] | Tasmanian apples fell after Britain joined Europe in 1973 [U] | `orchard`, `jamworks` |
| Rice | Griffith, Deniliquin | 1924 [U] | No | Leave out. The game's rice becomes sake |
| Brown-coal power | Yallourn by Moe, Traralgon | [1920s](https://en.wikipedia.org/wiki/Yallourn_Power_Station); Hazelwood [1964 to 2017](https://en.wikipedia.org/wiki/Hazelwood_Power_Station) [F] | No, within the game's years | `mine`, `powerplant` |
| Cars | Geelong, Melbourne, Adelaide | Ford [1 July 1925](https://en.wikipedia.org/wiki/Ford_Australia); first Holden [November 1948](https://en.wikipedia.org/wiki/Holden_48-215) [F] | [2017](https://en.wikipedia.org/wiki/Holden) [F] | `autos` |
| Oil | Sale and Melbourne; refineries at Geelong, Melbourne, Sydney | Refineries [1954](https://en.wikipedia.org/wiki/Altona_Refinery) and [1956](https://en.wikipedia.org/wiki/Kurnell_Refinery) [F]. Bass Strait gas and oil from [1969](https://www.exxonmobil.com.au/community-engagement/local-outreach/esso-community-news/2019/0325_the-golden-jubilee-of-natural-gas) [F, search] | No | `oilport`, `refinery`. No wells on land |

### The arc

- **Gold makes the first towns, then goes.** It is the trade to fade: `fades: { goldmine: 1918 }` [S]. This is the clearest rise and fall on the map.
- **Wool leads for a century.** It was 54% of exports in the 1880s, 34% from 1901 to 1913 and 43% in the 1920s ([EH.net](https://eh.net/encyclopedia/the-economic-history-of-australia-from-1788-an-introduction/)) [F]. Do not fade it. If one is wanted, `sheepfarm: 1991`.
- **Wheat takes over from gold**: 3% of exports in the 1890s, 21% in the 1920s [F, same].
- **Factories peak in the 1960s** at about 28% of output, then shrink to about 12% by 2002 [F, same]. `woolmill: 1975` shows it [E].
- **Copper:** `fades` is one year for the whole map, so do not fade ore. Cobar and Broken Hill need it.

### A first draft of `later` and `homes` [S]

Every ID below is in the draft map.

```js
common: ['sheepfarm', 'farm', 'flourmill', 'camp', 'sawmill', 'wagonworks',
  'goldmine', 'mine', 'vineyard', 'winery', 'exportharbor'],
later: {
  orepit: 1855, smelter: 1861, canefield: 1867, sugarmill: 1867,
  woolmill: 1868, ranch: 1880, packer: 1880,
  orchard: 1887, jamworks: 1890, factory: 1901, steelworks: 1915,
  powerplant: 1921, autos: 1925, papermill: 1936, oilport: 1954,
  refinery: 1954,
},
fades: { goldmine: 1918, woolmill: 1975 },
homes: {
  goldmine: ['ballarat', 'bendigo', 'castlemaine', 'maryborough', 'ararat',
    'stawell', 'beechworth', 'bathurst', 'orange', 'mudgee', 'forbes',
    'young', 'gympie'],
  sheepfarm: ['goulburn', 'yass', 'cooma', 'bathurst', 'dubbo', 'coonamble',
    'bourke', 'wilcannia', 'hay', 'deniliquin', 'wagga-wagga', 'albury',
    'armidale', 'tamworth', 'moree', 'hamilton', 'geelong', 'colac',
    'warwick', 'dalby', 'goondiwindi', 'burra', 'naracoorte',
    'campbell-town'],
  farm: ['adelaide', 'gawler', 'clare', 'port-pirie', 'wallaroo', 'horsham',
    'swan-hill', 'echuca', 'shepparton', 'benalla', 'wagga-wagga', 'temora',
    'west-wyalong', 'parkes', 'dubbo', 'gunnedah', 'narrabri', 'moree',
    'toowoomba', 'dalby'],
  mine: ['newcastle', 'maitland', 'cessnock', 'singleton', 'muswellbrook',
    'wollongong', 'lithgow', 'gunnedah', 'ipswich', 'wonthaggi', 'moe',
    'traralgon'],
  orepit: ['burra', 'wallaroo', 'cobar', 'broken-hill', 'queenstown',
    'zeehan', 'whyalla'],
  smelter: ['port-pirie', 'wallaroo', 'newcastle', 'wollongong', 'cobar',
    'queenstown', 'hobart'],
  steelworks: ['newcastle', 'wollongong', 'lithgow', 'whyalla'],
  canefield: ['bundaberg', 'maryborough-qld', 'nambour', 'lismore',
    'grafton', 'casino'],
  sugarmill: ['bundaberg', 'maryborough-qld', 'nambour', 'lismore',
    'grafton', 'brisbane', 'sydney', 'melbourne'],
  vineyard: ['gawler', 'clare', 'cessnock', 'albury', 'griffith', 'mildura',
    'renmark', 'adelaide'],
  orchard: ['mildura', 'renmark', 'shepparton', 'griffith', 'hobart',
    'launceston', 'devonport', 'orange', 'stanthorpe', 'nambour'],
  papermill: ['burnie', 'traralgon', 'new-norfolk', 'nowra'],
  powerplant: ['moe', 'traralgon', 'lithgow', 'newcastle', 'muswellbrook',
    'port-augusta', 'ipswich'],
  autos: ['geelong', 'melbourne', 'adelaide', 'sydney', 'brisbane'],
  woolmill: ['geelong', 'ballarat', 'wangaratta', 'launceston', 'melbourne',
    'sydney', 'ipswich'],
},
townBuys: ['Sugar', 'Wine'],
mainland: true,
```

- **Use `orepit`, not `oremine`.** An ore mine needs high ground, and the draft has almost none near Broken Hill or Cobar. An ore pit stands anywhere, as on the South Africa map.
- `later` gives one year for a kind, so Broken Hill could have ore before 1883. Its founding year should hold that back; check when building.
- Early steel needs iron ore in life. The game makes steel from coal alone, so Iron Knob's ore would go to a smelter. That is the game's rule, not history.
- Papers to check before use: Nowra's paper mill, Port Augusta's and Muswellbrook's power stations, and Ipswich's and Wangaratta's woollen mills are all [U].

---

## 7. Money

- The [Australian pound](https://en.wikipedia.org/wiki/Australian_pound) ran from 1910. The colonies used British pounds before it [U]. The sign was £ throughout.
- The [dollar](https://en.wikipedia.org/wiki/Australian_dollar) replaced it on **14 February 1966**, at two dollars to the pound [F].
- **[S]** `currency: '£'`, `newCurrency: [1966, '$']`. All four starts open in pounds. Do not double the figures on screen, the choice already made for South Africa in 1961.
- Keep the game's one price index. (Overtaken on December 26, 2026: prices no longer change with the years. See [money over time](research.md#money-over-time).)

---

## 8. Rivals

Invented names [S]. A search for each found no such company or person. That is a light check, not proof.

| Company | President |
|---|---|
| Murray & Pacific | Harriet Penhallow |
| Great Dividing | Angus Quillfeather |
| Bass & Coral | Edith Marrable |

- Real names to avoid: Melbourne and Hobson's Bay; Geelong and Melbourne; Melbourne, Mount Alexander and Murray River; Hunter River; Sydney Railway Company; Deniliquin and Moama; Launceston and Western; Tasmanian Main Line; Emu Bay; Silverton Tramway; Commonwealth Railways.
- Most of the real railways were government ones. Private rivals are the game's invention. A line in the documentation should say so.

---

## 9. News and surprises

### News

Plain, short and dated. Months marked [U] need a check.

| Date | Line |
|---|---|
| 1854-12 | Miners and troops [fight at Eureka, in Ballarat](https://en.wikipedia.org/wiki/Eureka_Rebellion) [F] |
| 1861-11 | First [Melbourne Cup](https://en.wikipedia.org/wiki/Melbourne_Cup) [F, U for the month] |
| 1869-10 | The Zig Zag carries trains down to Lithgow |
| 1872 | [Telegraph](https://en.wikipedia.org/wiki/Australian_Overland_Telegraph_Line) links Australia to the world [F; month U] |
| 1880-02 | Frozen Australian meat reaches London |
| 1883-06 | Rails meet at Albury, on two gauges |
| 1885-08 | [A company is formed](https://en.wikipedia.org/wiki/BHP) to mine Broken Hill [F] |
| 1889-05 | A bridge crosses the Hawkesbury |
| 1889-10 | Henry Parkes [calls for one nation](https://en.wikipedia.org/wiki/Tenterfield_Oration), at Tenterfield [F] |
| 1891 | [Shearers strike](https://en.wikipedia.org/wiki/1891_Australian_shearers%27_strike) in Queensland [F; month U] |
| 1893-05 | [Banks close their doors](https://en.wikipedia.org/wiki/Australian_banking_crisis_of_1893) [F; month U] |
| 1901-01 | [Six colonies become one Commonwealth](https://en.wikipedia.org/wiki/Federation_of_Australia) [F] |
| 1902 | Women [win the vote](https://en.wikipedia.org/wiki/Women%27s_suffrage_in_Australia) for the federal parliament, though most who are not white are still shut out [F; June U] |
| 1902 | Drought: the Darling is dry at Bourke |
| 1910-10 | Ten tunnels replace the Lithgow Zig Zag |
| 1913-03 | The new capital [is named Canberra](https://en.wikipedia.org/wiki/Canberra) [F; month U] |
| 1925-07 | Cars are built at Geelong |
| 1927-05 | Parliament [opens in Canberra](https://en.wikipedia.org/wiki/Canberra) [F] |
| 1930-11 | Phar Lap wins the Melbourne Cup [U] |
| 1932-03 | Trains cross Sydney Harbour Bridge |
| 1937-11 | The Spirit of Progress runs from Melbourne to Albury |
| 1948-11 | The first Holden |
| 1949 | Work begins on the [Snowy Mountains Scheme](https://en.wikipedia.org/wiki/Snowy_Mountains_Scheme) [F; October U] |
| 1956-11 | [Olympic Games in Melbourne](https://en.wikipedia.org/wiki/1956_Summer_Olympics) [F] |
| 1962-04 | One train all the way from Sydney to Melbourne |
| 1966-02 | Dollars replace pounds |
| 1969-03 | Gas comes ashore from Bass Strait [F, search] |
| 1970-02 | The Indian Pacific leaves Sydney for Perth |
| 1973-10 | [Sydney Opera House](https://en.wikipedia.org/wiki/Sydney_Opera_House) opens [F] |
| 1983-09 | [Australia II](https://en.wikipedia.org/wiki/Australia_II) wins the America's Cup [F; month U] |
| 1995-06 | One gauge now joins the mainland capitals [F for the year; month U] |
| 2000-09 | [Olympic Games in Sydney](https://en.wikipedia.org/wiki/2000_Summer_Olympics) [F] |

The lines about Aboriginal and Torres Strait Islander history are in section 10. They belong in the same list.

### Surprises

| Idea | Fact behind it |
|---|---|
| A **platypus** swims under a bridge, and an expert calls it a fake | In 1799 the first scientists to examine one [judged it stitched together](https://en.wikipedia.org/wiki/Platypus) [F] |
| A **drop bear** warning at a country station | A [hoax for visitors](https://en.wikipedia.org/wiki/Drop_bear). The Australian Museum lists it with a straight face [F] |
| **Bob the Railway Dog** rides on the tender in South Australia, 1884 to 1895 | [A real dog](https://en.wikipedia.org/wiki/Bob_the_Railway_Dog) taken in by a railwayman in 1884, who died on 29 July 1895 [F]. The best one for this game |
| Emus outrun a train | The [army failed to stop them](https://en.wikipedia.org/wiki/Emu_War) in November 1932, in Western Australia [F]. Show the birds and leave out the guns |
| A dog on a tuckerbox by the line near Gundagai | [Unveiled on 28 November 1932](https://en.wikipedia.org/wiki/Dog_on_the_Tuckerbox) [F] |
| A giant banana at Coffs Harbour | [Built in 1964](https://en.wikipedia.org/wiki/Big_Banana) [F] |
| A giant merino at Goulburn | [Unveiled on 20 September 1985](https://en.wikipedia.org/wiki/Big_Merino) [F] |
| Kangaroos cross the line at dusk | none needed |

- **Leave out the bunyip.** It comes from [Aboriginal tradition in the south-east](https://en.wikipedia.org/wiki/Bunyip) [F]. It is not ours to turn into a joke. The drop bear does the same work.
- **Leave out the thylacine as a joke.** The last known one [died in Hobart on 7 September 1936](https://en.wikipedia.org/wiki/Thylacine) [F].

### Quiet years

- **1914 to 1918 and 1939 to 1945: yes.** No surprises, as on the other maps.
- **1899 to 1902: no [S].** Over [16,000 Australians served in South Africa](https://en.wikipedia.org/wiki/Australia_in_the_Second_Boer_War) and more than 500 died [F], but the fighting was elsewhere, and Federation and the drought fall in those years. Write no line about that war rather than silence the paper.

---

## 10. Telling it honestly

### Facts to hold in mind

- **The land was not empty.** Aboriginal people had [shaped the inland grasslands with fire](https://en.wikipedia.org/wiki/Economic_history_of_Australia) over thousands of years, and those grasslands made the wool trade possible [F].
- **It was taken by force.** The University of Newcastle's project counts [at least 414 massacres between 1788 and 1930](https://www.newcastle.edu.au/research-and-innovation/research-impact/australias-frontier-violence-exposed), with more than 10,000 Aboriginal and Torres Strait Islander people killed. More happened after 1860 than before [F, search]. That is inside this game's years.
- **On this map:** Myall Creek, 10 June 1838, [at least 28 people](https://en.wikipedia.org/wiki/Myall_Creek_massacre) [F]. Native police killed people [in Maryborough's streets in 1860](https://en.wikipedia.org/wiki/Maryborough,_Queensland) [F].
- **Children were taken from their families.** Official estimates say [between one in ten and one in three](https://en.wikipedia.org/wiki/Stolen_Generations) in some regions, from 1910 to 1970 [F].
- **Sugar was grown by Pacific Islanders.** More than [62,000](https://nma.gov.au/defining-moments/resources/islander-labourers) came to Queensland between 1863 and 1904. Some were kidnapped or tricked. Queensland's archives record [more than 14,500 deaths](https://blogs.archives.qld.gov.au/2016/05/27/australian-south-sea-islanders-in-queensland/) between 1868 and 1906 [F, search]. The 1901 Act then [deported about 7,500](https://en.wikipedia.org/wiki/Pacific_Island_Labourers_Act_1901) [F].
- **Chinese miners** worked the goldfields and were attacked, worst at [Lambing Flat, now Young, in 1860 and 1861](https://en.wikipedia.org/wiki/Lambing_Flat_riots) [F]. The railway known for Chinese labour is [Darwin to Pine Creek](https://nma.gov.au/explore/features/harvest-of-endurance/scroll/developing-the-regions), off this map [F, search].
- **The White Australia policy** began with the [Immigration Restriction Act of 1901](https://en.wikipedia.org/wiki/Immigration_Restriction_Act_1901). The dictation test ended in 1958 and the last racial parts [in 1973](https://en.wikipedia.org/wiki/White_Australia_policy) [F].

### Firm rules [S]

- People are never a cargo, and never something to recruit, move or supply. That includes Islander labourers, convicts, miners and migrants. Passengers are passengers.
- Never call the land empty, new, unclaimed, untouched or discovered. Say "dry country" or "few towns". Do not use "pioneer" or "settle" in the map's hint or title.
- No joke, mascot or surprise about war, frontier violence, stolen children, blackbirding, disasters or bushfire deaths. No line about Black Friday, Ash Wednesday or Granville in a cheerful column. If they appear, use one plain sentence.
- No Aboriginal figure, story or design as decoration or as a rival's emblem.
- Say who did what. "Police and settlers killed", not "clashes broke out".
- Take numbers from old censuses, never their words.
- Governors, squatters and explorers are not heroes here, and not presidents.
- One paragraph in the documentation: whose land this is, who built the wealth, and what this light game leaves out.

### News lines for this history

| Date | Line | Source |
|---|---|---|
| 1861-06 | A mob attacks Chinese miners at Lambing Flat | [F](https://en.wikipedia.org/wiki/Lambing_Flat_riots) |
| 1886 | Coranderrk's Aboriginal residents petition against new controls on their lives | [F](https://en.wikipedia.org/wiki/Coranderrk) |
| 1901-12 | A new law keeps out migrants who are not white | [F](https://en.wikipedia.org/wiki/Immigration_Restriction_Act_1901); month U |
| 1906-12 | Pacific Islanders who cut Queensland's cane face deportation | [F](https://en.wikipedia.org/wiki/Pacific_Island_Labourers_Act_1901) |
| 1938-01 | Aboriginal leaders hold a Day of Mourning in Sydney | [F](https://en.wikipedia.org/wiki/Day_of_Mourning_(Australia)) |
| 1939-02 | Families walk off Cummeragunja reserve in protest | [F](https://en.wikipedia.org/wiki/Cummeragunja_walk-off) |
| 1965-02 | Freedom Riders tour New South Wales against segregation | [F](https://en.wikipedia.org/wiki/Freedom_Ride_(Australia)) |
| 1967-05 | More than nine in ten vote to count Aboriginal people | [F for 90.77%](https://en.wikipedia.org/wiki/1967_Australian_referendum_(Aboriginals)); month U |
| 1972-01 | A Tent Embassy for land rights stands in Canberra | [F](https://en.wikipedia.org/wiki/Aboriginal_Tent_Embassy) |
| 1992-06 | The High Court finds that Eddie Mabo's people held their land all along | [F](https://en.wikipedia.org/wiki/Mabo_v_Queensland_(No_2)) |
| 2008-02 | Parliament apologises to the Stolen Generations | [F](https://en.wikipedia.org/wiki/Apology_to_Australia%27s_Indigenous_peoples) |

The 1939 line falls before that year's war, which began in September. The 1967 vote also gave the federal parliament power to make laws for Aboriginal people. The short line leaves that out.

### Place names

The two best-known restored names are outside this frame, or on its edge:

- **Uluru:** "Ayers Rock / Uluru" from 15 December 1993, reversed to ["Uluru / Ayers Rock" on 6 November 2002](https://en.wikipedia.org/wiki/Uluru) [F]. Off the map.
- **K'gari:** officially renamed from Fraser Island on [7 June 2023](https://en.wikipedia.org/wiki/K%27gari) [F]. It is drawn on the coast by Maryborough but has no label.

No town in the table has an officially restored name that I know of [U]. Bendigo was Sandhurst until 1891 and Peterborough was Petersburg until about 1917 [U for both years]. Use one name each, as elsewhere. Do not print "traditional names" beside towns without asking the people concerned.

---

## 11. Other games

- **Railroad Tycoon II:** the third part of the campaign covers "Japan, China, Australia, and Africa from the Cape to Cairo" [F, `docs/series.md`]. I could not find the Australian mission's name or goals.
- **Railroad Tycoon Deluxe:** North America, South America and Africa. No Australia [F, `docs/series.md`].
- **Railroad Tycoon 3:** a search summary lists Australia among its single maps, from a fan wiki [U].
- **The Second Century:** none found.
- **Railway Empire** has a [Down Under expansion](https://store.epicgames.com/en-US/p/railway-empire--down-under) of May 2020, with 52 cities in New South Wales, Queensland, South Australia and Victoria, running from 1830 to 1930 [F, search]. It chose the south-east as well, and left out the west.
- **[S] Mission ideas in our own words:** "Over the range" (join Sydney and Bathurst by a year), "Three capitals" (join Adelaide, Melbourne and Sydney), "Silver to the sea" (Broken Hill to Port Pirie).

I did not open Fandom, and downloaded no game files.

---

## 12. What I could not verify, and how I worked

**Not verified**

- Anything marked [U] above, chiefly months and a few mill and power-station towns.
- The licence of populstat, and of the 1954 census volumes.
- Early figures. Fifty of the towns have only my guess near 1861.
- Scanned census tables were read by machine, and some digits are doubtful. The South Australian ones are weakest. Check any figure that looks odd against its page.
- Tonnage and staff at Albury before 1962. I found none.
- Whether 1885 and 1855 balance for money. Nothing was played.
- The rivals' names were each searched only once.

**Refused or unavailable**

- The ABS answered 503, and the National Museum and Victorian government pages 403. For those I relied on search summaries, and marked them.
- HCCDA is closed to most networks until January 2027.
- NOAA's rainfall server timed out, so I measured dry land with WorldClim 2.1. Its terms are [U]. It is used for measuring only, and none of it should go into the game.
- Wikipedia limited my single requests, so I fetched the rest in a few batches, spaced out.
