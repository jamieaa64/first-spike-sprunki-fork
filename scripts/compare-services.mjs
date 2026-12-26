// Run with Node 24 from the repository root. Each row starts a fresh railway.
import { createSimulation, engines, shuttle } from '../src/sim.ts'
import { valley } from '../src/scenarios.ts'
import { normalClimate } from '../src/finance.ts'

// The economy stays at normal times, so figures compare across versions. The
// yearly draw still happens.
function holdNormal(s) {
  Object.defineProperty(s, 'climate', {
    enumerable: true,
    get: () => normalClimate,
    set: () => {},
  })
}

// Marks every station as long established, without rivals, debt or a president
// to replace.
function settle(s) {
  s.competition = 'off'
  holdNormal(s)
  s.bonds = []
  s.shares.treasury = s.shares.total / 2
  s.opened = s.opened.map((month) => (month === null ? null : -1))
}

// Priority offers are chance income, so each one is dropped as it appears.
function run(s, seconds) {
  for (let i = 0; i < seconds; i++) {
    sim.tick(s, 1)
    s.priority = null
    for (const t of s.trains) t.priority = false
  }
}

const seconds = 600
const sim = createSimulation(valley)
const results = []
for (const cargo of ['Passengers', 'Timber', 'Mail']) {
  for (const model of engines.filter(({ id }) =>
    ['american', 'ten-wheeler'].includes(id),
  )) {
    for (const cars of [1, 2, 4]) {
      const s = sim.fresh()
      if (!sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
        throw Error('Cannot build centered Pine Ridge to Mill Creek')
      // Compare normal rates, not the double rates of a new station.
      settle(s)
      const stops = shuttle(0, 1, cargo, cars)
      const quote = sim.forecast(s, stops, model.id)
      if (!sim.dispatch(s, stops, model.id))
        throw Error(sim.service(s, stops, model.id).error)
      const train = s.trains[0]
      const outlay = valley.cash - s.cash
      run(s, seconds)
      const upkeep = s.books.reduce(
        (sum, b) => sum + b.trainUpkeep + b.lineUpkeep,
        0,
      )
      if (s.cash !== valley.cash - outlay + train.revenue + upkeep)
        throw Error('Update the comparison for changes to company accounting')
      results.push({
        cargo,
        engine: model.name,
        cars,
        outlay,
        oneWay: train.duration,
        openingRate: quote.loads[0][0].pay,
        delivered: cargo === 'Passengers' ? s.passengers.riders : s.loads,
        receipts: train.revenue,
        upkeep,
        cash: s.cash,
      })
    }
  }
}
console.table(results)

// Extra capital isolates physical throughput from the wait to finance a branch.
const chain = [
  [0, 1, 'Timber'],
  [1, 3, 'Lumber'],
  [3, 0, 'Furniture'],
]
const stages = []
for (let count = 1; count <= chain.length; count++) {
  const s = sim.fresh(25000)
  for (const [a, b, cargo] of chain.slice(0, count)) {
    if (
      !sim.pathBetween(s, a, b).length &&
      !sim.build(s, [sim.towns[a].p, sim.towns[b].p])
    )
      throw Error('Cannot construct branch for ' + cargo)
    settle(s)
    if (!sim.dispatch(s, shuttle(a, b, cargo, 2), 'american'))
      throw Error('Cannot dispatch ' + cargo)
  }
  const outlay = 25000 - s.cash
  run(s, seconds)
  stages.push({
    services: count,
    outlay,
    timberDelivered: s.markets[1].delivered.Timber,
    lumberDelivered: s.markets[3].delivered.Lumber,
    furnitureDelivered: s.markets[0].delivered.Furniture,
    millStock: s.markets[1].stock.Lumber,
    workshopStock: s.markets[3].stock.Furniture,
    cash: s.cash,
  })
}
console.table(stages)
