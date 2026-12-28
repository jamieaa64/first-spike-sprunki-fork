# Japan map research

**Note, 2026-12-28.** The trades proposed here were cut to about nine kinds of freight, as on the original's maps. [New industries](operations.md#new-industries) lists what the map has now.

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
4. Use ¥ with the game's own amounts, as England and Europe use £ (at the time these followed a price index, since dropped). Do not model the postwar inflation.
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
- Land barriers: Usui Pass, up to 6.7%, rack railway 1893, electrified 1912, closed 1997 [V] ([Wikipedia](https://en.wikipedia.org/wiki/Usui_Pass)). Itaya Pass, electrified 1949 [V] ([ja.wikipedia 4110](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%844110%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A)). Tanna Tunnel 1934 [V, year only] ([list of tunnels](https://en.wikipedia.org/wiki/List_of_tunnels_in_Japan)).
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

**Current behavior**, unlike the rest of this page. The `japan` stock in [engines.ts](../src/engines/engines.ts) holds these twenty-one types. The Japan map sells them.

No version of the original has Japanese figures, so the values are our own. The real figures were read on 2026-12-26 in the full articles of the Japanese Wikipedia that each name links to, and not through a summary. The articles were not checked against books. **E** marks our estimate and **C** our calculation. Pull is the tractive force in kilonewtons. Weight is in tons, without the tender. In the last columns the figure in brackets is what the method below gives.

| Type | Wheels | Built | Top km/h | Power | Pull | Weight | In the game | Speed | Drag | Price | On sale |
| --- | --- | --- | --- | --- | --- | --- | ---: | --- | --- | --- | --- |
| [No. 1 2-4-0T](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84150%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 2-4-0T | 1871 | 50 E | – | 26 | 23.5 | 46 mph | 1.15 (1.07) | 0.2 (0.207) | 1,600 (1,850) | 1872–1893 |
| [7010 Goods 0-6-0](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%847010%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 0-6-0 | 1873–75 | 40 E | – | 48 | 26.6 | 38 mph | 0.95 (0.96) | 0.055 (0.056) | 2,000 (2,000) | 1874–1891 |
| [Benkei 2-6-0](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%847100%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 2-6-0 | 1880–89 | 40 E | – | 26 | 16.4 | 42 mph | 1.05 (0.99) | 0.08 (0.082) | 1,900 (1,950) | 1880–1897 |
| [B6 0-6-2T](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%842100%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 0-6-2T | 1890–1906 | 50 E | – | 67 (75 later) | 45.5 | 46 mph | 1.15 (1.17) | 0.04 (0.045) | 2,500 (2,500) | 1890–1915 |
| [5500 4-4-0](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%845500%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 4-4-0 | 1893–98 | 75 E | – | 59 | 34.1 | 62 mph | 1.55 (1.48) | 0.12 (0.123) | 2,900 (2,750) | 1894–1915 |
| [9600 2-8-0](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%849600%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 2-8-0 | 1913–26 | 70 | 870 PS | 134 | 59.8 | 60 mph | 1.5 (1.56) | 0.028 (0.028) | 3,500 (3,650) | 1913–1940 |
| [8620 2-6-0](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%848620%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 2-6-0 | 1914–29 | 90 | 630 PS | 91 | 48.8 | 72 mph | 1.8 (1.79) | 0.09 (0.092) | 3,500 (3,550) | 1914–1940 |
| [4110 0-10-0T](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%844110%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 0-10-0T | 1914–18 | 45 E | 890 PS | 147 | 65.3 | 40 mph | 1 (1.24) | 0.004 (0.027) | 3,100 (2,950) | 1914–1940 |
| [C51 4-6-2](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84C51%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 4-6-2 | 1919–28 | 95 | 1,040 PS | 115 | 67.8 | 84 mph | 2.1 (1.88) | 0.08 (0.079) | 4,300 (3,850) | 1919–1947 |
| [EF52](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84EF52%E5%BD%A2%E9%9B%BB%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 2C+C2 | 1928–31 | 95 | 1,350 kW | 197 E | 108 | 82 mph | 2.05 (1.96) | 0.055 (0.056) | 4,600 (4,250) | 1928–1946 |
| [D51 2-8-2](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84D51%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 2-8-2 | 1935–45 | 85 | 1,400 PS | 166 C | 78.4 | 76 mph | 1.9 (1.92) | 0.025 (0.025) | 4,600 (4,700) | 1936–1960 |
| [EF58](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84EF58%E5%BD%A2%E9%9B%BB%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 2C+C2 | 1946–58 | 100 | 1,900 kW | 212 E | 115 | 92 mph | 2.3 (2.19) | 0.045 (0.053) | 5,300 (4,900) | 1946–1964 |
| [C62 4-6-4](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84C62%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | 4-6-4 | 1948–49 | 100 E, 129 on test | 2,163 PS | 136 | 88.8 | 100 mph | 2.5 (2.21) | 0.065 (0.071) | 5,500 (4,800) | 1948–1960 |
| [DF50](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84DF50%E5%BD%A2%E3%83%87%E3%82%A3%E3%83%BC%E3%82%BC%E3%83%AB%E6%A9%9F%E9%96%A2%E8%BB%8A) | B-B-B | 1957–63 | 90 | 1,060 PS | 214 | 81–85 | 80 mph | 2 (2.18) | 0.022 (0.021) | 5,100 (5,600) | 1957–1970 |
| [151 Kodama](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84151%E7%B3%BB%E3%83%BB161%E7%B3%BB%E3%83%BB181%E7%B3%BB%E9%9B%BB%E8%BB%8A) | 8 to 12 cars | 1958–63 | 110 | 1,600 kW with 4 motor cars | 120 E | 30–38 a car | 112 mph | 2.8 (2.44) | 0.075 (0.077) | 6,100 (5,300) | 1958–1975 |
| [DD51](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84DD51%E5%BD%A2%E3%83%87%E3%82%A3%E3%83%BC%E3%82%BC%E3%83%AB%E6%A9%9F%E9%96%A2%E8%BB%8A) | B-2-B | 1962–78 | 95 | 2,000–2,200 PS | 165–177 | 78–84 | 92 mph | 2.3 (2.30) | 0.02 (0.024) | 5,900 (5,850) | 1962–1985 |
| [0 Series](https://ja.wikipedia.org/wiki/%E6%96%B0%E5%B9%B9%E7%B7%9A0%E7%B3%BB%E9%9B%BB%E8%BB%8A) | 16 cars | 1964–86 | 210 | 11,840 kW | – | 970 | 152 mph | 3.8 (3.54) | 0.08 (0.057) | 10,500 | 1964–1991 |
| [EF66](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%84EF66%E5%BD%A2%E9%9B%BB%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) | B-B-B | 1968–74, 1989–91 | 110 | 3,900 kW | 247 E | 100.8 | 108 mph | 2.7 (2.56) | 0.014 (0.019) | 7,000 (6,700) | 1968–2060 |
| [300 Series](https://ja.wikipedia.org/wiki/%E6%96%B0%E5%B9%B9%E7%B7%9A300%E7%B3%BB%E9%9B%BB%E8%BB%8A) | 16 cars | 1990–98 | 270 | 12,000 kW | – | 710 | 180 mph | 4.5 (4.61) | 0.06 (0.056) | 13,000 | 1992–2010 |
| [500 Series](https://ja.wikipedia.org/wiki/%E6%96%B0%E5%B9%B9%E7%B7%9A500%E7%B3%BB%E9%9B%BB%E8%BB%8A) | 16 cars | 1995–98 | 300 | 17,600 kW | – | 630 | 190 mph | 4.75 (4.99) | 0.05 (0.045) | 14,300 | 1997–2012 |
| [E5 Series](https://ja.wikipedia.org/wiki/%E6%96%B0%E5%B9%B9%E7%B7%9AE5%E7%B3%BB%E3%83%BBH5%E7%B3%BB%E9%9B%BB%E8%BB%8A) | 10 cars | 2009– | 320 | 9,600 kW | – | 453.5 | 200 mph | 5 (5.52) | 0.06 (0.063) | 15,500 | 2011–2060 |

### How the values were made

The engines of America, Britain and Europe were set beside their real figures, twenty-eight types in all, from the infoboxes of their articles in the English, German and French Wikipedia (for example [GG1](https://en.wikipedia.org/wiki/Pennsylvania_Railroad_class_GG1), [Class 47](https://en.wikipedia.org/wiki/British_Rail_Class_47), [01](https://de.wikipedia.org/wiki/DR-Baureihe_01), [Re 6/6](https://de.wikipedia.org/wiki/SBB_Re_6/6) and [242 A 1](https://fr.wikipedia.org/wiki/242_A_1)). The USRA light Mikado and the Pennsylvania K4 stand for the Mikado and the Pacific. Fitted curves give the relation the game already follows, and the Japanese figures go through the same curves.

- **Speed** in squares a second is 0.152 × (km/h)^0.533 × e^(0.466 × (year − 1900) / 100). Fitted on twenty-two types, it explains 86% of the difference between them and is off by about 10%.
- **Drag** is 1.77 × (kN)^−0.655, and 0.40 times that for an engine built for freight. Twenty-three types, 91%, off by about 26%.
- **Price** follows from the game's own values: 1,486 × speed^0.935 × drag^−0.128 × e^(0.184 × (year − 1900) / 100). Forty-nine types, 98%, off by about 8%. The price index then applies, as everywhere.
- **Upkeep** is worked out from the price, and hill climbing from the drag, for every engine in the game. Neither has a number of its own.
- **Trainsets.** The TGV and the Eurostar show that a set costs about 1.27 times what the price curve gives. Their drag falls with power, from 0.08 at 6,450 kW to 0.055 at 12,240 kW, and the brackets above follow that line.
- **Estimates.** An electric engine's pull at the start is taken as a quarter of the weight on its driving wheels. The D51's is worked out from its cylinders and 14 kg/cm² of steam. The top speeds of the oldest engines, the 4110 and the C62 in service are estimates. No article gives them.

Most values are the curve's, rounded. These were moved by judgment:

| Engine | Change | Why |
| --- | --- | --- |
| No. 1, Benkei | A little quicker, and No. 1 cheaper | No. 1 is alone for two years. Benkei has to differ from the 7010 |
| 4110 | Slower, with a drag of 0.004 | It is the steep-pass engine. The curve made it a slower 9600 with no use of its own. The Shay is set apart from its real pull in the same way |
| C51, C62 | About a tenth quicker | The expresses of their time. Test runs reached 120 and 129 km/h |
| D51 | A little cheaper | It should replace the 9600 |
| EF58 | A little quicker, and less drag | It has to be worth more than the EF52 |
| DF50 | Slower and cheaper | Its real power was low. It is the climber of 1957, until the DD51 |
| Kodama | 15% quicker | One set reached 163 km/h on test. It leads up to the 0 Series |
| 0 Series | Quicker, with the TGV's drag | It is the reward, and still well below the TGV. Its real set was heavy |
| DD51, EF66 | Less drag | They replace steam, and the EF66 pulls beside an SD40 |
| 300, 500 and E5 | Slower than the curve | The Eurostar is too. In miles per hour they come near the real speeds |

### How they compare

Two checks were run on 2026-12-26. The first works out a year's income after upkeep and a twentieth of the price, in money of 1872, from the game's own functions for speed, pay and upkeep. The line is 40 squares long. On the steep one, half of each trip climbs 4%. The Japanese engine and the foreign one are the best on sale for each job.

| Year | Riders, 2 cars, level | Riders, 4 cars, steep | Coal, 8 cars, level | Coal, 8 cars, steep |
| --- | --- | --- | --- | --- |
| 1872 | No. 1 1,830, Stirling Single 3,443 | No. 1 504, Consolidation 2,513 | No. 1 1,102, Consolidation 2,182 | No. 1 253, Consolidation 1,270 |
| 1895 | 5500 2,481, Atlantic 3,883 | B6 1,824, Webb Compound 2,667 | B6 1,987, Atlantic 2,635 | B6 1,084, Webb Compound 1,566 |
| 1910 | 5500 2,186, Bavarian S 3/6 3,893 | B6 1,601, Mikado 3,399 | B6 1,907, Mikado 2,938 | B6 1,040, Mikado 1,792 |
| 1920 | C51 3,161, Bavarian S 3/6 3,605 | 9600 2,669, Swiss Crocodile 3,367 | C51 2,716, Bavarian S 3/6 2,870 | 4110 1,810, Swiss Crocodile 1,981 |
| 1937 | C51 2,798, E-unit 4,020 | D51 3,490, GG1 4,747 | D51 3,119, DRG E 18 3,816 | D51 2,020, Mallet 2,406 |
| 1955 | C62 3,019, E-unit 3,579 | D51 3,109, GP7 4,897 | EF58 3,209, SNCF 242 A 1 3,783 | D51 1,936, GP7 2,669 |
| 1966 | 0 Series 4,460, DB V 200 3,980 | DD51 4,272, DB E 40 5,624 | 0 Series 3,758, DB V 200 4,157 | DD51 2,469, SD40 3,297 |
| 1980 | 0 Series 4,100, TGV Sud-Est 5,070 | EF66 5,139, Swiss Re 6/6 7,077 | EF66 3,943, Swiss Re 6/6 4,704 | EF66 3,172, Swiss Re 6/6 3,890 |
| 1995 | 300 Series 4,571, TGV Sud-Est 4,660 | EF66 4,753, Swiss Re 6/6 6,559 | 300 Series 4,387, Eurostar 4,670 | EF66 3,061, Swiss Re 6/6 3,760 |
| 2012 | 500 Series 4,659, TGV Sud-Est 4,257 | 500 Series 5,453, Swiss Re 6/6 6,048 | 500 Series 4,451, Eurostar 4,478 | EF66 2,942, Swiss Re 6/6 3,615 |

The second ran real trains for five years on Great Divide, one line level and one with climbs of 2%. The order was much the same there, except that the station's supply held all freight engines close together. The 4110 earned less than the 9600 at 2%. It pays from about 3%, with a long train.

- Japan's engines earn less than those of other maps, most of all from 1902 to 1913. The narrow gauge kept the real ones slower. They cost less too.
- From 1964 passengers pay as well as anywhere. The EF66 stays the better buy for coal on hills, and it costs half as much as the later sets.
- In every period one engine is best for short fast trains and another for long trains or climbs.

### The choice of types

- **1885 to 1913.** The B6 and the 5500 fill the gap. The B6 is four classes of one British design, 2100, 2120, 2400 and 2500. It was the main freight engine of its time, and more than 500 were built in Britain, Germany, America and Japan. The 5500 came from Beyer, Peacock, and 72 ran as the chief passenger engine of the Nippon Railway and others.
- **1874.** The 7010 is an extra. No. 1 would otherwise be alone until 1880. It hauled freight between Osaka and Kobe from December 1874.
- **Next in line:** the Borsig [8850](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%848850%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) of 1911, a German 4-6-0 that hauled Japan's first special express from June 1912. It would lift the weak years before the C51. The 8620 follows so soon that it was left out. The American [9200](https://ja.wikipedia.org/wiki/%E5%9B%BD%E9%89%849200%E5%BD%A2%E8%92%B8%E6%B0%97%E6%A9%9F%E9%96%A2%E8%BB%8A) of 1905 is another, for freight.
- **Last years** are ours. The EF66 stays on sale to 2060, so that a freight engine is there to the end of a hundred-year career from 1955. That is a liberty: the last one was built in 1991.
- **No. 1** was a single engine. Selling many is a liberty, as with the 242 A 1.

### The drawings

Our own, in the shapes and colors of the articles and photographs there. Nothing is traced, and there are no badges or lettering.

- Checked in the articles: No. 1's green with yellow lines, which is itself a museum's guess at the opening day, the EF58's pale green over yellow of 1956, the DF50's vermilion and gray of about 1963, the DD51's orange with a white band, the Kodama's cream and red, the ivory and blue of the 0 Series, the EF66's blue and cream, and the colors of the 500 Series and the E5.
- The D51 wears the long cover of the first ninety-five, numbers 1 to 85 and 91 to 100. Later ones had an ordinary dome.
- The C62 and the D51 have smoke plates and solid wheels. The C51 and the 8620 were built without plates and got them later, so ours have none.
- **Not verified:** the colors of the 7010, the 5500 and Benkei's cab when they were new, and the shade of the EF52.
- The pictures leave out the tenders, as for every engine here.

**Proposal.** The Shinkansen has its own standard gauge line in reality. A new kind of track from 1964, dear and for passenger sets only, would be this map's best mechanic. It is not built, so bullet trains run on any track. Gauge and wires are ignored.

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

**Recommendation [S].** Keep the US index of the time (`prices.ts`, since dropped) and print ¥. At 1872 the parity is real, amounts stay readable and bonds, cash and balance need no change. Using Japanese prices would multiply them about 200-fold between 1934 and 1949, wipe out debts (bonds and cash are plain money in the game) and need four or five-digit fares. If inflation flavour is wanted, give it as newspaper items (1946 new yen and frozen deposits; 1949 360-yen rate) without changing numbers. Record the choice as a deliberate liberty.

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
3. Top speeds of the oldest engines, and the paint of some, see section 4.
4. Many industry locations and dates are [G].
5. Census CSV rows were read through a summarizer from a mis-encoded file.

Last updated: 2026-12-26 by Claude
