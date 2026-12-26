# Phone and accessibility fixes

2026-12-26, Claude.

## Done

- Fixed the nine main findings of the [accessibility and mobile check](../docs/accessibility.md) and most of the small ones. That page lists what was fixed and what is open.
- `src/map.ts` now knows how far a narrow screen shrinks the view (`narrow`). Zoom limits, names, hit areas and the key follow it. It is 1 on a desktop, where the map looks as before.
- In `src/App.vue` the train and station lists follow the panel in the markup, and a grid keeps the desktop layout. `keepFocus` and `focusPanel` handle the keyboard.

## Checked

All 419 tests, types and the build. Headless Chrome at four sizes, with Iron Valley, Japan and a railway of 100 trains. No real phone, Safari or screen reader.

## Next

1. The owner tries it on a real phone.
2. The south-east Australia map and its engines. The research is in [research-australia.md](../docs/research-australia.md) and [research-australia-engines.md](../docs/research-australia-engines.md). Populstat's figures are not to be used for it. Two helpers had only started when they were stopped, and changed nothing.
