# Recognition study: would a player of the original know this game?

[Handbook](README.md) · Research and proposals of 2026-12-27. The owner had 1 to 5 built that day, and the large map is now the only [layout](operations.md#the-screen). The [operating guide](operations.md) tells how they work now. "Current behavior" below is from before. It follows the [interface study](interface-study.md) on clicking and the [station study](station-study.md).

## Summary

The owner asked what is missing for somebody who knows the original, given that ours should stay modern. The rules and most of the reports are there. What is missing is mostly **what you see while the trains run**:

1. The map gets about a third of the window. It was most of the original's screen.
2. Little on the screen says that a train arrived and what it earned.
3. The two years end almost in silence. The original made an occasion of it.
4. There is no list of what your railroad achieved, and no replay of its growth.
5. There is no map of all that is made and bought around you.

| Order | Proposal | Size |
| --- | --- | --- |
| 1 | Give the map the window | Medium |
| 2 | Arrival notices in the corner of the map | Small to medium |
| 3 | A two-year report that opens as a card | Small to medium |
| 4 | Achievements, then a replay of the railroad's history | Small, then medium |
| 5 | A resource map | Medium |
| 6 | More keys, right click to center, and Find city from anywhere | Small |
| 7 | Faces: presidents, job offers and the last scene | Medium, mostly drawing |

None changes the economy or the rules, and none stops the game with a window.

## How to read this page

Sources are those of the [interface study](interface-study.md#how-to-read-this-page): **M** is the 1990 manual by printed page, **S** the IBM PC supplement, **R** the Rails remake. **Verified** means that the source says so. We did not run the DOS game for this study. Its screen sizes were not measured.

Ours was looked at in the built game on 2026-12-27, on Eastern USA with 14 trains and 7 stations, and in the source.

## What a returning player already finds

| In the original | In ours |
| --- | --- |
| A list of trains with their cars, beside the map (M 65) | The train strip |
| A small world map with a box around the part on screen (M 27 to 28) | The overview in the corner, once zoomed in |
| Newspapers, with kinds that can be turned off (M 22) | The same, with four kinds |
| Shipping reports on the map, on a switch (M 24) | **Loads** |
| Income statement, balance sheet, train income, share prices, efficiency (M 24 to 25) | **Books** and the train list |
| Scenes for bridges and wrecks, which can be turned off (M 22) | Scenes for a first departure, bridges, new locomotives and milestones, which can be skipped |
| Heights shown for a survey (M 27) | Shown while laying track |
| Stockbroker, rate wars, priority shipments, named trains, retirement and a post at the end | All there |

## What is missing or weaker

### 1. The map is small

**Original, verified** (M 20 and 28): the map is the biggest part of the display. Around it are one line of menus and a narrow column with the world map, cash, date and trains.

**Current behavior, measured** with the page at its top:

| Window | Header height | Map starts at | Part of the window that shows map |
| --- | ---: | ---: | ---: |
| 1280 × 720 | 198 | 360 | 31% |
| 1440 × 900 | 213 | 358 | 39% |
| 1920 × 1080 | 213 | 358 | 27% |

A long railroad name takes three lines of the header. The map does not grow on a large screen, so half of a 1920 window is empty margin and header. Below the map, news and notices are off the screen in all three windows.

**Proposal.** One slim line at the top with name, date, cash, economy and share price. Lifetime freight and fares move to **Books**. The buttons above the map fit on one line. On a wide screen the map takes all the room left of the side column, down to the foot of the window. News and notices lie over the foot of the map, one at a time, and still last until answered. The lists stay below. Colors, lettering and art stay as they are. On a phone only the header changes.

### 2. No arrival notices

**Original, verified** (M 22, 27 and 81): each arrival shows in the corner where the world map is. It gives the train, the station, the time, the cargo and the money, and can be fast, slow or off. The train's cars turn empty, and cash goes up.

**Behavior before:** a sound, larger numbers in the header, and the sum rising over a train that is in sight close in. Nothing told of trains elsewhere, nor what they carried. A first version of this study overlooked the sum over the train.

**Proposal.** A small notice over the corner overview: *№ 4 at Boston. 2 Mail, 20 riders. $8,400.* Fast, slow or off. With many trains arrivals pile up, so it shows the best paid of those waiting and drops the rest. A click opens the train. No time of day, since the original's clock stood for months (M 150) and the owner wants no literal times.

### 3. The end of two years passes quietly

**Original, verified** (M 21 and 150): the game stops and shows reports on your railroad and the rivals. R (`fiscal_period_end.ml`) adds the change in share price, record earners, trains that earned nothing, old engines and what the stockholders think. That list is unverified for the original.

**Current behavior:** the **Books** button says *new report*, and the report is good once opened.

**Proposal.** A card that lasts until closed, while the game goes on: share price before and after, what the stockholders think, profit against the last period, the best train, trains that earned nothing, engines that are old. Each line leads to its page. **Differs from the original,** which stopped the game. The owner found such windows intrusive.

### 4. No achievements and no history

**Original, verified** (M 25, 104 and 105): **Accomplishments** lists the founding, new cities and record earnings by year. **History** replays the growth of your railroad and the rivals on the map, year by year.

**Current behavior:** the last twelve pieces of news. Older ones are gone. Neither list nor replay exists.

**Proposal.** First keep a short dated list in the railway: founding, first service to each city, first delivery of each cargo, records, wars won, bridges between east and west. It goes under **Books**. Then the replay. It needs the year each piece of track was laid, by you and by rivals, which is not kept today. The list must be kept from now on, since neither can be worked out later.

### 5. No resource map

**Original, verified** (M 83 to 84): on a switch, the scenery goes and letters mark what each place makes. A letter on a square marks what it buys.

**Current behavior:** **All freight** picks one cargo and marks who makes and buys it. There is no view of everything at once, which is what you want when you look for the next line to build.

**Proposal.** A **Resources** switch beside **Loads**. It dims the scenery and draws the icon of each cargo: plain for makes, in a frame for buys. Icons and not letters, because ours has more cargoes than letters that make sense.

### 6. Keys, the right button and finding a city

| Original (S 9 to 12) | Ours today | Proposal |
| --- | --- | --- |
| Right click centers the map | Nothing | The same |
| Find City, by its first letters | A list, only in **Build** | A search box over the map: city, station or train |
| F1 to F10 for views, reports, new train, station, broker, survey | Only M for sound, [ and ] for the next train or station, and arrows, + − 0 on the map | Letters: B build, T trains, S stations, G signals, K books, H shares, R resources, L loads, F find, space to pause |
| I for information, C to center | Enter on a square | C the same |

Browsers use F1, F3, F5 and others, so the original's own keys would misfire. A page that lists the keys, on **?**, and a switch that turns single keys off, which some players need.

### 7. Faces and the last scene

**Original, verified** (M 32, 107 to 108): rival presidents are real people with their own characters. Offers of other jobs arrive during play and tell how you are doing. The last scene shows you in your new post, and the five best presidents enter a hall of fame.

**Current behavior:** rival presidents have invented names and no picture. The post at the end is a line of text. There are no offers and no list of best scores.

**Proposal.** Job offers as newspaper stories, since the posts exist. A hall of fame with the best five retirements, each with a name typed in, kept in this browser and shared by all who play in it. The owner agreed to this on 2026-12-27, for later. One shared between computers would need accounts or a server, and is not planned. Then our own drawings: one for each post, and a portrait for each invented president. No likeness of a real person.

## Smaller differences

- **Words.** The original's menus were Game, Displays, Reports, Build and Actions (M 20 to 27). Ours are panels named for what they hold. We think ours are clearer and would keep them.
- **Speeds.** Frozen, slow, moderate, fast and turbo (M 21) are Pause, 1×, 2× and 5×. Clear as they are.
- **Repeat message** (M 23) is covered by the news list.
- **Four fixed views** (M 23) are one smooth zoom. Better as it is.
- **Map** opens on the whole region. After loading, it could return to where the player was.
- **Setting up.** The new game choices are both in the menu and in the footer. The footer row could go, which leaves less at the foot of the page.

## Order of work

1. The slim header and the large map. It changes the first impression most, and gives 2 and 3 their place.
2. Arrival notices.
3. The two-year card.
4. The achievements list. Early, because it records only from the day it is built.
5. Right click, search and keys.
6. The resource map.
7. History replay, job offers, best scores, then the drawings.

## What was not verified

- What players remember best. Two searches found praise of the game but no useful account of its screens. The [Digital Antiquarian's history](https://www.filfre.net/?p=2743) says that it grew from a model railroad that one watched run, which fits the order above but does not prove it.
- How large the original's map was on screen, and how long its notices stayed.
- The order of the pages at the end of two years.
- Whether a large map draws fast enough on an old computer. It must be measured when built.

Last updated: 2026-12-28 by Claude
