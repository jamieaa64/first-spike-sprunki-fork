import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'
import { priorityFee, smallestFee } from '../src/rules/priority.ts'
import { payClass, rate } from '../src/rules/pay.ts'
import { settle } from './support/settle.mjs'

// Months so long that no offer of the game's own gets in the way.
const sim = createSimulation({ ...valley, secondsPerMonth: 10000 })
const [pine, mill, , kingsport, ironHill] = sim.towns.map((_, i) => i)
const stop = (town, cars = [], wait = 'none') => ({ town, cars, wait })
function network(world = sim) {
  const s = world.fresh(10000000)
  for (const [a, b] of [
    [pine, mill],
    [mill, kingsport],
  ])
    assert.ok(world.build(s, [world.towns[a].p, world.towns[b].p]))
  s.markets.forEach(({ stock }) => (stock.Mail = 4))
  return settle(s)
}
// Puts a request on the board, as a month end would.
function offer(s, kind, from, to) {
  s.priority = {
    kind,
    from,
    to,
    since: Math.floor(s.time),
    stocked: s.stations.map((_, i) => i === from),
  }
}
function start(s, stops, world = sim) {
  assert.ok(world.dispatch(s, stops, 'american'))
  return s.trains.at(-1)
}
const distance = (a, b) =>
  Math.hypot(
    sim.towns[a].col - sim.towns[b].col,
    sim.towns[a].row - sim.towns[b].row,
  )
const total = (s, account) => s.books.reduce((n, b) => n + b[account], 0)
function until(s, done, world = sim) {
  for (let i = 0; !done(); i++) {
    assert.ok(i < 2000, 'condition never met')
    world.tick(s, 1)
  }
}

test('only a train with a car of the right class picks it up', () => {
  const s = network()
  offer(s, payClass('Timber'), pine, mill)
  assert.ok(!start(s, shuttle(pine, mill, 'Mail')).priority)
  assert.ok(start(s, shuttle(pine, mill, 'Timber')).priority)
  // An empty car will do, and so will one car of several.
  s.markets[pine].stock.Timber = 0
  const mixed = start(s, [stop(pine, ['Mail', 'Timber']), stop(mill)])
  assert.equal(mixed.cars[1].load, null)
  assert.ok(mixed.priority)
})

test('a train picks it up only when leaving a stocked station', () => {
  const s = network()
  offer(s, 'Mail', kingsport, pine)
  const t = start(s, shuttle(pine, mill, 'Mail'))
  assert.ok(t.moving && !t.priority)
  // A train waiting at the stocked station takes it as it leaves.
  s.markets[kingsport].stock.Mail = 0
  const w = start(s, [stop(kingsport, ['Mail'], 'full'), stop(mill)])
  assert.ok(!w.moving && !w.priority)
  s.markets[kingsport].stock.Mail = 1
  sim.tick(s, 1)
  assert.ok(w.moving && w.priority)
})

