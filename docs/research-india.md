# India map research

**Note, 2026-12-28.** The trades proposed here were cut to about nine kinds of freight, as on the original's maps. [New industries](operations.md#new-industries) lists what the map has now.

**Current behavior.** The map is built. The sections from [Verdict first](#verdict-first) on are what was written before, on 2026-12-26, and are now background. Where they differ from the next section, the next section is right. The town figures, as the map uses them, are in [india-cities.csv](data/india-cities.csv) and [india.mjs](../scripts/india.mjs). Locomotives are researched separately.

**How to read this.** **[F]** = fact with a source. **[E]** = my estimate or measurement. **[S]** = my suggestion. **[U]** = unchecked, from general knowledge. Most [F] links are Wikipedia articles, read as saved text by searching for the relevant sentences, not cover to cover.

## What was built

**Choices and departures.**

- **Decided by the owner.** The older town names, no borders, no Ceylon, 10 miles a square, the four first years and `Rs`.
- **Frame** as proposed: center 80 E 21.5 N, parallels 12 and 30 north. The two top corners reach past the file of heights and repeat its last column.
- **Heights** use uneven steps, at 120, 250, 420, 620, 900, 1,500, 2,300, 3,200 and 4,200 m. The line from Bombay to Poona or Nasik climbs at about 2 percent. Tibet and the Himalaya are all 9.
- **Rivers.** The Hooghly and Meghna are not in Natural Earth under those names and are drawn by hand, roughly. The Kosi and Damodar are left out.
- **Towns.** All 121 of the table found room, and Chandigarh was added from [Wikipedia](https://en.wikipedia.org/wiki/Chandigarh), 122 in all. Names follow the Imperial Gazetteer as far as we know its spellings, which were not checked one by one. The modern name is the last column of the table.
- **Sizes for 1856.** Bombay's is from [a count of 1849](https://econexchange.substack.com/p/understanding-bombay-population-in), read in a secondary account. The other 108 are estimates of ours, scaled back with judgment from the first census. There was no census to check them against. The guesses for 1872 to 1891 were not replaced.
- **Cargo.** Jute is new. It is paid and supplied as cotton is.
- **Industries.** Cotton farms and tea gardens stand on any ground, since Berar's plateau is high and Assam's valley low. Sheep, wool, silk, fertilizer and paper were left out from the start. Sugar, rice, coffee, timber, gold, ore, oil and cars were taken out on 2026-12-28.
- **Dates.** Steel mills and factories are there from the start, as on every map since 2026-12-28, although Tata's first steel came in 1912. Jute farms are there from the start.
- **Engines.** The map sells its own twenty-six, see [the locomotive research](research-india-engines.md).
- **News.** A line with only a year is printed in December. The influenza of 1918 is left out, as disease is on other maps. The dates were checked against the linked Wikipedia articles on 2026-12-27. The death counts and other details were not all checked again.
- **Tales.** The research's lines, with no literal time. The shared tale about a cow is not told on this map.
- **Quiet years** as proposed, with 1914 to 1919 as one span. A name given to a train or railroad gets no joke in a quiet year, on any map.
- **Rivals.** The three of section 8.

**Still open.** Kandla is not on the map. Nothing has been judged in play. The points marked [U] below are still unchecked, the founding years among them.

## Verdict first

- **Area [S]: the whole subcontinent, with present Pakistan and Bangladesh and without Ceylon, at 10 miles a square, north up.**
- **Starting years [S]: 1856, 1881, 1911 and 1951.**
- **New cargo [S]: jute only.** An Indian harbor is also needed. Everything else can reuse what the game has.
- **Money: `Rs`. Gauges: leave out.**
- **Towns: 121 in the table**, 98 in India, 14 in Pakistan and 9 in Bangladesh.
- **Biggest risks:** the scale is the coarsest of any map so far; the early sizes of many towns are estimates; no terrain has been drawn; and the history needs care.

### Questions for the owner

| Question | Recommendation |
| --- | --- |
| 10 miles a square for the whole subcontinent, or a closer map of the north? | The whole. A north map loses Madras, Bangalore, the south and Karachi |
| Leave Ceylon out? | Yes. It costs about a mile a square and has its own railway history |
| Names: Bombay, Calcutta, Madras, or Mumbai, Kolkata, Chennai? One name in every year, as on other maps | Today's names. The older ones are what the 1850s to 1990s used, so either is defensible. The table uses today's |
| What to call the map? | "India", with a hint that it is British India's extent before 1947, less Burma |
| News lines on the famines, Amritsar, partition, the wars and Bhopal? | Yes, plain and few, with quiet years |
| Trains cross the frontiers after 1947, although in life most crossings closed? | Yes, and say so in the documentation |
| First start 1856, a year before the rising of 1857? | Yes. The alternative is 1860 |

---

## 1. Extent and scale

Measured with `scripts/projection.mjs` at 256 x 192 squares, parallels 12 and 30 north, and the coast from [Natural Earth](https://www.naturalearthdata.com/) 1:50m [E]. "Spaced" counts the towns of the table that stand at least three squares apart, keeping them in table order. The last three columns are distances in squares.

| Frame | Miles a square | Sea | Towns of 121 in frame / spaced | Bombay to Poona | Calcutta to Delhi | Karachi to Lahore |
| --- | ---: | ---: | --- | ---: | ---: | ---: |
| Subcontinent and all Ceylon | 11.2 | 45% | 121 / 112 | 7 | 72 | 57 |
| **Subcontinent, without Ceylon** | **10** | **42%** | **121 / 115** | **7** | **81** | **64** |
| Present India, roughly | 9.3 | 38% | 119 / 113 (no Peshawar, no Trivandrum) | 8 | 87 | 69 |
| Indus plain to Bengal, north only | 6.5 | 21% | 99 / 97 | 11 | 124 | 99 |
| Peninsula only | 6.5 | 66% | 61 / 59 | 11 | 125 | 99 |

**Draft settings [S]:**

```js
milesPerSquare: 10,
center: [80, 21.5],
parallels: [12, 30],
```

**Why the whole subcontinent.**

- Every start year but the last is before partition, when this was one network.
- The long hauls are the point: Calcutta to Delhi, Bombay to Calcutta, Karachi to Lahore.
- The north-only map is finer but drops Madras, Bangalore, the coffee, the far south and the Indus delta.

**What 10 miles costs.** It is coarser than Western USA (8) and South America (7.45). Darjeeling is about 3 squares from Siliguri and Amritsar 3 from Lahore [E]. The climbs out of Bombay are squeezed into very few squares (section 2).

**Ceylon.** Drop its land with the `islands` setting of `scripts/region.mjs`, or draw the north as scenery with no towns [S]. The frame at 10 miles reaches Jaffna but not Colombo [E].

**Left out:** Burma, Nepal, Bhutan, Afghanistan, Tibet, Ceylon and the islands.

**Pairs under three squares apart [E]:** Raipur and Bhilai, Dhanbad and Bokaro, Asansol and Durgapur, Vijayawada and Guntur, Jammu and Sialkot, Darjeeling and Siliguri. In each the second of the pair is often a later works town or a hill station. Keep them, or drop one of each.

---

## 2. Terrain, rivers and climate

Heights would come from NOAA ETOPO1 and coast and rivers from Natural Earth, both public domain, as `scripts/region.mjs` does. **No heights were downloaded and nothing was drawn**, so everything here about the game is [E].

### Barriers

- **Himalaya, Karakoram and Hindu Kush.** A wall along the whole top of the map. No line should cross it. Srinagar, Shimla and Darjeeling sit inside it.
- **Western Ghats.** Behind Bombay the railway climbed the [Bhor Ghat](https://en.wikipedia.org/wiki/Bhor_Ghat) (opened 1863, 28 tunnels) and the [Thal Ghat](https://en.wikipedia.org/wiki/Thal_Ghat) (opened 1 January 1865, 1 in 37) [F]. These are the map's best early engineering problem. A range about 1,000 m high will reach about height 7 at the usual 140 m step, within two or three squares of the sea [E]. Check that the two ghats survive the averaging, as Uspallata was checked for South America. `levels` in `region.mjs` can help.
- **The Deccan** is a plateau, and most of its rivers [run east](https://en.wikipedia.org/wiki/Western_Ghats) [F].
- **Vindhya and Satpura hills** across the middle, and the Chota Nagpur plateau over the coalfields [U].
- **North-west frontier.** The Bolan and Khojak passes to Quetta and the [Khyber](https://en.wikipedia.org/wiki/Khyber_Pass_Railway) beyond Peshawar. The Khyber line opened to Landi Kotal on 3 November 1925 and regular trains ended in 1982 [F].
- **North-east hills.** Shillong and Imphal will be hard to reach, as they were [U].
- **Thar desert.** Draw as dry open ground with few works [S].

### Rivers

Draw the Indus, Jhelum, Chenab, Ravi, Sutlej, Ganges, Jumna, Chambal, Gogra, Gandak, Kosi, Son, Hooghly, Brahmaputra, Meghna, Damodar, Mahanadi, Godavari, Krishna, Cauvery, Narmada and Tapti [S]. Whether Natural Earth holds each under these names is unchecked. The Ganges, Brahmaputra and Indus were bridged late and dearly: [Hardinge Bridge](https://en.wikipedia.org/wiki/Hardinge_Bridge) over the Padma carried trains from 1915, and the [Lansdowne Bridge](https://en.wikipedia.org/wiki/Indus_Valley_State_Railway) at Sukkur in 1889 let trains run unbroken from Karachi to Lahore [F]. The Bengal delta will need many short bridges; test whether it can be built in at all [S].

### Monsoon

The summer monsoon brings rain [from June through September](https://en.wikipedia.org/wiki/Monsoon_of_South_Asia) [F]. The game has no weather rule. **[S]** Do not add one for the first build: print a light line in June, and consider washouts later.

---

## 3. Towns

[india-cities.csv](data/india-cities.csv) has 121 towns and 1,651 figures, in the columns of the South American table. The founding column is still called `founded_after_1870`, to match.

| Kind | Figures | Meaning |
| --- | ---: | --- |
| `counted` | 427 | A census figure for the town |
| `other bounds` | 1,023 | Nearly all are Indian urban agglomerations from 1901 to 2011; also Calcutta's municipal area |
| `estimated` | 201 | My judgment, marked `ours`, or a Wikipedia figure that carries no citation |

| Figures | Source | How reliable |
| --- | --- | --- |
| India 1901 to 2011 | Census of India 2011, table A-4, [Class I](https://censusindia.gov.in/nada/index.php/catalog/42876) and [Class II](https://censusindia.gov.in/nada/index.php/catalog/42877) | Official. The census site refused my connection, so I read the Internet Archive's copy of the two spreadsheets. Read by script |
| 1869 to 1901 (and 1906 for Lyallpur) | *Imperial Gazetteer of India*, new edition 1907 to 1909, volumes 5 to 24, scans on [archive.org](https://archive.org/details/the-imperial-gazetteer-of-india-vol-05) | Public domain. Read from the machine-read text, not the page images |
| Pakistan 1911 to 2017; Bombay 1872 to 1891; Ranchi and Dibrugarh before 1901 | Wikipedia articles, which mostly cite the censuses | Not checked against the census volumes |
| Bangladesh 1951 to 2011 | Wikipedia articles | Weak. Much cites citypopulation.de, a compiler. Dhaka's table cites nothing and is marked `estimated` |

No Populstat figure is used. Many Indian town articles on Wikipedia cite Populstat in their population tables, and those tables were not used. They can differ widely: one gives Jodhpur 142,600 in 1881 where the Gazetteer has 63,329.

**Coverage by year** (towns with a figure for that year):

| Year | Counted or other bounds | Estimated |
| --- | ---: | ---: |
| 1872 | 34 | 69 |
| 1881 | 62 | 21 |
| 1891 | 64 | 39 |
| 1901 | 109 | 5 |
| 1951 | 106 | 12 |
| 2011 | 106 | 1 |

Some towns have 1869, 1871 or 1876 in place of 1872. Towns founded late have no early figure.

**Weak spots, to fix before building:**

- **55 towns have no count before 1901**, among them Bangalore, Srinagar, Ludhiana, Visakhapatnam, Vijayawada, Kochi and nearly all of Bangladesh. The provincial tables of the [1872 and 1881 censuses](https://en.wikipedia.org/wiki/Census_of_India_prior_to_independence) should replace the guesses [U that they are online].
- **Pakistan 1911 to 1941** has gaps filled by estimate (Sialkot, Sargodha, Faisalabad, Quetta).
- **Bounds change.** An agglomeration swallows its neighbours. Durg-Bhilainagar stands for Bhilai from 1961 only. Kochi's figures from 1901 include several towns. Kolar Gold Fields is the census's "Robertson Pet". Vasco da Gama is "Mormugao".
- **Oddities printed in the official table**, kept as they are: Indore halves from 1901 to 1911, and Warangal is 10,487 in 1901. Imphal's 2,862 in 1951 is left out and replaced by an estimate.
- **The first start is older than the first census.** `historicSize` holds the first figure for earlier years, so an 1856 game uses 1869 to 1872 sizes. That makes Lucknow and the river towns about right and Bombay and Calcutta somewhat large [E].
- **Founding years** of the late towns (Jamshedpur 1908, Bhilai 1955, Faisalabad 1892 and so on) and the positions of Nagpur, Dibrugarh and others filled by hand are [U].

---

## 4. Industries and cargo

| Trade | Where | Arrives | Fades | In the game |
| --- | --- | --- | --- | --- |
| Cotton | Berar, Gujarat, Khandesh, later the Punjab canal lands | Before 1856. A boom when American cotton was cut off, [1861 to 1865](https://en.wikipedia.org/wiki/Lancashire_Cotton_Famine) [F for the American war, U for the size of India's boom] | No | `plantation` |
| Cotton cloth | Bombay, Ahmedabad, Cawnpore, Nagpur, Coimbatore | The first Bombay mill [began work in 1856](https://en.wikipedia.org/wiki/Bombay_Spinning_and_Weaving_Company) [F] | Bombay's mills after the [strike of 1982](https://en.wikipedia.org/wiki/Great_Bombay_Textile_Strike) [F for the strike, U for the decline] | `textiles` |
| **Jute** | Grown in eastern Bengal and Assam, milled along the Hooghly | [Acland's mill at Rishra, 1855](https://en.wikipedia.org/wiki/Jute_mill); Bengal's mills [passed Dundee's by 1895](https://en.wikipedia.org/wiki/Jute_trade) [F] | Partition put much of the crop and the mills in different countries [U] | **New: `Jute`.** A jute farm and a jute mill making `Textiles` |
| Tea | Assam, Darjeeling, the Nilgiris | Assam tea was [auctioned in London in 1839](https://en.wikipedia.org/wiki/Assam_tea); Chinese plants went to Darjeeling later ([history of tea](https://en.wikipedia.org/wiki/History_of_tea_in_India)) [F] | No | `teagarden` |
| Coffee | Mysore hills, Coorg, the Nilgiris | Before 1856 [U] | No | `coffeeestate` |
| Coal | Raniganj, Jharia | The line [reached Raniganj in 1855](https://en.wikipedia.org/wiki/East_Indian_Railway_Company) [F]; Jharia in the 1890s [U] | No | `mine` |
| Iron ore, manganese | Chota Nagpur, the Central Provinces; manganese out through [Vizagapatam harbor, 1933](https://en.wikipedia.org/wiki/Visakhapatnam_Port) [F] | 1911 for steel's sake [S] | No | `orepit` |
| Steel | Jamshedpur, then Bhilai, Rourkela, Durgapur | Tata's works made [steel in 1912](https://en.wikipedia.org/wiki/Tata_Steel); [Bhilai](https://en.wikipedia.org/wiki/Bhilai_Steel_Plant) and [Rourkela](https://en.wikipedia.org/wiki/Rourkela_Steel_Plant) 1959 [F]; Durgapur about then [U] | No | `steelworks`, `factory` |
| Grain: wheat | Punjab, the upper Ganges | The [Punjab canal colonies](https://en.wikipedia.org/wiki/Punjab_Canal_Colonies) from the 1880s; a second surge [from 1968](https://en.wikipedia.org/wiki/Green_Revolution_in_India) [F] | No | `farm`, `flourmill` |
| Rice | Bengal, the deltas, the south | Before 1856 | No | `paddy` |
| Sugar | United Provinces, Bihar, Bombay Deccan | Cane before 1856; modern mills after a tariff of 1932 [U] | No | `canefield`, `sugarmill` |
| Wool | Rajputana, Kashmir, Baluchistan | Before 1856 [U] | No | `sheepfarm`, `woolmill`. Optional |
| Silk | Mysore, Bengal, Kashmir | Before 1856 [U] | No | `mulberry`, `silkmill`. Optional |
| Gold | Kolar | [1880](https://en.wikipedia.org/wiki/Kolar_Gold_Fields) [F] | Closed 28 February 2001 [F] | `goldmine` |
| Oil | Digboi, later Gujarat and Bombay High | Digboi drilled [1889, refined 1901](https://en.wikipedia.org/wiki/Digboi); [Bombay High](https://en.wikipedia.org/wiki/Mumbai_High_Field) first well 1974 [F] | No | `well`, `refinery`, `oilport` |
| Fertilizer | Sindri, Trombay | 1951 [U] | No | `chemworks` with `nitratepit`, or leave out |
| Cars | Calcutta, Bombay, Madras | 1940s [U] | No | `autos` |
| Cattle | | | | Leave out `ranch` and `packer`. Beef is a live religious question [S] |
| Timber | Terai, Central Provinces, the Ghats, Assam | Before 1856 | No | `camp`, `sawmill` |

**New things to build [S]:** a `Jute` cargo with a van, a jute farm, a jute mill (jute in, `Textiles` out), and an Indian harbor buying jute, cotton, tea, coffee, grain, rice, sugar and ore and bringing in merchandise, at Bombay, Calcutta, Madras, Karachi, Cochin, Vizagapatam, Chittagong and, from the 1950s, [Kandla](https://en.wikipedia.org/wiki/Kandla_Port). Opium and indigo were large colonial trades; leave both out, and say why once: they were grown under compulsion and the game has no honest way to show that. The [indigo revolt of 1859](https://en.wikipedia.org/wiki/Indigo_revolt) is one record of it [F].

**A first draft [S]:**

```js
starts: [1856, 1881, 1911, 1951],
later: {
  jutemill: 1856, textiles: 1856, goldmine: 1880, canefield: 1881,
  well: 1889, refinery: 1901, orepit: 1911, steelworks: 1912,
  factory: 1912, sugarmill: 1932, autos: 1951,
},
fades: {},
townBuys: ['Tea', 'Sugar', 'Rice'],
```

Whether `goldmine` and `orepit` can stand on their ground here, and how many of each the map needs, is untested.

---

## 5. Starting years [S]

| Year | What is there | How it plays |
| --- | --- | --- |
| **1856** | The first train ran [from Bombay to Thane on 16 April 1853](https://en.wikipedia.org/wiki/Great_Indian_Peninsula_Railway); Calcutta's line reached [Raniganj in 1855](https://en.wikipedia.org/wiki/East_Indian_Railway_Company) [F] | A true beginning. Cotton, coal and jute. The rising of 1857 follows at once, with plain news and no tales |
| **1881** | [Bombay and Calcutta are joined (7 March 1870)](https://en.wikipedia.org/wiki/Great_Indian_Peninsula_Railway) [F]; the Darjeeling line opens | The first full census. Canals, tea and many gaps to fill |
| **1911** | The capital [moves to Delhi](https://en.wikipedia.org/wiki/Delhi_Durbar); steel begins at Jamshedpur [F] | A rich, built-up economy |
| **1951** | The companies are [gathered into Indian Railways](https://en.wikipedia.org/wiki/Indian_Railways) [F] | Steel towns, big cities, electric and diesel engines |

---

## 6. Money

Scenarios give a sign as `currency`. **[S] Use `Rs`.** The [rupee](https://en.wikipedia.org/wiki/Indian_rupee) was the money of the whole map for most of the period and still is under that name in India and Pakistan; Bangladesh has the taka [F for India, U for the others]. The sign `₹` was [first shown in 2010](https://en.wikipedia.org/wiki/Indian_rupee_sign), too late for almost every game year [F]. Do not use `newCurrency`. Annas and the [decimal change of 1957](https://en.wikipedia.org/wiki/Indian_rupee) never show in whole sums. As elsewhere, one price index serves every map and the money is the game's own.

---

## 7. Gauges and mountain lines

India ran broad, metre and narrow gauges. Conversion to broad under [Project Unigauge](https://en.wikipedia.org/wiki/Project_Unigauge) began on 1 April 1992 [F].

**[S] Leave gauges out**, as on the other maps with several: one company would not build three, and a change of gauge would need a new rule. Tell it in two news lines.

| Line | Dates | In the game [S] |
| --- | --- | --- |
| [Darjeeling Himalayan](https://en.wikipedia.org/wiki/Darjeeling_Himalayan_Railway), narrow | Siliguri to Darjeeling opened 4 July 1881; zigzags and loops; on the World Heritage list 1999 [F] | No loops or zigzags. A steep short line, if the terrain allows it at all |
| [Nilgiri](https://en.wikipedia.org/wiki/Nilgiri_Mountain_Railway), metre, rack | Opened June 1899, to Ootacamund 1908; up to 1 in 12 [F] | No rack. Ootacamund is not in the table |
| [Kalka to Shimla](https://en.wikipedia.org/wiki/Kalka%E2%80%93Shimla_Railway), narrow | Built 1898 to 1903 [F] | As Darjeeling |
| [Matheran](https://en.wikipedia.org/wiki/Matheran_Hill_Railway), narrow | Open by 1907 [F] | Too short to draw |
| [Kangra Valley](https://en.wikipedia.org/wiki/Kangra_Valley_Railway), narrow | April 1929 [F] | No town at its end |
| [Khyber](https://en.wikipedia.org/wiki/Khyber_Pass_Railway), broad, reversing stations | 1925 [F] | Beyond Peshawar, at the map's edge. Leave out |

Other rules not needed: the reversing stations once on the Ghats, the sea bridge to [Pamban](https://en.wikipedia.org/wiki/Pamban_Bridge) (24 February 1914) and the [Konkan line](https://en.wikipedia.org/wiki/Konkan_Railway) (1998) [F]. The Konkan line is a good late challenge for a player with no rule at all.

---

## 8. Rivals

Invented [S]. One search each for the company names and the presidents' names found no railway or railway officer by them. That is not proof.

| Company | President | Country it would hold |
| --- | --- | --- |
| Five Rivers & Frontier | Ambrose Tillotson | The Punjab, Sind and the north-west |
| Banyan & Delta | Nirmala Sengar | Bengal and the Ganges |
| Monsoon Coast | Jehan Murzello | Bombay, the Deccan and the south |

Real companies to avoid as names: East Indian, Great Indian Peninsula, Madras, Bombay Baroda and Central India, North Western, Eastern Bengal, Bengal Nagpur, South Indian, Assam Bengal, Oudh and Rohilkhand, the Nizam's [U].

---

## 9. News and events

Plain lines, only on this map. Where only a year is shown, print it in December (month 11), as on the other maps.

| Date | Line [S] | Source |
| --- | --- | --- |
| 1857-05 | Soldiers at Meerut have risen against the East India Company. There is war across the north. | [F](https://en.wikipedia.org/wiki/Indian_Rebellion_of_1857), 10 May |
| 1858-11 | The British Crown now rules India. Fighting goes on in places. | [F](https://en.wikipedia.org/wiki/Indian_Rebellion_of_1857); formal end 8 July 1859 |
| 1870-03 | Trains now run from Bombay to Calcutta. | [F](https://en.wikipedia.org/wiki/Great_Indian_Peninsula_Railway) |
| 1877 | Famine in the Deccan and the south. Millions are dying. | [F](https://en.wikipedia.org/wiki/Great_Famine_of_1876%E2%80%931878), 5.6 to 9.6 million |
| 1881-07 | The little railway has reached Darjeeling. | [F](https://en.wikipedia.org/wiki/Darjeeling_Himalayan_Railway) |
| 1889 | A bridge spans the Indus at Sukkur. | [F](https://en.wikipedia.org/wiki/Indus_Valley_State_Railway) |
| 1899-11 | The rains have failed. Famine across the west and the centre. | [F](https://en.wikipedia.org/wiki/Indian_famine_of_1899%E2%80%931900), one to 4.5 million |
| 1905-10 | The government has divided Bengal. Many refuse British goods in protest. | [F](https://en.wikipedia.org/wiki/Partition_of_Bengal_(1905)), announced 16 October |
| 1911-12 | The capital is to move from Calcutta to Delhi. Bengal is to be one province again. | [F](https://en.wikipedia.org/wiki/Delhi_Durbar), [F](https://en.wikipedia.org/wiki/Partition_of_Bengal_(1905)) |
| 1918 | A great sickness, the influenza, has killed millions. | [F](https://en.wikipedia.org/wiki/1918_flu_pandemic_in_India), at least 12 million. Optional, since other maps leave out disease |
| 1919-04 | British troops have fired on an unarmed crowd in Amritsar. Hundreds are dead. | [F](https://en.wikipedia.org/wiki/Jallianwala_Bagh_massacre), 13 April, 379 to 1,500 or more |
| 1925-02 | The first electric train has run out of Bombay. | [F](https://en.wikipedia.org/wiki/Rail_transport_in_India), 3 February |
| 1930-04 | Gandhi has walked to the sea and made salt, against the salt law. | [F](https://en.wikipedia.org/wiki/Salt_March), 6 April |
| 1943 | Famine in Bengal. Well over half a million have died, perhaps far more. | [F](https://en.wikipedia.org/wiki/Bengal_famine_of_1943), 0.8 to 3.8 million |
| 1947-08 | India and Pakistan are independent. The land is divided. Millions are leaving their homes, and very many have been killed. | [F](https://en.wikipedia.org/wiki/Partition_of_India), 12 to 20 million displaced, 0.2 to 2 million dead |
| 1947-10 | War has begun over Kashmir. | [F](https://en.wikipedia.org/wiki/Indo-Pakistani_war_of_1947%E2%80%931948); ceasefire 1 January 1949 |
| 1948-01 | Mahatma Gandhi has been shot dead in Delhi. | [F](https://en.wikipedia.org/wiki/Assassination_of_Mahatma_Gandhi), 30 January |
| 1950-01 | India is a republic. | [F](https://en.wikipedia.org/wiki/Constitution_of_India), 26 January |
| 1951 | India's railways are joined as one. | [F](https://en.wikipedia.org/wiki/Indian_Railways) |
| 1961-12 | Indian troops have taken Goa from Portugal. | [F](https://en.wikipedia.org/wiki/Indian_annexation_of_Goa) |
| 1962-10, 1962-11 | War with China in the mountains. The fighting has stopped. | [F](https://en.wikipedia.org/wiki/Sino-Indian_War) |
| 1965-09 | India and Pakistan are at war. A ceasefire follows. | [F](https://en.wikipedia.org/wiki/Indo-Pakistani_war_of_1965) |
| 1971-03 | The army of Pakistan has turned on the people of East Bengal. Millions are fleeing. | [F](https://en.wikipedia.org/wiki/Bangladesh_Liberation_War), from 25 March |
| 1971-12 | The war is over. Bangladesh is free. | [F](https://en.wikipedia.org/wiki/Bangladesh_Liberation_War), 16 December |
| 1975-04 | India's first satellite is in orbit. | [F](https://en.wikipedia.org/wiki/Aryabhata_(satellite)), 19 April |
| 1975-06, 1977-03 | A state of emergency has been declared, and opponents jailed. The emergency has ended. | [F](https://en.wikipedia.org/wiki/The_Emergency_(India)) |
| 1983-06 | India has won the cricket World Cup. | [F](https://en.wikipedia.org/wiki/1983_Cricket_World_Cup), 25 June |
| 1984-12 | Poison gas from a factory in Bhopal has killed thousands. | [F](https://en.wikipedia.org/wiki/Bhopal_disaster), night of 2 to 3 December; official immediate dead 2,259, other counts far higher. |
| 1992-04 | The narrow and metre lines are to be made broad. | [F](https://en.wikipedia.org/wiki/Project_Unigauge) |
| 2002-12 | Delhi has its Metro. | [F](https://en.wikipedia.org/wiki/Delhi_Metro) |

**Disasters**, for the record; other maps keep earthquakes out of the news and this one should too [S]: [Bihar and Nepal, 15 January 1934](https://en.wikipedia.org/wiki/1934_Nepal%E2%80%93India_earthquake); [Quetta, 31 May 1935](https://en.wikipedia.org/wiki/1935_Quetta_earthquake); [Gujarat, 26 January 2001](https://en.wikipedia.org/wiki/2001_Gujarat_earthquake) [F]. Bhopal is the exception, because it was made by people.

**Not researched:** the events of 1984 other than Bhopal, the 1942 Quit India arrests, the Kargil war of 1999 and anything in Pakistan or Bangladesh after 1971. Add sourced lines before building, or leave those years quiet.

### Light tales [S]

Invented, with no source needed. They mock nobody, and use no religion, caste, sacred animal or living belief.

- The station master at @ reports that a monkey has taken his cap and will not discuss terms.
- A peacock stood on the line outside @ and showed the driver the whole of its tail. The mail was nine minutes late.
- The first rain of the year reached @. The guard stepped out to stand in it, and nobody complained.
- A lunch box from @ travelled three hundred miles and came home still warm, or so the porter says.
- A cricket match beside the line at @ held the train until the over was finished.
- The tea seller at @ knows every driver's sugar by heart.
- So many mangoes were loaded at @ that the whole train smelled of them for a week.

---

## 10. Telling it honestly

- **Who ruled.** A trading company, then the British Crown, then independent states. Say so plainly. The railways served the army and the export trade as well as travellers.
- **Famine** was not weather alone. During the 1877 famine grain was [stacked for export on the Madras beach](https://en.wikipedia.org/wiki/Great_Famine_of_1876%E2%80%931878) [F]. The game should not make food in a famine year a money-making event.
- **Partition.** Refugee trains were attacked [U]. Print the plain line, model nothing, and never make refugees, soldiers or prisoners a cargo or a task.
- **Names.** Use no viceroy, general, political leader or religious figure as a rival, portrait or joke.
- **Religion, caste and community** appear nowhere in the game.
- **Borders.** Kashmir's and others are disputed. Draw no frontiers.
- **Quiet years [S]:** 1857 to 1859, 1876 to 1878, 1896 to 1900, 1914 to 1918, 1919, 1939 to 1945, 1947 to 1948, 1962, 1965, 1971 and 1984. The plague of 1896 is [U]; the famine of 1899 is sourced above.

---

## 11. What the series had

I found no India map in any Railroad Tycoon game. The [series notes](series.md) list the single maps of Railroad Tycoon II and two maps of the third game, none of them India, and [Deluxe](https://en.wikipedia.org/wiki/Railroad_Tycoon_Deluxe) added South America and Africa [F for what those pages list]. That is not proof that no user or campaign map existed [U]. A different series, Railway Empire 2, sells an [India add-on](https://store.epicgames.com/p/railway-empire-2--india) (search summary only).

---

## 12. Build list and gaps

### Build list [S]

1. Replace early estimates with 1872 and 1881 census figures, and check Pakistan and Bangladesh against their own census volumes.
2. `scripts/india.mjs`, an entry in `regions.mjs` with the river list, heights from ETOPO1 and Ceylon removed.
3. Look at the Ghats, the Himalaya, the delta and the north-west in the draft terrain.
4. Cargo `Jute` with its van, the jute farm and mill, and the Indian harbor.
5. The scenario, `homes`, rivals, news, quiet years and tales.
6. A save version, the documentation, the tests and trial games at each start.
7. Engines, from the separate research.

### Not verified

- Everything marked [U].
- How mountains, rivers and the delta come out in the game. Nothing was drawn or played.
- The early sizes of the 55 towns with no count before 1901.
- Gazetteer figures against the page images.
- Pakistani and Bangladeshi figures against their census volumes.
- Founding years and hand-filled positions.
- The terms of the census spreadsheets.
- The rivals' names.

Last updated: 2026-12-28 by Claude
