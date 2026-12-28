import test from 'node:test'
import assert from 'node:assert/strict'
import { stopTime } from '../src/rules/trains.ts'
import { settle } from './support/settle.mjs'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { rate } from '../src/rules/pay.ts'
import { valley, bend } from '../src/maps/scenarios.ts'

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
  s.passengers.waiting[0] = 30
  s.passengers.waiting[1] = 7
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'american'))
  const cash = s.cash,
    t = s.trains[0],
    d = t.duration
  const pay = rate('Passengers', Math.hypot(6, 4), d, 1872, 1872, 4)
  // Each delivery is rounded to whole dollars.
  const fares = Math.round(20 * pay) + Math.round(7 * pay)
  assert.equal(riders(t), 20)
  assert.equal(s.passengers.waiting[0], 10)
  sim.tick(s, d)
  assert.equal(s.cash, cash + Math.round(20 * pay) + bills(s))
  assert.equal(riders(t), 0)
  sim.tick(s, stopTime)
  assert.equal(riders(t), 7)
  assert.equal(s.passengers.waiting[1], 0)
  sim.tick(s, 0.6)
  const copy = sim.restore(JSON.stringify(s))
  sim.tick(copy, d - 0.6)
  sim.tick(s, d - 0.6)
  assert.deepEqual(copy, s)
  assert.equal(s.passengers.riders, 27)
  assert.equal(s.passengers.fares, fares)
  assert.equal(s.cash, cash + fares + bills(s))
  sim.tick(s, stopTime)
  // Two of the ten left behind have given up waiting.
  assert.equal(riders(t), 8)
  assert.equal(t.trips, 2)
  sim.tick(idle, s.time)
  assert.deepEqual(s.markets, idle.markets)
  assert.equal(s.loads + s.earned, 0)
})
test('empty departures earn nothing and still reach return passengers', () => {
  const { sim, s } = line(bend)
  s.passengers.waiting[0] = 0
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Passengers', 2), 'american'))
  const t = s.trains[0]
  sim.tick(s, t.duration)
  assert.equal(t.revenue, 0)
  assert.equal(sim.objective(s).served, 0)
  sim.tick(s, stopTime)
  assert.ok(riders(t) > 0)
  sim.tick(s, t.duration)
  assert.deepEqual(sim.objective(s), {
    served: 2,
    total: 8,
    delivered: 0,
    won: false,
  })
})
test('faster engines raise fares far more than bulk rates', () => {
  const { sim, s } = line()
  const pay = (engine, c) =>
    sim.forecast(s, shuttle(0, 1, c), engine).loads[0][0].pay
  const gain = (c) => pay('ten-wheeler', c) / pay('american', c)
  assert.ok(gain('Passengers') > 1.4)
  assert.ok(gain('Timber') > 1 && gain('Timber') < 1.1)
})
test('an eastern depot serves the farm alongside the logging camp', () => {
  const { sim, s: center } = line()
  const s = settle(sim.fresh())
  assert.ok(!sim.options(0, 1, center.stations).includes('Grain'))
  assert.ok(sim.build(s, [sim.cell(4, 3), sim.towns[1].p]))
  assert.ok(sim.options(0, 1, s.stations).includes('Grain'))
  // Room for both, so that the timber does not pull over for the grain.
  for (const line of s.track) line[3] = true
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Grain'), 'american'))
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Timber'), 'american'))
  sim.tick(s, s.trains[0].duration)
  assert.equal(s.markets[1].stock.Paper, 1)
  assert.equal(s.markets[1].delivered.Grain, 1)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})
test('restore rejects a queue that cannot be', () => {
  const { sim, s } = line()
  assert.ok(sim.restore(JSON.stringify(s)))
  s.passengers.waiting[1] = -1
  assert.throws(() => sim.restore(JSON.stringify(s)), /Invalid save/)
})
