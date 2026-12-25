import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim.ts'
import { valley } from '../src/scenarios.ts'
import { rate } from '../src/pay.ts'
import { shopPrice, shopRate } from '../src/engines.ts'
import { periodMonths } from '../src/books.ts'

// One month a second, so a fiscal period ends every 24 seconds.
const sim = createSimulation({ ...valley, secondsPerMonth: 1 })
const [pine, mill, , kingsport, ironHill] = sim.towns.map((_, i) => i)
const build = (s, a, b, world = sim) =>
  assert.ok(world.build(s, [world.towns[a].p, world.towns[b].p]))
function line(cash = 100000) {
  const s = sim.fresh(cash)
  build(s, pine, mill)
  return s
}
function start(s, stops, world = sim) {
  assert.ok(world.dispatch(s, stops, 'sparrow'))
  return s.trains.at(-1)
}
const timberPay = (seconds, year) =>
  rate('Timber', Math.hypot(6, 4), seconds, year)
// Sends one timber load from Pine Ridge to Mill Creek, 8 seconds away.
function delivery(leave, prepare = () => {}) {
  const s = line()
  sim.tick(s, leave)
  prepare(s)
  const t = start(s, shuttle(pine, mill, 'Timber'))
  const [{ load }] = t.cars
  sim.tick(s, 8)
  return { s, t, pay: timberPay(8, sim.year({ ...s, time: load.since })) }
}

test('a period is two years and reports its last month', () => {
  assert.equal(periodMonths, 24)
  const s = line()
  for (const [time, end] of [
    [0, { year: 1873, month: 11 }],
    [23, { year: 1873, month: 11 }],
    [24, { year: 1875, month: 11 }],
  ]) {
    sim.tick(s, time - s.time)
    assert.deepEqual(sim.periodEnd(s), end)
  }
})

test('double rates end exactly at the period boundary', () => {
  // Arrives on second 23, the last of the period.
  const before = delivery(15)
  assert.equal(before.s.time, 23)
  assert.equal(before.t.revenue, 2 * before.pay)
  // Picked up in the first period, delivered on the first second of the next.
  const after = delivery(16)
  assert.equal(after.s.time, 24)
  assert.equal(after.t.revenue, after.pay)
  assert.ok(sim.doubled(after.s, mill, 23.9))
  assert.ok(!sim.doubled(after.s, mill, 24))
})

test('only the destination decides the double rate', () => {
  const old = (town) => (s) => (s.opened[town] = -1)
  const newBuyer = delivery(0, old(pine))
  assert.equal(newBuyer.t.revenue, 2 * newBuyer.pay)
  const newSource = delivery(0, old(mill))
  assert.equal(newSource.t.revenue, newSource.pay)
})

test('riders pay double too, and the forecast says so', () => {
  const s = line()
  const stops = shuttle(pine, mill, 'Passengers')
  const quote = () => sim.forecast(s, stops, 'sparrow').loads[0][0].pay
  const fare = rate('Passengers', Math.hypot(6, 4), 8, 1872)
  assert.equal(quote(), 2 * fare)
  const t = start(s, stops)
  const aboard = t.cars[0].load.amount
  sim.tick(s, 8)
  assert.equal(s.passengers.fares, Math.round(2 * aboard * fare))
  s.opened[mill] = -1
  assert.equal(quote(), fare)
})

test('a station opened later in a period doubles only to the period end', () => {
  const s = line()
  assert.deepEqual(s.opened, [0, 0, null, null, null])
  sim.tick(s, 30)
  assert.ok(!sim.doubled(s, pine) && !sim.doubled(s, mill))
  build(s, mill, kingsport)
  assert.equal(s.opened[kingsport], 30)
  // Track to a station that exists does not open it again.
  assert.equal(s.opened[mill], 0)
  assert.ok(sim.doubled(s, kingsport))
  assert.ok(sim.doubled(s, kingsport, 47))
  assert.ok(!sim.doubled(s, kingsport, 48))
  assert.ok(!sim.doubled(s, ironHill))
})

