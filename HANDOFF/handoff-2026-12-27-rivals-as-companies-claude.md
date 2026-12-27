# Handoff: rivals run by the player's rules

The owner asked that rivals have the same cost constraints as the player, answer to stockholders, take each other over with a simple majority as in the original, and have rate wars with each other. All of it is built. The rules are in the [operating guide](../docs/operations.md#how-a-rival-behaves).

- Rivals pay upkeep, a rising rate for each bond and overdraft interest. On large maps they earn only where the other town is large enough to buy passengers. They build only lines that should pay.
- Their stockholders use the player's rule (`judge` in `src/finance.ts`) and close a company after five net bad meetings (`windUp` in `src/sim/rivals.ts`).
- Two rivals can fight over a town (`s.feuds`). The player cannot build there until it is settled.
- A rival with the money for a majority can buy another (`merge`). It happened in 14 of 39 test games of 40 years.

Friendly rivals do all of this too. They are friendly only to the player.

Open: with the same costs, South Africa in 1870 has no rivals for most of its first twenty years, and Australia in 1855 has one. Nobody has played these rules yet. How often rivals fight and merge is our own choice (`feudChance`, `mergerChance` in `src/rivals.ts`).
