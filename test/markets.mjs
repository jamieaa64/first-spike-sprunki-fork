import test from 'node:test'
import { legacy } from './support/legacy.mjs'
import assert from 'node:assert/strict'
import {
  fresh,
  restore,
  build,
  dispatch,
  service,
  tick,
  towns,
  migrate,
} from '../src/sim.ts'
function network() {
  const s = fresh(300000)
  for (const [a, b] of [
    [0, 1],
    [1, 3],
    [3, 2],
    [0, 4],
  ])
    assert.ok(build(s, [towns[a].p, towns[b].p]))
  return s
}
test('invalid commodities, unfed factories and invalid train lengths do not charge', () => {
  const s = network(),
    before = structuredClone(s)
  for (const args of [
    [0, 3, 0, 'Timber'],
    [1, 3, 0, 'Lumber'],
    [0, 1, 0, 'Mail', 0],
    [0, 1, 0, 'Timber', 5],
  ])
    assert.equal(dispatch(s, ...args), false)
  assert.deepEqual(s, before)
  assert.ok(dispatch(s, 1, 3, 'sparrow', 'Mail'))
})
test('partial loads reserve stock and orders at purchase and pay on delivery only', () => {
  const s = network()
  s.markets[0].stock.Timber = 3
  s.markets[1].orders.Timber = 2
  const cash = s.cash
  assert.ok(dispatch(s, 0, 1, 'sparrow', 'Timber', 4))
  const t = s.trains[0]
  assert.equal(s.cash, cash - 23200)
  assert.equal(t.loaded, 2)
  assert.equal(s.markets[1].orders.Timber, 0)
  assert.equal(s.markets[0].stock.Timber, 1)
  assert.ok(dispatch(s, 0, 4, 'sparrow', 'Timber', 4))
  assert.equal(s.trains[1].loaded, 1)
  tick(s, t.duration - 1)
  assert.equal(s.earned, 0)
  tick(s, 1)
  assert.equal(s.earned, 2 * t.pay)
  assert.equal(s.markets[1].stock.Lumber, 2)
  assert.equal(t.loaded, 0)
})
test('one load moves through sawmill, furniture workshop and retail market', () => {
  const s = network()
  for (const [a, b, c] of [
    [0, 1, 'Timber'],
    [1, 3, 'Lumber'],
    [3, 2, 'Furniture'],
  ])
    assert.ok(dispatch(s, a, b, 'sparrow', c))
  const [t, m, w] = s.trains
  assert.equal(m.loaded + w.loaded, 0)
  tick(s, t.duration)
  assert.equal(m.loaded, 1)
  assert.equal(s.markets[1].stock.Lumber, 0)
  tick(s, m.duration)
  assert.equal(w.loaded, 1)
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
  dispatch(s, 0, 1, 'sparrow', 'Timber', 4)
  tick(s, 23)
  assert.equal(s.trains[0].loaded, 0)
  assert.equal(s.markets[1].orders.Timber, 2)
  tick(s, 1)
  assert.equal(s.trains[0].loaded, 1)
  tick(s, 1000)
  assert.ok(s.markets[1].stock.Lumber <= 12)
})
test('irregular frames and mid-trip save preserve inventory and payments', () => {
  let s = network()
  dispatch(s, 0, 1, 'red-swift', 'Timber', 3)
  dispatch(s, 1, 3, 'sparrow', 'Lumber', 4)
  dispatch(s, 3, 2, 'red-swift', 'Furniture', 3)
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
  const { train } = service(s, 1, 3, 'sparrow')
  s.trains = [{ ...train, pay: 3900, elapsed: 2.3 }]
  delete s.markets
  const m = migrate(JSON.stringify(legacy(s)))
  assert.equal(m.trains[0].cargo, 'Mail')
  tick(m, train.duration)
  assert.equal(m.earned, 3900)
})
