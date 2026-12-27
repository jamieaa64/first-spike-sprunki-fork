# Handoff: lessons

The owner asked for a tutorial, then for lessons on signals and money. A fourth, Finding freight, comes next and goes second in the list.

- `src/lesson.ts` holds the lessons as data: a railway to start from, and steps that tell from the game whether they are done. `src/Lesson.vue` shows the card and draws a line around the button in question. `src/map.ts` rings the squares.
- Lessons start through `replaceWith`, so a railway under way in Iron Valley is asked about and kept as a copy. The place in a lesson is under `iron-valley:lesson`, by the lesson's ID, and is not part of the save.
- `test/lesson.mjs` plays every lesson through the simulation. When a rule or price changes, that test says which lesson no longer works.
- Checked in Chrome at 320, 390, 844 and 1440 pixels wide. A real phone and a screen reader were not tried.

Finding freight has since been added, second in the list. Its test checks that the station it teaches offers more freight, and that the spare train earns less than half of the first.
