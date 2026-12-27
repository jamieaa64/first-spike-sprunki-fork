# Handoff: phone check

The owner asked for a check on phones before playing on. It covered 320 × 568, 375 × 667, 390 × 844, 844 × 390 and 768 × 1024 with touch in Chrome: pinch, drag, laying track, turning the phone, every new notice, card and page, and the four achievements nobody had seen.

## Fixed

- **Large map** hardly changed the map on a phone. It now fills about two thirds of the screen and starts close to the railway (`fit` in `src/large.ts`, `fill` in `src/map.ts`).
- A new locomotive was announced four times over. The message line no longer repeats it, nor ordinary news. Losses still go there, and screen readers still hear all news.
- A scene stayed on the screen while the game was paused. It now ends by itself.
- The header's numbers ran into each other at 320 pixels, and three small controls were hard to tap.

## Not tested

- A real phone, and Safari. All of this was Chrome made to act as a phone.
