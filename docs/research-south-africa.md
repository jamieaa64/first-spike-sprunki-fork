# South Africa map research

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

**Gauge.** The first lines (1860-63) were standard gauge, 4 ft 8½ in [F, [Natal](https://en.wikipedia.org/wiki/Natal_Railway_0-4-0WT_Natal)]. The Cape changed to **Cape gauge, 3 ft 6 in**, in 1872-73 [F, [CGR](https://en.wikipedia.org/wiki/Cape_Government_Railways); sources differ by a year]. There were also 2 ft narrow gauge branches. The **Gautrain is standard gauge**. No metre gauge in South Africa (that is East Africa).

All rows [F] from each linked Wikipedia infobox unless marked. "lt" = long tons, engine only. TE = tractive effort at 75%. Most steam articles give no top speed or power. "Hauled" is mostly [U].

| Engine | Built | In service | Top speed | Power / TE | Weight | Hauled |
|---|---|---|---|---|---|---|
| [Natal 0-4-0WT](https://en.wikipedia.org/wiki/Natal_Railway_0-4-0WT_Natal) | 1860 | 1860- | not found | not found | not found | Durban to the Point |
| [CGR 1st Class 4-4-0](https://en.wikipedia.org/wiki/CGR_1st_Class_4-4-0) | 1879-80 | 1879- | not found | 7,166 lbf | 23 lt | light trains |
| [NZASM 46 Tonner, Class B 0-6-4T](https://en.wikipedia.org/wiki/South_African_Class_B_0-6-4T) | 1893-99 | 1893-1919 | not found | 16,580 lbf | 45 lt | Transvaal mixed |
| [Class 3 4-8-2](https://en.wikipedia.org/wiki/South_African_Class_3_4-8-2) | 1909-10 | 1909-74 | not found | 34,890 lbf | 93 lt | Natal goods |
| [Class 12A 4-8-2](https://en.wikipedia.org/wiki/South_African_Class_12A_4-8-2) | 1919-29 | 1919-1980s | not found | 41,840 lbf | 99 lt | coal, heavy goods |
| [Class 1E electric](https://en.wikipedia.org/wiki/South_African_Class_1E) | 1923-44 | 1925-c.1990 | 45 mph | power not extracted | 67 lt | Natal coal |
| [Class GL Garratt](https://en.wikipedia.org/wiki/South_African_Class_GL_4-8-2%2B2-8-4) | 1929-30 | 1929-72 | not found | 78,650 lbf | 211 lt | Natal main line out of Durban |
| [Class 16E 4-6-2](https://en.wikipedia.org/wiki/South_African_Class_16E_4-6-2) | 1935 | 1935-72 | 85 mph (136 km/h with 350 t) | 35,280 lbf | 97 lt | crack passenger |
| [Class 19D 4-8-2](https://en.wikipedia.org/wiki/South_African_Class_19D_4-8-2) | 1937-53 | 1937- | not found | 31,850 lbf | about 80 lt | branch lines |
| [Class NG G16 Garratt](https://en.wikipedia.org/wiki/South_African_Class_NG_G16_2-6-2%2B2-6-2) (2 ft) | 1937-68 | 1937- | not found | 18,850 lbf | about 60 lt | narrow gauge: timber, lime |
| [Class 15F 4-8-2](https://en.wikipedia.org/wiki/South_African_Class_15F_4-8-2) | 1938-48 | 1938-1980s | not found | 42,340 lbf | about 110 lt | main line all-rounder |
| [Class 25NC 4-8-4](https://en.wikipedia.org/wiki/South_African_Class_25NC_4-8-4) | 1953-54 | 1953-1980s or later [U] | not found | 45,360 lbf | 117 lt | Karoo main line |
| [Class GMA Garratt](https://en.wikipedia.org/wiki/South_African_Class_GMA_4-8-2%2B2-8-4) | 1954-58 | 1954-88 | not found | 60,700 lbf | about 190 lt | heavy hill goods |
| [Class 5E1 electric](https://en.wikipedia.org/wiki/South_African_Class_5E1,_Series_1) | 1959-61 | 1959- | 60 mph | 1,940 kW | 85 lt | general electric work |
| [Class 34 diesel, GE U26C](https://en.wikipedia.org/wiki/South_African_Class_34-000) | 1971-73 | 1971- | 62 mph | 2,050 / 1,940 kW | 111 lt | ore, goods, later Blue Train |
| [Class 6E1 electric](https://en.wikipedia.org/wiki/South_African_Class_6E1,_Series_1) | from 1969 (960 of all series) | 1969- | 70 mph | 2,492 kW (higher rating) | 87 lt | everything on the wires |
| [Class 9E electric](https://en.wikipedia.org/wiki/South_African_Class_9E,_Series_1) (50 kV) | 1978-79 | 1978- | 56 mph | 4,140 kW | 164 lt | Sishen-Saldanha ore |
| [Class 26 "Red Devil"](https://en.wikipedia.org/wiki/South_African_Class_26_4-8-4) (one only) | 1981 rebuild | 1981- | 62 mph | about 3,350 kW on test | 117 lt | trials; [S] an easter egg or rare buy |
| [Class 19E electric](https://en.wikipedia.org/wiki/South_African_Class_19E) | 2007-11 | 2009- | 75 mph | 3,000 kW | 102 lt | export coal |
| [Class 15E electric](https://en.wikipedia.org/wiki/South_African_Class_15E) | 2009-13 | 2010- | 56 mph | 4,500 kW | 177 lt | ore |
| [Gautrain Electrostar](https://en.wikipedia.org/wiki/Gautrain) | about 2008-10 [U] | June 2010- | 99 mph | not found for this version | not found | airport and Pretoria commuters |

**[S] Sixteen for the shop** (years on sale): CGR 1st Class (1870*), NZASM 46 Tonner (1893), Class 3 (1909), Class 12A (1919), Class 1E (1925), GL (1929), 16E (1935), 19D (1937), 15F (1938), 25NC (1953), GMA (1954), 5E1 (1959), 34 (1971), 9E (1978), 19E (2009), Gautrain (2010). *The 1st Class dates from 1879, so an 1870 start needs one earlier type; the Cape's 1870s engines still need research. The 2 ft NG G16 only makes sense if gauge is ignored, as electric wires already are.

Blue Train: a named service (origins 1923, returned under that name in 1946) [F, [Wikipedia](https://en.wikipedia.org/wiki/Blue_Train_(South_Africa))]. Good as a named train.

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

**[S]** Keep the game's one US index, as England and Europe do. South African inflation after 1970 is so much steeper that using it would need a per-scenario index and new balancing.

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
- Steam engines' top speeds and power; what most engines hauled; Gautrain weight and power; engines suitable for an 1870 start.
- Industry start years marked [U].
- Much rests on Wikipedia and search summaries; few primary sources were read.
- I used `curl` for bulk open data (Natural Earth, figshare, Wikipedia and Wikisource APIs, Wikidata, World Bank, UN yearbooks) as well as WebSearch and WebFetch. Wikipedia rate-limited me once; I slowed down.
- I changed nothing in the project. `git status` shows edits to docs/operations.md, src/App.vue, src/sim/finance.ts and test/finance.mjs that are not mine.

Last updated: 2026-12-26 by Claude
