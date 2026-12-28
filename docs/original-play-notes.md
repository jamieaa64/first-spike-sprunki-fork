# Notes from playing the original

What was seen in the real 1990 game, so that rules can be checked against it and not only against the Rails remake (R). The figures are observations of the original, not current behavior here. Nothing of its art, text or code is used.

**How.** Version 455.00 of the DOS game, in a browser emulator on [RetroGames.cz](https://retrogames.cz/play_1136-DOS.php), with the keyboard. It runs in a separate headless Chrome with the sound muted. A script sends keys and takes pictures of the screen. The game asks for the name of a locomotive, which the manual gives.

**Which source counts more.** The game itself, then its manual and player's card, then R. See [research](research.md).

## December 27, 2026: Western USA, 1866

Easiest level, no collisions, complex economy, friendly rivals. The game offers the *basic* economy unless you change it.

- **Towns are scattered blocks.** Each game deals them anew around fixed places. The finished world map shows one color for each square, which gave 578 village squares, 182 city squares and 12 harbors. R's city list has 100 places, so a town averages about eight blocks, two of them city blocks.
- **A famous city can start as a hamlet.** In this game Chicago had two or three village blocks and a harbor. Gary, nine squares away by our count, had several city blocks.
- **A village buys neither passengers, mail nor goods.** The report of a depot at Chicago listed as supply 1 carload of passengers and 6 of manufactured goods a year, and as demand grain and coal, which the harbor takes. This agrees with R's rule that a station must want 64 of a cargo, where a village wants 16 of passengers, 8 of mail and 16 of goods.
- **A station states far more than arrives.** A depot at St. Louis, with two city blocks and a village in reach, stated 3 carloads of mail and 4 of passengers a year. A train that called about twice a year found a quarter of a carload of mail and three eighths of one of passengers each time, so about 0.5 and 0.8 a year. R and ours give 0.65 and 0.95 for the same blocks. After five years without a train under 2 carloads waited. The harbor's stated 6 against our 1.6 is a gap of the same kind, so the stated figures and the card are no reason to raise supply. These are readings from one depot, judged from pictures of part-filled cars.
- **A town shows its blocks.** The local display at St. Louis draws a village square with two small houses and fills a city square with buildings, so the two can be told apart at a glance. Ours follows that in our own drawing.
- **St. Louis bought** mail, passengers, food and paper, but not manufactured goods, which villages want.
- **Pace.** An American with one mail and two passenger cars ran nine squares, two of them diagonal, with two bends and a slope of 1.5%. A round trip took nearly six months with the stops, so about 38 squares a year. The game gave its speed as 19 mph. It stood about a month at the station watched. In ours the same engine and cars made 3 round trips a year on a line of nine squares, about 59 squares a year, against about 2.1 trips here. Since our trains stand longer at stops they make 2.2, about 43 squares. The two lines are not alike in slopes and bends.
- **Pay.** That train brought in $11,000 in a year, from first loads of $5,000 and later ones of $2,000.
- **How many places can buy.** By R's amounts, and with each station put where it reaches most, about 80 to 90 places on that map could buy passengers, 55 to 60 mail, and 46 to 50 food. Passenger buyers were 10 to 14 squares from the next one, in the middle case. This is worked out from the map and not read on screen.
- Prices: signal tower $25,000, depot $50,000, station $100,000, terminal $200,000.

### How towns grow

A second game on the same map, from February 1866 to April 1876, with one line between two depots five squares apart and one train. Squares were counted by color on the world map, seven to eleven months apart.

| Date | Village squares | City squares |
| --- | --- | --- |
| February 1866 | 622 | 171 |
| August 1869 | 623 | 176 |
| December 1872 | 643 | 177 |
| April 1876 | 665 | 193 |

- **The company lost money.** Cash stood at $648,000 after building and $546,000 in April 1876. The train earned $225,000 in all, $28,000 of it in its last year.
- **Growth is slow.** The map gained 65 squares in ten years, almost none in the first four and about ten a year after that. 96 squares were new, 27 villages became cities, and 31 squares vanished, 11 of them under track or the cursor.
- **It happens beside towns.** 86 of the 96 new squares touched a town, and none was farther than eight squares from one.
- **Towns nobody serves** gained 0.6 squares each in an area of 7 × 7, from an average of 9.7. One of the two served towns gained four and the other none. Two depots are too few to say whether service makes a town grow. R's code says that a station with traffic is tried first.

### Five cities in ten years

A third game on the same map and settings, from January 1866 to May 1876. The line ran from La Crosse to Milwaukee, Green Bay, Wausau and Chicago, with four trains. All money came from mail and passengers.

| Date | Cash | Cities | Trains |
| --- | ---: | ---: | ---: |
| January 1866 | $1,000,000 | 0 | 0 |
| February 1866 | $499,000 | 2 | 1 |
| July 1867 | $137,000 | 4 | 3 |
| November 1868 | $47,000 | 5 | 4 |
| April 1870 | $130,000 | 5 | 4 |
| July 1872 | $500,000 | 5 | 4 |
| May 1876 | $880,000 | 5 | 4 |

- **A good first line paid at once.** La Crosse and Milwaukee, about 15 squares apart and with four and five city squares in reach, brought in $129,000 in ten months. The first two years brought in $410,000 and cost about $80,000 to run.
- **Growing used up the money.** Cash was short once: Chicago needed about $290,000 with $217,000 in hand, and saving took eight months. No bond was sold beyond the opening one.
- **Income did not grow with the railroad.** Two-year receipts were $410,000, $330,000, $380,000, $440,000 and $280,000. All trains started at one station and shared what waited there, which may explain part of it.
- **Upkeep crept up.** Trains cost $6,000 in the first two years and $34,000 in the last two.
- **Chicago was poor again,** with six village squares and one city square in reach. Its train earned $5,000 to $22,000 in two years.
- **Adding cars cost nothing.** An engine cost $30,000 with any cars.
- **Rivals.** Three had appeared by the end of 1867. One was gone by 1872 and another had taken its place. A rate war was declared in Wausau in July 1867, although the rivals were friendly. Their track came near.
- **Bridges.** One river square can be crossed straight or at 45 degrees. Where the next square was river too, the game refused with "Bridge too long!".

This is one game, on the easiest level, with good times for much of it.

## December 26, 2026: Eastern USA, 1830

Easiest level, no collisions, basic economy, friendly rivals, played for about three years.

| Seen | Figure |
| --- | --- |
| Opening cash | $1,000,000 |
| Bridges | Wooden trestle $50,000, stone $400,000 |
| Tunnel of 8 miles | $160,000 |
| Grasshopper | $10,000, 20 mph, 500 hp |
| First six pieces of track, with land | $92,000 |
| First station | $200,000, probably with an engine shop. The second, of the same size, cost $100,000 |
| 4 passengers over 22 miles at 12 mph | $7,000 |
| 1 sack of mail over the same trip | $0 |
| Upkeep of a train | $4,000 with two cars, $5,000 with three, $9,000 with six, rising with age |
| Two years' costs | Interest $40,000, trains $6,000, track $12,000, stations $8,000 |
| Priority bonus | $172,000, falling to $29,000 with time |

- **Rated speed** of the Grasshopper on a grade of 0, 2 and 3%: 20, 13 and 10 mph with one car, 15, 10 and 8 with two, 12, 8 and 7 with three. Trains with light or empty cars went faster than rated. Speed is shown in steps of 5 mph, and a train took time to gather it after a station.
- **Grades.** Building stopped to warn at 1.50, 1.75 and 2.25%, up or down. The steepest also offered a tunnel. Survey prints a height on each square.
- **Meeting on single track.** The coal train waited, with the words "waiting at siding", while the passenger train passed. No siding was drawn.
- **Cost of cars.** Cash fell by $20,000 for a $10,000 engine and two cars. In the longer game of December 27 cars cost nothing, as the owner remembers.

## Not seen yet

How fast rivals grow, reports from a mine, mill or harbor over time, whether more frequent trains collect more, trips with other engines and distances, and long trains on a climb.

Last updated: 2026-12-27 by Claude
