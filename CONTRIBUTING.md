# Contributing

Thank you for looking. First Spike is in active development.

## Reporting a problem

Open a [GitHub issue](https://github.com/keiserjb/first-spike/issues). Say which map and year you played, your browser and screen size, what you did, what you expected and what happened.

## Changing the game

Open an issue before a large change, so the direction can be agreed.

- Keep the simulation free of browser code. That means `src/sim/`, `src/rules/`, `src/maps/` and the `.ts` files in `src/engines/`.
- Raise the save version when stored state changes. Write no converters. See [saves](docs/saves.md).
- The game should play authentically. Prefer the original game's rule to an invented one, and record why when you differ.
- Use your own names and art. Locomotives are the exception: they are real historical types under their real names. Prices, pay, upkeep and supply follow the original. See [money](docs/operations.md#money). Do not copy code, art, sound or text from Railroad Tycoon or any other work you may not share.
- Keep the look the game has now.
- Label documentation as current behavior or proposal. Cite a source for any claim about the original game. Put facts from books and sites in your own words.
- Link every file in `docs/` from [docs/README.md](docs/README.md).
- Credit any new library or data source in [CREDITS.md](CREDITS.md) and [public/licenses.txt](public/licenses.txt).

## Before a pull request

Use Node 24.

```sh
npm ci
npm test
npm run build
```

The [release and playtest guide](docs/testing.md) has checks to make in a browser.

## License

What you contribute is under the same license as the rest of the game, the [GNU General Public License](LICENSE), version 3 or any later version. Send only work that you have the right to share that way. If AI tools wrote a large part of it, please say so.
