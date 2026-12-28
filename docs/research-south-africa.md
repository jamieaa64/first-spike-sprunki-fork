# South Africa map research

**Note, 2026-12-28.** The trades proposed here were cut to about nine kinds of freight, as on the original's maps. [New industries](operations.md#new-industries) lists what the map has now.

**Background and proposals.** This was gathered on 2026-12-26, before the map was built. What the game now does is in the [operating guide](operations.md#south-africa), and the choices behind it are in [research](research.md#south-africa). Much here is still unchecked: read the marks on each claim. Suggestions that differ from the guide were not followed.

Companion file: [south-africa-cities.csv](data/south-africa-cities.csv), rewritten since, with 893 figures for 117 places.

## Corrected while building

- Cape Town's 344,000 is the census of 1936, not 1921.
- Section 2 describes the first city table. It is replaced: 74 of 117 places now have a count up to 1970, where about 35 had one. [Research](research.md#south-african-city-figures) describes the new one.
- Founding years: Bethal 1880, not 1898. Dundee 1882, not 1835. Umtata 1883.
- The two faults in `region.mjs` named in section 1 were real, and are fixed. The other regions come out byte for byte the same.
- Africapolis could not be read: its server did not answer or refused. Nor could the scans of the Union census, whose links had moved.
- The invented companies in section 7 were not used.
- The figures on screen are not doubled in 1961. Section 6 suggested that. The simpler option was taken.

## Not built

**Proposals.** These were left out on purpose:

- A second map from the Cape to Victoria Falls and the Copperbelt, at about 8.5 miles a square.
- Track gauges. Cape gauge, standard gauge and the narrow lines are all one track here.
- Electric wires. Electric engines run on any track.
- Changing place names with the year.
- Ostrich feathers as a short-lived cargo.

**How to read this.** **[F]** = fact with a source. **[S]** = my suggestion. **[E]** = my estimate. **[U]** = from my general knowledge or a search summary only, not checked. Many [F] items come from search-result summaries or from Wikipedia, not from the full primary source.

**Verdict first.** Nothing found argues against South Africa. Its two real problems are thin population history for small towns, and a history that needs care.

---

## 0. Short comparison of African regions

City counts are places in the Natural Earth 10m dataset (all / over 100,000 today) [F, [Natural Earth](https://www.naturalearthdata.com/), public domain]. They are modern counts, not starting-year counts. Scales are [E].

| Region | Miles/square | Cities in data | In the starting years | Railways | Cargo variety | Data | Verdict as a later map |
|---|---|---|---|---|---|---|---|
| Whole continent | about 26 | 1279 / 434 | Very uneven; coasts and Nile only | Separate systems, mixed gauges, never joined [F, [Cape to Cairo](https://en.wikipedia.org/wiki/Cape_to_Cairo_Railway)] | High | Poor | Only for a Cape to Cairo mission |
| Southern, Cape to Copperbelt | about 8.5 | 283 / 77 (all south of 10 S) | Few before 1900 | One Cape gauge network, Victoria Falls, Benguela, Beira | Very high | As here, weaker north | **Best second map** |
| East (Kenya, Uganda, Tanzania) | about 6-7 | 163 / 35 | Very few towns in 1900 | Uganda Railway 1896-1901 [F, [Wikipedia](https://en.wikipedia.org/wiki/Uganda_Railway)], metre gauge; lake steamers | Medium: coffee, cotton, sisal, tea | Weak before 1948 | Good small map, with ferries |
| Egypt and the Nile | about 5-8, mostly desert | 72 / 49 (Egypt, Sudan) | Many old, large cities | First in Africa, Alexandria to Cairo 1854-56 [F, search summary] | Low to medium: cotton, grain, sugar | Good for Egypt [U] | Poor shape: one thin strip |
| West | about 8-12 | 246 / 102 | Old inland cities, good density | Short unconnected lines; Lagos-Ibadan 1901, Dakar-Niger to 1924 [F, search summary] | Cocoa, groundnuts, palm oil, tin, oil | Mixed | Possible, but little network |

Only South Africa was researched in depth.

**Victoria Falls:** [S] make it a separate "Cape to the Copperbelt" map (about 8.5 miles/square, roughly 11 S to 35 S) or a mission on it. Stretching the South Africa map north would add about 500 miles of thinly settled land and shrink South Africa to about half the scale. A true Cape to Cairo mission needs the continent map.

---

## 1. Geography

### Bounds [S, computed with the projection in scripts/region.mjs]
- **4.75 miles per square**, Albers centre **24.7 E, 28.6 S**, parallels **24 S and 32 S**.
- Corners: 15.3 E 21.7 S, 34.1 E 21.7 S, 14.0 E 34.8 S, 35.4 E 34.8 S. Mid-top 22.0 S, mid-bottom 35.2 S.
- Cape Agulhas and the Limpopo's northern tip both fit, with only 4 squares to spare.
- Share of squares: South Africa about 42%, sea and other 28%, Namibia 13%, Botswana 11%, Mozambique 4%, Lesotho 1%, Eswatini 1%.
- For more breathing room, 5 miles/square works (South Africa 38%).
- Inside the frame: Maputo, Maseru, Mbabane, Gaborone, Windhoek, Lüderitz. Outside: Bulawayo, Beira, Victoria Falls. The Rhodesian border is the top edge only.

### What `scripts/region.mjs` would need (read from the code; nothing changed)
1. The land filler clamps latitude to `Math.max(5, lat)`. A southern map would fill wrongly.
2. `toDegrees` breaks when the parallels are negative (the cone constant is negative, so `atan2` needs its signs flipped: `atan2(sg*a, sg*b)`, `r = sg*hypot(a,b)`).
3. New ETOPO1 heights for the frame. Set `relief: true`: the interior plateau is high and flat.
4. Cities via `region.at` and `region.counts`, and `countries` for the neighbours.

### Terrain and water
- Great Escarpment: the main barrier between coast and plateau [F, [Wikipedia](https://en.wikipedia.org/wiki/Great_Escarpment,_Southern_Africa)].
- Natal main line: built 1876-91, ruling gradient 1 in 30 on much of it, reverses at Laing's Nek and Van Reenen's Pass [F, search summary of [Soul of a Railway](https://www.sites.google.com/site/soulorailway/soul-of-a-railway/system-6-natal/part-12-natal-main-line-pietermaritzburg-to-ladysmith)].
- Cape main line climbs the Hex River Mountains, now partly in long tunnels [F weak, search summary of tour pages]; tunnel opening 1989 [U].
- Deserts: Karoo (semi-desert, centre-west), Kalahari (north-west), Namib (west coast) [U].
- Rivers in Natural Earth inside the frame [F, data]: Orange, Vaal, Caledon, Limpopo, Tugela, Great Kei, Olifants, Pongola, Gourits, Gamtoos, Maputo, Molopo (usually dry; [S] leave out). The Great Fish and Komati were not in the list I extracted.
- Lakes: Natural Earth 50m has no lake in the frame [F, data]. Large dams are modern.
- **Ferries:** there is little use for them here. A river ferry preceded the Norvalspont bridge [F, search summary of [Norvalspont](https://en.wikipedia.org/wiki/Norvalspont)]. [S] Do not invent lake ferries.

### Bridges worth naming
- Norvalspont, Orange River, 17 December 1890; dynamited 1900 [F, [Norvalspont](https://en.wikipedia.org/wiki/Norvalspont)].
- Van Stadens River, 1905, 77 m high [F, search summary of [list of bridges](https://en.wikipedia.org/wiki/List_of_bridges_in_South_Africa)].
- Kaaimans River, 30 November 1928 [F, [Heritage Portal](https://www.theheritageportal.co.za/article/iconic-kaaimans-river-railway-bridge-declared-provincial-heritage-site)].
- Beit Bridge, Limpopo, 1929, 473 m [F, search summary, same list].
- Victoria Falls Bridge 1905 [F, [Wikipedia](https://en.wikipedia.org/wiki/Victoria_Falls_Bridge)], outside this map.

---

## 2. Cities

### What is in [south-africa-cities.csv](data/south-africa-cities.csv)
110 places, at least 3 squares apart at 4.75 miles/square: name, position, founding year, grid square, counts, notes, sources. `col`/`row` are my computation and ignore the sea/river nudging region.mjs does.

### Coverage, stated plainly
| Column | Rows filled | Source |
|---|---|---|
| 1870 | 3 | 1873/1875 figures |
| 1890 | 3 | Cape census 1891 etc. via Wikipedia |
| 1910 (really **1904** census) | 32 | [1911 Encyclopædia Britannica](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica), public domain |
| 1930 (really 1936) | 4 | Wikipedia |
| 1946, 1950 (1951) | 6 | UN Demographic Yearbook [1955](https://unstats.un.org/unsd/demographic-social/products/dyb/dybsets/1955%20DYB.pdf) |
| 1960 | 8 | UN [1960](https://unstats.un.org/unsd/demographic-social/products/dyb/dybsets/1960%20DYB.pdf) |
| 1970 | 11 | UN [1983](https://unstats.un.org/unsd/demographic-social/products/dyb/dybsets/1983%20DYB.pdf) |
| 1980 | 3 | Wikipedia tables |
| modern (article infobox) | 100 | Wikipedia, mixed years |
| modern (Natural Earth) | varies | Natural Earth `pop_max` |
| founding year | 76 | article infobox or text |

**This is not yet enough to build the game's decade-by-decade sizes.** Only about 35 places have any count up to 1970.

Warnings:
- Boundaries differ between sources. 1946-1970 UN figures are urban agglomerations. Infobox figures may be a city proper, a town or a whole municipality (Newcastle 508,000, Maseru). Do not interpolate across them without checking. Use one modern column, not a mix.
- The 1904 figures include all residents. The one exception is noted: Bloemfontein's 1890 figure of 2,077 is white residents only and is kept out of the column.
- Cape Town's 344,223 is listed as 1936 on one Wikipedia page and 1921 on another.
- Union censuses 1911-1960 are incomplete: several counted only white people, and "urban" boundaries changed [F, [SciELO](https://www.scielo.org.za/scielo.php?script=sci_arttext&pid=S0018-229X2011000200001)].
- Founding years are often the proclamation or municipal date. Dundee's looks too early.
- Germiston and other East Rand towns fall too close to Johannesburg and were dropped. Beit Bridge was dropped as too close to Messina.
- Names mix old and new forms; see section 9.

### Founding years that matter to play
Kimberley (camps 1871), Barberton 1884, Johannesburg and Polokwane (Pietersburg) 1886, Krugersdorp 1887, Witbank 1890, Vereeniging 1892, Louis Trichardt 1899, De Aar 1902, Welkom 1948, Thabazimbi 1953, Lephalale 1960, Gaborone 1964, Richards Bay 1969, Secunda 1976 [F, the article links in the CSV; 1871 is U].

### Openly licensed bulk sources
| Source | Licence | Use |
|---|---|---|
| [Natural Earth](https://www.naturalearthdata.com/) | Public domain | places, rivers, coast |
| [GeoNames](https://www.geonames.org/) | CC BY 4.0 [U] | coordinates, modern counts |
| [Wikidata](https://www.wikidata.org/) | CC0 [U] | tried: very sparse for these dates |
| [Africapolis](https://africapolis.org/) | CC BY 4.0 per [Digital Earth Africa](https://docs.digitalearthafrica.org/en/latest/data_specs/Africapolis_urban_specs.html) | **best lead for 1950-2015 town counts; not downloaded** |
| [Chandler data](https://figshare.com/articles/dataset/Chandler_Population_Data/2059494) | no licence field on figshare | only 4 South African cities |
| 1911 Britannica | Public domain | 1904 |
| Wikipedia | CC BY-SA | facts and tables |
| UN Demographic Yearbooks | UN copyright; I took figures only | 1946-1970 |

Next step for gaps [S]: Africapolis for 1950-1980, and the Union census volumes for 1911, 1936 and 1946 ([DataFirst](https://www.datafirst.uct.ac.za/) may hold them; not confirmed).

---

## 3. Starting years [S]

| Start | Why it plays well | Facts |
|---|---|---|
| **1870** | Short colonial lines, wool and wine, diamonds just found, the Rand empty | Durban 1860, Cape Town-Wellington 1863 [F, [history](https://en.wikipedia.org/wiki/South_African_locomotive_history)]; diamonds 1867 |
| **1886** (first choice as default) | Gold found; race to the Rand from the Cape, Natal and Delagoa Bay | Kimberley reached 28 November 1885; Johannesburg from the Cape September 1892; from Natal December 1895 [F, same page and [1895](https://en.wikipedia.org/wiki/1895_in_South_Africa)] |
| **1925** | One national system, first electrics, big Garratts coming | SAR formed 1910 [F, [CGR](https://en.wikipedia.org/wiki/Cape_Government_Railways)]; electrics 1925 [F, [Class 1E](https://en.wikipedia.org/wiki/South_African_Class_1E)] |
| **1975** | Heavy haul: ore to Saldanha, coal to Richards Bay; last steam | Sishen electrics 1978-79, coal-line electrics 1985-87 [F, [9E](https://en.wikipedia.org/wiki/South_African_Class_9E,_Series_1), [11E](https://en.wikipedia.org/wiki/South_African_Class_11E)] |

Liberty to record: after 1910 the railways were a state monopoly, so rival private companies are invented.

---

## 4. Locomotives

**Current behavior**, unlike the rest of this page. The `africa` stock in [engines.ts](../src/engines/engines.ts) holds these twenty-one types. The South Africa map sells them.

The original has no South African engines, so the values are our own. The real figures were read on 2026-12-26 in the full text of the English Wikipedia articles that each name links to, and not through a summary. The articles were not checked against the books they cite. **E** marks our estimate, **C** our calculation and **U** what is unverified. Pull is the tractive force in kilonewtons. For steam the articles give it at 75% of the boiler's pressure, and here it is turned into the 85% that other countries use, so that it compares with the other maps' engines. Weight is in metric tons, without the tender. In the columns after the speed in the game, the figure in brackets is what the method gives.

| Type | Built | Top km/h | Power | Pull | Weight | In the game | Speed | Drag | Price | On sale |
| --- | --- | --- | --- | --- | --- | ---: | --- | --- | --- | --- |
| [No. 9 0-4-0T](https://en.wikipedia.org/wiki/Cape_Town_Railway_%26_Dock_0-4-0T) | 1859, one | 40 E | – | 15 C | 14 | 32 mph | 0.8 (0.90) | 0.05 (0.120) | 1,300 (1,650) | 1859–1882 |
| [Cape Town 0-4-2](https://en.wikipedia.org/wiki/Cape_Town_Railway_%26_Dock_0-4-2) | 1860, 8 | 65 E; 48 common, 97 once | – | 43 C | 24 | 48 mph | 1.2 (1.17) | 0.15 (0.152) | 2,000 (2,050) | 1860–1881 |
| [Cape 1st Class 2-6-0](https://en.wikipedia.org/wiki/CGR_1st_Class_2-6-0_1876_BP) | 1876–77, 18 | 45 E | – | 36 | 20 | 42 mph | 1.05 (1.03) | 0.065 (0.067) | 2,000 (2,050) | 1876–1892 |
| [Cape 1st Class 4-4-0](https://en.wikipedia.org/wiki/CGR_1st_Class_4-4-0) | 1879–80, 15 | 70 E | – | 36 | 23 | 54 mph | 1.35 (1.33) | 0.16 (0.169) | 2,300 (2,350) | 1879–1894 |
| [Natal Class D 4-8-2T](https://en.wikipedia.org/wiki/South_African_Class_A_4-8-2T) | 1888–99, 100 | 45 E | – | 82 | 48 | 40 mph | 1 (1.09) | 0.018 (0.039) | 2,400 (2,400) | 1888–1912 |
| [Cape 6th Class 4-6-0](https://en.wikipedia.org/wiki/South_African_Class_6_4-6-0) | 1893–94, 40 | 75 E | – | 84 | 45 | 62 mph | 1.55 (1.47) | 0.095 (0.097) | 2,900 (2,850) | 1893–1916 |
| [46 Tonner 0-6-4T](https://en.wikipedia.org/wiki/South_African_Class_B_0-6-4T) | 1893–99, 195 | 60 E | – | 84 | 46 | 52 mph | 1.3 (1.30) | 0.04 (0.039) | 2,700 (2,850) | 1893–1912 |
| [Class 3 4-8-2](https://en.wikipedia.org/wiki/South_African_Class_3_4-8-2) | 1909–10, 30 | 80 | – | 176 | 94 | 66 mph | 1.65 (1.64) | 0.024 (0.024) | 3,800 (3,850) | 1909–1930 |
| [Class 16 4-6-2](https://en.wikipedia.org/wiki/South_African_Class_16_4-6-2) | 1914, 12 | 90 E | – | 151 | 84 | 74 mph | 1.85 (1.79) | 0.07 (0.066) | 3,800 (3,700) | 1914–1936 |
| [Class 1E](https://en.wikipedia.org/wiki/South_African_Class_1E) | 1923–45, 172 | 72 | 896 kW | 176 | 68 | 68 mph | 1.7 (1.67) | 0.018 (0.024) | 4,200 (4,050) | 1925–1955 |
| [GL Garratt 4-8-2+2-8-4](https://en.wikipedia.org/wiki/South_African_Class_GL_4-8-2%2B2-8-4) | 1929–30, 8 | 65 E | – | 397 | 214 | 64 mph | 1.6 (1.61) | 0.01 (0.014) | 4,400 (4,200) | 1929–1955 |
| [Class 16E 4-6-2](https://en.wikipedia.org/wiki/South_African_Class_16E_4-6-2) | 1935, 6 | 136 with 350 tons | – | 178 | 99 | 100 mph | 2.5 (2.45) | 0.065 (0.059) | 5,200 (5,250) | 1935–1960 |
| [Class 19D 4-8-2](https://en.wikipedia.org/wiki/South_African_Class_19D_4-8-2) | 1937–53, 268 | 80 E | – | 161 | 79–82 | 72 mph | 1.8 (1.87) | 0.04 (0.025) | 3,700 (4,550) | 1937–1965 |
| [Class 15F 4-8-2](https://en.wikipedia.org/wiki/South_African_Class_15F_4-8-2) | 1938–47, 255 | 95 E | – | 213 | 110–115 | 84 mph | 2.1 (2.06) | 0.028 (0.053) | 4,900 (4,550) | 1938–1958 |
| [Class 25NC 4-8-4](https://en.wikipedia.org/wiki/South_African_Class_25NC_4-8-4) | 1953, 137 in the end | 100 E | – | 229 | 119 | 92 mph | 2.3 (2.27) | 0.03 (0.050) | 5,500 (5,150) | 1953–1975 |
| [GMA Garratt 4-8-2+2-8-4](https://en.wikipedia.org/wiki/South_African_Class_GMA_4-8-2%2B2-8-4) | 1953–58, 120 | 75 E | – | 306 | 190–194 | 80 mph | 2 (1.95) | 0.01 (0.017) | 5,400 (5,200) | 1954–1980 |
| [Class 6E1](https://en.wikipedia.org/wiki/South_African_Class_6E1,_Series_1) | from 1969 | 113 | 2,492 kW | 311 | 89 | 108 mph | 2.7 (2.60) | 0.04 (0.041) | 6,300 (6,200) | 1969–2012 |
| [Class 34](https://en.wikipedia.org/wiki/South_African_Class_34-000) | 1971–73, 125 | 100 | 2,050 kW | 272 | 111–113 | 98 mph | 2.45 (2.46) | 0.018 (0.018) | 6,400 (6,600) | 1971–2012 |
| [Class 9E](https://en.wikipedia.org/wiki/South_African_Class_9E,_Series_1) | 1978–79, 25 | 90 | 4,140 kW | 570 | 166 | 94 mph | 2.35 (2.41) | 0.009 (0.011) | 6,900 (6,950) | 1978–2012 |
| [Class 19E](https://en.wikipedia.org/wiki/South_African_Class_19E) | 2007–11, 110 | 120 | 3,000 kW | 392 | 102–104 | 120 mph | 3 (3.24) | 0.014 (0.014) | 8,300 (9,400) | 2009–2080 |
| [Gautrain](https://en.wikipedia.org/wiki/Gautrain) | from 2008, 24 sets | 160 | not found | – | – | 152 mph | 3.8 (3.80) | 0.09 (0.100) | 10,800 (10,800) | 2010–2080 |

### How the values were made

The [method fitted for Japan](research-japan.md#how-the-values-were-made) gives the speed from the real top speed and the year, the drag from the pull and the use, and the price from both and the year. Nothing was tuned to make the map pay like the others. The maps are meant to differ in difficulty.

- **Top speeds.** Only the Class 3, the 16E, the electrics, the diesel and the Gautrain have one in their articles. The rest are estimates from the size of the driving wheels and from comparable engines: about 45 km/h for wheels of 39 inches, 75 to 80 for 54, and 90 to 100 for 60. The Class 3 ran at 50 mph with ease on wheels of 45½ inches. The first 0-4-2s commonly ran at 30 mph and once reached 60. A Cape 4-4-0 averaged 34 mph over 339 miles in 1882.
- **Pull** of the first two is worked out from their cylinders, wheels and pressure.
- **The Gautrain's drag** comes from the line of the trainsets, with the 1,680 kW that is quoted for the British sets of its family. Its own power was not found.

Most values are the curve's, rounded. These were moved by judgment:

| Engine | Change | Why |
| --- | --- | --- |
| No. 9 | Slower, less drag, cheaper | It is the freight engine of an 1870 start. It was a contractor's engine for building the line. On the curve it had no use of its own |
| Natal Class D | Drag of 0.018, a little slower | The hill engine until 1912, as the 4110 is in Japan |
| 6th Class, Class 16 | A little quicker | The expresses of their time |
| 46 Tonner | A little cheaper | An all-purpose engine, against the dearer 6th Class of the same year |
| Class 1E | Less drag | It was bought for steep lines and worked in pairs and threes |
| GL and GMA | Drag of 0.01 | The Garratts are the hill freight engines. The GL is stronger in reality and the GMA quicker, and the game keeps only the speed apart |
| Class 15F, 25NC | Drag between the express and the freight curve | They hauled everything. The 25NC is made to pull fast |
| Class 19D | More drag than a freight engine, and much cheaper | It is the light engine for branch lines |
| Class 6E1 | A little quicker | The express of its day. One of the class, with other gears and a nose cone, reached 245 km/h in 1978, still the record for its gauge |
| Class 9E | Less drag | It hauls the heaviest trains of all |
| Class 19E | Slower and cheaper than the curve | Otherwise it would beat every freight engine in the game |
| Gautrain | A little less drag | Its motors were made about 40% stronger than those of its British sisters, for the gradients ([maker of the transformers](https://www.hitachienergy.com/news-and-events/customer-stories/powering-high-speed-train-in-south-africa), read in a search summary) |

### How they compare

Two checks were run on 2026-12-26, the same as for Japan. The first works out a year's income after upkeep and a twentieth of the price, in money of 1872. The line is 40 squares long. On the steep one, half of each trip climbs 4%. The South African engine and the foreign one are the best on sale for each job.

| Year | Riders, 2 cars, level | Riders, 4 cars, steep | Coal, 8 cars, level | Coal, 8 cars, steep |
| --- | --- | --- | --- | --- |
| 1870 | Cape Town 2,064, Stirling Single 3,518 | No. 9 1,208, Consolidation 2,568 | No. 9 1,440, Consolidation 2,193 | No. 9 713, Consolidation 1,270 |
| 1886 | Cape 4-4-0 2,055, Stirling Single 2,995 | Cape 2-6-0 1,232, Consolidation 2,181 | Cape 2-6-0 1,643, Consolidation 2,090 | Cape 2-6-0 712, Consolidation 1,218 |
| 1895 | Cape 6th Class 2,481, Atlantic 3,883 | 46 Tonner 2,247, Webb Compound 2,667 | 46 Tonner 2,235, Atlantic 2,635 | Natal Class D 1,386, Webb Compound 1,566 |
| 1910 | Class 3 2,662, Bavarian S 3/6 3,893 | Class 3 3,559, Mikado 3,399 | Class 3 2,938, Mikado 2,938 | Class 3 1,948, Mikado 1,792 |
| 1925 | Class 16 2,527, Gresley A1 3,746 | Class 1E 3,639, Berkshire 4,195 | Class 1E 3,015, Berkshire 3,337 | Class 1E 2,132, Berkshire 2,204 |
| 1937 | Class 16E 3,425, E-unit 4,020 | GL Garratt 3,701, GG1 4,747 | Class 16E 3,203, DRG E 18 3,816 | GL Garratt 2,320, Mallet 2,406 |
| 1955 | Class 16E 3,046, E-unit 3,579 | GMA Garratt 4,318, GP7 4,897 | GMA Garratt 3,339, SNCF 242 A 1 3,783 | GMA Garratt 2,807, GP7 2,669 |
| 1965 | Class 25NC 2,839, 0 Series 4,489 | GMA Garratt 4,068, DB E 40 5,656 | GMA Garratt 3,268, DB V 200 4,181 | GMA Garratt 2,734, DB E 40 3,197 |
| 1975 | Class 6E1 3,110, 0 Series 4,223 | Class 34 4,608, Swiss Re 6/6 7,267 | Class 6E1 3,624, Swiss Re 6/6 4,754 | Class 34 2,695, Swiss Re 6/6 3,933 |
| 1980 | Class 6E1 3,022, TGV Sud-Est 5,070 | Class 9E 4,775, Swiss Re 6/6 7,077 | Class 6E1 3,588, Swiss Re 6/6 4,704 | Class 9E 3,019, Swiss Re 6/6 3,890 |
| 2015 | Gautrain 3,353, E5 Series 4,480 | Class 19E 4,951, Swiss Re 6/6 5,965 | Class 19E 4,010, Eurostar 4,447 | Class 19E 3,141, Swiss Re 6/6 3,591 |

The second ran real trains for five years on Great Divide, one line level and one with climbs of 2%, in ten different years from 1870 to 2015. The order was much the same, except that the station's supply held all freight engines close together. On 2% the GL earned no more than the Class 1E, and the Class D less than the 46 Tonner. Both pay from about 3%, with a full train.

- In every period one engine is best for short fast trains and another for long trains or climbs.
- South African engines earn less than the best foreign ones in most years, most of all in 1870 and from 1965 on. The Class 3, the 16E and the Garratts come close or lead.
- From 1955 to 1968 there is no new engine. The 25NC, the 19D and the GMA are on sale.

### The choice of types

- **1870.** The Cape's eight 0-4-2s of 1860 worked its only main line until 1881, and No. 9 of 1859 was the first locomotive in the country. Both ran on standard gauge. Natal had only short lines around Durban, with two small tank engines.
- **1876 to 1893.** The Cape's first 2-6-0s were bought for goods, and its first tender 4-4-0s for fast passenger trains. Natal's Class D of 1888 was the first 4-8-2 in the world.
- **Names.** Natal's Class D is Class A in the national numbering, the 46 Tonner Class B and the Cape's 6th Class plain Class 6. The game uses the names they had when new. No. 9 has a nickname that came from its black paint. We leave it out, since the word is also an insult.
- **Left out** of the suggested list: the 12A, which is nearly the Class 3 again in the game's terms, the 5E1, whose place the quicker 6E1 takes, and the 15E, which is a stronger 9E.
- **Next in line:** the Cape's 7th Class 4-8-0 of 1892, the Class 10 4-6-2 of 1904 for the years before the Class 16, the 12A, and a 5E1 in green for the 1960s.
- **The Red Devil** is a proposal only. The Class 26 was one engine, rebuilt in 1981 for trials, and a poor starter on steep lines. In the shop it would be a second 25NC in a year when steam was going out. It would do better as a surprise or a prize.
- **Last years** are ours. The Class 19E and the Gautrain stay on sale to 2080, past the end of a hundred-year career from 1975.
- **No. 9** was a single engine. Selling many is a liberty, as with Japan's No. 1.

### The drawings

Our own, in the shapes and colors of the articles' photographs. Nothing is traced, and there are no badges or lettering.

- **Checked in the articles:** the Cape's green for passenger engines with polished brass domes, the first 0-4-2's green, No. 9's black in the 1870s, and Gulf Red with yellow whiskers and signal red cowcatchers from 1960 on. The 6E1 and the 9E came new in it, and the Class 34 with a yellow band and a V. Electrics before that were green, and the whiskers came in the 1950s, so our 1E has none.
- **Seen in photographs only:** the 46 Tonner's dark green, the Class 1E's shade, the 19E's red, green and yellow, and the Gautrain's pale gold with gold doors and a blue line. The [Mail & Guardian](https://mg.co.za/?p=439030) also calls it gold and blue, by a search summary.
- **Not verified:** the paint of the Cape 2-6-0 and of Natal's Class D when they were new. We made both black with thin lines.
- **The GMA** is a very dark green, as one kept engine is, to tell it from the GL. In service they were black.
- The Class 15F has the smoke plates that came with the later batches. The 16E has none, as when it was new.
- The Garratts are drawn shorter for their height than they were, to fit the same frame as the others. The pictures leave out the tenders, as for every engine here, and so the 25NC's big one.

**Ideas.** The 2 ft gauge NG G16 Garratt would make sense only if gauge counted. The Blue Train, a name in use since 1946, is a good one for a player's train ([Wikipedia](https://en.wikipedia.org/wiki/Blue_Train_(South_Africa))).

---

## 5. Industries and cargo

| Cargo | Where | When | Existing game industry |
|---|---|---|---|
| Wool | Karoo, Eastern Cape, out via Port Elizabeth [U for port] | passed wine as Cape's main export by 1845 [F, [Economy of the Western Cape](https://en.wikipedia.org/wiki/Economy_of_the_Western_Cape)] | `sheepfarm`, `woolmill`, `harbor` |
| Wine, grapes | Paarl, Stellenbosch, Worcester | from before 1845 | `vineyard`, `winery` |
| Sugar | Natal north and south coast | from mid-1800s [F weak] | new; or `farm` |
| Ostrich feathers | Oudtshoorn | boom to 1913, fourth-largest export then [F, [ostrich manual](https://www.elsenburg.com/wp-content/uploads/2022/02/Ostrich-Manual_English-ed_-2014_content.pdf)] | [S] short-lived special cargo |
| Diamonds | Kimberley, Jagersfontein, Cullinan (1905) | 1867 on | new; [S] "Gems", tiny volume, high pay |
| Copper | O'okiep-Port Nolloth; Phalaborwa | 1870s; 1960s [U] | `oremine`, `smelter` |
| Gold | Witwatersrand; Barberton; Free State (Welkom, town 1948) | 1886 on | `oremine`, `smelter` ("Bullion car" fits) |
| Coal | Witbank, Newcastle-Dundee; Waterberg (mine decided 1973) | 1880s-90s on [U]; exports via Richards Bay from 1976 [U] | `mine`, `powerplant`, `seaport` |
| Maize, wheat | Free State, western Transvaal; Swartland | 1900s on [U] | `farm` |
| Fruit, citrus | Western Cape, Sundays River, Lowveld | 1900s on [U] | `orchard` |
| Timber, wattle | Natal midlands, eastern Transvaal, Knysna | [U dates] | `camp`, `sawmill`, `papermill` |
| Cattle | interior | all eras | `ranch`, `packer` |
| Platinum | Rustenburg | Merensky Reef 1924 [F, [Wikipedia](https://en.wikipedia.org/wiki/Merensky_Reef)] | `oremine`, `smelter` |
| Steel | Pretoria, first tapped 4 April 1934; Vanderbijlpark | [F, [Iscor](https://en.wikipedia.org/wiki/Iscor_Limited), search summary] | `steelworks`, `factory` |
| Iron ore | Sishen, from 1953 [F, search summary]; export line 1970s | | `oremine` |
| Manganese, chrome | Hotazel; Rustenburg area | mid-century on [U] | `oremine` |
| Fuel from coal | Sasolburg 1955 [U]; Secunda 1976 [F, [Secunda](https://en.wikipedia.org/wiki/Secunda,_Mpumalanga)] | | new `refinery` variant: Coal in, Fuel out |
| Cars | Port Elizabeth, Uitenhage | 1920s on [U] | `autos` |
| Fish | West Coast, Saldanha | [U] | new or skip |

[S] A new export harbour that takes Coal, Ore, Wool, Wine and Fruit would cover Cape Town, Durban, Port Elizabeth, East London, Saldanha, Richards Bay and Maputo. No new cargo is strictly needed except perhaps diamonds and sugar. No oil wells.

---

## 6. Currency and prices

**History.** Cape Colony adopted sterling in 1825; the South African pound ran until the rand replaced it on **14 February 1961** at R2 = £1 [F, [pound](https://en.wikipedia.org/wiki/South_African_pound), [1961](https://en.wikipedia.org/wiki/1961_in_South_Africa)].

**[S] Display.** £ before February 1961, then R, with every figure on screen doubled and a newspaper item. It is display only; the simulation is unchanged. Simpler option: £ until a 1961-or-later start, R from then.

**Price series.**
- Annual index 1652-2018, in [Template:Inflation/ZAR/dataset](https://en.wikipedia.org/wiki/Template:Inflation/ZAR/dataset) (CC BY-SA). It cites Clio Infra to 1912, a Springer article ([s11698-021-00235-4](https://link.springer.com/article/10.1007/s11698-021-00235-4)) for 1913-2014, and FRED/OECD after. I read the template, not those sources. 2015 = 100:

| 1870 | 1886 | 1910 | 1925 | 1950 | 1961 | 1975 | 1990 | 2010 | 2018 |
|---|---|---|---|---|---|---|---|---|---|
| 0.367 | 0.275 | 0.264 | 0.369 | 0.625 | 0.817 | 1.954 | 14.28 | 75.83 | 117.17 |

- After 1960: [World Bank FP.CPI.TOTL](https://data.worldbank.org/indicator/FP.CPI.TOTL?locations=ZA), CC BY 4.0 [U for licence]; 2010 = 100, 1960 = 1.78, 2025 = 209.9.
- Stats SA and BIS (from 1922) also publish series. I could not read them: Stats SA's PDF returned 403 and BIS's data API returned a block page. Clio Infra returned a 403. I did not work around any of these.

**[S]** (Overtaken: the game no longer follows an index.) Keep the game's one US index, as England and Europe do. South African inflation after 1970 is so much steeper that using it would need a per-scenario index and new balancing.

---

## 7. Other games, and rival companies

- Railroad Tycoon Deluxe had an Africa map using European engines; Railroad Tycoon II's campaign has Africa "from the Cape to Cairo"; 3 also has Africa maps [F, `docs/series.md`, from a fan wiki].
- A search summary says RT2's Cape to Cairo goal is a line from Cape Town to Cairo, around 1930 [F weak, fan map listing]. A Fandom snippet names an RT3 East Africa scenario, "Rhodes Unfinished", 1902-33. I did not open Fandom.
- **The Second Century:** I found no Africa scenario.
- Board games: *Age of Rail: South Africa* (Capstone) [F, [retailer](https://www.meeplemountain.com/reviews/age-of-rail-south-africa/eed/)].
- [S] A "Cape to Cairo" mission named for Rhodes's scheme would glorify him. Call the South African mission something neutral, such as "Race to the Reef".

**Invented companies [S]** (not checked against real firms or people):

| Company | President |
|---|---|
| Protea and Karoo | Alida Marais |
| Drakensberg Junction | Sipho Radebe |
| Table Bay Northern | Edmund Harcastle |

---

## 8. Easter eggs and newspaper

**Easter eggs [S]**
- **Jack the signalman:** a chacma baboon who worked levers beside signalman James Wide at Uitenhage in the 1880s; died 1890 [F, [Wikipedia](https://en.wikipedia.org/wiki/Jack_(baboon)); details are partly anecdote]. A baboon appears at a signal tower. Treat Wide, a double amputee, as the skilled railwayman he was.
- A springbok herd crossing the line.
- An ostrich racing a train near Oudtshoorn.
- The "tablecloth" cloud over Table Mountain on a windy month.
- Jacarandas turning Pretoria purple in October.
- Penguins beside the line near the Cape.
- A coelacanth in the news, December 1938.
- The Red Devil for a train the player names that.
- The Cullinan diamond travelling by ordinary post [U]; check before using.

**Newspaper events.** Month from the linked "YEAR in South Africa" page unless marked.

| Date | Event |
|---|---|
| June 1860 | First public railway, Durban |
| May 1867 | Diamond fields found |
| November 1885 | Line from Cape Town reaches Kimberley |
| September 1886 | Main gold reef found |
| September 1892 | Cape line reaches the Rand |
| November 1894 | Pretoria-Delagoa Bay line opens (ceremony July 1895) |
| December 1895 | All the networks linked near Alberton |
| October 1899 | War declared |
| May 1902 | Peace of Vereeniging |
| January 1905 | Cullinan diamond found |
| May 1910 | Union of South Africa |
| June 1913 | Natives Land Act |
| February 1917 | Loss of the troopship *Mendi* [U] |
| September 1918 | Influenza arrives and spreads by train [F, [SAHO](https://sahistory.org.za/article/influenza-epidemic)] |
| March 1922 | Rand Rebellion |
| 1925 | First main-line electrics |
| December 1938 | Coelacanth caught |
| February 1947 | Royal tour and royal train |
| May 1948 | National Party wins; apartheid follows |
| April 1952 | Defiance Campaign |
| June 1955 | Freedom Charter [U] |
| June 1959 | Potato boycott over farm labour [F, [SAHO](https://sahistory.org.za/dated-event/sactu-launches-national-potato-boycott)] |
| March 1960 | Sharpeville massacre |
| February 1961 | The rand |
| May 1961 | Republic |
| December 1967 | First heart transplant |
| June 1976 | Soweto uprising |
| January 1981 | Laingsburg flood |
| February 1990 | Mandela released |
| April 1994 | First election for all [U for page match] |
| June 1995 | Rugby World Cup won |
| June 2010 | World Cup; Gautrain opens |

Each year page is at `https://en.wikipedia.org/wiki/<year>_in_South_Africa`.

---

## 9. Telling it honestly

**Facts to hold in mind**
- Black workers did most of the heavy railway building; Natal relied heavily on Indian labour; convicts were used on Cape public works [F, search summaries of [UP Historia](https://upjournals.up.ac.za/index.php/historia/article/download/4303/3797/17303) and related papers].
- From 1924 the "civilised labour" policy replaced Black railway workers with white ones [F, [SAR&H](https://en.wikipedia.org/wiki/South_African_Railways_and_Harbours_Administration)].
- Mines recruited migrant workers across southern Africa, many from Mozambique, carried by rail [F, [SAHO](https://sahistory.org.za/article/history-migrant-labour-south-africa); van Onselen, *The Night Trains*].
- Trains and stations were segregated, most harshly in the 1960s and early 1970s [F, search summary of historians incl. Pirie].
- About 3.5 million people were forcibly removed, 1960-1983 [F, [overview](https://overcomingapartheid.msu.edu/multimedia/kid=163-582-18/), search summary].

**[S] Rules**
- People are never a cargo type with a "recruit" or "supply" mechanic. No migrant-labour, convict or removals economy. Passengers are just passengers, with no classes by race.
- No jokes, easter eggs or mascots about war, camps, compounds, passes, removals or massacres.
- Do not make Rhodes, or any colonial figure, a hero, a president or a portrait.
- Do not call the land empty. Show African towns from the start: Maseru, Mochudi, Molepolole, Serowe, Kanye and others. [S] Check that townships and homeland towns are counted: Soweto and Umlazi belong in their cities' sizes (Umlazi had 123,495 in 1970, UN table).
- Newspaper items are short, dated and plain. Say "police killed", not "riot broke out".
- A short note in the docs: the railways were built by many people, much of it under coercion and discrimination, which this light game does not model.
- Never use slurs from period sources (the 1911 Britannica contains them). Copy numbers only.

**Place names by era.** [S] Show the name used in the game's year. [south-africa-cities.csv](data/south-africa-cities.csv) has one name each, so the game needs a small rename list.

| Old | New | Year |
|---|---|---|
| Lourenço Marques | Maputo | 1976 [U] |
| Umtata | Mthatha | 2004 [U] |
| Messina | Musina | 2002 or 2003 |
| Pietersburg | Polokwane | 2002 or 2005 (sources differ) |
| Witbank | eMalahleni | 2006 [U] |
| Nelspruit | Mbombela | 2009 |
| Grahamstown | Makhanda | 2018 |
| Port Elizabeth, Uitenhage, King William's Town | Gqeberha, Kariega, Qonce | 2021 |
| Queenstown | Komani | 2016 or later |

Years other than [U] are from [renaming lists](https://en.wikipedia.org/wiki/Renaming_in_South_Africa) and press tables in search summaries. Confirm with the SA Geographical Names Council. Mafeking/Mahikeng and Louis Trichardt/Makhado need their own check (Makhado was reverted).

---

## 10. What I could not verify, and how I worked

- Town populations for 1870, 1890, 1930 and 1980, and most small towns at any date before today.
- Most steam engines' top speeds and power, and the Gautrain's weight and power. [Section 4](#4-locomotives) marks the estimates.
- Industry start years marked [U].
- Much rests on Wikipedia and search summaries; few primary sources were read.
- I used `curl` for bulk open data (Natural Earth, figshare, Wikipedia and Wikisource APIs, Wikidata, World Bank, UN yearbooks) as well as WebSearch and WebFetch. Wikipedia rate-limited me once; I slowed down.
- I changed nothing in the project. `git status` shows edits to docs/operations.md, src/App.vue, src/sim/finance.ts and test/finance.mjs that are not mine.

Last updated: 2026-12-26 by Claude
