import test from 'node:test'
import assert from 'node:assert/strict'
import { stopTime } from '../src/rules/trains.ts'
import { settle } from './support/settle.mjs'
import {
  fresh,
  build,
  tick,
  towns,
  survey,
  dispatch,
  service,
  shuttle,
  createSimulation,
  pathBetween,
  cell,
  restore,
  position,
  x,
  y,
} from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'
import { rate } from '../src/rules/pay.ts'
const bills = (s) =>
  s.books.reduce((sum, m) => sum + m.trainUpkeep + m.lineUpkeep, 0)
const [a, b, c, d, e] = towns.map((t) => t.p)
test('invalid, unaffordable, or duplicate construction never charges', () => {
  const s = fresh()
  for (const plan of [
    [],
    [a],
    [a, a],
    [a, -1],
    [a, cell(11, 4)],
    [a, cell(21, 0), c],
  ])
    assert.equal(build(s, plan), false)
  assert.equal(s.cash, 1000000)
  assert.ok(build(s, [a, b]))
  const before = structuredClone(s)
  assert.equal(build(s, [b, a]), false)
  assert.deepEqual(s, before)
})
test('custom station and branch reuse existing track', () => {
  const s = fresh(),
    p = cell(2, 4)
  build(s, [p, b])
  assert.equal(s.stations[0], p)
  const q = survey(s, [p, b, c])
  assert.deepEqual(q, survey(s, [b, c]))
  assert.ok(build(s, [p, b, c]))
  assert.ok(pathBetween(s, 0, 2).includes(b))
  const sim = createSimulation(valley)
  const quote = (engine) => sim.forecast(s, shuttle(0, 2, 'Mail'), engine)
  assert.ok(
    quote('ten-wheeler').loads[0][0].pay > quote('american').loads[0][0].pay,
  )
  assert.ok(quote('ten-wheeler').legs[0] < quote('american').legs[0])
})
test('bridge and mountain premiums, reserve for first engine', () => {
  const s = fresh()
  const q = survey(s, [a, cell(16, 1), e])
  assert.ok(q.bridges > 0 && q.grades > 0)
  s.cash = survey(s, [a, b]).cost + 19999
  assert.equal(build(s, [a, b]), false)
})
test('disconnected stations cannot dispatch until linked', () => {
  const s = fresh()
  s.cash = 2000000
  build(s, [a, b])
  build(s, [d, e])
  const route = shuttle(0, 4, 'Timber')
  assert.equal(dispatch(s, route, 'american'), false)
  build(s, [b, d])
  assert.ok(dispatch(s, route, 'american'))
  assert.equal(service(s, route, 'ten-wheeler').error, '')
})
test('deliver once, return empty, resume from save', () => {
  const s = fresh()
  build(s, [a, b])
  settle(s)
  s.markets[0].stock.Timber = 6
  dispatch(s, shuttle(0, 1, 'Timber'), 'american')
  const train = s.trains[0],
    d = train.duration
  const cash = s.cash
  tick(s, d)
  const pay = rate('Timber', Math.hypot(6, 4), d, 1872, 1872, 4)
  assert.equal(s.cash, cash + pay + bills(s))
  assert.equal(position(s, train).x, x(b))
  assert.equal(position(s, train).y, y(b))
  tick(s, d + stopTime)
  assert.equal(s.loads, 1)
  const copy = restore(JSON.stringify(s))
  tick(copy, 5 * (d + stopTime))
  assert.equal(copy.loads, 4)
})
test('all five towns reachable and payments independent of frame rate', () => {
  const s = fresh()
  s.competition = 'off'
  s.cash = 5000000
  for (const [i, j, cargo] of [
    [0, 1, 'Timber'],
    [1, 2, 'Paper'],
    [1, 3, 'Paper'],
    [3, 4, 'Food'],
  ]) {
    assert.ok(build(s, [towns[i].p, towns[j].p]))
    assert.ok(dispatch(s, shuttle(i, j, cargo), 'american'))
    tick(s, 300)
  }
  const copy = structuredClone(s)
  tick(s, 120)
  for (let i = 0; i < 480; i++) tick(copy, 0.25)
  assert.deepEqual(s, copy)
})
