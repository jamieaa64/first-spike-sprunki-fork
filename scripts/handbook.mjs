// Writes docs/handbook/ from the words of the game's own Handbook, so that it
// can be read without opening the game. Run it after changing src/screens/handbook.ts.
// With a folder as its argument it writes the pages of the GitHub wiki there
// instead. .github/workflows/wiki.yml does that after each change.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chapters, factsOf, ground } from '../src/screens/handbook.ts'
import { scenarios } from '../src/maps/scenarios.ts'
import { createSimulation } from '../src/sim/sim.ts'

const table = (head, rows) =>
  [head, head.map(() => '---'), ...rows].map((row) => `| ${row.join(' | ')} |`).join('\n')

// Each file's name and text. A wiki names its pages by their titles, and shows
// the title and the list of pages by itself.
export function pages(wiki = false) {
  const map = scenarios.find(({ id }) => id === 'eastern-usa')
  const sim = createSimulation(map)
  const book = chapters({
    ...factsOf(sim, sim.fresh()),
    level: 'branch',
    rivals: 'friendly',
    complex: true,
  })
  const file = (i) =>
    wiki
      ? `${book[i].title.replace(/,/g, '').replace(/ /g, '-')}.md`
      : `${String(i + 1).padStart(2, '0')}-${book[i].id}.md`
  const link = (i, before, after) =>
    `[${before}${book[i].title}${after}](${wiki ? file(i).slice(0, -3) : file(i)})`
  const contents = book.map((_, i) => `${i + 1}. ${link(i, '', '')}`).join('\n')
  const made = {
    [wiki ? 'Home.md' : 'README.md']: [
      ...(wiki ? [] : ['# The Handbook']),
      'How to play First Spike, as told in the game itself. In the game, choose **Handbook** in the **Menu**, or **?** at the top of a panel or page.',
      `The Handbook in the game follows the map and rules you play with. These pages are for a new game on ${map.title}, beginning in ${map.year}, on the easiest level, with friendly rivals and the complex economy. Years, freight, money and some rules differ elsewhere.`,
      contents,
      wiki
        ? '[Play the game](https://first-spike.vercel.app) · [About the project](https://github.com/keiserjb/first-spike)'
        : '[Play the game](https://first-spike.vercel.app) · [About the project](../../README.md)',
      ...(wiki
        ? ['These pages are written from the game by a script, which replaces any change made here. To suggest one, open an [issue](https://github.com/keiserjb/first-spike/issues).']
        : []),
    ].join('\n\n') + '\n',
  }
  if (wiki) made['_Sidebar.md'] = `[Home](Home)\n\n${contents}\n`
  book.forEach((chapter, i) => {
    const parts = wiki ? [] : [`# ${chapter.title}`, '[Contents](README.md)']
    for (const s of chapter.sections) {
      parts.push(`## ${s.heading}`, ...s.text)
      if (s.picture === 'land')
        parts.push(table(['Ground', 'What to know'], ground.map(([name, , about]) => [name, about])))
      if (s.table?.rows.length) parts.push(table(s.table.head, s.table.rows))
    }
    parts.push(
      [i > 0 && link(i - 1, '‹ ', ''), i < book.length - 1 && link(i + 1, '', ' ›')]
        .filter(Boolean)
        .join(' · '),
    )
    made[file(i)] = parts.join('\n\n') + '\n'
  })
  return made
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const wiki = process.argv[2]
  const folder = wiki
    ? pathToFileURL(resolve(wiki) + '/')
    : new URL('../docs/handbook/', import.meta.url)
  mkdirSync(folder, { recursive: true })
  const made = pages(!!wiki)
  for (const name of readdirSync(folder))
    if (name.endsWith('.md') && !(name in made)) rmSync(new URL(name, folder))
  for (const [name, text] of Object.entries(made)) writeFileSync(new URL(name, folder), text)
}
