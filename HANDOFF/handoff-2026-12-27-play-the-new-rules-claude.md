# Handoff: play the new rules

This closes the session of December 27, 2026 on difficulty. Details are in two handoffs of the same day: [more reason to expand](handoff-2026-12-27-tycoon-pressure-claude.md) and [longer stops](handoff-2026-12-27-longer-stops-claude.md).

## What the owner wants

The owner played and found the game too easy: ten trains, nine stations and plenty of money without ever selling a bond. The game should be about running a company under risk. Borrowing to reach a new market should be normal. It must not become too hard, and what a map earns is not the measure. The original game decides open questions before the Rails remake does.

## Where it stands

- On the large maps small towns send and buy little, land in towns is dear, freight lies in open country, stations open nearly empty, and rivals build more often and on credit.
- On every map a harbor city takes another harbor's goods, and trains stand 15 seconds at each stop and 8 at a station on the way.
- **What to ship** now counts the time at both ends when it ranks lines. Before this session's last change it counted only the running.
- The guide, first game, walkthrough, architecture, testing list and Handbook follow these rules. The wiki copies the Handbook by itself on a push to main, and Vercel builds from main.

## Learned from the original

One depot at St. Louis stated 3 carloads of mail and 4 of passengers a year, but a train there collected about 0.5 and 0.8. Ours sends 0.65 and 0.95 for the same blocks, so supply was left alone. One train on nine squares made about 2.1 round trips a year. See the [play notes](../docs/original-play-notes.md).

## What did not work

- Longer stops were expected to make short lines earn less. They hardly do, because most short lines already carry all that their towns send. Do not count on them for difficulty.
- One push went out with a failing test, and was corrected in the next commit. Read the test result before pushing.

## Open

1. Nobody has played these rules. Ask whether choosing the next town was a real decision, whether a bond was needed, whether a rival took a wanted town, and whether the game ever felt stuck.
2. Whether the second difficulty level should be the default. Held until the owner has played.
3. Whether a car should cost $5,000, as it seems to in the original. The owner chose free cars.
4. Farms on the small maps send four times as much, which keeps those maps easy.
5. No mine, mill or harbor has been watched over time in the original, and how fast its rivals grow is not known.
6. The [balance study](../docs/balance.md) was measured again with these rules, by the new `scripts/balance.mjs`. South Africa in 1870 can start only with freight: none of 27 passenger and mail lines gained, and 5 of 30 freight lines did. Decide whether that is too hard.

New games only: a railway from before the longer stops does not load.