test('the shipment rides beside a normal load and is paid on arrival', () => {
  const s = network()
  offer(s, payClass('Timber'), pine, mill)
  const t = start(s, shuttle(pine, mill, 'Timber'))
  assert.equal(t.cars.length, 1)
  assert.equal(t.cars[0].load.amount, 1)
  const d = t.duration
  const fee = priorityFee(4 * distance(pine, mill), d / 10000, 1872)
  sim.tick(s, d - 1)
  assert.equal(total(s, 'priority'), 0)
  sim.tick(s, 1)
  const freight = rate('Timber', distance(pine, mill), d, 1872, 1872, 4)
  assert.equal(total(s, 'priority'), fee)
  assert.equal(total(s, 'freight'), freight)
  assert.equal(s.earned, freight)
  assert.equal(t.revenue, freight + fee)
  assert.equal(t.receipts[0], freight + fee)
  assert.equal(s.lastFee, fee)
  assert.equal(s.priority, null)
  assert.ok(!t.priority)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('the fee falls fast, then slowly', () => {
  const fee = (months) => priorityFee(40, months, 1872)
  assert.deepEqual([0, 6, 18, 60].map(fee), [532000, 343000, 173000, 63000])
  assert.ok(priorityFee(40, 0, 1900) < fee(0))
  const s = network()
  assert.equal(sim.fee(s), 0)
  offer(s, 'Mail', pine, mill)
  assert.equal(sim.fee(s), priorityFee(4 * distance(pine, mill), 0, 1872))
  assert.equal(sim.fee(s, 30000), priorityFee(4 * distance(pine, mill), 3, 1872))
})

test('one train can leave it at a station for another to take on', () => {
  const s = network()
  offer(s, 'Mail', pine, kingsport)
  const first = start(s, shuttle(pine, mill, 'Mail'))
  const second = start(s, shuttle(mill, kingsport, 'Mail'))
  assert.ok(first.priority && !second.priority)
  sim.tick(s, first.duration)
  assert.deepEqual(s.priority.stocked, [
    true,
    true,
    false,
    false,
    false,
    false,
    false,
    false,
  ])
  until(s, () => second.priority)
  until(s, () => !s.priority)
  const fee = total(s, 'priority')
  assert.equal(fee, s.lastFee)
  assert.ok(fee >= smallestFee)
  const loads = (t) => t.revenue - (t === second ? fee : 0)
  assert.equal(loads(first) + loads(second), total(s, 'mail'))
  assert.ok(!first.priority && !second.priority)
})

test('a station only passed through is not stocked', () => {
  const s = network()
  offer(s, 'Mail', pine, mill)
  s.priority.to = ironHill
  assert.ok(sim.build(s, [sim.towns[pine].p, sim.towns[ironHill].p]))
  const t = start(s, shuttle(pine, kingsport, 'Mail'))
  assert.ok(t.path.includes(s.stations[mill]))
  sim.tick(s, t.duration)
  assert.deepEqual(s.priority.stocked, [
    true,
    false,
    false,
    true,
    false,
    false,
    false,
    false,
  ])
})

test('two carriers arriving together are paid once', () => {
  const s = network()
  offer(s, 'Mail', pine, mill)
  const a = start(s, shuttle(pine, mill, 'Mail'))
  const b = start(s, shuttle(pine, mill, 'Mail'))
  assert.ok(a.priority && b.priority)
  assert.equal(a.duration, b.duration)
  sim.tick(s, a.duration)
  const fee = s.lastFee
  assert.ok(fee > 0)
  assert.equal(total(s, 'priority'), fee)
  assert.equal(a.revenue + b.revenue, total(s, 'mail') + fee)
  assert.ok(!a.priority && !b.priority)
})

test('a request is withdrawn below the smallest fee and trains drop it', () => {
  const world = createSimulation({ ...valley, secondsPerMonth: 1 })
  const s = network(world)
  offer(s, 'Mail', pine, kingsport)
  const t = start(s, shuttle(pine, mill, 'Mail'), world)
  let last, least
  while (s.priority) {
    last = world.fee(s)
    least = smallestFee
    assert.ok(s.time < 500)
    world.tick(s, 1)
  }
  assert.ok(last >= least)
  assert.equal(s.lastFee, 0)
  assert.equal(world.fee(s), 0)
  assert.ok(!t.priority)
  assert.equal(total(s, 'priority'), 0)
  assert.deepEqual(world.restore(JSON.stringify(s)), s)
})

test('retiring a carrier leaves the request standing', () => {
  const s = network()
  offer(s, 'Mail', pine, mill)
  const t = start(s, shuttle(pine, mill, 'Mail'))
  sim.tick(s, 2)
  const request = structuredClone(s.priority)
  assert.ok(sim.retire(s, t.id))
  assert.deepEqual(s.priority, request)
  assert.equal(total(s, 'priority'), 0)
  assert.ok(start(s, shuttle(pine, mill, 'Mail')).priority)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('a rerouted carrier keeps it to the next station', () => {
  const s = network()
  offer(s, 'Mail', pine, kingsport)
  const t = start(s, shuttle(pine, mill, 'Mail'))
  sim.tick(s, 2)
  const stops = [
    { town: pine, cars: ['Timber'], wait: 'none' },
    { town: mill, cars: ['Paper'], wait: 'none' },
    { town: kingsport, cars: [], wait: 'none' },
  ]
  assert.ok(sim.reroute(s, t.id, stops))
  assert.ok(t.priority)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  sim.tick(s, t.duration - t.elapsed)
  // Left at Mill Creek, since the new cars are of another class.
  assert.ok(s.priority.stocked[mill])
  assert.ok(!t.priority)
})

test('a carrier rerouted to the destination delivers it', () => {
  const s = network()
  offer(s, 'Mail', pine, kingsport)
  const t = start(s, shuttle(pine, mill, 'Mail'))
  sim.tick(s, 2)
  assert.ok(sim.reroute(s, t.id, shuttle(mill, kingsport, 'Mail')))
  until(s, () => !s.priority)
  assert.ok(s.lastFee > 0)
  assert.equal(total(s, 'priority'), s.lastFee)
})

// A month a second, to see many offers.
const fast = createSimulation({ ...valley, secondsPerMonth: 1 })
// Runs second by second and lists every new offer.
function offers(s, seconds) {
  const seen = []
  // These runs outlast any career.
  s.years = 1000
  for (let i = 0; i < seconds; i++) {
    fast.tick(s, 1)
    if (s.priority?.since === s.time)
      seen.push({
        ...structuredClone(s.priority),
        supplied: fast.supplies(s, s.priority.from).map(payClass),
      })
  }
  return seen
}

test('no offers without two connected towns', () => {
  const s = fast.fresh()
  assert.deepEqual(offers(s, 1000), [])
  assert.equal(s.priority, null)
})

test('offers join connected towns and suit what the origin supplies', () => {
  const s = network(fast)
  const seen = offers(s, 2000)
  assert.ok(seen.length > 5)
  const connected = [pine, mill, kingsport]
  for (const { kind, from, to, stocked, supplied } of seen) {
    assert.ok(connected.includes(from) && connected.includes(to))
    assert.notEqual(from, to)
    assert.ok(supplied.includes(kind))
    assert.deepEqual(
      stocked,
      s.stations.map((_, i) => i === from),
    )
  }
})

test('the seed fixes the offers, however the clock is stepped', () => {
  const run = (seed) => {
    const s = fast.fresh(100000000, seed)
    s.years = 1000
    s.calendar.secondsPerMonth = 3
    // The stockholders may not stop this long run.
    s.shares.treasury = s.shares.total / 2
    for (const [a, b] of [
      [pine, mill],
      [mill, kingsport],
    ])
      assert.ok(fast.build(s, [fast.towns[a].p, fast.towns[b].p]))
    start(s, shuttle(pine, mill, 'Mail'), fast)
    start(s, shuttle(mill, kingsport, 'Mail'), fast)
    return s
  }
  assert.deepEqual(offers(run(7), 500), offers(run(7), 500))
  assert.notDeepEqual(offers(run(7), 500), offers(run(8), 500))
  const big = run(2)
  fast.tick(big, 3000)
  assert.ok(total(big, 'priority') > 0)
  for (const step of [1, 0.25]) {
    let s = run(2)
    for (let i = 0; i < 3000 / step; i++) {
      fast.tick(s, step)
      if (i % 37 === 0) s = fast.restore(JSON.stringify(s))
    }
    assert.deepEqual(s, big, 'step ' + step)
  }
})

test('restore rejects a bad seed, request or carrier flag', () => {
  const s = network()
  sim.tick(s, 5)
  offer(s, 'Mail', pine, mill)
  start(s, shuttle(pine, mill, 'Mail'))
  assert.ok(sim.restore(JSON.stringify(s)))
  for (const change of [
    (b) => delete b.seed,
    (b) => (b.seed = -1),
    (b) => (b.seed = 0.5),
    (b) => delete b.lastFee,
    (b) => (b.lastFee = -1),
    (b) => (b.lastFee = 1.5),
    (b) => (b.priority.kind = 'Gold'),
    (b) => (b.priority.to = pine),
    (b) => (b.priority.to = ironHill),
    (b) => (b.priority.from = ironHill),
    (b) => (b.priority.since = -1),
    (b) => (b.priority.since = 0.5),
    (b) => (b.priority.since = 6),
    (b) => b.priority.stocked.pop(),
    (b) => (b.priority.stocked[pine] = false),
    (b) => (b.priority.stocked[mill] = true),
    (b) => (b.priority.stocked[ironHill] = true),
    (b) => (b.priority.stocked[kingsport] = 1),
    (b) => (b.priority = null),
    (b) => delete b.trains[0].priority,
    (b) => (b.trains[0].priority = 1),
    (b) => delete b.books[0].priority,
  ]) {
    const bad = structuredClone(s)
    change(bad)
    assert.throws(
      () => sim.restore(JSON.stringify(bad)),
      /Invalid save/,
      String(change),
    )
  }
  // A missing request is refused too, though not with the same message.
  delete s.priority
  assert.throws(() => sim.restore(JSON.stringify(s)))
})
