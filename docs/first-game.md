# First game

[Handbook](README.md) · **Current behavior**

## Lessons

**Lessons** on the main menu lists guided games on Iron Valley. Each starts a railway of its own, in place of the one on that map. A railway already under way there brings the same question as a new game does, and is kept as an [earlier copy](saves.md).

A card at the top of the window shows one step: its number, what to do and why. It stays in sight as the page scrolls and never locks or covers a part for good. **Skip step**, **Stop the lesson** and **Hide words** are always there, except that the last step has only **Finish the lesson**. A step done early is passed over. A step that is only about reading has **Got it**. Buttons in question get a red outline, and towns in question a ring on the map.

The lesson and step are kept in the browser under the map's ID and `:lesson`, not in the save, so a reload goes on where it was. A new game, a loaded file, an earlier copy or a railway from another device on that map ends the lesson. The steps are data in `src/screens/lesson.ts`, and `test/lesson.mjs` plays them through.

### Your first railroad

The towns' industries are the standard layout. There are no rivals and signals are off. The thirteen steps are:

1. Look around: **Inspect** and a town.
2. Lay track from Pine Ridge to Mill Creek.
3. Build a station at each.
4. Buy a train for timber, chosen under **What to ship**.
5. Start the clock.
6. Watch the first delivery.
7. Read the train's receipts, upkeep and net.
8. Extend the line to Fairfield (Kingsport also counts).
9. Buy a train for paper.
10. Add a second timber train.
11. Read what trains do when they meet with signals off.
12. Read the books.
13. Where to go next.

The line to Fairfield is the cheaper one. The starting money pays for the whole lesson and leaves room for a mistake such as an extra train.

### Finding freight

The same untouched valley. The eight steps are:

1. Turn on **Resources** and see who makes and buys what.
2. Draw two lines, compare **New track** with what each town's page says it supplies, and clear them.
3. Lay track to Mill Creek through the square south-east of Pine Ridge's middle and build a depot there, so that it takes grain from the farm as well as timber. A depot in the middle of the town can be [upgraded](#station-placement) instead.
4. Buy a train for mail that also takes timber and grain from Pine Ridge, so it has mail to bring back.
5. Turn on **Loads** and run the clock until the timber arrives.
6. Buy a second train like it.
7. Compare the two: they want the same loads, so the second earns far less.
8. Read where changes in industry and the economy show, and what answers them.

### Trains in each other’s way

Starts two years into a railroad with signals on: one single track from Pine Ridge to Mill Creek with a depot at each end, and a mail train, a passenger train and two timber trains. They hold each other up enough to raise the [stuck trains](operations.md#signals) notice. The seven steps are:

1. Find a train that is held.
2. See where they wait, with **Signals**.
3. Build a signal tower halfway along.
4. Lay a second track.
5. Compare the share of the year held at signals.
6. Turn signals off.
7. Which to use.

In the test the trains stand held over half of the time at the start, about a fifth with the tower and hardly at all with the second track.

### Money trouble

Starts two years into a railroad that loses money: two bonds, a train with a Paper car for paper where only timber is cut, a second with Hoppers where there is no grain, and a line toward Kingsport that was never finished. The nine steps are:

1. Read the operating result on **Books**.
2. Find a train that earns nothing.
3. Give train 1 a Log flat.
4. See it paid.
5. Retire train 2.
6. Take up the unused line.
7. Repay the 5% bond.
8. Read the shares.
9. What happens when money runs out.

In the test the last full year before the lesson loses money and the first full year after it makes money. The lesson does not say that the same steps save every railroad.

## First run in Iron Valley

Use **Grid** above the map to show or hide the squares. Point at a square to see its terrain, buildings and station coverage. The first departure, bridge crossings, locomotive introductions and railway milestones trigger [short animated scenes](operations.md#railway-scenes). **Locomotives** in the menu pauses the clock and shows the engines the map sells.

Each new game deals the towns' industries out afresh, so towns make and buy different things each time. The towns, the river, the hills and the outlying farms, camps and mines stay where they are. The **Build track** panel suggests a first run for the map you have, which on the standard layout of Iron Valley is timber from Birch Camp to Mill Creek. The steps below start at Pine Ridge instead and use the standard layout, which you can open with `?scenario=iron-valley&layout=standard` in the address before starting a new game.

1. Press **Build track**, then press on Pine Ridge and drag a line to Mill Creek, or tap one square after another. You choose every square, so go around hills or take the short way over them. Press the red **Build track** button to pay for it.
2. Press **Station** and place one on your track at each town. Choose a depot, station or terminal. The blue outline shows what it would reach. Undo takes up the last piece of a line you have not paid for, and Clear discards it. Track can start on any land or branch off your own line.
3. Open **Trains** and choose Timber from Pine Ridge under **What to ship** and dispatch an American with a log flat. Timber deliveries feed the Mill Creek paper mill. Watch the animated train and check net earnings after upkeep. Select **Inspect** to open trains, stations and track directly. **Show buyers on the map**, on a train's page, marks who takes its freight.
4. Once you have enough cash, build from Mill Creek to Kingsport. Dispatch a paper car carrying paper. It waits for stock if the paper mill has none.
5. Under **What to ship**, choose a connected buyer for the food that Kingsport mills from grain. Expand to Fairfield and Iron Hill. Serve all five towns with completed deliveries to win.

A town counts after a paid passenger trip or freight delivery with that town as either end.

## What each town makes

On the standard layout of Iron Valley:

| Town | Output | Requires | Buyers |
| --- | --- | --- | --- |
| Pine Ridge | Timber | Logging camp | Mill Creek |
| Mill Creek | Paper, food | Timber, grain | Every other town |
| Fairfield | Grain, merchandise | Farm, steel | Mill Creek and Kingsport for grain, every other town for merchandise |
| Kingsport | Food, steel | Grain, coal | Every other town for food, Fairfield for steel |
| Iron Hill | Coal | Coal mine | Kingsport |

Every pair also supports mail. See [trains and routes](operations.md#trains-and-routes) and [how pay is set](operations.md#how-pay-is-set).

## Passengers

On a station's page, under **Start a passenger train to**, pick a connected town. The **Trains** page opens with a coach at both stops. One shuttle serves both directions, and each coach seats 20. Riders wait for the next train, wherever it goes, and some give up each month. Passenger trips never count toward a freight contract.

## Station placement

Run track over a gold tile on the east edge of Pine Ridge and place the station there to collect grain from a nearby farm as well as timber. Check the preview before building. A new depot serves its tile and the eight neighbors, and can later be [enlarged](operations.md#stations-and-engine-shops). A town's page shows center estimates until you place a station.

## Cedar Bend

On the standard layout, start with Greenbank timber bound for Alder Mill. Extend across the river and sell the paper in Easton. Use mail to connect towns without matching industrial demand. An eastern station at Easton reaches a mine, much as at Pine Ridge.

Last updated: 2026-12-28 by Claude
