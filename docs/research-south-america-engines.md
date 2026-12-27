# South American locomotives: research and what was built

Read on 2026-12-26. **The engines are built, and wait for the map.** The stock `southamerica` in [engines.ts](../src/engines.ts) has twenty-six types, but no map sells them yet. The map is researched and built separately. The method and marks follow [the Australian engines](research-australia-engines.md). Sections 1 and 3 to 8 are the research as first written. Where they propose something, [section 2](#2-game-values) says what was done.

Marks: **F** fact in the linked source, **C** worked out by us, **E** our estimate, **G** general knowledge, not checked, **U** unverified or seen only in a search summary.

Sources are mostly Wikipedia in English, Spanish and Portuguese, the Locobase pages of steamlocomotive.com, and Martin Coombs's locomotive lists at railwaysofthefarsouth.co.uk. Locobase and some other pages were read through a page summary, so their figures have had one more step of copying than the Wikipedia ones. Nothing was checked against the books behind them.

## 1. Recommended roster: twenty-three types

AR Argentina, BR Brazil, CL Chile, UY Uruguay. Top speed in km/h, drivers in mm, pull (tractive effort) in kN.

| Type | Land, gauge | Wheels, builder | Built | Drivers | Top speed | Power | Pull | Source |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Copiapó 4-4-0 | CL, 1435 | 4-4-0, Norris | 1850 F | – | 30 F | – | 15 E | [es](https://es.wikipedia.org/wiki/Locomotora_Copiap%C3%B3) |
| La Porteña 0-4-0ST | AR, 1676 | 0-4-0ST (U), E. B. Wilson | by 1856 F | – | 25 F | – | 10 E | [es](https://es.wikipedia.org/wiki/Ferrocarril_Oeste_de_Buenos_Aires) |
| Santiago express 4-4-0 | CL, 1676 | 4-4-0, Rogers | 1856 F | 1676 F | 60 E | – | 30 C, pressure E | [list](https://www.railwaysofthefarsouth.co.uk/Resources/Chilean%20steam%20locos%201%20broad%20gauge.pdf) |
| Southern goods 4-6-0 | CL, 1676 | 4-6-0, Rogers | 1862 F | 1270 F | 45 E | – | 68 C, pressure E | same list |
| Sud Class 6 4-4-0 | AR, 1676 | 4-4-0, Beyer Peacock | 1888 F | 1727 F | 80 E | – | 48 F | [Locobase](https://www.steamlocomotive.com/locobase.php?country=Argentina&wheel=4-4-0&railroad=fcdelsuddebuenosaires) |
| Central do Brasil Class 9 2-8-0 | BR, 1000 | 2-8-0, Baldwin | 1889, 9 F | 940 F | 40 E | – | 68 F | [Locobase](https://www.steamlocomotive.com/locobase.php?country=Brazil&wheel=2-8-0&railroad=efcb) |
| Central do Brasil Class 158 4-4-0 | BR, 1600 | 4-4-0, Baldwin | 1893, 20 F | 1575 F | 70 E | – | 65 F | [Locobase](https://www.steamlocomotive.com/locobase.php?country=Brazil&wheel=4-4-0&railroad=efcb) |
| Central do Brasil Class 240 2-8-0 | BR, 1600 | 2-8-0, Baldwin | 1897, 16 F | 1283 F | 50 E | – | 143 F | same page |
| Central Uruguay Class N 2-6-0 | UY, 1435 | 2-6-0, Beyer Peacock | 1906–10 F | 1524 F | 80 E | – | 88 C | [society](https://preservedbritishsteamlocomotives.com/beyer-peacock-works-no-5399-class-n1-119-2-6-0-central-uruguay-railw/), [list](https://www.railwaysofthefarsouth.co.uk/Resources/Uruguayan%20steam%20loco%20list.pdf) |
| Antofagasta Kitson-Meyer | CL, 762 | 2-6-0+0-6-2, Kitson | 1908–11 F | 953 F | 30 E | – | 131 F | [Locobase](https://www.steamlocomotive.com/locobase.php?country=Chile&railroad=chile&wheel=Kitson-Meyer) |
| Central do Brasil Class 380 4-6-2 | BR, 1600 | 4-6-2, Baldwin | 1910, 6 F | 1727 F | 100 E | – | 144 F | [Locobase](https://www.steamlocomotive.com/locobase.php?country=Brazil&wheel=4-6-2&railroad=efcb) |
| Central Argentine PS10 4-6-2 | AR, 1676 | 4-6-2, North British | 1914, 10 F | 1892 F; 1800 in es | 140 F | 900 CV F | 97 F | [es](https://es.wikipedia.org/wiki/Locomotora_a_Vapor_PS10), [Locobase](https://www.steamlocomotive.com/locobase.php?country=Argentina&wheel=4-6-2&railroad=fcca) |
| La Trochita 2-8-2 | AR, 750 | 2-8-2, Henschel | 1922 F | 800 F | 45 F, the line's limit | – | 50 F | [es](https://es.wikipedia.org/wiki/La_Trochita), [Locobase](https://www.steamlocomotive.com/locobase.php?country=Argentina&wheel=2-8-2&railroad=nrop) |
| Antofagasta Garratt | CL, 1000 | 4-8-2+2-8-4, Beyer Peacock | 1929, 3; 1950, 6 F | 1219 F | 60 E | – | 250 F | [Locobase](https://www.steamlocomotive.com/locobase.php?country=Chile&wheel=Beyer-Garratt&railroad=chile) |
| Central Argentine PS11 "Caprotti" | AR, 1676 | 4-6-2, Armstrong Whitworth, Vulcan | 1930 F | 1892 F | 160 F; 140 used E | 1500 HP F | 173 F | [es](https://es.wikipedia.org/wiki/Locomotora_a_Vapor_PS11), [Locobase](https://www.steamlocomotive.com/locobase.php?country=Argentina&wheel=4-6-2&railroad=fcca) |
| Central do Brasil "Texas" 2-10-4 | BR, 1000 | 2-10-4, Baldwin and ALCO | 1940, 17 F | 1225 F | 60 E | – | 183 F | [pt](https://pt.wikipedia.org/wiki/Locomotivas_classe_2-10-4_de_bitola_m%C3%A9trica_da_EFCB) |
| Paulista "V8" electric | BR, 1600 | 2-C+C-2, GE | 1940–48, 22 F | 1168 F | 145 F | 3,817 or 3,870 hp F | 294 E | [en](https://en.wikipedia.org/wiki/GE_2-C%2BC-2) |
| Paulista "Russa" electric | BR, 1600 | 2-D+D-2, GE | 1951 for Brazil, 5 F | – | 110 F | 4,655 hp F (Paulista list) | 489 F | [en](https://en.wikipedia.org/wiki/Little_Joe_(electric_locomotive)), [pt](https://pt.wikipedia.org/wiki/Frota_da_Companhia_Paulista_de_Estradas_de_Ferro) |
| EMD G12 diesel | AR, BR, CL; several | B-B, GM | 1953–68 F | – | 100 E | 1,310 hp F | 187 F | [en](https://en.wikipedia.org/wiki/EMD_G12) |
| GE U23C diesel | BR, 1600 | Co-Co, GE and GE do Brasil | 1968–76 F | – | 112 F | 2,250 hp F | 400 F | [en](https://en.wikipedia.org/wiki/GE_U23C) |
| AEZ electric set | CL, 1676 | 4 cars, Japanese builders | 1972–73, 6 F | – | 160 F | – | – | [es](https://es.wikipedia.org/wiki/AEZ_(modelo_de_tren)) |
| GE AC44i diesel | BR, 1600 | Co-Co, GE | 2008–22 F | – | 112 E | 4,400 hp F | 801 F | [en](https://en.wikipedia.org/wiki/GE_AC4400CW) |
| Santiago–Chillán bi-mode set | CL, 1676 | 4 cars, CRRC Sifang | 2023, 6 F | – | 160 F | – | – | [news](https://www.biobiochile.cl/noticias/nacional/region-de-nuble/2023/05/24/amp/presentan-el-tren-mas-moderno-de-sudamerica-en-el-nuble-alcanza-los-160-km-h.shtml) |

Some names are ours. The sources give no class for the two Rogers engines. "Santiago express" and "Southern goods" say where they worked. The 1951 Paulista engines were called Russas there, not "Little Joes".

### How each was used, looks and could be painted

| Type | In service | What it hauled | Shape | Paint |
| --- | --- | --- | --- | --- |
| Copiapó | 1851–58 F, shown running in 1929 F | The daily train, Copiapó to Caldera F | Tall chimney, open footplate, cowcatcher, big lamp G. The metal cab dates from 1929 F | Green and black, red wheels E |
| La Porteña | from 1857 F; end not found | First trains of Buenos Aires F | Tiny saddle tank on four wheels G | Green, brass dome E |
| Santiago express | 1856 into the 1880s F | Express and passenger trains F | Early American 4-4-0, wood burner F | Dark green, red frames E |
| Southern goods | 1862 to after 1883 F | Goods E, from its small wheels | Wagon-top boiler, dome over firebox, bell F | Black, red wheels E |
| Sud Class 6 | from 1888 F | Passengers E | Neat British 4-4-0, tall chimney G | Black, white lining E |
| Class 9 | from 1889 F | Metre-gauge goods E | Small American 2-8-0 with cowcatcher G | Black E |
| Class 158 | from 1893 F | Broad-gauge passengers E | American 4-4-0 G | Black E |
| Class 240 | from 1897 F | Broad-gauge goods E | American 2-8-0 G | Black E |
| Class N | from 1906; one steamed again in 2005 F | Passenger, goods and mixed; 15 wooden coaches at 45–50 mph F | British mogul, outside cylinders F | Black, red buffer beam E |
| Kitson-Meyer | from 1908; one scrapped at the metre conversion of 1929 F | Trains on the nitrate and copper lines of the hills G | Long frame on two engines, smoke at the back too G | Black E |
| Class 380 | from 1910 F | Express E | American Pacific, big drivers G | Black, gold lining E |
| PS10 | from 1914; record run 1926 F | Expresses; Buenos Aires to Rosario in 3 h 21 min F | Very clean lines with pipes hidden F, large cab F | Black F |
| La Trochita | 1922 to today F | Freight, and later tourists, in Patagonia F | Small wheels, big boiler for the gauge, extra water wagon G | Black, red E |
| Garratt | from 1929 F | Heavy trains over the Andes G | Boiler between two eight-wheel engines F | Black E |
| PS11 | from 1930 F | Expresses F | Large Pacific, rotary-cam valve gear F | Black E |
| Texas | from 1940 F | Ore and heavy goods F (purpose: freight) | Ten small driving wheels F | Black E |
| V8 | 1940–98 F | Passengers and freight F | Long box cab with rounded ends G | Blue E |
| Russa | from 1951, still there in 1971 F | Heaviest freight F | Very long body, rounded cabs G | Blue E |
| G12 | from 1953, some still at work G | Anything F (mixed, on the Paulista list) | Narrow hood, small cab G | Yellow and green E |
| U23C | from 1968 F | Freight G | Six-wheel trucks, long hood G | Red E |
| AEZ | 1973 to about 2009 F | Santiago to the south F | Rounded cab ends, four cars F | Red and cream E |
| AC44i | from 2008 F | Ore, sugar and grain G | Wide nose, very long hood G | Yellow E |
| Bi-mode set | from 2024 U | Santiago to Chillán F | Smooth pointed ends G | White and red E |

Paint was found for very few of these. Treat every E as a choice of ours, and check colors before drawing.

## 2. Game values

**Current behavior.** The twenty-three types of section 1 are built with the values below, but for the Texas. Three from the reserves were added.

| Added or moved | Value | Why |
| --- | --- | --- |
| Texas | speed 1.85 (was 1.65), price 3,900 (was 4,100) | The Antofagasta Garratt climbed better for 100 more and was nearly as quick on the level, and the V8 was far quicker. Its top speed was an estimate (E) |
| Sud 15B | 1949–1965: price 4,400 (method 4,800), speed 2.2, drag 0.07 (method 2.22 and 0.072) | Cheaper, so that it stands apart from the G12 |
| E-32 | 1961–1990: price 6,250, speed 2.7, drag 0.045 | The method's values. The last year is ours |
| SD40-2 | 1980–2015: price 7,500, speed 2.65, drag 0.012 | The method's values from 3,000 hp, 105 km/h and a starting pull of 115,000 lbf (512 kN) ([F](https://en.wikipedia.org/wiki/EMD_SD40-2)). The last year is ours |

The SD40-2 entered service in Brazil in 1980, when the first 36, built by Macosa, went to work. 29 built by Villares followed in 1985 ([F](http://vfco.brazilia.jor.br/locomotivas/GM-General-Motors-Brasil-ate-1991.shtml), a railway enthusiasts' roster).

The values as first proposed:

**All values here are ours.** They come from the [method fitted for Japan](research-japan.md#how-the-values-were-made), as used for Australia: speed from top speed and year, drag from pull (0.40 times for a freight engine), price from both and the year, and 1.27 times the price for a set. Brackets hold what the method gives. mph is speed times 40. A set's drag comes from the line of the TGV and Eurostar, rounded by eye, since no power was found for either set.

| Type | Job | mph | Speed | Drag | Price | On sale |
| --- | --- | ---: | --- | --- | --- | --- |
| Copiapó | First engine | 32 | 0.8 (0.74) | 0.18 (0.30) | 1,400 (1,200) | 1851–1866 |
| La Porteña | Cheap | 26 | 0.65 (0.69) | 0.2 (0.39) | 1,000 (1,100) | 1857–1878 |
| Santiago express | Express | 44 | 1.1 (1.10) | 0.17 (0.191) | 1,850 (1,850) | 1856–1889 |
| Southern goods | Freight | 39 | 0.97 (0.97) | 0.048 (0.045) | 2,000 (2,000) | 1862–1900 |
| Sud Class 6 | Express | 60 | 1.5 (1.49) | 0.13 (0.14) | 2,700 (2,700) | 1888–1912 |
| Class 9 | Cheap, hills | 40 | 1.0 (1.03) | 0.03 (0.045) | 2,200 (2,250) | 1889–1915 |
| Class 158 | Cheap passenger | 56 | 1.4 (1.42) | 0.11 (0.115) | 2,600 (2,700) | 1893–1915 |
| Class 240 | Freight | 48 | 1.2 (1.21) | 0.028 (0.027) | 2,900 (2,800) | 1897–1935 |
| Class N | Cheap, all-round | 62 | 1.55 (1.62) | 0.085 (0.094) | 2,900 (3,200) | 1906–1950 |
| Kitson-Meyer | Mountain | 36 | 0.9 (0.97) | 0.012 (0.029) | 2,500 (2,300) | 1908–1935 |
| Class 380 | Express | 76 | 1.9 (1.85) | 0.068 (0.068) | 3,800 (3,800) | 1910–1935 |
| PS10 | Express | 90 | 2.25 (2.26) | 0.09 (0.088) | 4,400 (4,450) | 1914–1940 |
| La Trochita | Cheap, branch | 50 | 1.25 (1.28) | 0.1 (0.136) | 2,300 (2,500) | 1922–1965 |
| Garratt | Heavy, mountain | 64 | 1.6 (1.54) | 0.01 (0.019) | 4,200 (3,900) | 1929–1970 |
| PS11 | Express | 98 | 2.45 (2.43) | 0.06 (0.061) | 5,200 (5,150) | 1930–1955 |
| V8 | Express, electric | 104 | 2.6 (2.60) | 0.043 (0.043) | 5,850 (5,850) | 1940–1975 |
| Texas | Freight | 66 | 1.65 (1.62) | 0.022 (0.023) | 4,100 (4,050) | 1940–1965 |
| Russa | Heavy, electric | 94 | 2.35 (2.36) | 0.012 (0.012) | 6,400 (6,400) | 1951–1985 |
| G12 | Cheap, all-round | 90 | 2.25 (2.27) | 0.055 (0.058) | 5,000 (5,050) | 1953–2080 |
| U23C | Freight, all-round | 102 | 2.55 (2.58) | 0.014 (0.014) | 7,000 (7,050) | 1968–2008 |
| AEZ | Fast passengers | 128 | 3.2 (3.19) | 0.08 (0.077) | 8,900 (8,900) | 1973–2024 |
| AC44i | Heaviest | 116 | 2.9 (3.11) | 0.008 (0.009) | 9,300 (9,600) | 2008–2080 |
| Bi-mode set | Fastest passengers | 160 | 4.0 (4.05) | 0.075 (0.077) | 12,000 (12,200) | 2024–2080 |

Moved by judgment: the three smallest engines have less drag than the curve, which was not fitted to anything so weak, and stays within the game's range. The Class 9 and Kitson-Meyer climb better, as the mountain engines of the other maps do. The N and Trochita are cheaper. The Garratt has drag 0.010, as the others do. The AC44i is slower and cheaper than the curve. The G12, AC44i and set stay on sale to the end.

### Cover by start year

| Start | Express | Freight | Cheap |
| --- | --- | --- | --- |
| 1870 | Santiago Express | Southern Goods | La Porteña |
| 1890 | Sud Class 6 | Southern Goods, EFCB 9 | EFCB 9 |
| 1910 | EFCB 380 | EFCB 240, Kitson-Meyer | Uruguay N |
| 1950 | V8, PS11 | Texas, Antofagasta Garratt | La Trochita, Uruguay N |

A start in 1855 has no freight engine, and before 1851 there is none. We recommend no start before 1857.

### Which engine earns the most

A year's income of one train after upkeep and a twentieth of the price, in money of 1872, from the game's own functions. The lines are 20 squares for 2 cars of riders, 60 for 6 cars of riders and 40 for 8 cars of coal. On the uphill one, half the way climbs 4%.

| Years | 2 cars of riders, short | 6 cars of riders, long | 8 cars of coal, level | 8 cars of coal, uphill |
| --- | --- | --- | --- | --- |
| 1856–1861 | Santiago Express | Santiago Express | Santiago Express | Santiago Express |
| 1862–1887 | Santiago Express | Southern Goods | Southern Goods | Southern Goods |
| 1888–1896 | Sud 6, EFCB 158 | Sud 6 | EFCB 9 | EFCB 9 |
| 1897–1907 | EFCB 158, Uruguay N | EFCB 240, Uruguay N | EFCB 240 | EFCB 240 |
| 1908–1929 | EFCB 380, PS10 | EFCB 380, PS10 | EFCB 380, PS10 | Kitson-Meyer, then the Garratt in 1929 |
| 1930–1950 | PS11 | PS11, then V8 from 1940 | PS11, then V8 from 1940 | Antofagasta Garratt |
| 1951–1967 | PS11, V8, E-32 | Russa, E-32 from 1961 | Russa | Russa |
| 1968–1979 | E-32, then AEZ from 1973 | U23C | U23C | U23C |
| 1980–2007 | AEZ | SD40-2 | SD40-2 | SD40-2 |
| 2008–2023 | AEZ | AC44i | AC44i | AC44i |
| from 2024 | Bi-mode set | Bi-mode set | AC44i | AC44i |

La Porteña, La Trochita, the Texas, the Sud 15B and the G12 never earn the most. They are the cheaper buys. None is matched on price, speed and drag at once by another engine on sale.

### Engines that lead too long

| Engine | Years | Note |
| --- | --- | --- |
| AEZ | the fastest with 2 cars for 51 years, to 2023 | The weakest spot. No real set or quicker electric of the 1990s was found |
| AC44i | the heaviest work from 2008 to the end | Nothing later was researched |
| Santiago Express | the fastest with 2 cars for 32 years | No express of the 1870s was found |
| SD40-2 | the heavy work for 28 years | A little long. The next is the AC44i |
| Southern Goods, PS11 | about 26 years at some jobs | Accepted |

Before 1862 the Santiago Express does every job, since no other engine pulls. In the 1850s it climbs far worse than the engines of other regions, and from 1868 to 1886 a short passenger train earns about 0.6 of what the best elsewhere does.

### Reserves

| Type | Why in reserve | Figures | By the method: speed, drag, price |
| --- | --- | --- | --- |
| Baroneza 2-2-2, BR 1854 | Brazil's first engine, but very weak | Built 1852 by Fairbairn, drivers 1500, 17 t [F](https://pt.wikipedia.org/wiki/Baroneza_(locomotiva)). Speed 45 E, pull 10 E | 0.93, 0.39, 1,450 |
| E-32 electric, CL 1961 | Fills 1961–1972 | Breda and others, Co-Co, 136 t, 3,600 HP, 130 km/h [F](https://es.wikipedia.org/wiki/Locomotora_E-32). Pull 270 E | 2.7, 0.045, 6,250 |
| Sud 15B 4-8-0, AR 1949 | A good mixed engine of late steam | 30 by Vulcan, drivers 1727, pull 133 [F](https://www.steamlocomotive.com/locobase.php?country=Argentina&wheel=4-8-0&railroad=fcdelsuddebuenosaires) | 2.22, 0.072, 4,800 (speed 100 E) |
| Sud 11C 4-8-0, AR 1924 | Argentina's heavy goods engine | 1410, 163 [F], same page | 1.51, 0.025, 3,650 |
| "Argentina" 4-8-0, AR 1949 | One engine. A good prize | L. D. Porta's rebuild: 1,000 gauge, drivers 1270, 157, 2,120 hp, 120 km/h [F](https://en.wikipedia.org/wiki/Argentina_(locomotive)). White and light blue [F] | 2.45, 0.065, 5,350 |
| Flecha del Sur diesel set, CL 1939 | A 1950 express set | MAN, 6 units, 130 km/h, two engines, 600 HP listed [F](https://es.wikipedia.org/wiki/Flecha_del_Sur). Pull 60 E | 2.44, 0.12, 6,100 |
| Mogiana 2-8-2, BR 1938 | Henschel, metre gauge | Pull 163 [F](https://pt.wikipedia.org/wiki/Frota_da_Companhia_Mogiana_de_Estradas_de_Ferro) | 1.61, 0.025, 4,000 (speed 60 E) |
| Transandine rack 6-8-0, CL 1908 | A rack engine, if wanted | Esslingen, 2 built, drivers 910, 135 kN [F](https://loco-info.com/view.aspx?id=13388) | 1.08, 0.028, 2,550 (speed 37 F, its best speed) |
| EFE Tipo 80 4-8-2, CL 1929 | Chile's great main-line steam | Baldwin and Mitsubishi, 69, drivers 1676, 166 kN [F](https://en.wikipedia.org/wiki/EFE_Tipo_80) | 2.03, 0.062, 4,350 (speed 100 E) |
| EFE Tipo 57 2-6-0, CL | Chile's common engine | 84 t, 80 km/h, built in Chile 1913–14 [F](https://www.monumentos.gob.cl/monumentos/monumentos-historicos/locomotora-vapor-ndeg-607-tipo-57-y-su-tender). Pull not found | – |

### Countries

Of the twenty-three: Brazil nine, Chile seven, Argentina six, Uruguay one. Argentina had the largest network G, so it is short. The 11C or 15B would even it up. For Uruguay the lists give a Henschel 2-10-0 of 1950 (cylinders 530 × 660 mm, [F](https://www.railwaysofthefarsouth.co.uk/Resources/Uruguayan%20steam%20loco%20list.pdf)), GE-ALCO diesels of 1952–54, 47 of them, and Ganz-MÁVAG diesel sets of 1977–78 ([F](https://en.wikipedia.org/wiki/State_Railways_Administration_of_Uruguay)). Their power and pull were not found.

## 3. Drawing

**Current behavior.** We draw every engine ourselves, with no badges or lettering. British engines use [BritishSteam.vue](../src/BritishSteam.vue), which gained a saddle tank. The American-built ones use [AfricanSteam.vue](../src/AfricanSteam.vue), which gained a balloon chimney, a bell and an open footplate. The Garratt uses [Garratt.vue](../src/Garratt.vue). The Kitson-Meyer has [KitsonMeyer.vue](../src/KitsonMeyer.vue), and the diesels, electrics and trainsets have [SouthAmericanModern.vue](../src/SouthAmericanModern.vue). Paint marked E or not found is our choice. La Trochita has no water wagon.

The plan before drawing:

| Engines | Existing shape | What is new |
| --- | --- | --- |
| Sud Class 6, Class N | British steam | Nothing but paint and sizes |
| Copiapó, the Rogers and Baldwin engines, Class 380, Texas | Southern African or plain steam, with a lamp | A cowcatcher and an early balloon or diamond chimney may be needed |
| La Porteña, Baroneza | British steam | A saddle tank for La Porteña. Single wheels fit |
| PS10, PS11, La Trochita | British or African steam | A water wagon behind La Trochita, if wanted |
| Garratt | `Garratt.vue` | Nothing. It already takes this wheel plan |
| Kitson-Meyer | none | **New:** tanks and bunker on two engines under one frame, with exhaust at both ends |
| Rack engine | none | **New**, though only the cogwheel tells it apart. Low priority |
| V8, Russa | `box` | **New:** a much longer box cab with rounded ends and leading trucks |
| G12, U23C, AC44i | `hood` | Nothing |
| AEZ, bi-mode set | `highspeed`, with coaches | New noses and paint |
| Flecha del Sur | none | **New:** a diesel railcar set |

## 4. Gauge

Five gauges meet here: 1676 (Argentina and Chile), 1600 (Brazil), 1435 (Uruguay, northern Chile's first line, north-east Argentina G), 1000 and narrower. As on the other maps, we propose to ignore gauge.

## 5. What the series sold in South America

- Railroad Tycoon Deluxe (1993) added South America and Africa, and eleven new trains ([Wikipedia](https://en.wikipedia.org/wiki/Railroad_Tycoon_Deluxe)). The source does not say which trains served South America.
- The second game has a single South America map starting in 1875, and the third an Argentina map ([series notes](series.md), from a fan wiki).
- **No engine list for any of them was found.** One review, seen only in a search summary, says the Deluxe map starts in 1890 and uses the North American engines (U). The series wiki was not read, since it refuses automated reading.

The 1990 original had no South America map ([series notes](series.md)).

## 6. Corrections to the first list of candidates

| Candidate | What the sources say |
| --- | --- |
| La Porteña (1857) | Arrived on 25 December 1856 and opened the line in 1857 [F]. Built by E. B. Wilson of Leeds. Its story of Crimean War service is disputed [F] |
| Copiapó locomotive (1851) | Built by Norris in October 1850, shipped in 1851 [F] |
| Baroneza (1854) | A Fairbairn 2-2-2 built in 1852 [F]. 1854 is the year the line opened G |
| Kitson-Meyer of the nitrate and Transandine lines | Found with figures for the Antofagasta line, on 2 ft 6 in gauge. The Transandine had Kitson-Meyer 0-8-6-0 rack tanks of 850 hp (U), figures not found. The nitrate railways had Fairlies from the 1870s (U) |
| Class 15B | Not an early British class: a 4-8-0 delivered in 1949 [F] |
| Porta's "Argentina" | A rebuild of a 1906 4-6-2, finished 1947–50. One engine [F] |
| "Little Joe" on the Paulista | Right, five of them, called Russas there [F] |
| English Electric and Italian electrics | The Italian E-32 is Chilean and of 1961 [F]. Chile's earlier electrics on the Valparaíso line were Baldwin-Westinghouse [F](https://es.wikipedia.org/wiki/Locomotora_E-32). No English Electric electric locomotive was researched |
| Baldwin, ALCO, GE and EMD in Brazil | All well attested. ALCO diesels on the Paulista are listed [F](https://pt.wikipedia.org/wiki/Frota_da_Companhia_Paulista_de_Estradas_de_Ferro) but not in the roster |
| Henschel and Skoda metre gauge | Henschel is well attested: Brazil's Mogiana, and La Trochita on 750 mm. **No Skoda engine was found** |

## 7. Open questions for the owner

| Question | Recommendation |
| --- | --- |
| Which first year for the map? | 1870. Every job is covered, and it fits the second game's 1875 |
| Add the Sud 15B as a twenty-fourth type? | Done |
| May Brazil's engines come from São Paulo and Rio? | Yes. Most are from the Paulista and the Central do Brasil, north of what is usually called southern Brazil G. The Texas also worked in Santa Catarina [F](https://pt.wikipedia.org/wiki/Locomotivas_classe_2-10-4_de_bitola_m%C3%A9trica_da_EFCB) |
| Sell engines after 2000? | Yes, the last three, as the other maps do |
| "Argentina" as a surprise or prize? | Yes, later |

## 8. What could not be verified

- **Top speeds** of most steam engines, and of the G12 and AC44i. This is the largest gap.
- **Pull** of the Copiapó, La Porteña and Baroneza, and the V8's. Pressures of the two Rogers engines (120 and 130 psi assumed).
- **Power** of almost every steam engine, and of both passenger sets.
- **Paint** of nearly all. Only the PS10's black and the white and light blue of "Argentina" were found.
- **Which engine is which.** The two Rogers engines are single entries in a list, and their trains are partly inferred. The list was read by pulling text out of its PDF.
- **Class 380.** Locobase gives two weights. **Class 6.** Its table was garbled in the page summary.
- **La Porteña's** wheel arrangement and 15,750 kg came only from a search summary.
- **Uruguay** has one engine here, and its early engines were not researched.
- **Lines of the far south of Brazil** (Paraná to Rio Grande do Sul) were not researched for their own engines.
- **PS11's pull** of 173 kN is far above its sisters'. It was not checked.
- **Missing altogether:** any express or new engine of the 1870s, and any new engine of the 1990s.
- **SD40-2.** The 1980 date comes from one enthusiasts' roster. Its paint in our drawing is our choice.
