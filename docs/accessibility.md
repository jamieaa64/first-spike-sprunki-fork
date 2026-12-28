# First Spike: accessibility and mobile check

**Where the code is now.** This page was written before `src/App.vue` was split on 2026-12-28. Its file names and line numbers are those of the day it was written. The [walkthrough](walkthrough.md#how-the-interface-is-divided) says where each part went.

Commit 08d95cd, checked 2026-12-26. Production build, headless Chrome with touch, pixel ratio and phone size emulated. This is a record of that commit. The next section says what has changed since.

## Fixed since

On 2026-12-26, checked in headless Chrome at 375x667, 390x844, 844x390 and 1280x800:

- **1, 2 and 3.** On a phone on its side the map takes at most 70% of the height, and a swipe on the whole map scrolls the page. The panel comes before the train and station lists: on the railway of 100 trains it starts 1,381 px down at 375 wide, where it was 4,105. Building brings squares to 28 px, and taps 8 and 12 px off the middle all chose the right one.
- **4.** Lists of maps and cities act through **Open map** and **Start here**.
- **5 and 18.** One message line, always on the page, stays at the foot of the window.
- **6, 7 and 8.** Focus goes to the panel's heading or the map when a button vanishes, tabs say which is open, and the map has the `application` role.
- **9.** A bar on red lamps, dashes for stuck track, and each rival's color beside its name.
- **10, 11, 12, 13, 14, 16 and 19**, as suggested. The currency in the list of shipments is right on every map.

**Still open:** 15, a darker border, which is the owner's choice of look. Also 17, 20, 21, a "Go to" list for the map, and everything under Not tested.

"Measured" means reproduced at least twice. "From the code" means not reproduced. "Opinion" is marked.

## Short answer

- **Phone:** yes, a whole first game can be played by touch at 320, 375 and 844 px wide on Iron Valley, and line, stations and first train at 390 on Japan. It takes much scrolling, and landscape is a trap.
- **Keyboard alone:** yes on Iron Valley, every journey. On Japan, choosing a city and laying track were tested by keyboard; the rest of the interface is the same. There is no focus trap.
- **Screen reader:** untested with a real one. There is a text route to nearly everything, but the map's role probably keeps arrow keys from reaching it.

## Blocks play

### 1. Landscape phone: the map fills the screen and page scrolling stops
- Size: 844x390 and 667x375, both maps tried at 844. WCAG: none exactly; closest is 2.1.1 in spirit, not a formal failure.
- Steps: turn the phone sideways, bring the map to the middle, swipe up on it.
- Measured: the map covers 92% of the screen. The page moved 0 px. On Iron Valley the swipe also laid a 10-mile, $1,170 line (planned, not paid for). Only the 34 px strips at each side scroll (180 px there). The Build panel is below the map.
- Portrait too: a swipe that starts on the map scrolls 0 px and lays 18 miles, $1,590. The map is only 30% of the screen there, so it is easy to swipe elsewhere.
- Cause: `src/map/map.ts:533` treats every one-finger drag as map input. `src/App.vue:1503` sizes the map by width only.
- Fix: cap the map's height, for example the box to `max-height: 70dvh` in short windows, so page always shows above or below. For the accidental line, on touch start one only from a town, own track or the end of the line, as the large maps do already (`lays`, `map.ts`). Starting a line anywhere on a small map is a recorded choice (`docs/operations.md`, Zooming and moving around), so keep it for the mouse. Effort: small, half a day with checks.

## Makes play hard

### 2. On a large railway the controls are thousands of pixels below the map
- Measured, Eastern USA with 100 trains and 30 stations: the panel with Build, Trains and Books starts 4,628 px down at 320 wide, 4,105 at 375 and 3,622-3,689 at 844. That is 6 to 9 screens. With no trains it starts at 814 (375 wide).
- Cause: `src/App.vue:1621-1654` puts the train and station lists between map and panel; `:3392` stacks them.
- Fix: below 900 px, show the panel before the lists, or close the lists by default. Reordering must keep reading order and visual order the same (1.3.2, 2.4.3), so move the markup and do not use CSS `order`. Effort: small to medium.

### 3. Map squares and lettering are tiny on a phone
- Measured: a square is 15.7 px on Iron Valley at 375 and 13.4 at 320. On Japan at 390, choosing Tokyo zooms to 12.8 px squares. A tap 8 px off the middle chose another square 20 times of 24. A tap 4 px off never did.
- Full zoom gives about 30 px (Japan, 390).
- Calculated from the canvas scale, whole Eastern USA at 375: city names 5.5 px, amounts 3.7 px, city hit areas 5.5 px across.
- WCAG 2.5.8 (24 px): the map can be argued exempt, because zoom and lists reach the same things. It is still the hardest part of touch play.
- Cause: the canvas is always up to 1120x700 and shrunk to fit (`src/map/map.ts:23`, `:1553`). Zoom levels (`:28`, `look`, first tap in `pointerup`) ignore that shrinking.
- Fix: give the map the canvas's shown scale. Make "close" zoom at least 28 px a square on screen, raise the closest zoom to match, and size lettering to at least 11 px on screen. The drawing style stays. Effort: medium, 1 to 2 days, since labels will need to give way to each other.

### 4. Typing in a list acts at once
- WCAG 3.2.2 On Input (A). Desktop keyboard. Measured twice.
- Focus the map list and type `j`: the page leaves for Japan. Focus **City to start at** on Japan and type `o` for Osaka: a line starts at Odawara, focus jumps to the map and the list disappears. Typing `tokyo` ends at Takada.
- On Windows, arrow keys in a closed list normally fire the same change. Not tested, as this was a Mac. Opening the list first should avoid it.
- Cause: `src/App.vue:1406` with `switchMap` (`:642`); `:2784` with `startAtCity` (`:921`).
- Fix: act on a button beside each list, such as **Open map** and **Start here**. Effort: small.

### 5. Results are announced where the player cannot see them
- Measured at three phone sizes and on desktop. After **Sell a bond**, "Bond sold." is 3,159-3,669 px above the view on phones, 3,145 on desktop, and 5,100 on a large railway. "Mill Creek has a station." was off screen at all three phone sizes. "Speed record!" was about 1,400 px below the top while watching the map.
- Cause: the only message line is at the top of the panel, `src/App.vue:1681`.
- Fix: keep the message in view with `position: sticky; bottom: 0` in the panel's own colors, or repeat it in the strip under the map. Effort: small.
- Related: choosing a city on a phone moves the map while it is off screen (its lower edge at -99 px), so nothing seems to happen. Bring the map into view in `startAt` (`:916`).

### 6. Focus is lost after most main actions
- WCAG 2.4.3 (A). Measured twice. After **Start at**, **Build track**, the second **Build depot**, **Buy & dispatch**, **Edit route and cars**, **Cancel** and **Build a signal tower**, focus is on the page body.
- Chrome carries on from nearby, so Tab still works. Other browsers and screen readers may start again from the top.
- Cause: the pressed button is removed; `reveal()` (`src/App.vue:877`) scrolls but does not move focus.
- Fix: give the panel heading `tabindex="-1"` and focus it in `reveal()` and after building. After **Start at** on small maps, focus the map, as large maps do. This also removes 11 presses of Shift+Tab. Effort: small.

### 7. The chosen tab is shown only by color
- WCAG 4.1.2 and 1.3.1 (A). Measured: Build, Trains, Signals, Markets, Rivals and Books have neither `aria-pressed` nor `aria-current`. Other toggles have it.
- Cause: `src/App.vue:1658`. Fix: add `:aria-pressed="tab === name"`, and a label for the `nav`. Effort: minutes.

### 8. The map may not get arrow keys from a screen reader
- WCAG 4.1.2 (A), likely. From the code and how screen readers normally work; not tested.
- `src/App.vue:1497` gives the map `role="group"`. In reading mode, NVDA and JAWS keep arrow keys and single letters for themselves in a group.
- What already exists: every square is described in text and announced, and small maps list towns as buttons. What is missing: no way to jump to a place when siting a station, tower or second track, only arrow keys across 256x192 squares.
- Fix: `role="application"` with the current label. Later, offer a "Go to" list of stations for all four tools. Effort: minutes, then half a day.

### 9. Signals and busy lines depend on red and green
- WCAG 1.4.1 (A). Colors measured from the code; simulated in Chrome.
- Signal lamps `#4fc06a` and `#e0402a`: color distance falls from 114 to 26 with deuteranopia, and contrast between them is 1.5. Same shape and size (`src/map/map.ts`, lamps).
- **Many trains** and **Trains stuck**: same line width; distance 60 to 30, both olive in the simulation. Rivals 1 and 2: 31 to 7 with protanopia.
- The Rivals tab never says which color is whose, for anyone.
- Text helps partly: pointing at a rival's square names it, and a notice names the worst stuck signal.
- Fix: a bar across the lamp when it is red, a dashed line for stuck track, and a small color square beside each rival's name. Effort: half a day.

## Polish

| # | Finding | Evidence | WCAG | Fix | Effort |
| --- | --- | --- | --- | --- | --- |
| 10 | Small buttons: town, car, bond and building buttons are 26 px high; most others 34-36. All pass 24, most miss 44 | Measured, 35 of 37 controls under 44 | 2.5.8 passes | On touch screens (`pointer: coarse`), 40-44 px high. `App.vue:3028` | Small |
| 11 | 3 of 4 form fields on Iron Valley and 5 of 6 on Japan are under 16 px. iPhones usually zoom in on those | Measured size; zoom not tested | - | 16 px at phone width. `App.vue:3089`, `TrainList.vue:210` | Minutes |
| 12 | The first screen on a phone is mostly heading: the map starts 416 px down at 375 and has 21-30% of the first screen | `layout-*.png` | - | Put the three amounts in one row and tighten the gaps | Small |
| 13 | After a tap, `+` stays dark like a chosen button | Measured twice, `late-375-zoom3.png` | - | Put `button:hover` inside `@media (hover: hover)`. `App.vue:3242` | Minutes |
| 14 | The map's focus outline differs from its normal one only by color, 1.62 to 1. It is 4.53 to 1 against the page | Calculated, `kbd-1-laid.png` | 2.4.7 passes, weakly | Make it 5 px when focused. `App.vue:3317` | Minutes |
| 15 | Button and field borders are 1.8-2.2 to 1 | Calculated | 1.4.11 for fields; labels identify most buttons | Slightly darker border, about `#8b8468`. A small change of look, so the owner decides | Minutes |
| 16 | "More" lines in Trains are under 24 px high | axe, both maps and sizes | 2.5.8 (AA) | `padding: 6px 0` on `summary` | Minutes |
| 17 | Books runs 13 px past the edge at 400% zoom, and by 210 px at 375 with doubled text | Measured with an unrealistic $100 million treasury | 1.4.10 exempts data tables | Let the table scroll in its own box | Small |
| 18 | The message line is added together with its text. Some screen readers miss that | From the code, `App.vue:1681` | 4.1.3 (AA) risk | Keep the empty line in the page always | Minutes |
| 19 | The locomotive guide's whole detail side is a live region, including a long list | From the code, `EngineGuide.vue:124` | - | Announce only the name and speed | Minutes |
| 20 | A town, block or rival name in the panel is bold text, not a heading | From the code, `App.vue:1919`, `2088`, `2284` | 1.3.1 (A), minor | Use `h3` with the same style | Small |
| 21 | Railway scenes cover 22% of the map in landscape for 4.6 seconds. They can be dismissed | Measured, `moment-normal-844.png` | - | Dock it below the map in short windows, as Build does | Small |

Found in passing, not accessibility: `ShipList.vue:199` writes `$` whatever the map's currency (from the code).

## What already works well

- No sideways scrolling at any of the eight sizes, or in any tab at 320 with a large railway.
- Pinch, pan and drag to lay track work by touch, and the page itself does not zoom by accident.
- Laying track, zooming and moving all have ways that need no drag: tapping squares, buttons, the overview, arrow keys.
- Everything can be done while paused, and the game opens paused. Nothing has a time limit.
- The locomotive guide takes focus, closes with Escape and gives focus back.
- Fields and icon buttons have names. axe reported one kind of problem (no. 16) over both maps, two sizes and eight views. That does not prove the game accessible.
- Text contrast that was calculated is 4.57 to 1 or better where the text is used.
- Announcements do not flood: 3 in 30 seconds at 5x with 100 trains. A focused button kept its focus for 8 seconds while the game ran.
- Reduced motion hides the side view and the scene's picture and keeps the caption.
- Speed: 300 trains at 390x844 ran at 60 frames a second with the processor slowed six times, longest frame 51 ms. With 100 trains, 58, longest 158 ms. Memory after cleanup read 18 MB, but Chrome rounds that figure, so take it as rough.

## Not tested

Real iPhones or Android phones, Safari, Firefox and Windows; VoiceOver, TalkBack, NVDA, JAWS; the on-screen keyboard and field zooming; notches; voice control and switches; heat and battery on a real phone. Slowing a Mac's processor does not copy a phone's graphics. The 200% text test doubled font sizes by script. Pull-down lists were set by script in touch tests. Buying shares was tried, but not bankruptcy, a rate war or the end of a game.

## Suggested order

1. An hour or two: 7, 11, 13, 14, 16, 18 and the role in 8.
2. One day: 1, 5, 6 and 4. These remove the trap and the "did it work?" moments.
3. One day: 2, 10 and 12.
4. One to two days: 3, the biggest gain for phone play.
5. Half a day each: 9, and "Go to" from 8.
6. Then play on a real iPhone and with VoiceOver before going further.

Effort figures are rough estimates for a person who knows the code.
