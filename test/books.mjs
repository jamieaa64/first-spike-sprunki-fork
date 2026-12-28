import test from 'node:test'
import assert from 'node:assert/strict'
import { settle } from './support/settle.mjs'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'
import { accounts, annual, closing, date } from '../src/rules/books.ts'

// One timber train takes 8 seconds each way, so loads arrive on seconds 8,
// 24, 40 and so on.
function railway(secondsPerMonth = 30) {
  const sim = createSimulation({ ...valley, secondsPerMonth })
  const s = sim.fresh()
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  settle(s, { engineShops: false })
  s.markets[0].stock.Timber = 6
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Timber'), 'american'))
  return { sim, s }
}

test('months close once, however the clock advances', () => {
  const { sim, s } = railway()
  const jump = structuredClone(s)
  let steps = structuredClone(s)
  sim.tick(jump, 60.25)
  for (let i = 0; i < 241; i++) {
    sim.tick(steps, 0.25)
    // Reload on both sides of the first close.
    if (i === 118 || i === 119) steps = sim.restore(JSON.stringify(steps))
  }
  assert.deepEqual(steps, jump)
  assert.equal(jump.books.length, 3)
  assert.deepEqual(date(jump.calendar, 29.75), { year: 1872, month: 0 })
  assert.deepEqual(date(jump.calendar, 30), { year: 1872, month: 1 })
  assert.deepEqual(date(jump.calendar, 360), { year: 1873, month: 0 })
})

test('a delivery on the first second of a month belongs to that month', () => {
  // The first load arrives on second 23, which opens the second month.
  const { sim, s } = railway(23)
  const before = s.cash
  // January's bills, dated before the delivery.
  const bills = 125 + 1133
  sim.tick(s, 22)
  assert.equal(s.books.length, 1)
  sim.tick(s, 1)
  assert.equal(s.books.length, 2)
  assert.equal(s.books[0].freight, 0)
  assert.equal(s.books[1].opening, before - bills)
  assert.equal(s.books[1].freight, 32586)
})

test('the books explain every dollar, by year and by kind of traffic', () => {
  const { sim, s } = railway(5)
  sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'american')
  sim.dispatch(s, shuttle(1, 0, 'Mail'), 'american')
  sim.tick(s, 200)
  const years = annual(s.calendar, s.books)
  assert.deepEqual(
    years.map((y) => y.year),
    [1872, 1873, 1874, 1875],
  )
  years.forEach((y, i) => {
    assert.equal(closing(y), y.closing)
    assert.equal(y.closing, years[i + 1]?.opening ?? s.cash)
  })
  const total = (a) => years.reduce((n, y) => n + y[a], 0)
  assert.equal(years[0].opening, valley.cash)
  assert.equal(total('fares'), s.passengers.fares)
  assert.equal(total('mail') + total('freight'), s.earned)
  assert.equal(total('construction'), -420000)
  assert.equal(total('equipment'), -90000)
  // Interest needs a debt, priority fees need an offer, and bonds and shares
  // need trades, none of which this run arranges. See test/priority.mjs and
  // test/finance.mjs. Lodging needs a restaurant: test/hotels.mjs. The bonus needs a map with a frontier: test/frontier.mjs.
  const idle = ['interest', 'priority', 'lodging', 'bonds', 'shares', 'bonus', 'embezzled']
  for (const a of accounts) if (!idle.includes(a)) assert.notEqual(total(a), 0)
})

test('restore rejects books and identities that do not add up', () => {
  const { sim, s } = railway(5)
  sim.dispatch(s, shuttle(0, 1, 'Mail'), 'american')
  sim.tick(s, 30)
  assert.ok(sim.restore(JSON.stringify(s)))
  for (const change of [
    (b) => b.cash++,
    (b) => b.books[2].opening++,
    (b) => (b.books[2].freight += 1000),
    (b) => (b.books[2].opening -= 1000),
    (b) => b.books.pop(),
    (b) => (b.calendar.epoch = -1),
    (b) => (b.calendar.secondsPerMonth = 0),
    (b) => b.towns.reverse(),
    (b) => (b.trains[1].id = b.trains[0].id),
    (b) => (b.trains[0].id = b.nextTrain),
    (b) => (b.trains[0].owner = 'rival'),
    (b) => (b.track[0][2] = 'rival'),
    (b) => (b.stationOwners[0] = null),
    (b) => b.version++,
  ]) {
    const bad = structuredClone(s)
    change(bad)
    assert.throws(() => sim.restore(JSON.stringify(bad)), String(change))
  }
})
