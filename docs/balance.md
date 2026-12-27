# Balance study

[Handbook](README.md)

**Current behavior, measured 2026-12-27** with the rules of that day: [what a town buys](operations.md#what-a-town-buys), nearly empty new stations, longer stops, and rivals that pay your costs, borrow, fight and merge. Amounts are in the money of each map. Run it again with Node 24 from the project root:

```sh
node scripts/balance.mjs
```

[The script](../scripts/balance.mjs) prints every table below. It takes some minutes. With a map's id, such as `england`, it measures only that map.

## What to judge by

Staying solvent takes strategy and never happens by itself. Careless building should lose money, and a well-chosen route should pay. What a map earns is not the measure, and the maps are not meant to be equal. No script stands in for a person's game, and nobody has played these rules yet.

Rivals are off, except in the last table for the large maps. Times stay normal and priority shipments are left out. Every line is tried by itself with the quickest engine on sale, and one layout of industries is tried on each map.

## Lines picked without thought

From every town to its nearest neighbor or its fifth nearest, one train with one car and no advice taken. For freight it is the nearest or fifth nearest town that buys something the first one sends. The figure is the share of lines that lose money in their third year, without interest.

| Map | First year | Riders, nearest | Riders, fifth nearest | Freight, nearest | Freight, fifth nearest |
| --- | ---: | ---: | ---: | ---: | ---: |
| Eastern USA | 1830 | 62% | 71% | 95% | 95% |
| Western USA | 1866 | 59% | 63% | 100% | 90% |
| England | 1828 | 7% | 13% | 97% | 99% |
| Central Europe | 1900 | 2% | 9% | 96% | 95% |
| Japan | 1872 | 41% | 45% | 97% | 97% |
| South Africa | 1870 | 92% | 91% | 94% | 94% |
| Australia | 1855 | 93% | 93% | 97% | 95% |
| South America | 1870 | 90% | 93% | 97% | 97% |
| India | 1856 | 20% | 14% | 95% | 96% |

One car of one freight between two towns almost never pays. Freight needs a good source, a load for the way back, or a line that already carries something else. In England, Central Europe and India nearly any two towns still make a paying passenger line.

## First lines between large towns

Every pair of the fourteen largest towns within 45 squares, built with the opening money. One train carries passengers, and a second mail if there is money for it. The gain is for one year, the average of the third and fourth, after the interest on the opening bond.

| Map | Lines that gained, of those built | Best line | Its track and stations | Its gain in a year | Middle line's gain |
| --- | --- | --- | ---: | ---: | ---: |
| Eastern USA | 27 of 28 | Washington to Pittsburgh | 759,000 | 88,000 | 35,000 |
| Western USA | 22 of 24 | St. Louis to Kansas City | 651,000 | 184,000 | 60,000 |
| England | 26 of 26 | Leeds to Sheffield | 334,000 | 66,000 | 42,000 |
| Central Europe | 20 of 20 | Vienna to Prague | 578,000 | 181,000 | 148,000 |
| Japan | 20 of 30 | Tokyo to Nagoya | 686,000 | 85,000 | 31,000 |
| South Africa | 0 of 27 | Potchefstroom to Kanye | 495,000 | −16,000 | −26,000 |
| Australia | 7 of 26 | Sydney to Goulburn | 349,000 | 38,000 | −26,000 |
| South America | 12 of 22 | Buenos Aires to Paraná | 626,000 | 53,000 | 6,000 |
| India | 25 of 25 | Calcutta to Patna | 595,000 | 137,000 | 84,000 |

Except in South Africa, the best line takes from three to twelve years to earn back what it cost. A player who waits for that before building the next one gives rivals that long, so there is a reason to borrow.

## First freight lines

From each farm, mine, harbor or works to the nearest place within 30 squares that buys what it sends, with one car and something to bring back if there is any. Money and gain as above.

| Map | Lines that gained, of those built | Best freight | Its track and stations | Its gain in a year |
| --- | --- | --- | ---: | ---: |
| Eastern USA | 5 of 43 | Grain | 245,000 | 49,000 |
| Western USA | 0 of 22 | Food | 187,000 | −29,000 |
| England | 5 of 78 | Hops | 356,000 | 46,000 |
| Central Europe | 3 of 72 | Grapes | 505,000 | 56,000 |
| Japan | 1 of 84 | Rice | 221,000 | 7,000 |
| South Africa | 5 of 30 | Timber | 179,000 | 26,000 |
| Australia | 4 of 48 | Merchandise | 215,000 | 7,000 |
| South America | 2 of 62 | Ore | 189,000 | 1,000 |
| India | 5 of 83 | Timber | 235,000 | 19,000 |

Most freight is something to add to a railway, not to start one with. The test takes only the nearest buyer, so a player who looks around can do better.

**South Africa in 1870 is the hardest start.** None of the passenger and mail lines gained. It has to begin with freight, and five such lines do gain. Australia and South America are hard too, but some of their large towns pay.

## How fast rivals take towns

Friendly rivals, while the player owns one line and does nothing else. The figures are the towns that all rivals serve together, in three games.

| Map | Towns at the start | After 5 years | After 10 years | After 20 years |
| --- | ---: | ---: | ---: | ---: |
| Eastern USA | 91 | 12, 14, 15 | 23, 21, 16 | 37, 42, 19 |
| Western USA | 68 | 12, 17, 12 | 20, 27, 18 | 39, 46, 28 |
| England | 106 | 11, 13, 11 | 23, 24, 22 | 51, 33, 44 |
| Central Europe | 109 | 16, 13, 14 | 23, 22, 23 | 34, 34, 36 |
| Japan | 102 | 10, 9, 9 | 17, 14, 17 | 23, 13, 15 |
| South Africa | 65 | 0, 0, 0 | 0, 0, 0 | 0, 5, 0 |
| Australia | 73 | 4, 4, 4 | 4, 4, 4 | 5, 5, 5 |
| South America | 90 | 5, 9, 7 | 12, 11, 11 | 10, 18, 17 |
| India | 109 | 16, 12, 16 | 23, 22, 26 | 41, 44, 44 |

Towns founded later are not in the first column, so rivals can serve more. A town that two of them fight over counts twice. Rivals pay the costs you pay, fight each other and buy each other up. In South Africa hardly any appears in the first twenty years, because no line between two towns there pays for its upkeep.

## One line on Iron Valley

Pine Ridge to Mill Creek from the center of each, one train for ten years. The gain is after upkeep and interest.

| Traffic | Engine | Cars | Riders or loads | Receipts | Gain |
| --- | --- | ---: | ---: | ---: | ---: |
| Passengers | American | 1 | 928 | 1,172,905 | 810,511 |
| Passengers | American | 2 | 929 | 1,064,871 | 697,317 |
| Passengers | American | 4 | 799 | 799,632 | 422,197 |
| Passengers | Ten-Wheeler | 1 | 914 | 1,629,183 | 1,266,955 |
| Passengers | Ten-Wheeler | 2 | 920 | 1,480,827 | 1,113,607 |
| Passengers | Ten-Wheeler | 4 | 897 | 1,267,740 | 890,305 |
| Timber | American | 1 | 31 | 1,173,253 | 810,818 |
| Timber | American | 2 | 29 | 1,060,042 | 692,530 |
| Timber | American | 4 | 28 | 1,003,472 | 626,203 |
| Timber | Ten-Wheeler | 1 | 32 | 1,310,154 | 947,842 |
| Timber | Ten-Wheeler | 2 | 32 | 1,274,542 | 907,239 |
| Timber | Ten-Wheeler | 4 | 32 | 1,234,473 | 857,120 |
| Mail | American | 1 | 31 | 884,581 | 522,187 |
| Mail | American | 2 | 28 | 721,265 | 353,711 |
| Mail | American | 4 | 25 | 517,812 | 140,377 |
| Mail | Ten-Wheeler | 1 | 26 | 1,142,147 | 779,919 |
| Mail | Ten-Wheeler | 2 | 28 | 1,105,468 | 738,248 |
| Mail | Ten-Wheeler | 4 | 32 | 1,011,998 | 634,563 |

**Speed pays and more cars do not.** One car already carries nearly all that the two towns send, so a longer train is only slower. The small maps stay easy: one train here gains more in a year than most first lines on a large map.

### Feeding a chain

The same line with 2,500,000 to start with, then lumber on to Kingsport, then furniture back to Pine Ridge, each with a two-car American. Loads delivered in ten years:

| Services | Timber | Lumber | Furniture | Gain |
| --- | ---: | ---: | ---: | ---: |
| Timber | 29 | 0 | 0 | 692,530 |
| Timber and lumber | 29 | 24 | 0 | 1,343,956 |
| All three | 28 | 25 | 19 | 2,081,848 |

Each step of the chain adds about as much as the one before, from the same timber.

## Earlier figures

Studies made under older prices and supply were removed on 2026-12-27, because none of their amounts still hold. They are in this file's history.

Last updated: 2026-12-27 by Claude
