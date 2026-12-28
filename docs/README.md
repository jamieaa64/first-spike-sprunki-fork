# First Spike handbook

First Spike is a single-player browser game about building a railroad company. Today you can survey track, place depots, move passengers and goods, run production chains, fight rate wars with computer railroads, raise money with bonds and shares, and meet scenario goals. The long-term design asks whether the same railway can remain profitable as equipment, industries, customers and competitors change.

## Where to start

| Question | Read | Scope |
| --- | --- | --- |
| How do I run the game? | [Project setup](../README.md#running-it) | Current |
| How do I play, chapter by chapter? | [The Handbook](handbook/README.md) | The game's own booklet, made from `src/screens/handbook.ts` |
| How do I play my first game? | [First game](first-game.md), and the four lessons in the menu | Current walkthrough |
| Why did that train earn so much? | [Operating guide](operations.md) | Current rules and worked examples |
| How does money work in the original, in ours and in the remake? | [The economy in plain language](economy.md) | Findings, how sure we are, and what is unknown |
| How hard is each map, and which lines pay? | [Balance study](balance.md) | Past figures, kept as history |
| Why is my train held? | [Signals](operations.md#signals) | Current rules and a measured comparison |
| How do I hold a town against a rival? | [Rivals and rate wars](operations.md#rivals-and-rate-wars) | Current rules and trial results |
| How do bonds, shares and takeovers work? | [Bonds, stock and takeovers](operations.md#bonds-stock-and-takeovers) | Current rules, with a worked purchase of 60,000 shares |
| Can a rival take my railway? | [Takeovers](operations.md#takeovers) and [the economy](operations.md#the-economy) | How to stop one, and what a boom changes |
| Where can I ship goods? | [Scenario atlas](atlas.md) | All centered town pairs and alternate depot coverage |
| How do I design a new map? | [Scenario authoring](scenarios.md) | Configuration and playability checks |
| How does the code work? | [Code walkthrough](walkthrough.md) | Startup, main flows and traps |
| Where do I change the simulation? | [Architecture](architecture.md) | Current modules, event order and invariants |
| What does a save contain? | [Saves](saves.md) | The current format and what restore checks |
| How do I check a release? | [Release and playtest guide](testing.md) | Tests, browser checks and defect reports |
| What was documented in the historical reference? | [Feature inventory](inventory.md) | Evidence, gaps and book leads |
| How does our plan compare with the original game? | [Original game research](research.md) | Evidence, agreed pay direction and recommended build order |
| What was seen when playing the original? | [Play notes](original-play-notes.md) | Observations of the 1990 game, in a browser |
| What did the other versions of the series have? | [Series notes](series.md) | Direction, facts from a fan wiki, and what we plan to use |
| What is behind the Japan map? | [Research for Japan](research-japan.md) | What was used, corrected or left for later |
| What is behind the South Africa map? | [Research for South Africa](research-south-africa.md) | What was used, corrected or left for later |
| What is behind the Australia map? | [Research for Australia](research-australia.md), [town figures](data/australia-cities.csv) | What was used, changed or left for later |
| What is behind the South America map? | [Research for South America](research-south-america.md), [town figures](data/south-america-cities.csv) | What was used, changed or left for later |
| What is behind the India map? | [Research for India](research-india.md), [town figures](data/india-cities.csv) | What was used, changed or left for later |
| Which engines does Australia have? | [Research for Australian locomotives](research-australia-engines.md) | 23 real types built, and five in reserve |
| Which engines does South America have? | [Research for South American locomotives](research-south-america-engines.md) | 26 real types built, and some in reserve |
| Which engines does India have? | [Research for Indian locomotives](research-india-engines.md) | 26 real types, sold on the India map |
| How are the opening, sound and logos made? | [Opening, sound and logos](opening.md) | Current behavior, and how to change them |
| How accessible is the game, and does it work on a phone? | [Accessibility and mobile check](accessibility.md) | Findings of 2026-12-26 and a suggested order of work |
| Why is there so much clicking, and what would cut it? | [Interface study](interface-study.md) | Research of 2026-12-27 and proposals |
| What does a station tell you, and how could it tell it better? | [Station study](station-study.md) | Research of 2026-12-27 and proposals |
| Would a player of the original recognize this game, and what is missing? | [Recognition study](recognition-study.md) | Research of 2026-12-27 and proposals |
| What should a century of play feel like? | [Design brief](design.md) | Proposed progression and acceptance cases |

## Proposed systems

| Player decision | Specification | First check |
| --- | --- | --- |
| Keep or replace an engine? | [Modernization](modernization.md), built in some form | Cross a tariff boundary and reconcile cash |
| Reroute after a mill closes? | [Changing world](world.md), partly built | Preserve reserved loads, passengers and the scenario goal |
| Add another train or a passing track? | [Dispatch](dispatch.md), partly built | Hold opposing traffic until the last coach clears |
| Lose the company or merge another? | [Companies](companies.md), mostly built | What is still proposed |

The opening examples follow the current rules. The [survey fix](https://github.com/keiserjb/first-spike/commit/a08d4b001a00a28c3f9a69e73e635d0eaa7073ee) exposes town demand in the preview. Rates fall, engines age and new models arrive as the calendar advances. The **Books** page shows the operating result after upkeep.

## Keeping this useful

When a rule changes, update the worked example and the test that checks it. When storage changes, document the oldest input you can still import and what happens to a train in motion. When a proposal becomes playable, update its inventory row and link the evidence. Keep historical observations tied to an edition and page. Label new balance values as First Spike choices.

If a source and the build disagree, describe them separately. For example, the [passenger audit](inventory.md#passenger-audit) records evidence about journey time. The [operating guide](operations.md#what-a-ticket-pays) gives the actual equation used here.

Last updated: 2026-12-28 by Claude
