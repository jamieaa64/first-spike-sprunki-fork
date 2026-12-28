# Station study: what a station tells you

[Handbook](README.md) · Research and proposals of 2026-12-27. All five proposals were built that day, and the screen has since been rearranged. See the [screen](operations.md#the-screen) as it is now. A companion to the [interface study](interface-study.md), which covers trains.

**Where the code is now.** This page was written before `src/App.vue` was split on 2026-12-28. Its file names and line numbers are those of the day it was written. The [walkthrough](walkthrough.md#how-the-interface-is-divided) says where each part went.

## Summary

The original put a small box beside every station on the map. It showed what waited there as pictures of cars, what the station bought, and its rate. You could compare your whole railway without opening anything.

We have most of the facts, but they are spread out and far down the page.

**What we measured** (current behavior, a prepared railway of 11 stations and 16 trains, desktop window 1280 by 860):

- On New York's page, **Buys** starts 1,002 pixels below the top of the window and **Upgrade** 1,249. Both need a scroll.
- In our test game every workshop and sawmill on Eastern USA (29 and 37) stood in the middle of a town. Each is drawn behind the town marker, which hides most of it. It gets no colored square and no name at any zoom. This is very likely why workshops are hard to find.
- Before you build a station, you are told what it would supply and which industries it reaches. You are **never told what it would buy**.
- You cannot sort stations by one cargo, or see from the list which ones are wasting goods.
- A station page lists only trains now heading there. New York's page showed 4 trains. The station list said 8 call.

**Proposals**, ordered by work saved for the size of the job:

| Order | Proposal | Size | Main saving |
| --- | --- | --- | --- |
| 1 | Say what a station buys and makes, before you build and at the top of its page | Small | No paying to find out. No scroll to see Buys |
| 2 | Show the works inside towns, and name the nearest towns for the next step | Small to medium | A chain such as timber to furniture takes 1 click a step |
| 3 | Station list: sort by one cargo, show waste, keep your sort | Small | Finding waste: up to 12 clicks to 1 |
| 4 | Station page: next and previous, every calling train, rate war score | Small | Next station: no scrolling |
| 5 | A switch that draws waiting loads beside stations on the map | Medium | The whole railway at a glance, with no words |

None of these changes the economy, adds a time limit, stops the game with a window, or puts text on the map.

## How to read this page

- **Current** means the game does it now. **Proposal** means it does not.
- A claim about the original is **verified** when it has a source and a place in it. It means the source says so. We did not run the DOS game.
- A **click** is a mouse click or a tap. Choosing from a drop-down counts as 2. A **scroll** is counted when the thing you need is outside the window.

Sources:

- **M** is the [1990 manual](https://openretro.org/file/0b731eb2df7236fb5e83b1fe81f6416cc81e914a/Manual%20%28en%29.pdf). Numbers are printed pages.
- **S** is the [IBM PC technical supplement](https://www.dosdays.co.uk/media/games/rails/RailroadTycoon-TechnicalSupplement.pdf).
- **R** is the [Rails remake](https://github.com/bluddy/rails/tree/6487ea2/src/rails_lib/ui) by one author. It is strong evidence, not proof.
- **RT2** is the [Railroad Tycoon II Platinum manual](https://archive.org/details/railroad-tycoon-2-platinum-manual).

## Part 1: the original

### The box on the map (the Shipping Report)

| Claim | Status |
| --- | --- |
| A box joined to the station by a line, with the first three letters of its name | Verified, M 58 and 59 |
| Cars drawn in columns show what waits, roughly how many of each. No more than 4 cars in a column | Verified, M 59 |
| A short line in a column means the station buys that cargo | Verified, M 59 |
| The border color shows the rate: normal, half in a rate war, or double | Verified, M 59 |
| Double rates last from opening to the end of the fiscal period, and for one period after winning a rate war | Verified, M 59 |
| Letters mark a priority shipment waiting or wanted | Verified, M 59, 85 and 86 |
| The bottom of the box fills as deliveries here earn money, and empties each fiscal period | Verified, M 59 and 60 |
| Shown on the Area and Local views. Not on Detail. A menu switch turns the boxes off | Verified, M 23, 39 and 58 |

The Regional view is not named as showing boxes. That it shows none is unverified.

### The station screen (the Station Report)

| Claim | Status |
| --- | --- |
| Left side, **Waiting for pickup**: each cargo with car pictures and numbers. It can show more than the box's 4 | Verified, M 60 |
| Right side, **Will pay for**: what the station buys. A city can say all cargos | Verified, M 60 |
| Below: a picture of the station, its name, size, year built, and the engine shop if it has one | Verified, M 60 |
| Just after you build, a window shows the average **yearly supply** and the list of cargos demanded | Verified, M 58 |
| The manual's station screen shows no revenue figure and no list of trains | Verified from its picture and text, M 60. That no other version of the screen has them is unverified |
| R draws the built extras on the station picture, and adds any priority delivery | R station_report.ml |
| R closes the screen on any key or click. It has no next station | R station_report.ml and main_ui.ml |

### Getting there, and planning

| Claim | Status |
| --- | --- |
| Click the box. Or put the cursor on the station and press the **Information** key (I). On Detail the cursor must be on the station | Verified, M 60 and S 10 |
| A next station or previous station key | Not found in M or S. Unverified that there is none |
| **Find City** jumps to a city by its first letters | Verified, S 12 |
| Choosing a station size draws how far it reaches: 1, 2 or 3 squares out | Verified, M 56 and 57 |
| What a new station would supply or buy, shown **before** you pay | Not described. The window in M 58 comes after building |
| Information on a map picture names it, such as a steel mill | Verified, M 38 |
| The **Resource Map** replaces the scenery with letters: a plain letter supplies a cargo, a letter on a square buys it | Verified, M 83 and 84 |
| R: clicking a square lists what it demands, supplies and turns into what | R main_ui.ml |
| You can pay to build an industry near your station | Verified, M 86 and 87 |

### Rate wars, extras and trains

| Claim | Status |
| --- | --- |
| A message announces a rate war and the box changes to the half rate border | Verified, M 109 |
| The town council votes each fiscal period, by cargo carried to and from the station. From the second period, two thirds wins | Verified, M 109 |
| No extras can be built during a war | Verified, M 110 |
| Extras: engine shop, switching yard, maintenance shop, three kinds of storage, post office, restaurant, hotel. Chosen from **Improve Station** on the Build menu. Ones already built show in brackets | Verified, M 61 and 62 |
| Goods not picked up waste away. Storage stops it | Verified, M 62 |
| New trains start only at a station with an engine shop | Verified, M 61 |

### Comparing stations

The boxes on the Area view are the comparison. The **Efficiency Report** gives carloads offered and carried for the whole railway, not by station (verified, M 104). We found no report that lists stations side by side. That there is none is unverified.

### Later versions, briefly

- **RT2** has a list with a **Stations** tab, showing each station's supply and the money hauled from and to it this year. A map layer puts a small box of current supply by each station. The station screen shows supply as cars, demand beside it, and coins for money from and to. A double click opens it. (Verified, RT2, chapter 5 and the map and list sections. The manual has no page numbers we could cite.)
- **3** shades the map from red to green to show where a good is plentiful or scarce. This comes from a [review](https://www.insidemacgames.com/historical/reviews/view.php?ID=608&Page=2), not a manual, so treat it as unverified.
- **Deluxe**: nothing found about stations. Unverified.
- **R** keeps the original's boxes, with 4 cars a cargo, the revenue fill, the colored border and the priority letters (R mapview.ml).

## Part 2: our game, measured (current behavior)

The test railway had 11 stations on Eastern USA in 1832, with timber, grain and merchandise waiting, one rate war in New York, and one priority shipment. It was built by a script, not played. Desktop is 1280 by 860. Phone is 375 by 720.

### Where things are

| Thing | Desktop | Phone |
| --- | --- | --- |
| Station list, 11 rows | 1,291 pixels tall, under the map | 1,379 to 1,867 pixels tall |
| Whole page with New York open | 2,888 pixels | 5,583 pixels |
| **Supplies**, from the top of the window once the panel is shown | 550 | 568 |
| **Buys** | 1,002 | 998 |
| **Upgrade** | 1,249 | 1,245 |
| A workshop's line on Harrisburg's page | 1,421 | 1,499 |

The list row gives waiting loads as little boxes, the same picture idea as the original. It also gives what the station buys, its troubles and the number of trains. This is good.

A station page gives, in order: trains now coming, supplies with a yearly figure and a bar for your share, what it buys, rate war and shop notes, buttons for extras, 10 or more passenger destinations, each industry with its train buttons, and new industries.

### Jobs

Counted from the game as it opens. "Map" means the map is in its inspect mode, so a click on a station opens its page.

| Job | Clicks and scrolls now | What you must remember |
| --- | --- | --- |
| See what waits at a station seen on the map | 1 click. On a phone the page jumps | Nothing |
| See what waits at every station | 1 click, then scroll through 2 to 3 screens | Earlier rows |
| Find the station with the most of one cargo | 1 click and typing the cargo name, then compare by eye. The search also returns stations that only buy it. **Most waiting** counts all cargos together | Every amount |
| See what a station buys and what it makes of it | 1 click, 1 scroll. "Lumber: makes Furniture" is clear once found | Nothing |
| Follow timber to lumber to furniture to a town | Choose **Timber** in **All freight** (2), then click rings one by one. The page says "Look for a sawmill" but names no town. Blue rings mix sawmills with towns that just buy timber | Which towns you tried, and how far each was |
| Learn what a planned station would supply and buy | **Build**, **Station**, a square: 3 clicks. Supply and industries in reach are shown. **Buys is not shown** | The buyers, worked out yourself |
| See which trains call and what they take | The page shows only those on the way. For all: **Trains** list and type the town. The station page is left behind | The train numbers |
| See goods going to waste, and why | Open a station and read "1 wasted" under each cargo. The list does not say. All 11 stations: up to 12 clicks. No reason is given beyond "what waits too long wastes away" | Which stations you checked |
| See a town's rate war | **½** on the map and "Rate war" in the list and page. Your share of the service is only on **Rivals** (1 click) | The share |
| Upgrade or add a shop | 2 clicks (station, button) and 1 scroll | Nothing |
| Do the same at the next station | Scroll down to the list, click, the page jumps back, scroll to the button: 2 clicks and 2 scrolls each | Which station was next |
| Start a train from a station | Station, destination, **Buy**: 3 clicks and about 2 scrolls | Nothing |

Other findings:

- Returning to the station list after looking at the train list puts the sort back to **Name**. A typed search is lost too.
- With a cargo chosen and the map close in, stations show words under their names, such as "Waiting 2 Timber". The owner has asked for no text under city names. It appears only on request, but it is still text.
- Works inside a town are drawn as a small building behind the town marker, mostly hidden.
- Industries outside towns get a small square from any distance. Their names appear only close in: 5 presses of **+** on a desktop, and more than 5 on a phone.
- The square readout does name a town's works, as "Workshop → Furniture". It does not say the workshop needs lumber, and you must point at the right square.

## Part 3: proposals

The owner approved all five on 2026-12-27.

**Current behavior:** all five proposals are built. The boxes on the map are below the name instead of above it, where they do not hide the station. Two wasted loads of freight in a year count as trouble. The smaller ideas are still proposals. Each step can be published alone. Code names are where we would expect the work to be.

### 1. Buys and makes, before and after (small)

```
Build > Station                     Harrisburg · Depot
  Trenton                           Buys   [Lumber] [Coal] [Grain] [Mail]
  Picks up each year: 1 Mail ...    Works  Workshop: Lumber → Furniture
  Buys: Grain, Coal                 Waiting  ▮▮ 24 riders
  Works: Sawmill: Timber → Lumber   (supplies and buttons below, as now)
```

- **Saves:** today you pay $50,000 or more to learn what a station buys. After building, **Buys** and the works show with no scroll.
- **Code:** the Place a station block in `src/App.vue`, and the top of `src/screens/Supply.vue`. The reach is already worked out and already knows what it buys.
- **Risk:** a big city buys many things, so the line must wrap well on a phone.
- **Differs from the original:** showing supply and demand before paying. The original showed them after. We already show supply first, so we recommend showing both.

### 2. Find the works and the next step (small to medium)

```
Map:  a small workshop square beside the Harrisburg marker, no words

Sawmill · Timber → Lumber
  Get timber from:   Portland 100 mi   Concord 120 mi
  Take lumber to:    Harrisburg 300 mi   Pittsburgh 450 mi
```

- Give works inside a town the same small colored square that other industries have, set beside the town marker where nothing covers it. No new words.
- On a station page and when a cargo is chosen, list the 3 nearest towns for each step as buttons. A button moves the map there.
- **Saves:** the chain takes 1 click a step, with no hunting and nothing to remember.
- **Code:** the industry drawing in `src/map/map.ts`, which leaves town centers to a building picture behind the marker. A nearest-town list beside `destinations` and `lookFor` in `src/App.vue`.
- **Risk:** more squares on a crowded map. Draw them at the same zoom as the others. Straight line distance can cross mountains, so call it distance and not track.
- **Differs from the original:** the nearest-town list. The original had the Resource Map and your own eyes.

### 3. A station list that compares (small)

```
[Name or cargo]  Sort: [Most Timber v]  [Needs attention · 7]

Portland · Depot     ▮▮ 2 Timber                 1 train
  wasted this year: 1 Timber
```

- Add **Most** and each cargo to the sort. Add "Goods wasting" to what needs attention. Keep sort and search when you switch lists.
- **Saves:** most of one cargo: 3 clicks and no comparing. Waste: from up to 12 clicks to 1.
- **Code:** `src/screens/roster.ts`, `src/screens/StationList.vue`.
- **Risk:** nearly every new station wastes something, so only flag waste above a carload. That threshold needs trying.

### 4. A station page you can work through (small)

```
< Hartford        New York · Depot        Philadelphia >
Rate war: you give 67% of the service. First vote December 1833.
Calls here (8):  № 3 [cars]   № 6 [cars]   № 10 [cars] ...
[New train from here]
```

- Add previous and next station, every train that calls with its cars, and your rate war share.
- Put the passenger destinations inside a closed line, **Start a train**, so extras and industries move up.
- **Saves:** next station: 1 click and no scroll, when the panel stays beside the map. All calling trains: from 2 clicks and typing to none.
- **Code:** the station page in `src/App.vue`.
- **Risk:** this shares ground with the train work. Do it after that lands, and reuse its panel, car pictures and new train button.

### 5. Loads beside stations, on a switch (medium)

```
  [▮▮ ]            a small box above the name
  [▮  ]            one row a cargo, colored cars, no words
  Portland
```

- A **Loads** button by the map, off at first. It draws the waiting boxes above each of your stations, in cargo colors, up to 4 a cargo as the original did. A colored edge marks double or half rates.
- While it is on, or a cargo is chosen, pictures replace "Waiting 2 Timber".
- **Saves:** the whole railway at a glance, with no clicks after the first. Today it takes a list and scrolling.
- **Code:** `src/map/map.ts`, `waiting` in `src/map/board.ts`.
- **Risk:** boxes can cover each other in the north east, and are tiny on a phone. Try it with real pictures before keeping it.

### Smaller ideas

- Say "needs lumber" in the square readout (`src/map/board.ts`). Tiny.
- Say why goods waste on the page: "no train here takes timber". Small.
- Draw the built extras on a station picture, as the original did. Medium, and it saves no clicks.

## Questions for the owner

1. Should waiting loads be drawn on the map? **We recommend** yes, as a switch that starts off.
2. May works inside towns get a small square beside the town? **We recommend** yes. It is the most likely cure for not finding workshops.
3. Should a planned station show what it would buy, which the original only showed after building? **We recommend** yes.
4. Is a list of the nearest towns for each step welcome, or should finding them stay part of the game? **We recommend** the list, limited to 3 towns.
5. Should **Buys** and the works come first on a station page, above the supply bars? **We recommend** yes.

## What was not verified

- The DOS game was not run.
- Deluxe, and the station screen in 3, were not checked against a manual.
- The border colors in the original were not read off a picture.
- Our measurements come from one built-up test railway, one map and two window sizes. The rate war in it was set up by hand.
- Nobody was watched playing. The causes of confusion are our best reading.

Last updated: 2026-12-28 by Claude
