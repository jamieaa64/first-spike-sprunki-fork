# Balance study

[Handbook](README.md)

**Current policy, 2026-12-27.** Success is not measured by the money a script makes. The game is judged by how well it agrees with what was seen in the [original](original-play-notes.md) and with its manual.

**Everything below is history.** It was measured on 2026-12-27 under rules that have since changed, and it is not being refreshed.

[The script](../scripts/balance.mjs) printed every table from [lines picked without thought](#lines-picked-without-thought) on. Amounts are in the money of each map.

In those tables rivals were off, except in the last one for the large maps. Times stayed normal and priority shipments were left out. Every line was tried by itself with the quickest engine on sale, and one layout of industries was tried on each map.

## Three ways to play

This included the stockholders, the rivals, bonds and the decision to expand. The tables further down did not.

A script played 30 simulated years, twice on each of four maps in each of three styles. **Stops at 3** builds three stations and then nothing more. **Steady** adds a station every two and a half years when it can pay. **Bold** builds whenever it can and sells up to five bonds to do it.

**Method.** Rivals are friendly and times change as usual. The first line starts from Chicago, Leeds, Philadelphia or Pine Ridge. Every other month the script looks for the next town: one with no station of its own or of a rival, of size three or more, 6 to 30 squares from one of its stations, preferring two large towns close together. It builds when it has the price of the track and 90,000 over. Each new line gets one train of mail and passengers with the quickest engine it can pay for. It never carries freight, adds or replaces a train, enlarges a station or repays a bond. The script is not kept in the repository.

Each cell gives stations, cash, share price, the stockholders' anger (**a**, dismissal at 5) and bonds owed (**b**). Cash below zero is an overdraft. The last reading of a game that survived is at year 28.

| Map, style, game | Year 4 | Year 12 | Year 20 | Last reading | Ending |
| --- | --- | --- | --- | --- | --- |
| Western USA, stops at 3, 1 | 3, 650,000, $18, a0, b1 | 3, 1,282,000, $26, a0, b1 | 3, 1,718,000, $27, a2, b1 | year 28: 3, 1,973,000, $29, a4, b1 | In office |
| Western USA, stops at 3, 2 | 3, 622,000, $17, a0, b1 | 3, 1,287,000, $25, a0, b1 | 3, 1,981,000, $32, a0, b1 | year 30: 3, 2,220,000, $31, a5, b1 | Dismissed |
| Western USA, steady, 1 | 4, 385,000, $20, a0, b1 | 7, 304,000, $33, a0, b1 | 10, 816,000, $53, a0, b1 | year 28: 12, 1,538,000, $78, a0, b1 | In office |
| Western USA, steady, 2 | 4, 357,000, $19, a0, b1 | 7, 656,000, $38, a0, b1 | 10, 1,117,000, $68, a0, b1 | year 28: 14, 1,350,000, $85, a0, b1 | In office |
| Western USA, bold, 1 | 10, 244,000, $28, a0, b5 | 14, −8,000, $49, a0, b5 | 17, 387,000, $77, a0, b5 | year 28: 25, 1,099,000, $66, a0, b5 | In office |
| Western USA, bold, 2 | 10, 293,000, $30, a0, b5 | 13, 545,000, $55, a0, b5 | 20, 349,000, $50, a0, b5 | year 28: 25, 123,000, $51, a1, b5 | In office |
| England, stops at 3, 1 | 3, 873,000, $15, a0, b1 | 3, 1,167,000, $17, a0, b1 | 3, 1,519,000, $22, a0, b1 | year 28: 3, 1,656,000, $21, a3, b1 | In office |
| England, stops at 3, 2 | 3, 808,000, $13, a0, b1 | 3, 1,229,000, $18, a0, b1 | 3, 1,701,000, $24, a0, b1 | year 28: 3, 1,937,000, $25, a3, b1 | In office |
| England, steady, 1 | 4, 713,000, $18, a0, b1 | 7, 919,000, $31, a0, b1 | 10, 1,653,000, $54, a0, b1 | year 28: 11, 2,697,000, $66, a0, b1 | In office |
| England, steady, 2 | 4, 644,000, $15, a0, b1 | 4, 1,374,000, $23, a0, b1 | 4, 1,978,000, $31, a0, b1 | year 28: 5, 2,619,000, $48, a0, b1 | In office |
| England, bold, 1 | 18, 339,000, $54, a0, b5 | 26, 2,408,000, $62, a0, b5 | 26, 7,869,000, $93, a0, b5 | year 28: 29, 9,879,000, $51, a1, b5 | In office |
| England, bold, 2 | 15, 176,000, $35, a0, b4 | 27, 170,000, $97, a0, b5 | 43, 127,000, $82, a0, b5 | year 28: 54, 6,521,000, $83, a0, b5 | In office |
| Eastern USA, stops at 3, 1 | 3, 551,000, $14, a0, b1 | 3, 1,126,000, $21, a0, b1 | 3, 1,578,000, $25, a0, b1 | year 28: 3, 1,745,000, $25, a3, b1 | In office |
| Eastern USA, stops at 3, 2 | 3, 576,000, $15, a0, b1 | 3, 1,174,000, $20, a0, b1 | 3, 1,359,000, $21, a3, b1 | year 28: 3, 1,508,000, $23, a4, b1 | In office |
| Eastern USA, steady, 1 | 4, 349,000, $16, a0, b1 | 7, 411,000, $29, a0, b1 | 10, 550,000, $40, a0, b1 | year 28: 12, 1,325,000, $68, a0, b1 | In office |
| Eastern USA, steady, 2 | 4, 362,000, $16, a0, b1 | 7, 811,000, $38, a0, b1 | 10, 1,593,000, $56, a0, b1 | year 28: 14, 1,629,000, $74, a0, b1 | In office |
| Eastern USA, bold, 1 | 10, 120,000, $18, a0, b5 | 14, 76,000, $40, a0, b5 | 18, 32,000, $55, a0, b5 | year 28: 23, −19,000, $78, a0, b5 | In office |
| Eastern USA, bold, 2 | 10, 43,000, $15, a0, b5 | 14, −23,000, $44, a0, b5 | 15, 134,000, $40, a3, b5 | year 28: 17, 278,000, $57, a1, b5 | In office |
| Iron Valley, stops at 3, 1 | 3, 1,748,000, $35, a0, b1 | 3, 3,162,000, $49, a0, b1 | 3, 4,358,000, $61, a0, b1 | year 28: 3, 5,727,000, $75, a0, b1 | In office |
| Iron Valley, stops at 3, 2 | 3, 1,799,000, $46, a0, b1 | 3, 3,780,000, $62, a0, b1 | 3, 5,158,000, $71, a0, b1 | year 28: 3, 6,686,000, $85, a0, b1 | In office |
| Iron Valley, steady, 1 | 4, 1,472,000, $40, a0, b1 | 5, 2,707,000, $58, a0, b1 | 5, 5,032,000, $80, a0, b1 | year 28: 5, 6,664,000, $91, a2, b1 | In office |
| Iron Valley, steady, 2 | 4, 1,525,000, $52, a0, b1 | 5, 3,387,000, $66, a0, b1 | 5, 7,241,000, $56, a0, b1 | year 28: 5, 9,924,000, $64, a1, b1 | In office |
| Iron Valley, bold, 1 | 4, 1,522,000, $36, a0, b2 | 5, 2,954,000, $55, a0, b2 | 5, 4,495,000, $72, a0, b2 | year 28: 5, 8,203,000, $64, a0, b2 | In office |
| Iron Valley, bold, 2 | 5, 1,999,000, $67, a0, b2 | 5, 3,710,000, $65, a0, b2 | 5, 5,202,000, $77, a0, b2 | year 28: 5, 7,015,000, $100, a0, b2 | In office |

| Style | Games ending in dismissal, of 8 |
| --- | ---: |
| Stops at 3 | 1 |
| Steady | 0 |
| Bold | 0 |

- **The game became somewhat easier** when stations began to take in the squares in their area.
- **Standing still is seldom punished within 30 years.** Stopping at three cities led to dismissal in only 1 of these 8 games, on Western USA. Five of the other seven had been warned at the last reading.
- **Money that piles up still pleases them.** The price counts what the railroad owns, cash included. Both games that stopped at three stations on Iron Valley had content stockholders, with over 5,000,000 in hand.
- **Steady growth and borrowing hard kept the job** in every game. Several bold games ran short of cash for years, and most owed five bonds.
- **Iron Valley has only five towns,** so no railway there can go on adding stations.

**What this does not show.** The scripted player is not a person. It chooses towns by a simple rule and never improves the lines it has. Each style has only two games on each map, so a difference of one game means little. Nobody has played these rules yet.

## Lines picked without thought

From every town to its nearest neighbor or its fifth nearest, one train with one car and no advice taken. For freight it is the nearest or fifth nearest town that buys something the first one sends. The figure is the share of lines that lose money in their third year, without interest.

| Map | First year | Riders, nearest | Riders, fifth nearest | Freight, nearest | Freight, fifth nearest |
| --- | ---: | ---: | ---: | ---: | ---: |
| Eastern USA | 1830 | 62% | 71% | 95% | 97% |
| Western USA | 1866 | 66% | 68% | 100% | 93% |
| England | 1828 | 9% | 14% | 97% | 99% |
| Central Europe | 1900 | 5% | 13% | 96% | 96% |
| Japan | 1872 | 45% | 52% | 99% | 97% |
| South Africa | 1886 | 79% | 85% | 93% | 96% |
| Australia | 1855 | 95% | 93% | 97% | 95% |
| South America | 1870 | 97% | 97% | 97% | 97% |
| India | 1856 | 24% | 18% | 95% | 95% |

One car of one freight between two towns almost never pays. Freight needs a good source, a load for the way back, or a line that already carries something else. In England, Central Europe and India most pairs of near towns still make a paying passenger line.

## First lines between large towns

Every pair of the fourteen largest towns within 45 squares, built with the opening money. One train carries passengers, and a second mail if there is money for it. The gain is for one year, the average of the third and fourth, after the interest on the opening bond.

| Map | Lines that gained, of those built | Best line | Its track and stations | Its gain in a year | Middle line's gain |
| --- | --- | --- | ---: | ---: | ---: |
| Eastern USA | 25 of 28 | New York to Albany | 739,000 | 90,000 | 22,000 |
| Western USA | 18 of 24 | St. Louis to Kansas City | 632,000 | 138,000 | 30,000 |
| England | 25 of 26 | Leeds to Sheffield | 358,000 | 66,000 | 33,000 |
| Central Europe | 20 of 20 | Paris to Lyon | 881,000 | 169,000 | 121,000 |
| Japan | 20 of 30 | Tokyo to Nagoya | 704,000 | 85,000 | 28,000 |
| South Africa | 3 of 29 | Kimberley to Klerksdorp | 594,000 | 15,000 | −23,000 |
| Australia | 7 of 26 | Sydney to Goulburn | 336,000 | 36,000 | −26,000 |
| South America | 10 of 22 | Buenos Aires to Paraná | 599,000 | 53,000 | −3,000 |
| India | 23 of 25 | Jaipur to Amritsar | 541,000 | 105,000 | 61,000 |

On seven maps the best line takes about 5 to 9 years to earn back what it cost. In South America it takes about 11, and in South Africa about 40. A player who waits for that before building the next one gives rivals that long, so there is a reason to borrow.

## First freight lines

From each farm, mine, harbor or works to the nearest place within 30 squares that buys what it sends, with one car and something to bring back if there is any. Money and gain as above.

| Map | Lines that gained, of those built | Best freight | Its track and stations | Its gain in a year |
| --- | --- | --- | ---: | ---: |
| Eastern USA | 5 of 43 | Grain | 257,000 | 49,000 |
| Western USA | 0 of 19 | Lumber | 317,000 | −30,000 |
| England | 5 of 78 | Hops | 348,000 | 46,000 |
| Central Europe | 3 of 72 | Grapes | 499,000 | 56,000 |
| Japan | 1 of 79 | Rice | 209,000 | 7,000 |
| South Africa | 5 of 44 | Grain | 203,000 | 34,000 |
| Australia | 4 of 48 | Merchandise | 209,000 | 7,000 |
| South America | 2 of 60 | Ore | 186,000 | 1,000 |
| India | 5 of 83 | Timber | 240,000 | 19,000 |

Most freight is something to add to a railway, not to start one with. The test takes only the nearest buyer, so a player who looks around can do better.

**South Africa is still a hard start.** It has the fewest lines between large towns that gain, 3 of 29, though careless lines lose more often in Australia and South America. It opens in 1886 because 1870 is harder still: with the script set to that year, none of 27 such lines gained, only 5 freight lines did, and no rival appeared in twenty years.

## How fast rivals take towns

Friendly rivals, while the player owns one line and does nothing else. The figures are the towns that all rivals serve together, in three games.

| Map | Towns at the start | After 5 years | After 10 years | After 20 years |
| --- | ---: | ---: | ---: | ---: |
| Eastern USA | 91 | 6, 8, 9 | 7, 10, 12 | 15, 8, 12 |
| Western USA | 68 | 9, 9, 9 | 14, 16, 13 | 25, 26, 19 |
| England | 106 | 6, 10, 7 | 14, 12, 9 | 17, 29, 21 |
| Central Europe | 109 | 9, 13, 7 | 15, 20, 13 | 26, 29, 14 |
| Japan | 102 | 11, 8, 3 | 14, 10, 3 | 9, 11, 4 |
| South Africa | 85 | 0, 0, 2 | 4, 0, 4 | 9, 8, 2 |
| Australia | 73 | 2, 3, 0 | 3, 3, 0 | 3, 0, 3 |
| South America | 90 | 3, 4, 5 | 6, 8, 3 | 9, 8, 7 |
| India | 109 | 9, 7, 7 | 13, 11, 13 | 26, 17, 19 |

Towns founded later are not in the first column. A town that two rivals fight over counts twice. Rivals pay the costs you pay, fight each other and buy each other up, and their stockholders close them, so a count can fall. They now open and build less often than they did. In Australia they hardly spread.

## One line on Iron Valley

Pine Ridge to Mill Creek from the center of each, one train for ten years. The gain is after upkeep and interest.

| Traffic | Engine | Cars | Riders or loads | Receipts | Gain |
| --- | --- | ---: | ---: | ---: | ---: |
| Passengers | American | 1 | 572 | 719,807 | 357,413 |
| Passengers | American | 2 | 543 | 627,085 | 259,531 |
| Passengers | American | 4 | 461 | 464,129 | 86,694 |
| Passengers | Ten-Wheeler | 1 | 523 | 945,920 | 583,692 |
| Passengers | Ten-Wheeler | 2 | 549 | 885,098 | 517,878 |
| Passengers | Ten-Wheeler | 4 | 534 | 757,016 | 379,581 |
| Timber | American | 1 | 16 | 619,361 | 256,260 |
| Timber | American | 2 | 16 | 607,651 | 239,555 |
| Timber | American | 4 | 16 | 560,203 | 181,977 |
| Timber | Ten-Wheeler | 1 | 16 | 673,483 | 310,128 |
| Timber | Ten-Wheeler | 2 | 16 | 655,178 | 286,834 |
| Timber | Ten-Wheeler | 4 | 16 | 634,579 | 256,058 |
| Mail | American | 1 | 17 | 478,729 | 116,335 |
| Mail | American | 2 | 15 | 384,027 | 16,473 |
| Mail | American | 4 | 15 | 310,508 | −66,927 |
| Mail | Ten-Wheeler | 1 | 18 | 767,418 | 405,190 |
| Mail | Ten-Wheeler | 2 | 18 | 676,361 | 309,141 |
| Mail | Ten-Wheeler | 4 | 16 | 523,703 | 146,268 |

**Speed pays and more cars do not.** One car already carries nearly all that the two towns send, so a longer train is only slower. The best one-car line here gains about 58,000 a year, more than the middle line of every large map but Central Europe and India. A mail train of four cars behind the American loses money.

### Feeding a chain

The same line with 2,500,000 to start with, then lumber on to Kingsport, then furniture back to Pine Ridge, each with a two-car American. Loads delivered in ten years:

| Services | Timber | Lumber | Furniture | Gain |
| --- | ---: | ---: | ---: | ---: |
| Timber | 16 | 0 | 0 | 239,555 |
| Timber and lumber | 16 | 16 | 0 | 595,459 |
| All three | 16 | 16 | 15 | 1,182,880 |

Each step of the chain adds more than the one before, from the same timber.

## Earlier figures

Studies made under older prices and supply were removed on 2026-12-27, because none of their amounts still hold. They are in this file's history.

Last updated: 2026-12-27 by Claude
