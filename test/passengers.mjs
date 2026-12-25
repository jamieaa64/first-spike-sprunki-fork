import test from 'node:test'
import { legacy } from './support/legacy.mjs'
import assert from 'node:assert/strict'
import { settle } from './support/settle.mjs'
import { createSimulation, shuttle } from '../src/sim.ts'
import { rate } from '../src/pay.ts'
import { valley, bend } from '../src/scenarios.ts'

const bills = (s) =>
  s.books.reduce((sum, m) => sum + m.trainUpkeep + m.lineUpkeep, 0)
function line(map = valley) {
  const sim = createSimulation(map),
    s = sim.fresh()
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  settle(s)
  return { sim, s }
}
const riders = (t) => t.cars.reduce((n, car) => n + (car.load?.amount ?? 0), 0)
test('30 out and 7 back with one coach, including reload on the return', () => {
  const { sim, s } = line({
    ...valley,
    sites: [],
    towns: valley.towns.map((t) => ({ ...t, demand: 0 })),
  })
  const idle = structuredClone(s)
  s.passengers.waiting[0][1] = 30
  s.passengers.waiting[1][0] = 7
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'sparrow'))
  const cash = s.cash,
    t = s.trains[0],
    d = t.duration
  const pay = rate('Passengers', Math.hypot(6, 4), d, 1872)
  // Each delivery is rounded to whole dollars.
  const fares = Math.round(20 * pay) + Math.round(7 * pay)
  assert.equal(riders(t), 20)
  assert.equal(s.passengers.waiting[0][1], 10)
  sim.tick(s, d)
  assert.equal(s.cash, cash + Math.round(20 * pay) + bills(s))
  assert.equal(riders(t), 7)
  assert.equal(s.passengers.waiting[1][0], 0)
  sim.tick(s, 0.6)
  const copy = sim.restore(JSON.stringify(s))
  sim.tick(copy, d - 0.6)
  sim.tick(s, d - 0.6)
  assert.deepEqual(copy, s)
  assert.equal(s.passengers.riders, 27)
  assert.equal(s.passengers.fares, fares)
  assert.equal(s.cash, cash + fares + bills(s))
  assert.equal(riders(t), 10)
  assert.equal(t.trips, 2)
  sim.tick(idle, d * 2)
  assert.deepEqual(s.markets, idle.markets)
  assert.equal(s.loads + s.earned, 0)
})
test('empty departures earn nothing and still reach return passengers', () => {
  const { sim, s } = line(bend)
  s.passengers.waiting[0][1] = 0
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Passengers', 2), 'sparrow'))
  const t = s.trains[0]
  sim.tick(s, t.duration)
  assert.equal(t.revenue, 0)
  assert.equal(sim.objective(s).served, 0)
  assert.ok(riders(t) > 0)
  sim.tick(s, t.duration)
  assert.deepEqual(sim.objective(s), { served: 2, delivered: 0, won: false })
})
test('faster engines raise fares far more than bulk rates', () => {
  const { sim, s } = line()
  const pay = (engine, c) =>
    sim.forecast(s, shuttle(0, 1, c), engine).loads[0][0].pay
  const gain = (c) => pay('red-swift', c) / pay('sparrow', c)
  assert.ok(gain('Passengers') > 1.4)
  assert.ok(gain('Timber') > 1 && gain('Timber') < 1.1)
  sim.tick(s, 6)
  assert.equal(s.passengers.waiting[0][1], 36)
  assert.equal(s.passengers.waiting[1][0], 24)
  sim.tick(s, 600)
  assert.equal(s.passengers.waiting[1][0], 120)
})
test('an eastern depot serves the farm alongside the logging camp', () => {
  const { sim, s: center } = line()
  const s = settle(sim.fresh())
  assert.ok(!sim.options(0, 1, center.stations).includes('Grain'))
  assert.ok(sim.build(s, [sim.cell(4, 3), sim.towns[1].p]))
  assert.ok(sim.options(0, 1, s.stations).includes('Grain'))
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Grain'), 'sparrow'))
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Timber'), 'sparrow'))
  sim.tick(s, s.trains[0].duration)
  assert.equal(s.markets[1].stock.Lumber, 1)
  assert.equal(s.markets[1].delivered.Grain, 1)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})
test('v3 keeps its freight train in transit and malformed queues are rejected', () => {
  const { sim, s } = line()
  const old = legacy(s)
  delete old.passengers
  old.time = 2
  old.trains = [
    {
      a: 0,
      b: 1,
      path: sim.pathBetween(s, 0, 1),
      engine: 0,
      elapsed: 2,
      duration: 8,
      pay: 2596,
      cargo: 'Timber',
      cars: 1,
      loaded: 1,
      trips: 0,
      revenue: 0,
    },
  ]
  const m = sim.restore(JSON.stringify(old))
  const t = m.trains[0]
  assert.deepEqual([t.moving, t.at, t.elapsed, t.duration], [true, 0, 2, 8])
  assert.deepEqual(t.cars, [
    {
      cargo: 'Timber',
      load: { from: 0, to: 1, amount: 1, since: 0, pay: 259.6 },
    },
  ])
  sim.tick(m, 6)
  assert.equal(m.earned, 260)
  m.passengers.waiting[1][0] = -1
  assert.throws(() => sim.restore(JSON.stringify(m)), /Invalid save/)
})
