// Writes docs/handbook/ from the words of the game's own Handbook, so that it
// can be read without opening the game. Run it after changing src/handbook.ts.
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { chapters, factsOf, ground } from '../src/handbook.ts'
import { scenarios } from '../src/scenarios.ts'
import { createSimulation } from '../src/sim.ts'

const table = (head, rows) =>
  [head, head.map(() => '---'), ...rows].map((row) => `| ${row.join(' | ')} |`).join('\n')

// Each file's name and text.
export function pages() {
  const map = scenarios.find(({ id }) => id === 'eastern-usa')
  const sim = createSimulation(map)
  const book = chapters({
    ...factsOf(sim, sim.fresh()),
    level: 'branch',
    rivals: 'friendly',
    complex: true,
  })
  const file = (i) => `${String(i + 1).padStart(2, '0')}-${book[i].id}.md`
  const link = (i, before, after) => `[${before}${book[i].title}${after}](${file(i)})`
  const made = {
    'README.md': [
      '# The Handbook',
      'How to play First Spike, as told in the game itself. In the game, choose **Handbook** above the map, or **?** at the top of a panel.',
      `The Handbook in the game follows the map and rules you play with. These pages are for a new game on ${map.title}, beginning in ${map.year}, on the easiest level, with friendly rivals and the complex economy. Years, freight, money and some rules differ elsewhere.`,
      book.map((_, i) => `${i + 1}. ${link(i, '', '')}`).join('\n'),
      '[Play the game](https://first-spike.vercel.app) · [About the project](../../README.md)',
    ].join('\n\n') + '\n',
  }
  book.forEach((chapter, i) => {
    const parts = [`# ${chapter.title}`, '[Contents](README.md)']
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
  const folder = new URL('../docs/handbook/', import.meta.url)
  mkdirSync(folder, { recursive: true })
  const made = pages()
  for (const name of readdirSync(folder)) if (!(name in made)) rmSync(new URL(name, folder))
  for (const [name, text] of Object.entries(made)) writeFileSync(new URL(name, folder), text)
}
