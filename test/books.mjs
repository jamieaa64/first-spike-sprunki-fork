import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createSimulation } from '../src/sim.ts'
import { bend, valley } from '../src/scenarios.ts'
import { accounts, annual, closing, date } from '../src/books.ts'

const fixture = (name) =>
  readFileSync(new URL('./fixtures/' + name + '.json', import.meta.url), 'utf8')

// One timber train takes 8 seconds each way, so loads arrive on seconds 8,
// 24, 40 and so on.
function railway(secondsPerMonth = 30) {
  const sim = createSimulation({ ...valley, secondsPerMonth })
  const s = sim.fresh()
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  assert.ok(sim.dispatch(s, 0, 1, 'sparrow', 'Timber'))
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
  // The first load arrives on second 8, which opens the second month.
  const { sim, s } = railway(8)
  const before = s.cash
  // January's bills, dated before the delivery.
  const bills = 66 + 87
  sim.tick(s, 7)
  assert.equal(s.books.length, 1)
  sim.tick(s, 1)
  assert.equal(s.books.length, 2)
  assert.equal(s.books[0].freight, 0)
  assert.equal(s.books[1].opening, before - bills)
  assert.equal(s.books[1].freight, 2596)
})

test('the books explain every dollar, by year and by kind of traffic', () => {
  const { sim, s } = railway(5)
  sim.dispatch(s, 0, 1, 'sparrow', 'Passengers')
  sim.dispatch(s, 1, 0, 'sparrow', 'Mail')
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
  assert.equal(total('construction'), -28400)
  assert.equal(total('equipment'), -48000)
  for (const a of accounts) if (a !== 'interest') assert.notEqual(total(a), 0)
})

test('an older save starts its calendar with an opening balance', () => {
  const sim = createSimulation(bend)
  const s = sim.restore(fixture('cedar-bend-v4'))
  assert.equal(s.time, 12.25)
  assert.deepEqual(date(s.calendar, s.time), { year: 1872, month: 0 })
  assert.equal(s.books.length, 1)
  assert.equal(s.books[0].opening, 38075)
  assert.equal(closing(s.books[0]), 38075)
  assert.deepEqual(
    s.trains.map((t) => [t.id, t.owner, t.engine]),
    [
      [1, 'player', 'sparrow'],
      [2, 'player', 'sparrow'],
    ],
  )
  // A converted save must not be converted again.
  sim.tick(s, 20)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  assert.ok(sim.dispatch(s, 1, 2, 'sparrow', 'Mail'))
  assert.equal(s.trains.at(-1).id, 3)
})

test('version 6 save reopens unchanged and keeps running', () => {
  const sim = createSimulation(valley)
  const raw = fixture('iron-valley-v6')
  const s = sim.restore(raw)
  assert.deepEqual(s, JSON.parse(raw))
  assert.deepEqual([s.time, s.cash, s.books.length], [62.5, 31440, 13])
  // Depots, track, two engines and one extra car, then every receipt.
  const receipts = s.trains.reduce((n, t) => n + t.revenue, 0)
  const bills = s.books.reduce((n, b) => n + b.trainUpkeep + b.lineUpkeep, 0)
  assert.ok(bills < 0)
  assert.equal(
    s.cash,
    valley.cash - 26900 - 16000 - 29000 - 2400 + receipts + bills,
  )
  sim.tick(s, 10)
  assert.equal(s.books.length, 15)
})

test('restore rejects books and identities that do not add up', () => {
  const { sim, s } = railway(5)
  sim.dispatch(s, 0, 1, 'sparrow', 'Mail')
  sim.tick(s, 30)
  assert.ok(sim.restore(JSON.stringify(s)))
  for (const change of [
    (b) => b.cash++,
    (b) => b.books[2].opening++,
    (b) => b.books.pop(),
    (b) => (b.calendar.epoch = -1),
    (b) => (b.calendar.secondsPerMonth = 0),
    (b) => b.towns.reverse(),
    (b) => (b.trains[1].id = b.trains[0].id),
    (b) => (b.trains[0].id = b.nextTrain),
    (b) => (b.trains[0].owner = 'rival'),
    (b) => (b.track[0][2] = 'rival'),
    (b) => (b.stationOwners[0] = null),
    (b) => (b.version = 7),
  ]) {
    const bad = structuredClone(s)
    change(bad)
    assert.throws(() => sim.restore(JSON.stringify(bad)), String(change))
  }
})
