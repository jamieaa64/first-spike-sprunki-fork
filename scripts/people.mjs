// Writes the people of each city into the regions that are already drawn, without
// drawing them again. Tells which sizes change.
//
//   node scripts/people.mjs <folder with the downloads>
//
// It needs only two of the downloads that region.mjs lists: the census table and
// ne_10m_populated_places_simple.
import { readFileSync, writeFileSync } from 'node:fs'
import { census, rounded } from './population.mjs'
import { regions } from './regions.mjs'

for (const [id, region] of Object.entries(regions)) {
  const { places, peopleOf, size } = census(process.argv[2], region)
  const { cities } = await import(`../src/maps/regions/${id}.ts`)
  const url = new URL(`../src/maps/regions/${id}.ts`, import.meta.url)
  let text = readFileSync(url, 'utf8')
  for (const [key, name, , , , sizes] of cities) {
    const full = region.names.find((n) => n.replace(/, .*/, '') === name)
    const found = region.at?.[full]
      ? undefined
      : places
          .filter(
            (q) =>
              q.name === (region.aka?.[full] ?? full) &&
              (region.countries ?? ['United States of America', 'Canada']).includes(q.adm0name) &&
              (!region.states[full] || q.adm1name === region.states[full]),
          )
          .sort((a, b) => b.pop_max - a.pop_max)[0]
    const people = peopleOf(full, found)
    if (people.map(size).join() !== sizes.join()) console.log(name, 'was', sizes.join(), 'is', people.map(size).join())
    text = text.replace(
      new RegExp(`^(  \\['${key}',.*?\\d, )\\[[^\\]]*\\](?:, \\[[^\\]]*\\])?\\],$`, 'm'),
      (_, row) => `${row}[${people.map(size)}], [${peopleOf(full, found, true).map(rounded)}]],`,
    )
  }
  if (!text.includes('Then the people'))
    text = text
      .replace('// other city in six normal seconds.\n', '// other city in six normal seconds. Then the people it had in those years.\n')
      .replace('  number[],\n][] = [', '  number[],\n  number[],\n][] = [')
  writeFileSync(url, text)
  console.log(id, cities.length)
}
