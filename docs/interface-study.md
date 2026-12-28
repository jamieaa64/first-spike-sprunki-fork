# Interface study: fewer clicks

[Handbook](README.md) · Research and proposals of 2026-12-27. The five steps were built that day, and the screen has since been rearranged again. See the [screen](operations.md#the-screen) as it is now. Stations have their own [station study](station-study.md).

**Where the code is now.** This page was written before `src/App.vue` was split on 2026-12-28. Its file names and line numbers are those of the day it was written. The [walkthrough](walkthrough.md#how-the-interface-is-divided) says where each part went.

## Summary

The owner and a second player say there is a lot of clicking. Trains are the worst part. The measurements agree, and they show that **scrolling and finding your place** cost as much as the clicks.

**What we measured** (current behavior, a prepared railway of 14 trains and 10 stations, desktop window 1280 by 860):

- The train list starts 505 pixels below the bottom of the window. You scroll before you can pick a train.
- Picking a train jumps the page back up. The next train means scrolling down again. There is no next train button.
- Changing one car takes 4 clicks. The last button, **Change route**, is 550 pixels below the window.
- By keyboard, the seventh train is 53 presses of Tab from the top of the page. The next one is 22 more.
- With no two trains on the same route, replacing 14 engines takes 56 clicks.
- A single train cannot be copied. **Plan another train** starts a fresh plan.
- On a phone, 720 pixels high, the page is 4,592 pixels tall. The train panel starts at 1,567 and the list at 2,787.

**What the original did well.** A list of every train, with a picture of its cars, sat beside the map all the time (M 65). One click on a train opened one screen with everything about it (M 66 and 68). Changes on that screen took effect there, with no confirm step (M 73 to 81).

**Top five proposals**, ordered by work saved for the size of the job:

| Order | Proposal | Size | Main saving |
| --- | --- | --- | --- |
| 1 | Keep the train panel beside the map, with previous and next train | Small | Next train: 1 click or key, no scrolling |
| 2 | Buy another like this, and replace engines for all trains shown | Small | 14 engines: 56 clicks to 4 |
| 3 | A train strip beside the map with each train's cars drawn | Medium | Any train in 1 click, no scrolling |
| 4 | Change cars and stops right on the train | Medium to large | One car: 4 clicks to 2 |
| 5 | Click a train on the map from any panel, and choose among stacked trains | Small to medium | No trip through **Inspect map** |

None of these changes the economy, adds a time limit, stops the game with a window, or adds anything to the map.

## How to read this page

- **Current** means the game does it now.
- **Proposal** means it does not.
- A claim about the original is **verified** when it has a source and a place in it. It means the source says so. We did not run the DOS game.
- A **click** is a mouse click or a tap. Choosing from a drop-down counts as 2.
- A **scroll** is counted when the thing you need is outside the window.

Sources:

- **M** is the [1990 manual](https://openretro.org/file/0b731eb2df7236fb5e83b1fe81f6416cc81e914a/Manual%20%28en%29.pdf). Numbers are printed pages.
- **S** is the [IBM PC technical supplement](https://www.dosdays.co.uk/media/games/rails/RailroadTycoon-TechnicalSupplement.pdf).
- **R** is the [Rails remake](https://github.com/bluddy/rails/tree/6487ea2/src/rails_lib/ui) by one author. It is strong evidence, not proof.

## Part 1: the original

### Screens and moving between them

| Claim | Status |
| --- | --- |
| One main screen: a menu bar, the map, a small world window, cash and date, and the train list down the right side | Verified, M 23 to 28 |
| Four map views: Regional, Area, Local and Detail, on F1 to F4. A new view centers on the pointer | Verified, M 23 and S 10 |
| Building is done only on the Detail view | Verified, M 27 and 31 |
| Right click centers the map | Verified, S 9 and 10, M 15 |
| **Find City** takes the first letters of a name | Verified, S 12 |
| Reports and the Build menu are pull down menus. A menu opens with its first letter | Verified, M 13 and 23 to 26 |

### The train list

| Claim | Status |
| --- | --- |
| One line a train, oldest first: an engine, up to 8 cars, three letters for the next town, and a line for speed | Verified, M 65 |
| A car's shape and color show what it carries. Its shade shows whether it is at least half full | Verified, M 65 |
| The engine changes color while the train carries a priority shipment | Verified, M 86 |
| A click on a train's engine opens its report. So does a click on an engine on the map, in any view | Verified, M 68 |
| A right click on the line under a train holds it. A second one releases it | Verified, M 92 to 93 |
| Without a mouse, Tab moves to the list, arrows move down it, Return opens a train and H holds it | Verified, M 67 and S 10 |
| The list has pages of about 20 trains, turned by arrows or the mouse wheel | R only (`main_ui.ml`) |
| A click anywhere on a line opens the train | R only (`main_ui.ml`) |

### The train report

One screen for one train (M 66 to 67). It shows the number, the name or class and type, where the train is, the engine and its upkeep, the speed and next town, a picture of the cars, the cargo aboard, the priority order, up to four stops with the cars for each, the wait orders, and what the train earned this period and last.

| To do this | The player does this | Clicks, from the open report | Status |
| --- | --- | --- | --- |
| Change the cars at a stop | Click the stop's car line, pick a car from the menu. The menu closes after each car | 2 a car | Verified, M 75 and 78 |
| Take a car off | Click the car | 1 | Verified for the priority cars, M 78. R does the same for every stop |
| Repeat the present cars at a stop | Right click its car line | 1 | Verified, M 75 |
| Change or add a stop | Click the stop line. A route map opens. Click a station. Right click to leave | 3 | Verified, M 73 to 74 |
| Remove a stop | Click the stop, then **Remove Station**, then leave | 3 | The button is verified, M 73. The count follows R |
| Wait until full | Click between the stop number and its name | 1 | Verified, M 79 |
| Head for another stop now | Right click that stop | 1 | Verified, M 76 |
| Temporary stop anywhere (priority order) | Click the P line, click a station, leave. The train goes there once, then resumes | 3 | Verified, M 77 to 78 |
| Temporary cars (priority consist) | Click the P car line, pick cars. They last until the second station | 2 a car | Verified, M 78 |
| Change the train type | **Train type** menu, choose | 2 | Verified, M 70 |
| Replace the engine | **Engine** menu, **Replace Engine**, choose. It happens at once | 3 | Verified, M 71 |
| Retire the train | **Engine** menu, **Retire Train** | 2 | Verified, M 71 |
| Leave the report | **Exit** | 1 | Verified as a label, M 66 |

We found **no next train button or key** and **no change to several trains at once** in M, S or R. To reach the next train you leave the report and click the next line.

### Seeing what trains do without opening anything

- The list shows cars, loading, next town, speed and holding (M 65 and 93).
- Arrivals are announced in the small world window, with the cargo and pay. They can be set fast, slow or off (M 22 and 81).
- The **Train Income** report (F6) lists every train with its type, route, cars, average speed, name, upkeep and earnings, in pages (M 101 to 102). R also opens a train from it (`train_income_report.ml`). That part is unverified for the original.

### Stations, signals, track and news

| Task | How | Status |
| --- | --- | --- |
| See what waits at a station | Shipping reports sit on the Area and Local maps with no click at all | Verified, M 58 to 59 |
| Full station report | 1 click on the shipping report, or the I key | Verified, M 60 and S 10 |
| Upgrade a station | Put the box on it, **Build**, **Improve Station**, choose | Verified, M 62 |
| Build a signal tower | Put the box on track, **Build**, **Build Station**, **Signal Tower** | Verified, M 91 |
| Set a signal | Click the signal, click a direction, choose Normal, Hold or Proceed | Verified, M 91 to 92 |
| Buy a new train | F7, pick an engine, pick a shop if there are several, add cars one by one, then **No Thanks**. Its report opens | Verified, M 64 and S 10 |
| News | Small newspapers appear. Three kinds can each be turned off | Verified, M 22 |

Keys (verified, S 10): F1 to F4 map views, F5 income statement, F6 train income, F7 new train, F8 station, F9 broker, F10 survey, I information, S signal, C center, H hold, Tab to the train list, P priority row, 1 to 4 a stop.

### Later games, briefly

- **Railroad Tycoon Deluxe.** We found no detailed account of how its train screens differ. Unverified.
- **Railroad Tycoon II** ([its manual](https://archive.org/details/railroad-tycoon-2-platinum-manual), verified): a list beside the map shows each train's cars, the value aboard and its progress. Priority can be set from the list. One train screen holds the route map and the car list together, with a **clear** button and a three color wait light for each stop.
- **Railroad Tycoon 3**: cars can be chosen automatically ([Wikipedia](https://en.wikipedia.org/wiki/Railroad_Tycoon_3), [a review](https://www.insidemacgames.com/historical/reviews/view.php%3FID=608&Page=2.html)). A player can still set them by hand. This removes most consist work. We think it also removes a decision this game is about, so we do not propose it. That is our judgment.

## Part 2: our game, measured

### How it was measured

A railway on the Eastern USA map was built with the simulation: 10 stations, 14 trains, 1832, extra money, no rivals. The built game was driven in a muted browser at 1280 by 860 and 375 by 720, with the clock paused. Clicks and positions come from the page and from the source. Heights change a little with notices and with which train is shown. A player with more trains scrolls further in the list.

### Where things are

| On the page | Desktop, window 860 high | Phone, window 720 high |
| --- | --- | --- |
| Page height | 2,774 | 4,592 |
| Map | 343 | 554 |
| Side panel | 218 | 1,567 |
| Train list | 1,365 | 2,787 |

Numbers are pixels from the top of the page.

### Tasks

Ours are **current behavior**. The original's counts come from the table above and include opening and leaving a screen.

| Task | Our clicks | Our scrolls and changes of place | What you must remember | Original |
| --- | --- | --- | --- | --- |
| 1. Find the train with a cargo | 2 and typing | Scroll to the list. Page jumps back up | The cargo name | Look at the list, 1 click |
| 1. Open a train seen on the map | 1, plus **Inspect map** and about 3 presses of + when needed | None | That only Inspect mode opens trains | 1 |
| 2. Add or remove one car | 4 | List, then down to **Change route** | Which train and stop | 4 (add), 3 (remove) |
| 3. Add a car at every stop | 5 for 2 stops, 7 for 4 | Long scroll through the stops | Which stops are done | 6 for 2 stops, 10 for 4 |
| 4. Add a stop | 4 by clicking the map, 6 by the lists | Phone: up to the map and back | The town | 5 |
| 4. Remove a stop (3 or more stops) | 4 | Down to the stop | | 5 |
| 4. Swap two stops | 7. No reorder control, and cars stay with the position | Down the panel | Each stop's cars | 8 |
| 5. Change train type | 5 | List, then down to **Change route** | | 4 |
| 6. Same change to several identical trains | 3 plus the changes | Open their group in the list | | Not possible |
| 6. Add one car to 14 different trains | 56 | About 28 scrolls | Which are done | 56 |
| 7. Next train | 1 | Scroll down to the list again | The number you were on | 2 |
| 8. Replace one engine | 4 | 2 scrolls | | 5 |
| 8. Replace all 14 | 56, or 4 if all 14 are identical | About 28 scrolls | Which are done | 70 |
| 9. Buy a train like this, identical group | 3 | Open the group | | No copy found |
| 9. Buy a train like this, single train | 8 or more, built again by hand | **Buy** is 2,300 pixels down the page | The towns and cars | No copy found |
| 10. New line from a station, station and first train | 4 and drawing the line | **Build track** and **Buy** need scrolling. **Buy** sits under the shipment list | | Keys and menus, not counted |
| 11. See what waits, send a train | 4 by the station, 3 by the shipment list | 3 scrolls, or 1 | | See it with no click |
| 12. Upgrade a station and add a shop | 4 | List, then 1,200 pixels down the station page | | 4 a facility. No size upgrade found |
| 13. Build a signal tower | 3 | Map and panel | The square | 4 |
| 13. Set a signal | 3, or 4 from a station page | Signal buttons are down the panel | | 3 |
| 14. Why is a train stuck | 1 from the notice, or 3 by **Needs attention** | The notice is under the map, below the window | | Look at the list and signals |
| 15. Buy 10,000 rival shares | 2 | None | | F9 and menus |
| 15. Sell a bond | 2 | None | | F9 and menus |
| 15. Read the yearly report | 1 | The panel is very long, about 4,800 pixels to the end | | 2 |

### What the game already has, and why it may go unnoticed

| Already there (current) | Why it may be missed |
| --- | --- |
| A train list with search by town, cargo, engine, name or number, five sort orders and **Needs attention** | It is below the map and below several notices |
| Click a train or car on the map to open it | Works on Inspect, Markets, Books, Shares and Rivals. Not on Build, Trains or Signals. Trains are not drawn on the whole map of a large region |
| Stacked trains | Only the top one can be clicked. Three trains waited at Philadelphia and one could be picked |
| Orders for a whole group: add a train, change all routes, replace engines | Only trains with the very same stops, cars, waits and type form a group. It is closed until you open it |
| Cars removed by clicking them, added with **+** buttons | Only after **Edit route and cars**, and nothing changes until **Change route** |
| A stop added by clicking a station on the map | One line of small text says so |
| Incoming trains listed on a station's page | Only trains heading there now, at most 8 |
| Wait rules for each stop, and **Pause at next signal** | On the train's pages only |
| Keyboard: arrows on the map, M for sound | No train keys |

The search box and sort order are lost when you look at the station list and come back. That follows from the code.

Not there at all, although the original had them: a temporary stop, temporary cars, and heading for another stop at once.

## Part 3: proposals

All of this section is **proposed**. Every control below is a real button or list, so it works by keyboard, screen reader and touch. Nothing is added to the map and nothing stops the clock. Sizes are Small (a day or less of work), Medium (a few days) and Large. They are rough guesses.

### 1. Keep the train panel beside the map, with previous and next (Small)

On a wide screen the side panel stays in view and scrolls by itself. The train page gets two buttons at the top.

```
+---------------- map -----------------+  | < Prev   Train 7 of 14   Next > |
|                                      |  | Best Friend                     |
|                                      |  | [picture]                       |
|                                      |  | [Edit route and cars]           |
+--------------------------------------+  |   (this column scrolls alone)   |
```

- Keys: **[** and **]** for previous and next. They do nothing while you type.
- **Change route** stays at the bottom edge of the panel while editing.
- New count: next train 1 click or key, no scroll (was 1 click and a scroll, or 22 Tabs). Editing no longer moves the map out of sight.
- Touches: `src/App.vue` (the panel's buttons, its style, a key handler like the sound key, and `reveal`, which scrolls the page today).
- Risks: a column that scrolls inside a page can feel odd on a short laptop screen. Screen reader users need the new train announced. Phones gain only the two buttons.

### 2. Buy another like this, and orders for all trains shown (Small)

```
Train 7 page                 Train list after searching "best friend"
[Edit route and cars]        14 of 14 trains shown
[Buy another like this]      For these trains: [Replace engines with... v]
                             [Replace 14 · price]
```

- The first button uses what **Add a train** already does.
- The search already finds engines, so it picks which trains get new ones.
- New counts: copy a train 2 clicks (was 8 or more). Replace 14 engines 4 clicks and a search (was 56).
- Touches: `src/App.vue` (`another` and `replaceAll` exist), `src/screens/TrainList.vue`.
- Risks: a costly mistake with one click. Keep the total price on the button, and ask once above 5 trains.

### 3. A train strip beside the map (Medium)

The original's list, in our look. It sits at the top of the side column and shows about 8 trains, then scrolls.

```
| TRAINS 14            [all v]     |
| 1 > [eng][##]            WAS     |
| 2 ! [eng][##]            PHI     |
| 3 ! [eng][##]            PHI     |
| 4   [eng][# ]            HAR     |
|   (the panel for the pick below) |
```

- Each car is a small block in its cargo color. Full and empty differ by fill, not color alone.
- **>** marks the chosen train. **!** marks one that needs attention. A paused train says so.
- A click anywhere on a line opens it. Arrow keys move along the strip.
- A screen reader hears, for example, "Train 3, Philadelphia to New York, 1 coach full, held at Philadelphia".
- New count: any train in view in 1 click, no scroll (was 2 clicks and a scroll).
- On a phone it is a closed line, "Trains 14", that opens in place.
- The list under the map stays, for search, sorting and groups.
- Touches: a new small component, `src/App.vue`, `src/screens/roster.ts` (its troubles list).
- Risks: it takes height from the panel. The large maps allow any number of trains, so it must draw only what shows. Town names need short forms that do not collide.

### 4. Change cars and stops right on the train (Medium to large)

The train page shows the stops as they are, and each can be changed there. No **Edit** and no **Change route**.

```
Train 7 · Local v
1 Philadelphia v   [Coach x] [+]    Leave: at once v
2 Harrisburg   v   [Coach x] [+]    Leave: at once v
[+ Add a stop]
Changed. Takes effect from the next station.   [Undo]
```

- **+** opens a short row of cars this station can fill, plus **Any other car**.
- **Same as above** copies the cars of the stop before. It is the original's right click (M 75).
- If a change would throw away loads aboard, it says which and asks first.
- New counts: add or remove one car 2 clicks (was 4). A car at every stop: 3 for 2 stops, 5 for 4 (was 5 and 7). Type 3 (was 5). Add a stop 4 (was 6).
- Touches: `src/screens/RouteEditor.vue`, `src/App.vue`, and `src/sim/trains.ts`, which must tell the page what a change would lose.
- Risks: this is the biggest change. A slip now takes effect at once, so **Undo** matters. A half finished change can be refused, such as the same town twice in a row. Buying a new train keeps the present planner.

### 5. Click a train on the map from any panel (Small to medium)

- On the **Trains** and **Signals** panels a click on a train opens it, unless you are editing a route or choosing a signal on that very square. Building stays as it is.
- Where several trains share a spot, the side panel lists them: "3 trains here: № 2, № 3, № 11". No window opens.
- New count: 1 click (was 1 to 2, and only the top train).
- Touches: `src/map/map.ts` (`select`), `src/App.vue` (`mapClick`).
- Risks: a click meant for a station or track may hit a train. Stations and construction must win.

### Smaller proposals, after the five

| Proposal | Saving | Size |
| --- | --- | --- |
| **Copy these orders to...**: tick trains, apply once | 14 different trains: about 19 clicks instead of 56 | Medium |
| Put the **Dispatch a train** form above the shipment list, or fold that list | First train no longer 2,300 pixels down | Small |
| Put upgrades and shops near the top of a station page | Saves a scroll on task 12 | Small |
| Put **Show this signal** and the other notices where the window shows them, in the side column | Saves a scroll on task 14 | Small |
| Move a stop up or down, taking its cars with it | Swap: 1 click instead of 4 | Small |
| Keep the search and sort when you switch lists | Keeps your place | Small |
| The original's temporary stop, and **Go here now** on a stop (M 76 to 78) | New abilities, fewer route edits and undoing them | Medium |

### Suggested order of work

Each step can be published by itself.

**Current behavior:** all five steps were built on 2026-12-27. The strip shows six trains instead of eight, to leave room for the train's page. The smaller proposals are still proposals.

1. Previous and next train, their keys, and the panel that stays beside the map.
2. **Buy another like this**, and engine orders for all trains shown.
3. Click a train on the map from more panels, with the list for stacked trains.
4. The train strip.
5. Direct editing of cars and stops, with undo.
6. Copy orders to other trains.
7. The smaller items, then the temporary stop.

Steps 1 to 3 are small and remove much of the scrolling. Play after step 4 before building step 5.

## Questions for the owner

| Question | Our recommendation |
| --- | --- |
| Should a change to cars or stops take effect at once, as in the original? | Yes, with **Undo**. Ask only when loads would be lost |
| Should the train strip show on every panel, or only Trains and train pages? | Every panel on a wide screen, as the original's list did. Folded on a phone |
| What order should the strip use? | Train number, as in the original, with a mark for trouble |
| Are single letter or bracket keys welcome? | Yes: **[** and **]**. Add more only if asked. Some players need single keys turned off, so add that switch with them |
| Is the temporary stop worth building? | Yes, later. It is the original's own tool for priority shipments |
| Keep the list under the map once there is a strip? | Yes. It has search, sorting, money and groups |
| Is choosing cars automatically wanted, as in the third game? | No. It takes away a choice the game is about |

## What was not verified

- The DOS game was not run. Claims about it rest on the manual, the supplement and, where marked, the remake.
- How many trains fit on the original's list is from the remake only.
- That the original had no next train key and no bulk change means only that M, S and R show none.
- The differences in Deluxe, and how the third game lists and replaces trains, are not established.
- The original's counts were worked out from the sources, not played.
- Our counts were not timed with a real player. Some were worked out from the code and not clicked through: groups of identical trains, swapping stops, copying a single train, and totals for 14 trains.

Last updated: 2026-12-28 by Claude
