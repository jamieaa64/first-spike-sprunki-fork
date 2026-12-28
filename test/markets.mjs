import test from 'node:test'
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
} from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'
import { rate } from '../src/rules/pay.ts'
import { engineModel } from '../src/engines/engines.ts'
const run = (s, a, b, engine, cargo, cars) =>
  dispatch(s, shuttle(a, b, cargo, cars), engine)
const loads = (t) => t.cars.filter((car) => car.load).length
function network() {
  const s = fresh(3000000)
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
    [0, 3, 'american', 'Gold dust'],
    [0, 1, 'american', 'Mail', 0],
    [0, 1, 'american', 'Timber', 9],
  ])
    assert.equal(run(s, ...args), false)
  assert.deepEqual(s, before)
  assert.ok(run(s, 1, 3, 'american', 'Mail'))
})
test('partial loads reserve stock and orders at purchase and pay on delivery only', () => {
  const s = network()
  s.markets[0].stock.Timber = 3
  s.markets[1].orders.Timber = 2
  const cash = s.cash
  assert.ok(run(s, 0, 1, 'american', 'Timber', 4))
  const t = s.trains[0]
  assert.equal(s.cash, cash - engineModel('american').price)
  assert.equal(loads(t), 2)
  assert.equal(s.markets[1].orders.Timber, 0)
  assert.equal(s.markets[0].stock.Timber, 1)
  const d = t.duration
  tick(s, d - 1)
  assert.equal(s.earned, 0)
  tick(s, 1)
  assert.equal(s.earned, 2 * rate('Timber', Math.hypot(6, 4), d, 1872, 1872, 4))
  assert.equal(s.markets[1].stock.Paper, 2)
  assert.equal(loads(t), 0)
})
test('timber becomes paper, and the paper is sold in a town', () => {
  const s = network()
  for (const [a, b, c] of [
    [0, 1, 'Timber'],
    [1, 3, 'Paper'],
  ])
    assert.ok(run(s, a, b, 'american', c))
  const [t, m] = s.trains
  assert.equal(loads(m), 0)
  tick(s, t.duration)
  assert.equal(loads(m), 1)
  assert.equal(s.markets[1].stock.Paper, 0)
  tick(s, m.duration)
  assert.equal(s.markets[3].delivered.Paper, 1)
  assert.equal(
    s.earned,
    s.trains.reduce((total, t) => total + t.revenue, 0),
  )
})
test('orders recover and warehouse capacity throttles an upstream train', () => {
  const s = network()
  s.markets[1].stock.Paper = 12
  s.markets[1].orders.Timber = 0
  run(s, 0, 1, 'american', 'Timber', 4)
  tick(s, 7)
  assert.equal(loads(s.trains[0]), 0)
  assert.equal(s.markets[1].orders.Timber, 0)
  // An order opens again, but the full warehouse still takes nothing.
  tick(s, 1)
  assert.equal(s.markets[1].orders.Timber, 1)
  assert.equal(loads(s.trains[0]), 0)
  s.markets[1].stock.Paper = 11
  tick(s, 1)
  assert.equal(loads(s.trains[0]), 1)
  tick(s, 1000)
  assert.ok(s.markets[1].stock.Paper <= 12)
})
test('irregular frames and mid-trip save preserve inventory and payments', () => {
  let s = network()
  run(s, 0, 1, 'ten-wheeler', 'Timber', 3)
  run(s, 1, 3, 'american', 'Paper', 4)
  run(s, 3, 2, 'ten-wheeler', 'Food', 3)
  const other = structuredClone(s)
  for (let j = 0; j < 100; j++) {
    tick(s, 0.03)
    tick(s, 0.97)
    if (j === 39) s = restore(JSON.stringify(s))
  }
  tick(other, 100)
  assert.deepEqual(s, other)
})
