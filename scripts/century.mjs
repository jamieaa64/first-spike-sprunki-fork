// Run with Node 24 from the repository root. One network runs for a century
// under different rules for when to replace an engine.
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'
import { catalog } from '../src/engines/engines.ts'
import { annual, operating } from '../src/rules/books.ts'
import { normalClimate } from '../src/rules/finance.ts'

// The economy, the industries and the towns stay as they are, so figures
// compare across versions. The yearly draws still happen.
function hold(s) {
  const { sites } = s
  const people = [...s.people]
  const fix = (name, get) =>
    Object.defineProperty(s, name, { enumerable: true, get, set: () => {} })
  fix('climate', () => normalClimate)
  fix('sites', () => sites)
  fix('people', () => [...people])
}

const lines = [
  [0, 1],
  [1, 3],
  [1, 2],
  [3, 4],
]
const services = [
  [0, 1, 'Passengers', 1],
  [0, 3, 'Passengers', 2],
  [0, 1, 'Timber', 2],
  [1, 3, 'Lumber', 2],
  [3, 0, 'Furniture', 2],
  [0, 3, 'Mail', 2],
  [3, 0, 'Mail', 2],
  [4, 3, 'Coal', 2],
  [2, 3, 'Grain', 2],
]
// The fastest engine for mail and passengers, the strongest for freight.
function choose(cargo, year) {
  const fast = cargo === 'Mail' || cargo === 'Passengers'
  return catalog(year).reduce((best, m) =>
    (fast ? m.speed > best.speed : m.drag < best.drag) ? m : best,
  ).id
}
const results = []
for (const shops of [false, true])
  for (const life of [10, 15, 20, 30, Infinity]) {
    const sim = createSimulation(valley)
    const s = sim.fresh(30000)
    // Nine trains on a full map leave no room for rivals.
    s.competition = 'off'
    hold(s)
    // A career on the easiest level would end after 40 years.
    s.years = 101
    // No debt, and a treasury that keeps the president for all 100 years.
    s.bonds = []
    s.shares.treasury = s.shares.total / 2
    for (const [a, b] of lines)
      if (!sim.build(s, [sim.towns[a].p, sim.towns[b].p], 'masonry'))
        throw Error('Cannot build the network')
    // Signals are on, and nine trains jam single track. The main line from
    // Pine Ridge through Mill Creek to Kingsport gets a second one.
    for (const [a, b] of lines.slice(0, 2)) {
      const path = sim.pathBetween(s, a, b)
      if (!sim.doubleTrack(s, path[0], path[1]))
        throw Error('Cannot double the main line')
    }
    if (shops) for (const town of [1, 3]) sim.buildShop(s, town)
    for (let y = 0; y < 100; y++) {
      const year = sim.year(s)
      for (const [a, b, cargo, cars] of services)
        if (
          s.cash > 4500 &&
          !s.trains.some(
            (t) =>
              t.stops[0].town === a &&
              t.stops[1].town === b &&
              t.stops[0].cars[0] === cargo,
          )
        )
          sim.dispatch(s, shuttle(a, b, cargo, cars), choose(cargo, year))
      for (const t of s.trains)
        if (sim.age(s, t) >= life && s.cash > 3000)
          sim.replaceEngine(s, t.id, choose(t.stops[0].cars[0], year))
      sim.tick(s, 12 * valley.secondsPerMonth)
    }
    const years = annual(s.calendar, s.books)
    const result = (from) =>
      years
        .slice(from, from + 10)
        .reduce((n, y) => n + operating.reduce((m, a) => m + y[a], 0), 0)
    results.push({
      shops,
      replaceAt: life,
      trains: s.trains.length,
      firstDecade: result(0),
      fifthDecade: result(40),
      lastDecade: result(90),
      cash: s.cash,
    })
  }
console.table(results)
