// Run with Node 24 from the repository root. Each row starts a fresh railway.
import { createSimulation, engines } from '../src/sim.ts'
import { valley } from '../src/scenarios.ts'

const seconds = 600
const sim = createSimulation(valley)
const results = []
for (const cargo of ['Passengers', 'Timber', 'Mail']) {
  for (const model of engines.slice(0, 2)) {
    for (const cars of [1, 2, 4]) {
      const s = sim.fresh()
      if (!sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
        throw Error('Cannot build centered Pine Ridge to Mill Creek')
      const quote = sim.service(s, 0, 1, model.id, cargo, cars)
      if (!sim.dispatch(s, 0, 1, model.id, cargo, cars))
        throw Error(quote.error)
      const train = s.trains[0]
      const outlay = valley.cash - s.cash
      sim.tick(s, seconds)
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
        openingRate: quote.train.pay,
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
  const s = sim.fresh(250000)
  for (const [a, b, cargo] of chain.slice(0, count)) {
    if (
      !sim.pathBetween(s, a, b).length &&
      !sim.build(s, [sim.towns[a].p, sim.towns[b].p])
    )
      throw Error('Cannot construct branch for ' + cargo)
    if (!sim.dispatch(s, a, b, 'sparrow', cargo, 2))
      throw Error('Cannot dispatch ' + cargo)
  }
  const outlay = 250000 - s.cash
  sim.tick(s, seconds)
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
