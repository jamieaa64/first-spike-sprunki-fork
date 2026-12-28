# Handoff: economy and source folders, 2026-12-28

## What changed

- Every map has about nine kinds of freight beside mail and passengers, after the original's pattern. A town's people buy a few goods, and everything else sells only where the industry that uses it stands.
- The American maps, England and Europe have the original's industries from the start, steel and paper mills among them. Only oil in Eastern USA (1860) and power plants (1882) wait. Harbors and power plants turn what they buy into something to haul on. The charts are copied into [research](../docs/research.md). Great cities hold several works and gain more as they grow.
- **Industry** above the map lets the player pay for an industry at any suitable place.
- The source is sorted into folders, and the styles are in `src/style.css`.

## Decisions to keep

- On the large American maps both grain and livestock become food. Flour mills were removed for a short time and put back the same day, because harbors and river landings alone are too few to buy the grain. Do not remove them.
- A question from the owner is not an order. Answer it, and change the game only when told to.
- Before adding or removing a cargo or industry, say who still buys and makes what.

## Still open

- The owner has yet to play the new economy. What they notice decides what comes next.
- `src/App.vue` is still 3,372 lines. Splitting it needs changes to code, one part at a time.
- The full test run was last done before the source was sorted. Only the economy, growth and documentation tests ran after that.