test('a shop costs 400 and needs a station, the cash and an empty site', () => {
  assert.equal(shopPrice, 400)
  const s = line()
  const refused = (town) => {
    const before = structuredClone(s)
    assert.equal(sim.buildShop(s, town), false)
    assert.deepEqual(s, before)
  }
  refused(kingsport)
  refused(-1)
  refused(99)
  s.books[0].construction += shopPrice - 1 - s.cash
  s.cash = shopPrice - 1
  refused(mill)
  s.cash++
  s.books[0].construction++
  const { construction } = s.books[0]
  assert.ok(sim.buildShop(s, mill))
  assert.equal(s.cash, 0)
  assert.equal(s.books[0].construction, construction - shopPrice)
  assert.deepEqual(s.shops, [false, true, false, false, false])
  s.cash += 1000
  s.books[0].construction += 1000
  refused(mill)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

// A train between Pine Ridge and Kingsport runs through Mill Creek's station.
function through(shop = true) {
  const s = line()
  build(s, mill, kingsport)
  if (shop) assert.ok(sim.buildShop(s, mill))
  const t = start(s, shuttle(pine, kingsport, 'Mail'))
  assert.ok(t.path.includes(s.stations[mill]))
  return { s, t }
}

test('passing a shop without stopping cuts upkeep to a quarter', () => {
  const { s, t } = through()
  const plain = through(false)
  assert.ok(!sim.serviced(s, t))
  assert.equal(sim.yearlyUpkeep(s, t), sim.yearlyUpkeep(plain.s, plain.t))
  const d = t.duration
  sim.tick(s, d)
  sim.tick(plain.s, d)
  assert.equal(t.serviced, d)
  assert.equal(plain.t.serviced, -1)
  assert.ok(sim.serviced(s, t))
  assert.equal(shopRate, 0.25)
  // Both trains are the same age, so only the shop separates them.
  const full = sim.yearlyUpkeep(plain.s, plain.t)
  assert.equal(sim.yearlyUpkeep(s, t), Math.round(full / 4))
  sim.tick(s, 1)
  assert.equal(
    s.books.at(-2).trainUpkeep,
    -Math.round(Math.round(full / 4) / 12),
  )
})

test('the discount lapses with the period until the train passes again', () => {
  const { s, t } = through()
  sim.tick(s, 23)
  assert.ok(sim.serviced(s, t))
  const last = t.serviced
  sim.tick(s, 1)
  assert.equal(t.serviced, last)
  assert.ok(!sim.serviced(s, t))
  while (t.serviced === last) sim.tick(s, 1)
  assert.ok(t.serviced >= 24 && sim.serviced(s, t))
})

test('restore rejects bad opening months, shops and service months', () => {
  const { s } = through()
  sim.tick(s, 30)
  assert.ok(sim.restore(JSON.stringify(s)))
  // A missing list is refused too, though not with the same message.
  for (const field of ['opened', 'shops']) {
    const bad = structuredClone(s)
    delete bad[field]
    assert.throws(() => sim.restore(JSON.stringify(bad)), field)
  }
  for (const change of [
    (b) => b.opened.pop(),
    (b) => (b.opened[pine] = null),
    (b) => (b.opened[ironHill] = 0),
    (b) => (b.opened[pine] = -2),
    (b) => (b.opened[pine] = 0.5),
    (b) => (b.opened[pine] = b.books.length),
    (b) => b.shops.pop(),
    (b) => (b.shops[ironHill] = true),
    (b) => (b.shops[pine] = 1),
    (b) => delete b.trains[0].serviced,
    (b) => (b.trains[0].serviced = -2),
    (b) => (b.trains[0].serviced = 0.5),
    (b) => (b.trains[0].serviced = null),
    (b) => (b.trains[0].serviced = b.books.length),
  ]) {
    const bad = structuredClone(s)
    change(bad)
    assert.throws(
      () => sim.restore(JSON.stringify(bad)),
      /Invalid save/,
      String(change),
    )
  }
})

test('one big tick equals many small ones across period boundaries', () => {
  const busy = () => {
    const { s } = through()
    build(s, pine, ironHill)
    s.passengers.waiting[pine][mill] = 40
    start(s, shuttle(pine, mill, 'Passengers', 2))
    start(s, shuttle(pine, mill, 'Timber'))
    return s
  }
  const big = busy()
  sim.tick(big, 100)
  for (const step of [1, 0.25]) {
    let s = busy()
    for (let i = 0; i < 100 / step; i++) {
      sim.tick(s, step)
      // Reload around the first boundary.
      if (s.time >= 22 && s.time <= 26) s = sim.restore(JSON.stringify(s))
    }
    assert.deepEqual(s, big, 'step ' + step)
  }
})
