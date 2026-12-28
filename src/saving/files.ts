// Railways kept as files, to move them between browsers or keep a copy.
import { scenarios, startingIn } from '../maps/scenarios.ts'
import { date } from '../rules/books.ts'
import { createSimulation, type State } from '../sim/sim.ts'

// Far above the largest railway, and small enough to read at once.
export const largest = 20_000_000

// Letters of any alphabet are fine in a file name. Marks and spaces are not.
export function fileName(s: State) {
  const { year, month } = date(s.calendar, s.time)
  const name = s.name.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '')
  return `${[name || 'first-spike', s.scenarioId, year, String(month + 1).padStart(2, '0')].join('-')}.json`
}

// Reads a file with the same checks as a railway kept in the browser. Throws
// when it is not a railway this game can open.
export function readFile(text: string) {
  const { scenarioId, start } = JSON.parse(text)
  const map = scenarios.find(({ id }) => id === scenarioId)
  if (!map) throw Error('The file is for no map of this game')
  const railway = createSimulation(startingIn(map, start)).restore(text)
  return { id: map.id, title: map.title, data: JSON.stringify(railway) }
}
