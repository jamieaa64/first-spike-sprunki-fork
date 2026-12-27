# Handoff: more reason to expand, and what the original does

The owner played, found the game clearly too easy, and said that it is not meant to be a game of moving cargo for steady pay. It should take strategy, and borrowing to push into a new market should be normal, but it should not become too hard. Judge changes by the decisions they give the player, not by what a map earns.

## Built

| Change | Where |
| --- | --- |
| Small towns send less, land in towns costs more, freight lies away from towns (large maps) | `src/supply.ts`, `src/sim/track.ts`, `src/resources.ts` |
| A town buys what it makes, so a harbor city takes another harbor's goods (every map) | `src/market.ts` |
| Only larger towns buy passengers, and larger ones still mail and goods (large maps) | `src/sim/coverage.ts` |
| A new station opens nearly empty (large maps) | `src/sim/places.ts` |
| Rivals look to build more often and borrow for it (large maps) | `src/rivals.ts`, `src/sim/rivals.ts` |

The rules are in the [operating guide](../docs/operations.md), the reasons in [research](../docs/research.md). The placing of farms and mines needs a new game. The rest applies to games under way.

## Checked

All tests, the type check and the build pass. Markets was looked at in headless Chrome for a small and a large town. Without a player to stop them, rivals together held about 15 towns after five years and 30 after ten, where they held about 11 and 20 before. Nobody has played these rules yet.

## Open

- **Is supply too low?** The first station report read in the original showed several times what ours sends, and its card is higher too. See the [play notes](../docs/original-play-notes.md). A helper was still playing the original when this was written.
- Whether the second level should be the default. Held back until the owner has played.
- Whether each car should cost $5,000, as it seems to in the original. The owner chose free cars earlier.
- [balance.md](../docs/balance.md) has figures from before these changes.
