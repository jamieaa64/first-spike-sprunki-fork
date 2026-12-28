# First Spike

A railroad company game that runs in your browser. Lay track, place stations, buy real locomotives, haul passengers and goods, and fight rival railroads for the towns. It is inspired by Sid Meier's Railroad Tycoon (1990), with our own code, art and sound.

**[Play it at first-spike.vercel.app](https://first-spike.vercel.app)** · **[Read the Handbook](docs/handbook/README.md)**

![The title picture of First Spike: a steam train with lit coaches crosses a trestle at sunset, under the game's name in large pixel letters.](public/share.png)

![Trains run between Liverpool, Manchester and Leeds on the map of England, past row houses, cottages, mines and mills. A small scene shows a train at night under fireworks, for 1,000 passengers carried.](docs/images/close-up.png)

To run your own copy you need Node 24 and npm:

```sh
npm ci
npm run dev
```

Then open the address it prints.

First Spike is in active development. Rules and balance still change, and a game saved by an older version may not load.

## Maps

| Map | Starts | Size | Goal |
| --- | ---: | --- | --- |
| Eastern USA | 1830 | 256 × 192 | Build the best railway you can before you retire |
| Western USA | 1866 | 256 × 192 | The same |
| England | 1828 | 256 × 192 | The same |
| Central Europe | 1900 | 256 × 192 | The same |
| Japan | 1872 | 256 × 192 | The same |
| South Africa | 1886 | 256 × 192 | The same |
| Australia | 1855 | 256 × 192 | The same |
| South America | 1870 | 256 × 192 | The same |
| India | 1856 | 256 × 192 | The same |
| Great Divide | 1872 | 64 × 40 | Serve twenty towns |
| Cedar Bend | 1872 | 28 × 17 | Serve eight towns and deliver ten carloads of paper |
| Iron Valley | 1872 | 22 × 14 | Serve five towns |

Every railway opens with 1,000,000, half of it borrowed. The nine large maps use real coasts, rivers, heights and cities. They can also begin in [other years](docs/operations.md#starting-years). The three small maps suit a short game. The [operating guide](docs/operations.md#eastern-usa) describes each large map.

![The map of Japan in 1969. The player's railway is in the north, and two rivals hold the towns around Tokyo and Osaka.](docs/images/rivals.png)

## Your first game

1. Open the game and press a key to start the opening. Press again to skip it.
2. Choose **New railroad**. Pick Iron Valley for a short first game, then **Lay the first rail**.
3. Press **Build track** above the map, drag a line between two towns, then press the red **Build track** button.
4. Press **Station** and place one on your track at each town.
5. Open **Trains** and buy an engine and its cars. The panel beside the map suggests a good first run.
6. The game starts paused. Choose **1×**, **2×** or **5×** to run the clock.

The [first game walkthrough](docs/first-game.md) takes you through all of Iron Valley.

## Features

- Track with bridges, tunnels, hills, second tracks and [signals](docs/operations.md#signals). Japan has ferries. Trains turn at stations, at signal towers or around a triangle of track.
- 168 [locomotives](docs/operations.md#engines) of real types, sold by their years in the United States, Britain, Europe, Japan, South Africa, Australia, South America and India.
- [Local, Through, Express and Limited trains](docs/operations.md#train-types). A Local calls at every station on its line.
- Passengers, mail and freight, with [production chains](docs/operations.md#new-industries) that grow as the years pass.
- [Rival railroads and rate wars](docs/operations.md#rivals-and-rate-wars).
- [Bonds, shares and takeovers](docs/operations.md#bonds-stock-and-takeovers).
- Booms and panics, breakdowns, floods, priority shipments and named trains.
- Four [difficulty levels](docs/operations.md#difficulty-and-retirement), from a 40 to a 100 year career.
- An opening, music and sound effects in the manner of a PC game of about 1990. Press **M**, or **Sound on** in the menu, to silence them. See [opening and sound](docs/opening.md).
- Play by mouse, keyboard or touch. The [accessibility and mobile check](docs/accessibility.md) lists what still falls short.

![The locomotive guide, open at the green Iron Duke with its price and speeds, beside a list of British engines.](docs/images/locomotives.png)

The game saves by itself in your browser, one railway for each map. **Save to file** keeps a copy. **Continue on another device**, in the menu, gives a short code that opens the railway on a phone or another computer. Only that sends anything to a server, and it is deleted once it is opened, or within two days. See [saves](docs/saves.md).

## Running it

| Command | What it does |
| --- | --- |
| `npm ci` | Installs dependencies |
| `npm run dev` | Starts the game for development |
| `npm test` | Runs the simulation and documentation tests |
| `npm run build` | Type-checks and builds into `dist/`, which any web server can serve over HTTP |

## Documentation

The [handbook](docs/README.md) links everything. Start with the [operating guide](docs/operations.md) for the rules, [architecture](docs/architecture.md) or the [code walkthrough](docs/walkthrough.md) for the code, and the [research notes](docs/research.md) for sources. The [design brief](docs/design.md) holds the longer-term proposals.

`HANDOFF/` holds dated notes from one AI work session to the next. They record history and are not kept up to date.

## Contributing and problems

Please report problems and ideas in [GitHub issues](https://github.com/keiserjb/first-spike/issues). To change the game, read [CONTRIBUTING.md](CONTRIBUTING.md).

## License

Copyright (C) 2026 keiserjb. First Spike is free software under the [GNU General Public License](LICENSE), version 3 or any later version. You may use, change and share it, and what you share must stay under the same license. It comes with no warranty. The [credits](CREDITS.md) name the work of others in it, and say what the AI tools Codex and Claude Code did.

## Disclaimer

First Spike is an independent game, inspired by Sid Meier's Railroad Tycoon (1990). It is not affiliated with, or endorsed by, Sid Meier or the owners of the Railroad Tycoon games.
