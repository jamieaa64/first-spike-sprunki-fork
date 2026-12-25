import test from 'node:test'
import { legacy } from './support/legacy.mjs'
import assert from 'node:assert/strict'
import { createSimulation } from '../src/sim.ts'
import { valley, bend } from '../src/scenarios.ts'

const bills = (s) =>
  s.books.reduce((sum, m) => sum + m.trainUpkeep + m.lineUpkeep, 0)
function line(map = valley) {
  const sim = createSimulation(map),
    s = sim.fresh()
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  return { sim, s }
}
test('30 out and 7 back with one coach, including reload on the return', () => {
  const { sim, s } = line({
    ...valley,
    sites: [],
    towns: valley.towns.map((t) => ({ ...t, demand: 0 })),
  })
  const idle = structuredClone(s)
  s.passengers.waiting[0][1] = 30
  s.passengers.waiting[1][0] = 7
  assert.ok(sim.dispatch(s, 0, 1, 'sparrow', 'Passengers'))
  const cash = s.cash,
    t = s.trains[0]
  assert.equal(t.loaded, 20)
  assert.equal(s.passengers.waiting[0][1], 10)
  assert.equal(sim.dispatch(s, 1, 0, 'sparrow', 'Passengers'), false)
  sim.tick(s, t.duration)
  assert.equal(s.cash, cash + 20 * t.pay + bills(s))
  assert.equal(t.loaded, 7)
  assert.equal(s.passengers.waiting[1][0], 0)
  sim.tick(s, 0.6)
  const copy = sim.restore(JSON.stringify(s))
  sim.tick(copy, t.duration - 0.6)
  sim.tick(s, t.duration - 0.6)
  assert.deepEqual(copy, s)
  assert.equal(s.passengers.riders, 27)
  assert.equal(s.passengers.fares, 27 * t.pay)
  assert.equal(s.cash, cash + 27 * t.pay + bills(s))
  assert.deepEqual(t.ridersByLeg, [20, 7])
  assert.equal(t.loaded, 10)
  assert.equal(t.trips, 2)
  sim.tick(idle, t.duration * 2)
  assert.deepEqual(s.markets, idle.markets)
  assert.equal(s.loads + s.earned, 0)
})
test('empty departures earn nothing and still reach return passengers', () => {
  const { sim, s } = line(bend)
  s.passengers.waiting[0][1] = 0
  assert.ok(sim.dispatch(s, 0, 1, 'sparrow', 'Passengers', 2))
  const t = s.trains[0]
  sim.tick(s, t.duration)
  assert.equal(t.revenue, 0)
  assert.equal(sim.objective(s).served, 0)
  assert.ok(t.loaded > 0)
  sim.tick(s, t.duration)
  assert.deepEqual(sim.objective(s), { served: 2, delivered: 0, won: false })
})
test('faster engines raise fares far more than bulk rates', () => {
  const { sim, s } = line()
  const rate = (engine, c) => sim.service(s, 0, 1, engine, c).train.pay
  const gain = (c) => rate('red-swift', c) / rate('sparrow', c)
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
  const s = sim.fresh()
  assert.ok(!sim.options(0, 1, center.stations).includes('Grain'))
  assert.ok(sim.build(s, [sim.cell(4, 3), sim.towns[1].p]))
  assert.ok(sim.options(0, 1, s.stations).includes('Grain'))
  assert.ok(sim.dispatch(s, 0, 1, 'sparrow', 'Grain'))
  assert.ok(sim.dispatch(s, 0, 1, 'sparrow', 'Timber'))
  sim.tick(s, s.trains[0].duration)
  assert.equal(s.markets[1].stock.Lumber, 1)
  assert.equal(s.markets[1].delivered.Grain, 1)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})
test('v3 keeps its freight train in transit and malformed queues are rejected', () => {
  const { sim, s } = line()
  assert.ok(sim.dispatch(s, 0, 1, 'sparrow', 'Timber'))
  sim.tick(s, 2)
  const old = legacy(s)
  delete old.passengers
  delete old.trains[0].ridersByLeg
  assert.deepEqual(legacy(sim.restore(JSON.stringify(old))), legacy(s))
  s.passengers.waiting[1][0] = -1
  assert.throws(() => sim.restore(JSON.stringify(s)))
})
