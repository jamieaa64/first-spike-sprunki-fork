# Handoff: economy and source folders, 2026-12-28

## What changed

- Every map has about nine kinds of freight beside mail and passengers, after the original's pattern. A town's people buy a few goods, and everything else sells only where the industry that uses it stands.
- Every map has the same economy from the start, with other names: steel mills and factories everywhere. Only oil in Eastern USA (1860), power plants (1882, and from the start in Europe), South Africa's gold (1886) and cattle on two small maps (1874) wait. Harbors and power plants turn what they buy into something to haul on. The charts are copied into [research](../docs/research.md). Great cities hold several works and gain more as they grow.
- Steel is called iron and steel mills ironworks until 1870. Any new text that names a cargo has to pass through `called`.
- **Industry** above the map lets the player pay for an industry at any suitable place.
- On a tablet held upright the map's tools use two rows, since **Whole map** and the zoom buttons were cut off. Touch screens no longer zoom the page when a field is tapped. On an upright phone the map gets more of the height, and no empty band stays above a page. None of this has been seen on a real iPad or phone.
- England from 1930 took seconds to start and then gave up on dealing out its industries. It settles for a good first run after 40 tries now.
- The source is sorted into folders, and the styles are in `src/style.css`.

## Decisions to keep

- On the large American maps both grain and livestock become food. Flour mills were removed for a short time and put back the same day, because harbors and river landings alone are too few to buy the grain. Do not remove them.
- A question from the owner is not an order. Answer it, and change the game only when told to.
- Before adding or removing a cargo or industry, say who still buys and makes what.

## Still open

- The owner has yet to play the new economy. What they notice decides what comes next.
- `src/App.vue` is still 3,372 lines. Splitting it needs changes to code, one part at a time.
- `docs/testing.md` has a check for a real iPad and phone, B95. Nobody has done it yet.
