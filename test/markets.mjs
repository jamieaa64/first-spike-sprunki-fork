import test from 'node:test'
import { legacy } from './support/legacy.mjs'
import assert from 'node:assert/strict'
import { settle } from './support/settle.mjs'
import {
  fresh,
  restore,
  build,
  dispatch,
  shuttle,
  createSimulation,
  tick,
  towns,
  migrate,
} from '../src/sim.ts'
import { valley } from '../src/scenarios.ts'
import { rate } from '../src/pay.ts'
const run = (s, a, b, engine, cargo, cars) =>
  dispatch(s, shuttle(a, b, cargo, cars), engine)
const loads = (t) => t.cars.filter((car) => car.load).length
function network() {
  const s = fresh(30000)
  for (const [a, b] of [
    [0, 1],
    [1, 3],
    [3, 2],
    [0, 4],
  ])
    assert.ok(build(s, [towns[a].p, towns[b].p]))
  return settle(s)
}
test('invalid commodities and invalid train lengths do not charge', () => {
  const s = network(),
    before = structuredClone(s)
  for (const args of [
    [0, 3, 'sparrow', 'Timber'],
    [0, 1, 'sparrow', 'Mail', 0],
    [0, 1, 'sparrow', 'Timber', 9],
  ])
    assert.equal(run(s, ...args), false)
  assert.deepEqual(s, before)
  assert.ok(run(s, 1, 3, 'sparrow', 'Mail'))
})
test('partial loads reserve stock and orders at purchase and pay on delivery only', () => {
  const s = network()
  s.markets[0].stock.Timber = 3
  s.markets[1].orders.Timber = 2
  const cash = s.cash
  assert.ok(run(s, 0, 1, 'sparrow', 'Timber', 4))
  const t = s.trains[0]
  assert.equal(s.cash, cash - 2320)
  assert.equal(loads(t), 2)
  assert.equal(s.markets[1].orders.Timber, 0)
  assert.equal(s.markets[0].stock.Timber, 1)
  assert.ok(run(s, 0, 4, 'sparrow', 'Timber', 4))
  assert.equal(loads(s.trains[1]), 1)
  const d = t.duration
  tick(s, d - 1)
  assert.equal(s.earned, 0)
  tick(s, 1)
  assert.equal(s.earned, 2 * rate('Timber', Math.hypot(6, 4), d, 1872))
  assert.equal(s.markets[1].stock.Lumber, 2)
  assert.equal(loads(t), 0)
})
test('one load moves through sawmill, furniture workshop and retail market', () => {
  const s = network()
  for (const [a, b, c] of [
    [0, 1, 'Timber'],
    [1, 3, 'Lumber'],
    [3, 2, 'Furniture'],
  ])
    assert.ok(run(s, a, b, 'sparrow', c))
  const [t, m, w] = s.trains
  assert.equal(loads(m) + loads(w), 0)
  tick(s, t.duration)
  assert.equal(loads(m), 1)
  assert.equal(s.markets[1].stock.Lumber, 0)
  tick(s, m.duration)
  assert.equal(loads(w), 1)
  tick(s, w.duration)
  assert.equal(s.markets[2].delivered.Furniture, 1)
  assert.equal(
    s.earned,
    s.trains.reduce((total, t) => total + t.revenue, 0),
  )
})
test('orders recover and warehouse capacity throttles an upstream train', () => {
  const s = network()
  s.markets[1].stock.Lumber = 12
  s.markets[1].orders.Timber = 0
  run(s, 0, 1, 'sparrow', 'Timber', 4)
  tick(s, 23)
  assert.equal(loads(s.trains[0]), 0)
  assert.equal(s.markets[1].orders.Timber, 2)
  tick(s, 1)
  assert.equal(loads(s.trains[0]), 1)
  tick(s, 1000)
  assert.ok(s.markets[1].stock.Lumber <= 12)
})
test('irregular frames and mid-trip save preserve inventory and payments', () => {
  let s = network()
  run(s, 0, 1, 'red-swift', 'Timber', 3)
  run(s, 1, 3, 'sparrow', 'Lumber', 4)
  run(s, 3, 2, 'red-swift', 'Furniture', 3)
  const other = structuredClone(s)
  for (let j = 0; j < 100; j++) {
    tick(s, 0.03)
    tick(s, 0.97)
    if (j === 39) s = restore(JSON.stringify(s))
  }
  tick(other, 100)
  assert.deepEqual(s, other)
})
test('v2 unsupported lines keep operating on mail, with original rates', () => {
  const s = network()
  const sim = createSimulation(valley)
  const duration = sim.forecast(s, shuttle(1, 3, 'Mail'), 'sparrow').legs[0]
  const path = sim.pathBetween(s, 1, 3)
  const old = legacy(s)
  old.trains = [
    { a: 1, b: 3, path, engine: 0, elapsed: 2.3, duration, pay: 3900 },
  ]
  delete old.markets
  const m = migrate(JSON.stringify(old))
  assert.equal(m.trains[0].cars[0].cargo, 'Mail')
  tick(m, duration)
  // The saved rate of $3,900 is a tenth after conversion.
  assert.equal(m.earned, 390)
})
