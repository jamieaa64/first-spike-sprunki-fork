# Japan map research

The map is **built**. What the game does now is in the [operating guide](operations.md#japan) and in [research](research.md#japan). A research helper gathered the notes below on 2026-12-26, before the work, and much of it is unchecked: read the marks on each claim, and check a fact again before using it. The engines and game values below are proposals.

## Checked while building

- **Rivers.** Natural Earth's 10 m rivers have only the Ishikari, Tone and Mogami in Japan. Its 50 m lakes have none, not even Lake Biwa.
- **Straits.** At 4.35 miles a square and turned by 15 degrees, only the Kanmon strait closes. The Tsugaru and Inland Sea crossings, Akashi and Naruto stay open by themselves.
- **Scale.** 4.25 miles would have put the capes on the edge, so the map uses 4.35.
- **City figures.** The gaps of 1920 to 1960 are filled for 81 of the 109 cities, from [a table of census figures](https://ja.wikipedia.org/wiki/都道府県庁所在地と政令指定都市の人口順位) for the bounds of each year. The figures in use are in [japan.mjs](../scripts/japan.mjs), not in the CSV.
- **Corrected in the CSV.** Its 1970 and 1980 figures were checked against the census file. Those for Hamada, Uwajima, Nakatsu, Nobeoka and Miyakonojo were wrong, and so was 1980 for Hiroshima and Shimonoseki.
- **Kagoshima in 1873.** The count of 27,240 leaves out the samurai quarters, as the table's own notes suggest. The map uses an estimate of 50,000.
- **Founding years** of the Hokkaido towns: Tomakomai 1873, Wakkanai 1879, Obihiro 1883, Iwamizawa 1884, Asahikawa 1890, Kitami 1897 and Nayoro 1900, from their Japanese Wikipedia articles.

## Not built

These are proposals:

- Tunnels under the sea: Kanmon from 1942 and Tsugaru from 1988. A tunnel in the game cannot pass under water.
- Bridges over the sea to Shikoku from 1988. Bridges in the game cross rivers only.
- A separate high-speed line that only the bullet trains use.
- A decline of silk after 1930, cement, and fruit from Aomori and Ehime.
- Okinawa.

Labels used throughout: **[V]** verified against the linked page or a search result of it (fetched pages were read through a summarizing tool, so check any figure that will be load-bearing); **[G]** general knowledge, not verified; **[E]** my estimate or calculation; **[S]** my suggestion.

City data as first gathered: [japan-cities.csv](data/japan-cities.csv) (109 cities).

## 0. Main recommendations [S]

1. Honshu, Hokkaido, Shikoku and Kyushu; leave out Okinawa. Rotate the map about 15 degrees and use about 4.25 miles a square.
2. Treat the Tsugaru, Kanmon, Akashi/Naruto and Uno-Takamatsu waters as hand-checked features. Ferries from the start; undersea tunnels and the big bridges arrive by date.
3. Start years 1872, 1910, 1930, 1955.
4. Use ¥ with the game's existing price index, as England and Europe use £. Do not model the postwar inflation.
5. 1937-1945: no war cargo, no empire, no war easter eggs; a few restrained newspaper lines.

## 1. Geography

- About 73% mountains, 27% plains and basins [V] ([Wikipedia](https://en.wikipedia.org/wiki/Geography_of_Japan)). Longest rivers: Shinano 367 km, Tone 322, Ishikari 268, Teshio 256, Kitakami 249, Abukuma 239, Mogami 229, Tenryu 212 [V] (same page).

### Fit to 256 x 192 [E]
Computed from the city coordinates with the project's Albers projection (parallels 33/43, 6-square margin).

| Choice | Miles a square needed |
| --- | --- |
| All four islands, north up | 5.3 |
| All four islands, rotated 16 degrees | 4.2 |
| Without Hokkaido, north up | 3.5 |
| Without Hokkaido, rotated 8 degrees | 3.0 |

- Rotation needs a small `rotate` option in `scripts/region.mjs` (it has none). North up at 5.5 (as Central Europe) needs no code change, but then about 14 city pairs are under 3 squares apart, against 3 when rotated at 4.25 (Hiroshima-Kure, Shimonoseki-Kitakyushu, Kurume-Saga).
- The rotation was optimised for cities, not coastline. Check capes (Kagoshima, Wakkanai, Nemuro, Noto) after drawing. North is then no longer exactly up.
- Straight-line: Tokyo-Osaka 246 miles (about 58 squares), Aomori-Hakodate 66 (16), Wakkanai-Kagoshima 1,127.
- Relief [S]: like the West, `relief: true`; try `step` around 150-200 m, `minutes: 1` heights. Tune so that the Tokaido coast is level and every crossing of central Honshu climbs. Mountains then make tunnels worth buying. The game's tunnel rule (hill at least two steps above the mouths) suits this.

### Risks in the existing pipeline
- The Kanmon strait is under 1 km and Akashi about 4 km, far less than a square. They will probably close into land [E]. Carve them by hand.
- `region.mjs` removes water bodies under 4 squares and land under 6; many Inland Sea islands will vanish.
- Natural Earth's 10 m river set probably has very few Japanese rivers [G, not checked]. Plan on another source or hand-listed courses. Check this first.

### Straits, ferries, tunnels
| Crossing | Rail wagon ferry | Fixed link |
| --- | --- | --- |
| Aomori-Hakodate (Seikan) | Service 1908-1988; wagons from 1924 ([ja.wikipedia](https://ja.wikipedia.org/wiki/%E9%89%84%E9%81%93%E9%80%A3%E7%B5%A1%E8%88%B9)) or 1925 ([JSME](https://www.jsme.or.jp/kikaiisan/heritage_044_en.html)); sources differ [V] | Seikan Tunnel, March 1988 [V] ([Wikipedia](https://en.wikipedia.com/wiki/Seikan_tunnel)) |
| Shimonoseki-Kyushu (Kanmon) | Freight wagon route to Komorie 1911-1942 [V] (ja.wikipedia above) | Kanmon Tunnel 1942 (second bore 1944) [V] ([MLIT](https://www.mlit.go.jp/tagengo-db/en/R5-00683.html)); Shin-Kanmon March 1975 [V] ([Wikipedia](https://en.wikipedia.org/wiki/Shin-Kanmon_Tunnel)) |
| Uno-Takamatsu (Uko, to Shikoku) | 1910-1990, wagons from 1921 [V] (ja.wikipedia above) | Great Seto Bridge 1988 [V] ([Wikipedia](https://en.wikipedia.com/wiki/History_of_rail_transport_in_Japan)) |
| Shimonoseki-Busan, Wakkanai-Sakhalin | Off the map | - |

- 1954: the ferry Toya Maru sank in the Tsugaru Strait [V] ([JSME page / search](https://www.jsme.or.jp/kikaiisan/heritage_044_en.html)). Do not make it a joke.
- Land barriers: Usui Pass, up to 6.7%, rack railway 1893, electrified 1912, closed 1997 [V] ([Wikipedia](https://en.wikipedia.org/wiki/Usui_Pass)). Itaya Pass, electrified 1949 [V] ([ja.wikipedia 4110](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%844110%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A)). Tanna Tunnel 1934 [V, year only] ([list of tunnels](https://shadowwiki.duckdns.org/content/wikipedia_en_all_maxi_2024-01/A/List_of_tunnels_in_Japan)).
- Game note [S]: a 16-square ferry at about 10 mph is very slow, which is right for Hokkaido: it rewards a separate local network there until 1988. The game has no undersea tunnel; it would be new. Bridges are river-only, so the Seto bridge would be new too.

## 2. Cities

### What the CSV holds
| Column | Cities filled | Source | Licence |
| --- | --- | --- | --- |
| 1970, 1980 | 109 | [Cabinet Office census CSV](http://www5.cao.go.jp/keizai-shimon/kaigi/special/future/keizai-jinkou_data/csv/file01.csv), 1970-2010 | Listed CC BY on [e-Gov](https://data.e-gov.go.jp/data/en/dataset/cao_20150109_0014/resource/e014630e-168b-4b60-984d-1f737067784a) [V] |
| 1889 | 49 | [1889 list](https://en.wikipedia.org/wiki/List_of_Japanese_cities_by_population_(1889)) and the table below | CC BY-SA 4.0 text; figures are facts |
| 1873, 1920, 1940, 1945 | 29-31 | [Demographics of the Empire of Japan](https://en.wikipedia.org/wiki/Demographics_of_the_Empire_of_Japan) | same |
| 1950 | 9 (top ten only) | [decade list](https://en.wikipedia.org/wiki/Largest_cities_in_Japan_by_population_by_decade) | same |
| Coordinates | 106 | Wikidata | CC0 |

### Gaps and cautions
- **1950 is missing for 100 cities, and 1920/1940 for 78.** Complete 1920-2025 figures exist at [uub.jp](https://uub.jp/ncs/) (from the 1950 census report; a script-driven page I could not read; licence not stated) and in the Japan Statistical Association's book [国勢調査からみた市区町村人口](https://www.jstat.or.jp/mwbhpwp/wp-content/uploads/censuspopulation100sample.pdf). The official source is e-Stat ([terms](https://www.e-stat.go.jp/terms-of-use): free reuse with attribution).
- 1970/1980 use present-day boundaries, including later mergers; older columns use the boundaries of their time. The two cannot be compared directly: interpolating 1920-1970 will overstate growth of small cities.
- The census CSV is mis-encoded in the reader; rows were matched by municipal code (Tokyo wards, Hokkaido etc.) or by the tool's name matching. Spot checks (Sapporo, Yokohama, Kobe, Osaka) agree. Recheck by downloading the file and decoding Shift_JIS before use. Nagoya 1980 differs by 80 from another source.
- Tokyo 1970/1980 is my sum of the 23 wards. Kitakyushu has no pre-1970 figure here (it merged in 1963).
- Yamagata, Nemuro, Tsuruga coordinates were typed from general knowledge.
- Hokkaido towns are young: the generator needs `founded` years (not researched).
- Fill 1872 from the 1873 column or the 1889 one, and do not feed 1945 into the interpolation (bombed cities), except deliberately.
- Choice of cities is mine; I dropped Takasaki, Otsu, Kumagaya, Abashiri, and left out Tokyo-Osaka suburbs (Kawasaki, Sakai, Amagasaki, Yokosuka). Takasaki is a real junction and could replace a weaker town.

## 3. Start years [S], with history

| Year | Why | Facts |
| --- | --- | --- |
| 1872 | Blank map, British engines, silk and tea | Shimbashi-Yokohama opened (14 October, new calendar); 1,067 mm became standard; private lines such as Nippon Railway drove expansion [V] ([Wikipedia](https://en.wikipedia.com/wiki/History_of_rail_transport_in_Japan)). Tokaido line through to Kobe 1889 [V] |
| 1910 | Heavy industry, first home-built classes | 17 private companies bought 1906-07, 4,525 km [V] ([Wikipedia](https://en.wikipedia.org/wiki/Railway_Nationalization_Act)) |
| 1930 | Peak steam, express racing, silk crash | C51 hauled the Tsubame 1930-34 [V] ([ja.wikipedia C51](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84C51%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A)) |
| 1955 | Rebuilding, electrification, road to 1964 | JNR 1949; Kodama electric express 1958; Shinkansen 1964 [V] |

Since nationalisation ends private competition in reality, the game should simply ignore it (or report it as news) [S]. A 1910 start is better than 1900s for showing big home-built engines.

## 4. Locomotives and trainsets

Gauge: the national system is 1,067 mm; the Shinkansen is standard gauge on its own grade-separated line, 25 kV [V] ([Wikipedia](https://en.wikipedia.org/wiki/Shinkansen)). Links below are ja.wikipedia unless marked. "-" means not found.

| Type | Built | Served | Top km/h | Power | Weight t | Hauled |
| --- | --- | --- | --- | --- | --- | --- |
| [150 (No. 1)](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84150%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A), Vulcan, British | 1871 | 1872-1930 | - | TE 2.7 t | 23.5 | mixed |
| [7100 "Benkei"](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%847100%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A), Porter, US | 1880-89 | 1880-c.1925 | - | TE 2.7 t | 16.4 | Hokkaido mixed |
| [9600](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%849600%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 1913-26 | to 1976 | 70 | 870 PS | 59.8 | coal, heavy freight |
| [8620](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%848620%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 1914-29 | to 1975 | 90 | 630 PS | 48.8 | secondary passenger |
| [4110](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%844110%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A), 0-10-0 tank | 1914-18 | Itaya to 1949 | - | 890 PS | 65.3 | steep passes |
| [C51](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84C51%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 1919-28 | to 1966 | 95-100 | 1,040 PS | 67.8 | express |
| [EF52](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84EF52%E5%BD%A2%E9%9B%BB%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) electric | 1928-31 | to 1975 | 95 | 1,350 kW | 108 | passenger |
| [D51](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84D51%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 1936-45 | to 1975 | 85 | 1,400 PS max | 78.4 | freight, hill passenger |
| [EF58](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84EF58%E5%BD%A2%E9%9B%BB%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) electric | 1946-58 | to 2009 | 100 | 1,900 kW | 115 | expresses, sleepers |
| [C62](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84C62%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 1948-49 | to 1973 | 129 (test, 1954) | 2,163 PS max | 88.8 | top expresses |
| [DF50](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84DF50%E5%BD%A2%E3%83%87%E3%82%A3%E3%83%BC%E3%82%BC%E3%83%AB%E6%A9%9F%E9%96%A2%E8%BB%8A) diesel | 1957-63 | to 1983 | 90 | 1,060-1,200 PS | 81-85 | mixed |
| [151 "Kodama"](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84181%E7%B3%BB%E9%9B%BB%E8%BB%8A) electric set | 1958-63 | 1958-1982 | 110 | 100 kW a motor | set - | limited express |
| [DD51](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84DD51%E5%BD%A2%E3%83%87%E3%82%A3%E3%83%BC%E3%82%BC%E3%83%AB%E6%A9%9F%E9%96%A2%E8%BB%8A) diesel | 1962-78 | 1962- | 95 | 2 x 1,000-1,100 PS | 78-84 | freight, sleepers |
| [0 series](https://en.wikipedia.org/wiki/0_Series_Shinkansen) (en) | 1963-86 | 1964-2008 | 210, later 220 | 11,840 kW (16 cars) | [970](https://ja.wikipedia.org/wiki/%E6%96%B0%E5%B9%B9%E7%B7%9A0%E7%B3%BB%E9%9B%BB%E8%BB%8A) | passengers |
| [EF66](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84EF66%E5%BD%A2%E9%9B%BB%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) electric | 1968-74, 1989-91 | 1968- | 110 | 3,900 kW | 100.8 | fast freight |
| [300 series](https://en.wikipedia.org/wiki/300_Series_Shinkansen) (en) | 1990-98 | 1992-2012 | 270 | 12,000 kW | - | Nozomi-class expresses [G] |
| [500 series](https://en.wikipedia.org/wiki/500_Series_Shinkansen) (en) | 1995-98 | 1997-2027 (planned end 13 January) | 300 | 17,600-18,240 kW | - | passengers |
| [E5](https://en.wikipedia.org/wiki/E5_Series_Shinkansen) (en) | 2009- | 2011- | 320 | 9,600 kW | 453.5 | passengers |

### Game sketch [S, numbers are my guesses on the scale of `engines.ts`; untested]
| id | year | last | price | speed | drag |
| --- | --- | --- | --- | --- | --- |
| no1 | 1872 | 1885 | 1200 | 0.7 | 0.22 |
| benkei | 1880 | 1895 | 1400 | 0.7 | 0.12 |
| 9600 | 1913 | 1940 | 2800 | 1.1 | 0.025 |
| 8620 | 1914 | 1940 | 3200 | 1.7 | 0.09 |
| 4110 | 1914 | 1948 | 2700 | 0.8 | 0.004 |
| c51 | 1919 | 1945 | 4400 | 2.1 | 0.08 |
| ef52 | 1928 | 1945 | 4800 | 2.0 | 0.04 |
| d51 | 1936 | 1960 | 4400 | 1.6 | 0.018 |
| ef58 | 1946 | 1965 | 5800 | 2.4 | 0.045 |
| c62 | 1948 | 1960 | 6200 | 2.7 | 0.05 |
| df50 | 1957 | 1970 | 5000 | 1.9 | 0.04 |
| kodama | 1958 | 1975 | 6500 | 2.9 | 0.08 |
| dd51 | 1962 | 1978 | 6200 | 2.3 | 0.018 |
| series0 | 1964 | 1986 | 12000 | 4.4 | 0.07 |
| ef66 | 1968 | (none) | 7600 | 2.8 | 0.012 |
| series300 | 1992 | 2012 | 13500 | 4.65 | 0.06 |
| series500 | 1997 | 2010 | 15000 | 4.8 | 0.06 |
| e5 | 2011 | (none) | 16000 | 4.9 | 0.055 |

- There is a gap 1885-1913 in this list: add one or two imported British, American or German tender engines (Japan bought many [G]); I did not research them. This is the weakest part of the roster.
- Gauge [S]: first build, ignore it, as wires are ignored. Later, a "new line" track type from 1964 that only Shinkansen sets use, dear, passengers only. That is the map's best original mechanic.

## 5. Industries

| Cargo | Where and when | Existing industry to reuse | Confidence |
| --- | --- | --- | --- |
| Rice | everywhere; Niigata, Tohoku plains | `farm` (Grain) | [G] |
| Timber | Akita, Kiso, Yoshino, Hokkaido | `camp`, `sawmill`, `workshop`, `papermill` (Hokkaido) | [G] |
| Coal | Chikuho was the largest field before the war, over half of output, closed by mid-1970s ([Wikipedia](https://en.wikipedia.org/wiki/Chikuh%C5%8D_coalfield)); Ishikari ([Wikipedia](https://en.wikipedia.org/wiki/Ishikari_coalfield)); last big closure Kushiro 2002 ([Japan Times](https://www.japantimes.co.jp/news/2002/01/10/national/coal-miners-make-descent-for-last-time/)) | `mine` | [V] |
| Raw silk | Tomioka mill 1872; silk and silkworm eggs led exports ([gov-online](https://www.gov-online.go.jp/eng/publicity/book/hlj/html/202012/202012_13_en.html)); price more than halved 1929-31 ([Wikipedia](https://en.wikipedia.org/wiki/Japanese_silk), approximate); gone after the war. Gunma, Nagano | new: mulberry farm (Cocoons) and filature (Silk) | [V]/approx |
| Tea | Shizuoka, Uji; export through Shimizu, Kobe | new: tea garden (Tea) | [G] |
| Cotton goods | Osaka, late Meiji to 1960s | `textiles`; imported cotton through a `dock`-type harbor | [G] |
| Copper | Ashio, Besshi (Niihama), Hitachi | `oremine`, `smelter` | [G] |
| Steel | Yawata (Kitakyushu, near Chikuho coal) ([gov-online](https://www.gov-online.go.jp/pdf/hlj/20181001/10-11.pdf)), 1901 [G]; Muroran, Kamaishi | `steelworks` | [V] site, [G] date |
| Ships | Nagasaki, Kure, Kobe; world leader from mid-1950s to about 2000 (lost to Korea 2004) | new: shipyard that takes Steel and ships nothing by rail | [G], end date [V] |
| Cement | Chichibu, Ube; limestone trains | new: cement works, or `takes` on limestone quarry | [G] |
| Chemicals, fertilizer | Niigata, Ube, Nobeoka; 1910s on | `chemworks` or `saltworks`+`chemplant` | [G] |
| Oil, fuel | small wells at Niigata and Akita; coastal refineries after 1950 | `well`, `refinery` (harbor supplies Oil) | [G] |
| Cars | Toyota city area, Hiroshima, Yokohama; from 1950s, world first about 1980 | `autos` | [G] |
| Electronics | 1960s on; Kyushu chips 1970s-80s | new: electronics works, or `factory` renamed | [G] |
| Fish | Hokkaido (herring to 1950s), Choshi, Ishinomaki, Shimonoseki | new: fishing port (Fish), coast land | [G] |
| Fruit, beer, pottery | Aomori apples, Ehime mikan; Sapporo beer; Seto and Arita pottery | `orchard`, `brewery`, `glassworks` | [G] |

[S] Three new chains are enough: silk, fish, tea. Leave `armsworks` out.

## 6. Currency and prices

- Yen created 1871; ¥1 was about US$1 [V] ([Wikipedia](https://en.wikipedia.org/wiki/Yen), search result).
- Gold standard 1897: 0.75 g gold, about ¥2.006 per dollar and ¥9.76 per pound (2s 0.582d a yen) [V] ([Takagi](https://agi.repo.nii.ac.jp/record/2000096/files/WP2024-11.pdf), [BIS/BOJ](https://www.bis.org/ifc/hmfs/hmfs_japan.pdf)).
- Per dollar [V] ([Wikipedia](https://en.wikipedia.org/wiki/Yen)): about 3.3 in 1932 and 5 in 1933 after leaving gold; about 4.3 in 1941; no true rate 1941-49; 15 (occupation, 1945); 270 in 1948; 360 from April 1949; 308 end 1971; about 239 average 1985; under 80 briefly April 1995.
- Pound rates after 1917 were not researched.
- Consumer prices, 1934-36 = 1: 1901 0.469; 2025 912.9 [V] ([Bank of Japan](https://www.boj.or.jp/about/education/oshiete/history/j12.htm)).
- Wholesale prices, 1934-36 = 1: 1940 1.64; 1945 3.5; 1946 16.3; 1947 48; 1948 128; 1949 209; 1950 247; 1960 352; 1970 400; 1980 826 [V] ([table from BOJ series](https://the-shashi.com/stats/wholesale-prices-prewar/)). So about 60-fold in 1945-49.
- Consumer series back to 1868: Wikipedia's [template](https://en.wikipedia.org/wiki/Template:Inflation/JP/dataset) cites a Japan wage and cost-of-living dataset (1831-1938) and BOJ historical statistics; I did not obtain the yearly figures. The [JST Macrohistory database](https://www.nber.org/research/data/jorda-schularick-taylor-macrohistory) starts 1870; its terms bar commercial resale; Japan coverage and exact licence unchecked.

**Recommendation [S].** Keep `prices.ts` (US index) and print ¥. At 1872 the parity is real, amounts stay readable and bonds, cash and balance need no change. Using Japanese prices would multiply them about 200-fold between 1934 and 1949, wipe out debts (bonds and cash are plain money in the game) and need four or five-digit fares. If inflation flavour is wanted, give it as newspaper items (1946 new yen and frozen deposits; 1949 360-yen rate) without changing numbers. Record the choice as a deliberate liberty.

## 7. Other games and companies

- Railroad Tycoon II covers Japan in the third part of its campaign; the third game has a Japan map (project's `docs/series.md`, citing the fan wiki). Railroad Tycoon 3's scenario "Japan Quakes" runs 1964-85 and begins with rebuilding to Niigata (search result; fan sources such as [StrategyWiki](https://strategywiki.org/wiki/Railroad_Tycoon_3/Walkthrough); weak). Which engines these gave Japan was not found. Deluxe: nothing found for Japan.
- [Railway Empire - Japan](https://www.gog.com/en/game/railway_empire_japan) (different series): scenarios 1870-90 and 1900-20, three maps, engines including D51, 9600, 8620 [V, search].
- Real companies, background only [V] ([Nationalization Act](https://en.wikipedia.org/wiki/Railway_Nationalization_Act)): Nippon Railway (1,385 km, north), Sanyo (668), Kyushu (713), Kansai (443), Hokkaido Colliery (329), Kobu, Sobu, Hokuetsu and others. Later private lines such as Hankyu (from 1907) survived ([search](https://www.wikipedia.org/wiki/Rail_transport_in_Japan)).
- Invented companies [S] (check names against real firms and people before use): **Morning Coast** (President Hayase Ume), **Inland Sea Union** (Morisaki Kenzo), **Snow Country** (Aono Sachiko).

## 8. Easter eggs and newspaper

### Easter eggs [S]
- A cat is made stationmaster at your quietest station and riders rise there (Tama, Kishi, January 2007, [Wikipedia](https://en.wikipedia.org/wiki/Tama_(cat)) [V]; keep the name ours).
- A tanuki pretends to be a train: a phantom headlight on your line that vanishes (folk tales of ghost trains [G]).
- A yellow inspection train crosses the map once in a long while; seeing it is lucky (Doctor Yellow [G]).
- Cherry blossom drifts along one line each April; a snow plough in Hokkaido winters.
- Station lunch boxes: news when a station's bento wins a prize [G].
- A delay certificate issued when a train is a few seconds late; platform pushers in the biggest city from the 1960s [G].
- The clear-day mountain: a train running past Fuji's squares gets a small flourish.
- Avoid: earthquakes, tsunami, war, religion or the imperial family as jokes. Godzilla and other owned characters are out.

### Newspaper [S headlines; dates marked]
| Date | Item | |
| --- | --- | --- |
| Oct 1872 | Trains run from Shimbashi to Yokohama | [V] |
| Jan 1873 | The country takes up the Western calendar | [G] |
| Jul 1889 | The Tokaido line is open to Kobe | year [V], month [G] |
| Oct 1891 | Great earthquake at Nobi | [G] |
| Oct 1906 | The government begins buying the trunk lines | [V] |
| Sep 1923 | Great earthquake strikes Tokyo and Yokohama | [G] |
| Dec 1927 | Tokyo opens an underground railway | [G] |
| Jun 1942 | Freight runs under the sea to Kyushu | [V] ([MLIT/search](https://www.mlit.go.jp/tagengo-db/en/R5-00683.html)) |
| Aug 1945 | The war is over | [V] ([timeline](https://en.wikipedia.org/wiki/Timeline_of_Japanese_history)) |
| Apr 1949 | The yen is fixed at 360 to the dollar | [V] |
| Nov 1958 | Kodama: Tokyo to Osaka and back in a day | [V] date; wording [G] |
| Oct 1964 | The bullet train opens; the Olympics come to Tokyo | [V] |
| Mar 1970 | The world comes to the Osaka Expo | [G] |
| Mar 1975 | Bullet trains reach Kyushu | [V] |
| Dec 1975 | The last steam freight runs in Hokkaido | [V] (D51 page) |
| Apr 1987 | The national railway is divided into companies | year [V], month [G] |
| Mar 1988 | Trains run under the Tsugaru Strait | [V] |
| Apr 1988 | Bridges carry trains to Shikoku | year [V], month [G] |
| Jan 1995 | Great earthquake at Kobe | [V] |
| Feb 1998 | Winter Olympics at Nagano | [G] |
| Mar 2011 | Earthquake and tsunami in the northeast | [G] |
| Mar 2015 | Bullet trains reach Kanazawa | [V] |

## Treating 1937-1945 [S]

- Facts: war with China from 1937; the railways came under military control, passenger service was cut, and bombing did heavy damage ([Wikipedia](https://en.wikipedia.com/wiki/History_of_rail_transport_in_Japan)) [V]. A high-speed "bullet train" line was planned in 1939 ([search](https://en.wikipedia.com/wiki/History_of_rail_transport_in_Japan)) [V]. In Korea, Taiwan, Manchuria, Sakhalin and China, Japan ran railways as colonial or occupying power, and forced labour was used in wartime, including Korean workers in Japan [G; research further before writing any text about it].
- Game: keep to the home islands, so no colonial network appears. As on Central Europe, do not model the war: no arms cargo, rivals or missions tied to it, no damage events. Keep newspaper lines plain and few, never celebratory, never comic. Offer no start between 1937 and 1950. Do not add a note that excuses or glosses the period; if the documentation mentions the omission, say it is a game choice. Use "Sea of Japan" carefully (the name is disputed with Korea) if it appears on screen.

## Biggest uncertainties
1. 1920-1950 city figures are mostly missing; pre- and post-1970 boundaries differ.
2. Rivers data for Japan in Natural Earth, and the narrow straits, unchecked against a generated map.
3. No engines researched for 1885-1913.
4. Many industry locations and dates are [G].
5. Census CSV rows were read through a summarizer from a mis-encoded file.

Last updated: 2026-12-26 by Claude
