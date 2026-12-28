# South America map research

**Note, 2026-12-28.** The trades proposed here were cut to about nine kinds of freight, as on the original's maps. [New industries](operations.md#new-industries) lists what the map has now.

**Background.** Gathered on 2026-12-26, before the map was built. What was built and changed is in [the research notes](research.md#south-america). The CSV now holds the figures the map uses. The town figures are in [south-america-cities.csv](data/south-america-cities.csv). Locomotives are researched separately and are not covered.

**How to read this.** **[F]** = fact with a source. **[E]** = my estimate or measurement. **[S]** = my suggestion. **[U]** = unchecked, from general knowledge. "Search" beside a link means that I read a search summary, not the page.

## Verdict first

- **Area [S]: from Iquique to Rio de Janeiro, and south to Valdivia and Bahía Blanca, at 7.45 miles a square, north up.**
- **Starting years [S]: 1870, 1890, 1910 and 1950.**
- **New cargo [S]: coffee only.** A South American harbor is also needed. Yerba mate is an optional second cargo.
- **Money: `$`. Gauges: leave out.**
- **Biggest risks:** the Andes are untried in this game, the north-west and south of the frame are crowded, and many provincial towns still have no census figure in the table.

---

## 1. Area and scale

Measured with `scripts/projection.mjs` at 256 x 192 squares, parallels 23 and 38 south, and the coast from Natural Earth [E]. "Spaced" counts the towns of my candidate list that stand at least three squares apart. The last three columns are distances in squares.

| Frame | Miles a square | Sea | What does not fit | Spaced | São Paulo to Santos | Santiago to Mendoza | São Paulo to Rio |
| --- | ---: | ---: | --- | ---: | ---: | ---: | ---: |
| Whole continent, turned 50 degrees (23.8 north up) | 15.2 | 42% | none of the seven | 101 | 2 | 6 | 10 |
| The first proposal, north up, south to Puerto Montt | 7.05 | 42% | Iquique, Ribeirão Preto, Bauru, Campo Grande | 102 | 4 | 14 | 31 |
| **Iquique to Rio, south to Valdivia** | **7.45** | **37%** | **Puerto Montt, Osorno, Campos, Corumbá** | **112** | **4** | **13** | **30** |
| Without São Paulo and Rio, turned 35 degrees | 6.2 | 25% | São Paulo, Rio, the coffee lands | 85 | 5 | 17 | 30 |
| Santiago to Buenos Aires only, turned 40 degrees | 3.1 | 4% | São Paulo, Rio, Antofagasta | 45 | 10 | 32 | 53 |

The seven are Santiago, Buenos Aires, São Paulo, Rio, Tucumán, Antofagasta and Bahía Blanca. All seven fit the recommended frame.

**Draft settings [S]:**

```js
milesPerSquare: 7.45,
center: [-56.9, -30.8],
parallels: [-23, -38],
```

**Why this frame.**

- **It corrects the first proposal.** At 7.05 miles the top edge passes just north of São Paulo city. The coffee lands of Ribeirão Preto and Bauru, and the nitrate port of Iquique, fall outside. Costing 0.4 miles a square gets them all in.
- **It gives up the far south of Chile.** Valdivia sits near the bottom edge. Puerto Montt is just below it.
- **The scale is between Europe (5.5) and Western USA (8).**
- **Close pairs.** Buenos Aires to La Plata is 3 squares, São Paulo to Santos 4, Santiago to Valparaíso 8. Buenos Aires to Tucumán is 70.

**What is lost:** Patagonia, with the oil of Comodoro Rivadavia and the Welsh colony of Chubut. Puerto Montt and Punta Arenas. Peru, nearly all of Bolivia and Mato Grosso. Minas Gerais beyond Juiz de Fora, and all of north and north-east Brazil.

**Pairs under three squares apart.** Santa Fe and Paraná, Concordia and Salto, Gualeguaychú and Fray Bentos, Corrientes and Resistencia, Posadas and Encarnación, Tucumán and Tafí Viejo, Zárate and Campana, Fray Bentos and Mercedes, Rivera and Santana do Livramento, Valparaíso and Quillota, Concepción with Talcahuano and with Lota, Los Andes and San Felipe, La Serena and Coquimbo, Rio and Niterói, Campinas and Jundiaí, São Carlos and Araraquara, Taubaté and São José dos Campos, Volta Redonda and Barra Mansa, Pelotas and Rio Grande. Dropping one of each would leave about 110 [S].

---

## 2. Terrain and water

Heights would come from NOAA ETOPO1 and the coast and rivers from [Natural Earth](https://www.naturalearthdata.com/), both public domain, as `scripts/region.mjs` does. I did not download heights, so nothing about how the slopes come out has been tested.

### The Andes

- The [Transandine Railway](https://en.wikipedia.org/wiki/Transandine_Railway) crossed near the Uspallata pass, through a summit tunnel about 3.2 km long at about 3,200 m [F]. It was metre gauge with rack sections, up to 1 in 17 on the Argentine side and 1 in 13 on the Chilean [F]. Work began at Los Andes in 1887, the whole line opened in 1910, through service was suspended in 1977 and 1978, passengers ended in 1979 and the last freight used the tunnel in 1984 [F].
- **In the game [E]:** Santiago to Mendoza is 13 squares. The crest will reach height 9, the highest the map holds, within a few squares of Santiago. A step a square counts as 1%, and slopes over 4% count the same. A tunnel is at most nine segments and must come out no higher than one of its ends, so no single tunnel crosses the range. Expect a slow, dear crossing with a tunnel at the top.
- **Risk [E]:** if every pass is equally high, the game has no Uspallata. Draw it, then look at whether the low passes of the real map survive the averaging. A larger `step` than the usual 140 m, or `relief` on, may be needed. The high dry plateau behind Antofagasta must read as high, though it is flat.
- **The other side.** Northern Chile rises just as fast from the sea, so lines inland from Iquique and Antofagasta climb at once. That suits the history.

### Serra do Mar

The [São Paulo Railway](https://en.wikipedia.org/wiki/S%C3%A3o_Paulo_Railway_Company) opened on 16 February 1867. Cable inclines with stationary engines took trains up the escarpment, a second set from 1901, and a rack line followed in 1974 [F]. São Paulo stands about 760 m up [U]. Over the game's 4 squares that is about five height steps, a stiff but ordinary climb [E]. No cable rule is needed. The game may offer a tunnel.

### Rivers and the estuary

- Draw the Paraná, Uruguay, Paraguay, Paraíba do Sul, Tietê, Paranapanema, Iguaçu, Jacuí, Salado, Dulce, Colorado, Negro and Biobío [S]. Whether Natural Earth holds all of these under these names is unchecked.
- The game bridges a river from the first year. In life the lower Paraná had no bridge for a century. Crossings by date:

| Crossing | Date | Kind |
| --- | --- | --- |
| Santa Fe to Paraná | [13 December 1969](https://en.wikipedia.org/wiki/Ra%C3%BAl_Uranga_%E2%80%93_Carlos_Sylvestre_Begnis_Subfluvial_Tunnel) | Road tunnel under the river [F] |
| Paysandú to Colón, over the Uruguay | [10 December 1975](https://en.wikipedia.org/wiki/General_Artigas_Bridge) | Bridge [F] |
| Zárate to Brazo Largo | [14 December 1977](https://en.wikipedia.org/wiki/Z%C3%A1rate%E2%80%93Brazo_Largo_Bridge) | Road and rail bridges [F] |
| Encarnación to Posadas | Train ferry, then [2 April 1990](https://en.wikipedia.org/wiki/San_Roque_Gonz%C3%A1lez_de_Santa_Cruz_Bridge) | Road and rail bridge [F] |

- **[S]** Accept the liberty of early bridges. Widening the lower Paraná into water (`lakes` in `region.mjs`) would force ferries, but would cut Entre Ríos off from the game's cheap early lines.
- **La Plata estuary** will be drawn as sea. A line from Buenos Aires to Colonia becomes a ferry of about 4 squares [E]. That is fair. The way around by Entre Ríos is the alternative.
- **River ports.** `landing` serves Rosario, Santa Fe, Paraná, Concordia, Corrientes and Asunción. `seaport` kinds serve the coast. Rosario is on the river, so check that a harbor or landing can stand there.

---

## 3. Towns

[south-america-cities.csv](data/south-america-cities.csv) has 129 towns: 49 in Argentina, 39 in Brazil, 28 in Chile, 9 in Uruguay and 4 in Paraguay. The form is the Australian one. The founding column is `founded_after_1870`, and those years are all from general knowledge [U]. The positions are Wikipedia's coordinates, with ten filled in by hand [U].

| Kind | Figures | Meaning |
| --- | ---: | --- |
| `counted` | 311 | A census figure for the town. For Brazil in 1940 and 1950, the urban population of the municipality |
| `other bounds` | 105 | A whole municipality or an urban area, chiefly Brazil from 1872 to 1920 |
| `estimated` | 261 | 76 worked out between two counts, 171 my judgment, 14 the 1905 estimates of the 1911 Britannica |

The 14 Britannica figures and the Paraguayan ones carry their own source. Every other estimate says `ours`.

**Weak spots, to fix before building:**

- **25 towns have no count at all.** They are mostly Argentine: Santiago del Estero, Corrientes, Paraná, San Juan, San Luis, Posadas, Resistencia, Río Cuarto, Concordia and others. The Argentine censuses of 1869, 1895, 1914 and 1947 counted them. The [INDEC](https://www.indec.gob.ar/) volumes should replace my guesses.
- **Chile before 1895** has few figures, and 1895 comes from two series. The [1911 Britannica](https://en.wikisource.org/wiki/1911_Encyclop%C3%A6dia_Britannica/Chile) gives the 1895 census where Wikipedia had nothing. Coquimbo, Copiapó, Angol and Valdivia drop in 1895 beside Wikipedia's figures, which seem to use wider bounds. INE's [population of settled places, 1875 to 1992](https://www.ine.gob.cl/) would settle it [U that it is online].
- **Brazil jumps** between municipality and urban figures, and municipalities were split. Blumenau falls from 72,000 in 1920 to 15,000 in 1940 for that reason. Smooth these before drawing.
- **Santiago 1907 and 1920** are from a Wikipedia list that may not mean the same bounds as 1895.
- Wikipedia's figures are cited to the page read, which usually names the census. I did not check them against the census volumes, except Brazil's.

**Who was counted.** Brazil's 1872 census counted enslaved people: 48,939 of the 274,972 in the Rio municipality, and 13,685 of the 31,397 in Campinas ([IBGE](https://geoftp.ibge.gov.br/organizacao_do_territorio/estrutura_territorial/evolucao_da_divisao_territorial_do_brasil/evolucao_da_divisao_territorial_do_brasil_1872_2010/evolucao_da_populacao_segundo_os_municipios.pdf)) [F]. They are in the totals and belong there. Argentina's [1869](https://es.wikipedia.org/wiki/Censo_argentino_de_1869) and 1895 censuses left out or only estimated people in lands the state did not control [F].

### Sources and terms

| Source | Used for | Terms |
| --- | --- | --- |
| IBGE, *Evolução da população segundo os municípios, 1872–2010* | Brazil, 1872 to 1950, read from the PDF by script | Official statistics. Terms not checked [U] |
| Wikipedia in Spanish, English and Portuguese | Argentina, Uruguay, Paraguay, Chile, coordinates | CC BY-SA. Only figures and facts taken |
| Encyclopaedia Britannica, 1911, on Wikisource | Chile 1895, Argentine and Paraguayan estimates | Public domain |
| Natural Earth, NOAA ETOPO1 | Coast, rivers, heights | Public domain |

No populstat figure is used.

---

## 4. Industries and cargo

The owner wants a large map to be varied and to change. Arrival years marked [U] are from general knowledge.

| Trade | Where | Arrives | Fades | In the game |
| --- | --- | --- | --- | --- |
| Coffee | Paraíba valley (Vassouras, Barra Mansa, Taubaté), then west São Paulo, later northern Paraná | Before 1870. Still [60% of Brazil's exports in 1960](https://en.wikipedia.org/wiki/Coffee_production_in_Brazil) [F] | Price support from the Taubaté Agreement of February 1906 [F]; the frost of 18 July 1975 [F] | **New: `coffee`** |
| Beef and hides | Pampas, Uruguay, Rio Grande do Sul, Mato Grosso | Before 1870. Liebig's extract works at [Fray Bentos in 1863](https://en.wikipedia.org/wiki/Fray_Bentos), closed 1979 [F]. Frozen meat from the 1880s [U] | No | `ranch`, `packer` |
| Wool | Buenos Aires province, Uruguay, Entre Ríos | Before 1870 [U] | No | `sheepfarm`, `woolmill` |
| Wheat and maize | Santa Fe, Córdoba, Buenos Aires province | Wheat was imported until 1875 and exported in bulk by 1903 ([economy of Argentina](https://en.wikipedia.org/wiki/Economic_history_of_Argentina)) [F] | No | `farm`, `flourmill` |
| Quebracho timber and tannin | Chaco: Resistencia, Reconquista, Formosa | [La Forestal](https://en.wikipedia.org/wiki/La_Forestal) formed 1906 | It left in 1963 and its towns closed [F] | `camp`, `sawmill` |
| Wine | Mendoza, San Juan, central Chile, Caxias do Sul | The railway to Mendoza in [1885](https://en.wikipedia.org/wiki/Argentine_wine) set it off [F] | No | `vineyard`, `winery` |
| Sugar | Tucumán, Salta, Jujuy, Campos region, São Paulo | Tucumán's boom followed the railway of [October 1876](https://en.wikipedia.org/wiki/Tucum%C3%A1n_Mitre_railway_station) (search) [F for the date of the line, U for the boom] | Tucumán mill closures of 1966 [U] | `canefield`, `sugarmill` |
| Yerba mate | Paraguay, Misiones, Paraná, Santa Catarina | Before 1870 ([yerba mate](https://en.wikipedia.org/wiki/Yerba_mate)) | No | Optional new cargo. Or leave out |
| Nitrates | Iquique, Antofagasta, Taltal | 1870 | Synthetic nitrate from the First World War; [demand had fallen dramatically by the 1940s](https://en.wikipedia.org/wiki/Sodium_nitrate) [F] | `nitratepit`, export by harbor |
| Copper | Calama (Chuquicamata), Rancagua (El Teniente), Copiapó, Coquimbo | Before 1870. [El Teniente](https://en.wikipedia.org/wiki/El_Teniente) developed from 1904, [Chuquicamata](https://en.wikipedia.org/wiki/Chuquicamata) produced from 18 May 1915 [F] | No. Nationalized 1971 [F] | `orepit`, `smelter` |
| Coal | Lota near Concepción, Criciúma | Lota from [1852](https://en.wikipedia.org/wiki/Coal_mining_in_Chile) [F]; Criciúma about 1915 [U] | Lota closed in [1997](https://en.wikipedia.org/wiki/Lota,_Chile) [F] | `mine` |
| Steel | Volta Redonda; Concepción (Huachipato); San Nicolás | Company formed 9 April 1941, working from [1946](https://en.wikipedia.org/wiki/Companhia_Sider%C3%BArgica_Nacional) [F]; the others about 1950 and 1960 [U] | No | `steelworks`, `factory` |
| Oil | Neuquén, Salta, Mendoza; refineries at La Plata, Buenos Aires, Santos | [YPF](https://en.wikipedia.org/wiki/YPF) founded 1922 [F]. Neuquén field 1918, La Plata refinery 1925 [U] | No | `well`, `oilport`, `refinery` |
| Textiles | São Paulo, Rio, Buenos Aires | About 1880 [U] | No | `plantation`, `textiles`, `woolmill` |
| Cars | São Paulo, Córdoba, Buenos Aires | Ford in Brazil [1919](https://en.wikipedia.org/wiki/Automotive_industry_in_Brazil); Volkswagen works 1959 [F]; Córdoba 1955 [U] | No | `autos` |
| Soy | Rio Grande do Sul, Paraná, the pampas | About 1970 [U] | No | Count it as grain on `farm` |

### New things to build [S]

1. **A coffee estate**, with a `Coffee` cargo. It is the one trade no existing industry can stand for, and it shapes where São Paulo's railways went. Towns buy coffee (`townBuys`), and the harbor takes it. No roaster.
2. **A South American harbor**, as South Africa and Australia each have their own. It takes coffee, wool, grain, wine, sugar, nitrates, ore and metal.
3. **Optional: a yerba grove**, with a `Mate` cargo. It gives Paraguay and Misiones something of their own. Without it they rely on timber, cattle and river trade.

Do not add a tannin works, a roaster or soy. Do not use the chemical works here: Chile's nitrate mostly left by sea [U].

**A first draft [S]:**

```js
later: {
  nitratepit: 1870, orepit: 1870, mine: 1870, packer: 1883,
  canefield: 1877, sugarmill: 1877, woolmill: 1885, textiles: 1885,
  well: 1918, autos: 1919, refinery: 1925, steelworks: 1946,
  factory: 1946,
},
fades: { nitratepit: 1930 },
townBuys: ['Coffee', 'Wine', 'Sugar'],
```

- Use `orepit`, not `oremine`, so that copper can stand on any ground.
- `fades` is one year for a kind over the whole map. Nitrates are the only clean case. Quebracho shares the logging camp, so it cannot fade alone.
- The mix changes by start: cattle, wool, coffee and nitrates in 1870; wheat, sugar and wine by 1890; copper and meat by 1910; steel, oil and cars by 1950, with nitrates gone.

---

## 5. Starting years [S]

| Year | What exists | Why start here |
| --- | --- | --- |
| **1870** | First lines from [Buenos Aires](https://en.wikipedia.org/wiki/Rail_transport_in_Argentina) (1857), Santiago to [Valparaíso](https://es.wikipedia.org/wiki/Ferrocarril_de_Valpara%C3%ADso_a_Santiago) (1863), Rio (1854), [Santos](https://en.wikipedia.org/wiki/S%C3%A3o_Paulo_Railway_Company) (1867), [Montevideo](https://en.wikipedia.org/wiki/Rail_transport_in_Uruguay) (1869) and [Asunción](https://en.wikipedia.org/wiki/Rail_transport_in_Paraguay) (1861) [F]. The Paraguayan war ends in March | A true beginning. Coffee and nitrates pay. Córdoba has 34,000 people and São Paulo 31,000 |
| **1890** | Lines to Tucumán and Mendoza. Nitrates are Chilean. Slavery has ended and the republic is new in Brazil | Immigration and wheat. The crash of 1890 comes at once. The best general game |
| **1910** | The Andes are crossed. São Paulo coffee at its height | Cities are large and the choice of trades wide |
| **1950** | State railways, steel at Volta Redonda, cars and oil. Nitrates have gone | Diesels, big cities and the slow end of branch lines |

---

## 6. Rivals

Invented [S]. One search for the presidents' names found nobody. A second found no railway called Cordillera Austral or Tres Ríos. "Serra & Mar" was not searched. None of this is proof.

| Company | President | Country it would hold |
| --- | --- | --- |
| Cordillera Austral | Ernestina Valdemoro | Chile and Cuyo |
| Tres Ríos | Casimiro Echevarne | The rivers: Santa Fe, Entre Ríos, Uruguay, Paraguay |
| Serra & Mar | Baltasar Quintanilha | São Paulo, Rio and southern Brazil |

The game's rivals are names and presidents, so the regions are flavour unless a rule is added.

Real companies to avoid as names, for background only: the Buenos Aires Western, Great Southern and Pacific; the Central Argentine; the Central Córdoba; the Central Uruguay; the São Paulo Railway; Mogiana, Paulista and Sorocabana; Leopoldina; the Ferrocarril de Antofagasta; the Transandine.

---

## 7. News and events

Plain lines, only where the map is. Months marked [U] would be printed in December, as on the Australia map.

| Date | Line | Source |
| --- | --- | --- |
| 1870-03 | The long war against Paraguay is over. Much of Paraguay's people are dead | [F](https://en.wikipedia.org/wiki/Paraguayan_War) |
| 1876-10 | The railway has reached Tucumán | [F](https://en.wikipedia.org/wiki/Tucum%C3%A1n_Mitre_railway_station), search |
| 1877 | One line now joins Rio and São Paulo | [U] |
| 1879-02 | Chile has taken Antofagasta. War follows with Bolivia and Peru | [F](https://en.wikipedia.org/wiki/War_of_the_Pacific) |
| 1884 | The war on the Pacific coast is over (truce with Bolivia) | [F](https://en.wikipedia.org/wiki/War_of_the_Pacific) |
| 1885 | The line from Buenos Aires has reached Mendoza | [F](https://en.wikipedia.org/wiki/Argentine_wine) |
| 1888-05 | Slavery has been abolished in Brazil | [F](https://en.wikipedia.org/wiki/Lei_%C3%81urea), 13 May |
| 1889-11 | Brazil is a republic | [U] |
| 1890-11 | A great London bank is failing on its Argentine loans | [F](https://en.wikipedia.org/wiki/Baring_crisis) |
| 1906-02 | The coffee states will buy up the crop to hold the price | [F](https://en.wikipedia.org/wiki/Coffee_production_in_Brazil) |
| 1907-12 | Soldiers have killed striking nitrate workers and their families in Iquique | [F](https://en.wikipedia.org/wiki/Santa_Mar%C3%ADa_School_massacre), 21 December |
| 1910 | Trains now cross the Andes | [F](https://en.wikipedia.org/wiki/Transandine_Railway) |
| 1919-01 | Police, soldiers and armed bands have killed hundreds during a strike in Buenos Aires | [F](https://es.wikipedia.org/wiki/Semana_Tr%C3%A1gica_(Argentina)) for the deaths |
| 1929-10 | Coffee prices have collapsed | [U] for the month |
| 1930 | Armed revolts have changed the government in Argentina and Brazil | [F](https://en.wikipedia.org/wiki/Revolution_of_1930) for Brazil, [U] for Argentina |
| 1932 to 1935 | War in the Chaco between Paraguay and Bolivia, a line at each end | [F](https://en.wikipedia.org/wiki/Chaco_War) |
| 1946 to 1948 | Argentina has bought its foreign railways | [F](https://en.wikipedia.org/wiki/Rail_transport_in_Argentina) |
| 1948 | Uruguay is buying the British railways | [F](https://en.wikipedia.org/wiki/Rail_transport_in_Uruguay) |
| 1957 | Brazil's railways are joined in one state company | [F](https://en.wikipedia.org/wiki/Rail_transport_in_Brazil) |
| 1964-04 | The army has seized power in Brazil | [F](https://en.wikipedia.org/wiki/Military_dictatorship_in_Brazil); it lasted to 1985 |
| 1973-06, 1973-09 | The army takes power in Uruguay, then in Chile | [F](https://en.wikipedia.org/wiki/Civic-military_dictatorship_of_Uruguay), [F](https://en.wikipedia.org/wiki/1973_Chilean_coup_d%27%C3%A9tat) |
| 1976-03 | The army has seized power in Argentina. People are disappearing | [F](https://en.wikipedia.org/wiki/National_Reorganization_Process); it lasted to 1983 |
| 1979 | The last passenger train has crossed the Andes | [F](https://en.wikipedia.org/wiki/Transandine_Railway) |
| 1984 | The Andes tunnel is closed to trains | [F](https://en.wikipedia.org/wiki/Transandine_Railway) |

Paraguay was also ruled by Stroessner from [1954 to 1989](https://en.wikipedia.org/wiki/Dictatorship_of_Alfredo_Stroessner) [F].

**Disasters and epidemics**, for the record. The other maps leave disasters out of the news, and this one should too [S].

- Mendoza earthquake, [20 March 1861](https://en.wikipedia.org/wiki/1861_Mendoza_earthquake).
- Yellow fever in [Buenos Aires, 1871](https://es.wikipedia.org/wiki/Fiebre_amarilla_en_Buenos_Aires), about 14,000 dead.
- Valparaíso earthquake, [16 August 1906](https://en.wikipedia.org/wiki/1906_Valpara%C3%ADso_earthquake).
- Chillán earthquake, [24 January 1939](https://en.wikipedia.org/wiki/1939_Chill%C3%A1n_earthquake), about 28,000 dead.
- San Juan earthquake, [15 January 1944](https://en.wikipedia.org/wiki/1944_San_Juan_earthquake).
- Valdivia earthquake and tsunami, [22 May 1960](https://en.wikipedia.org/wiki/1960_Valdivia_earthquake).

All [F].

---

## 8. Telling it honestly

The existing maps have people only as passengers, say plainly what was done and by whom, model no war, and print one plain line at each end of a war. Follow that.

### What to say, once, in the documentation

- **Indigenous lands.** Argentina's army took the southern pampas and Patagonia in campaigns of 1878 to 1885, the so-called [Conquest of the Desert](https://en.wikipedia.org/wiki/Conquest_of_the_Desert). In its first sweep, to December 1878, it reported over 4,000 people captured and 400 killed [F]. Chile took Mapuche land in the [Occupation of Araucanía](https://en.wikipedia.org/wiki/Occupation_of_Araucan%C3%ADa), 1861 to 1883 [F]. Both fall inside the map, and the second covers Temuco, which is only founded after it. The railways followed.
- **Slavery.** Brazil kept it until [13 May 1888](https://en.wikipedia.org/wiki/Lei_%C3%81urea). The coffee of the first two starts was grown largely by enslaved people [F for the law, U for the share].
- **Workers.** Troops killed strikers at Iquique in 1907. The official report spoke of [140 and later 195 dead](https://en.wikipedia.org/wiki/Santa_Mar%C3%ADa_School_massacre), and the true number is disputed and may be far higher [F]. La Forestal's workers were [massacred in 1921](https://en.wikipedia.org/wiki/La_Forestal) [F].
- **Dictatorships.** Five countries on this map lived under them, with torture, killing and disappearances.

### Rules [S]

- People are never a cargo. No enslaved people, migrants, soldiers or prisoners as goods or tasks.
- Never call the land empty, a desert to be conquered, or new. Do not use "Conquest of the Desert" or "Pacification" as if they were names we accept.
- No generals, presidents of these years or colonial figures as rivals, heroes or portraits.
- No Indigenous or Afro-Brazilian figure or belief as a joke or decoration.
- **Quiet years:** 1864 to 1870, 1879 to 1884, 1907, 1919, 1932 to 1935, 1973 and 1976. Only 1870 of the first range falls inside a game. The dictatorship years as a whole are too long to silence, so their lines stay plain and the tales go on outside the two years of the coups.
- One name for each town in every year, as on other maps. Antofagasta, Iquique and Tarapacá were Bolivian or Peruvian before the war. Say so once, and take no side on Bolivia's claim to the coast.

---

## 9. Money

Scenarios give a sign as `currency`, and dollars if none is given. **Leave it out, so the map counts in `$` [S].**

- Argentina's [peso moneda nacional](https://en.wikipedia.org/wiki/Argentine_peso_moneda_nacional) ran from 1881 to 1970 [F], and Chilean and Uruguayan pesos were written with the same sign [U].
- Brazil counted in mil-réis, written with a `$` inside the figure, then in [cruzeiros, `Cr$`, from 1942](https://en.wikipedia.org/wiki/Brazilian_cruzeiro_(1942%E2%80%931967)) [F for the cruzeiro, U for the réis form].
- So `$` is at home everywhere. Do not use `newCurrency`.
- **Inflation.** The real currencies lost nearly all their value, several times over. The game has one price index for every map. (Overtaken on December 26, 2026: prices no longer change with the years. See [money over time](research.md#money-over-time).) Keep it, and say in the documentation that the money is the game's own and not any country's.

---

## 10. Gauges

- Argentina had three: 5 ft 6 in, standard (chiefly in Mesopotamia) and metre ([rail transport in Argentina](https://en.wikipedia.org/wiki/Rail_transport_in_Argentina)) [F].
- Chile ran 5 ft 6 in in the centre and south and metre in the north [U]. The Transandine was metre, so goods changed cars at Los Andes and Mendoza [F](https://en.wikipedia.org/wiki/Transandine_Railway).
- Brazil was mostly metre with 1.6 m in the south-east [U]. Paraguay's main line was [standard](https://en.wikipedia.org/wiki/Rail_transport_in_Paraguay) [F], and Uruguay standard [U].

**Leave them out [S]**, as the Australia and South Africa maps do. One company would not build three.

---

## 11. Local tales

For the April tales and the visitors in `src/rules/surprises.ts`.

| Tale line [S] | Behind it |
| --- | --- |
| A pale light has followed the night train out of @. The driver did not stop to ask. | The [luz mala](https://es.wikipedia.org/wiki/Luz_mala) of Argentine and Uruguayan folklore, a light seen at night over open country [F] |
| The seventh son of a family at @ has a president for a godfather. The neighbors still watch him at full moon. | The custom that Argentina's president stands godfather to a seventh son, [official from 1907](https://es.wikipedia.org/wiki/Lobis%C3%B3n), tied to the werewolf of folklore [F]. Check the tone with the owner: the same page says such children were once at risk |
| Capybaras held up the train to @. They would not be hurried. | None needed |

A ghost ship, the [Caleuche](https://en.wikipedia.org/wiki/Caleuche), belongs to Chiloé, which is off this map. Leave out the Saci, the Pombero and roadside devotions such as the Difunta Correa: they are living beliefs [S].

---

## 12. What the series had

- **Railroad Tycoon Deluxe (1993)** added South America and Africa, with 11 new trains ([Wikipedia](https://en.wikipedia.org/wiki/Railroad_Tycoon_Deluxe)) [F]. Search summaries add new regional cargo, new station styles and bandits with sheriffs [U]. I found no start date, goals, city list or cargo list for its South America.
- **Railroad Tycoon II (1998)** had a single map called South America, beginning in 1875 ([series notes](series.md), from a fan wiki).
- **Railroad Tycoon 3 (2003)** had a map of Argentina ([series notes](series.md), the same source).
- Another game, Railway Empire, has a [Crossing the Andes](https://store.epicgames.com/p/railway-empire--crossing-the-andes) expansion with a South America map (search).

---

## 13. Build list, questions and gaps

### Build list [S]

1. Replace the 25 towns' guesses with census figures, and settle the Chilean series.
2. `scripts/south-america.mjs`, an entry in `regions.mjs` with the river list, and heights from ETOPO1.
3. Look at the Andes, the Serra do Mar and the estuary in the draft terrain. Adjust `step` and `relief`.
4. Cargo `Coffee` with its car, the coffee estate, and the South American harbor.
5. The scenario, `homes` for each industry, rivals, news, quiet years and tales.
6. A save version, the documentation, the tests, and trial games at each start.
7. Engines, from the separate research.

### Questions for the owner

| Question | Recommendation |
| --- | --- |
| The wider frame at 7.45 miles, losing Puerto Montt? | Yes. It has the coffee and the nitrates |
| About 110 towns after thinning close pairs, or all 129? | Thin |
| Coffee only, or yerba mate too? | Coffee now. Mate later if Paraguay plays thin |
| Bridges over the lower Paraná from 1870? | Yes, as a liberty |
| News lines on the dictatorships and massacres? | Yes, plain and few, as on South Africa |
| The seventh-son tale? | Use it only if the owner likes it. Otherwise a rhea races the train |
| A name for the map? | "South America", with a hint that it is the southern part |

### Not verified

- Everything marked [U].
- How the mountains, the escarpment and the rivers come out in the game. Nothing was drawn or played.
- The 25 towns without any count, and the Chilean figures for 1870, 1910 and 1950.
- Founding years, and the ten hand-filled positions.
- The terms of the IBGE and INE publications.
- Details of the South America maps in the earlier games.
- The rivals' names.

Wikipedia's programming interface once refused a request as too frequent. I waited, then asked in small spaced batches. One download from a Chilean education site gave nothing, and I did not try it again.
