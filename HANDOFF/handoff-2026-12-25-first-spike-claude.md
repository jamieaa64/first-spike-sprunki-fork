# First Spike: real locomotives, railroad names and the new game name

Start here for the current state. Follows [Eastern USA, settlement and early engines](handoff-2026-12-25-eastern-usa-claude.md), which covers the map, settlement and the split of `sim.ts`.

## Current state

- The game is called **First Spike**. Iron Valley is only its smallest map.
- The GitHub repository is `keiserjb/first-spike`, private. Work happens on `main`, and everything up to `845e328` is pushed.
- The local folder may still be `iron-valley`. See [renaming the folder](#renaming-the-folder).
- No blockers. The owner is playtesting Eastern USA and sends feedback as they go.

## What was done

| Commit | Change | Main files |
| --- | --- | --- |
| `9fd183a` | The code walkthrough was rewritten to match the divided simulation | `docs/walkthrough.md` |
| `4f04b2d` | Eighteen real American locomotive types, 1830 to 1967, replace ten invented ones | `src/engines.ts`, `src/locomotives.ts`, `src/Locomotive.vue`, `docs/research.md` |
| `0ec8faf` | A railroad is named for its first two places, and the player can rename it at the top of the page | `src/sim/stations.ts`, `src/sim/state.ts`, `src/App.vue` |
| `845e328` | The game, package and docs were renamed to First Spike | `package.json`, `index.html`, `README.md`, `AGENTS.md`, `docs/` |

## Decisions to keep

- Locomotives use real type names. Drawings, prices, speeds and last sale years are ours. `AGENTS.md` records this exception to the rule about our own names.
- The American goes on sale in 1845 and the Ten-Wheeler in 1868, later than they were first built. See [locomotives](../docs/research.md#locomotives).
- The order of `src/engines.ts` matters: the first engine on sale is the default for a new train.
- The interface never cites the original game and shows no literal times or rates. Miles per hour are fine.

## What worked, what didn't

- Patching file names into the walkthrough was not enough. It had to be checked against the code and rewritten.
- The first engine list left only one engine on sale in 1964 and 1965. A test caught it, and the E-unit now sells until 1966.
- "Iron Valley" could not be replaced everywhere at once, because many mentions mean the map. Each was judged separately. Older handoffs keep the old name.

## Checks

All 312 tests and the build pass. Naming was tried in headless Chrome: the automatic name, renaming, Escape, clearing, reload, a new game and phone width. All eighteen drawings were looked at. Nobody has played a full career by hand.

## Renaming the folder

Claude Code ties its memory to the folder's path. Quit it and stop any development server first, then run:

```sh
mkdir -p ~/.claude/projects/-Volumes-Workspace-Sites-first-spike
cp -Rn ~/.claude/projects/-Volumes-Workspace-Sites-iron-valley/memory ~/.claude/projects/-Volumes-Workspace-Sites-first-spike/
mv iron-valley first-spike
```

## Next

1. The owner plays Eastern USA from 1830. Watch the early engines and how fast rivals grow.
2. Western USA (1866), then England (1828) and Europe (1900), as map data written the same way. England and Europe need their own engines.
3. Drop Great Divide once the owner is happy with Eastern USA.

## Open

- News and endings say "your railway", not the name the player chose.
- `doubleTrack` returns false without a message during receivership.
- Regions still use the same five goods as the small maps.
- Locomotive dates came from search summaries, not the full articles.
- Founding years for Milwaukee, Scranton, Lansing and Roanoke, and early Canadian sizes, need a source.
- "First Spike" had one quick web search and no trademark check. Do a proper one before any public release.
