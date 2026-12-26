import test from 'node:test'
import assert from 'node:assert/strict'
import { largestTown, settledYears, siteRadius } from '../src/growth.ts'
import { createSimulation, shuttle } from '../src/sim.ts'
import { bend, valley } from '../src/scenarios.ts'

const sim = createSimulation(valley)
const [pine, mill, fairfield] = [0, 1, 2]
const plain = (s) => JSON.parse(JSON.stringify(s))
const reloads = (s) =>
  assert.deepEqual(plain(sim.restore(JSON.stringify(s))), plain(s))
const year = 12 * valley.secondsPerMonth
const count = (s, kind) => s.sites.filter((site) => site.kind === kind).length
// A line from Pine Ridge to Mill Creek that cannot be lost to stockholders.
function line(seed = 1, cash = 100000) {
  const s = sim.fresh(cash, seed)
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  // Some runs outlast a career.
  s.years = 1000
  assert.ok(sim.build(s, [sim.towns[pine].p, sim.towns[mill].p]))
  return s
}
const close = (s, kind) => {
  s.sites = s.sites.filter((site) => site.kind !== kind)
}

test('nothing changes in the first years', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const s = line(seed)
    const before = plain([s.sites, s.people])
    sim.tick(s, settledYears * year - 1)
    assert.deepEqual(plain([s.sites, s.people]), before)
  }
})

test('industries open, close and change, and one of each kind always stays', () => {
  const seen = new Set()
  for (const scenario of [valley, bend])
    for (let seed = 1; seed <= 6; seed++) {
      const world = createSimulation(scenario)
      const s = world.fresh(100000, seed)
      s.years = 1000
      s.competition = 'off'
      s.shares.treasury = s.shares.total / 2
      for (let i = 0; i < 60; i++) {
        const { sites } = s
        world.tick(s, year)
        for (const kind of ['camp', 'sawmill', 'farm', 'workshop', 'mine'])
          assert.ok(count(s, kind) >= 1, kind)
        for (const { col, row } of scenario.places)
          assert.ok(s.sites.some(({ p }) => p === world.cell(col, row)))
        assert.ok(s.people.every((n, i) => n <= largestTown && n >= 0))
        if (s.sites === sites) continue
        // New kinds arrive beside whatever else the year brings.
        if (/New industry has arrived/.test(s.news.text)) continue
        const step = s.sites.length - sites.length
        seen.add(step)
        const word = { 1: /New /, 0: /has become a /, '-1': /has closed/ }
        assert.match(s.news.text, word[step])
      }
      assert.deepEqual(plain(world.restore(JSON.stringify(s))), plain(s))
    }
  assert.deepEqual([...seen].sort(), [-1, 0, 1])
})

test('a town that is served grows faster than one that is not', () => {
  let served = 0
  let idle = 0
  for (let seed = 1; seed <= 12; seed++) {
    const run = (trains) => {
      const s = line(seed)
      for (let i = 0; i < trains; i++)
        assert.ok(sim.dispatch(s, shuttle(pine, mill, 'Passengers'), 'american'))
      sim.tick(s, 20 * year)
      return s.people[pine] + s.people[mill]
    }
    served += run(1)
    idle += run(0)
  }
  assert.ok(served > idle + 24, served + ' ' + idle)
})

test('a larger town sends more passengers', () => {
  const s = line()
  s.people[pine] = 12
  assert.equal(sim.riders(s)[pine], 12)
  s.passengers.waiting[pine][mill] = 0
  sim.tick(s, 6)
  assert.equal(s.passengers.waiting[pine][mill], 12)
})

test('a train keeps running when its supplier closes, and does not wait', () => {
  const s = line()
  assert.ok(sim.dispatch(s, shuttle(pine, mill, 'Timber'), 'american'))
  close(s, 'camp')
  s.markets[pine].stock.Timber = 2
  assert.match(sim.planError(s, s.trains[0].stops), /does not supply Timber/)
  reloads(s)
  // What is left in stock is still carried away.
  const { Timber } = s.markets[mill].delivered
  sim.tick(s, 100)
  assert.ok(s.markets[mill].delivered.Timber >= Timber + 2)
  assert.equal(s.markets[pine].stock.Timber, 0)
  const was = s.trains[0].at
  let moved = 0
  for (let i = 0; i < 60; i++) {
    sim.tick(s, 1)
    if (s.trains[0].at !== was) moved++
  }
  assert.ok(moved)
  reloads(s)
})

test('a load under way is paid for after its buyer closes', () => {
  const s = line()
  assert.ok(sim.dispatch(s, shuttle(pine, mill, 'Timber'), 'american'))
  const [t] = s.trains
  while (!t.moving) sim.tick(s, 1)
  close(s, 'sawmill')
  const { earned } = s
  // An empty train turns round within a second, so watch the receipts.
  for (let i = 0; i < 30 && s.earned === earned; i++) sim.tick(s, 1)
  assert.ok(s.earned > earned)
  sim.tick(s, 60)
  // No more timber is loaded.
  assert.ok(t.cars.every(({ load }) => !load))
  assert.ok(sim.forecast(s, t.stops, 'american').loads.every((l) => !l.length))
  reloads(s)
})

test('an industry can be paid for near a station', () => {
  const s = line()
  const { price, p, error } = sim.investQuote(s, pine, 'workshop')
  assert.equal(error, '')
  assert.equal(price, 6800)
  const { cash } = s
  const worth = sim.worth(s)
  assert.ok(sim.invest(s, pine, 'workshop'))
  assert.equal(s.cash, cash - price)
  assert.equal(sim.worth(s), worth)
  assert.deepEqual(plain(s.sites.at(-1)), { p, kind: 'workshop', paid: price })
  const [dx, dy] = [sim.x, sim.y].map((f) =>
    Math.abs(f(p) - f(s.stations[pine])),
  )
  assert.ok(Math.max(dx, dy) <= siteRadius)
  assert.ok(sim.supplies(s, pine).includes('Furniture'))
  assert.equal(s.markets[pine].orders.Lumber, 6)
  assert.ok(sim.dispatch(s, shuttle(mill, pine, 'Lumber'), 'american'))
  // One workshop is enough for a station.
  assert.match(sim.investQuote(s, pine, 'workshop').error, /too close/)
  reloads(s)
})

test('an industry needs a station, money and a suitable kind', () => {
  const s = line()
  const refused = (town, kind, error) => {
    const before = plain(s)
    assert.match(sim.investQuote(s, town, kind).error, error)
    assert.equal(sim.invest(s, town, kind), false)
    assert.deepEqual(plain(s), before)
  }
  refused(fairfield, 'farm', /station first/)
  refused(pine, 'mine', /cannot be built/)
  refused(mill, 'sawmill', /too close/)
  s.books.at(-1).construction -= s.cash - 1000
  s.cash = 1000
  refused(pine, 'camp', /Insufficient funds/)
})

test('new industries stand on open land', () => {
  const s = line()
  while (!sim.investQuote(s, mill, 'farm').error && s.cash > 5000)
    assert.ok(sim.invest(s, mill, 'farm'))
  const places = s.sites.map(({ p }) => p)
  assert.equal(new Set(places).size, places.length)
  for (const { p, paid } of s.sites)
    if (paid)
      assert.ok(
        !sim.water(p) &&
          !sim.hills(p) &&
          !s.stations.includes(p) &&
          !s.track.some(([a, b]) => a === p || b === p),
      )
})

test('restore refuses industries and towns that do not add up', () => {
  const s = line()
  for (const change of [
    (b) => delete b.sites,
    (b) => (b.sites[0].kind = 'castle'),
    (b) => (b.sites[0].p = -1),
    (b) => (b.sites[1].p = b.sites[0].p),
    (b) => (b.sites[0].paid = -5),
    (b) => b.people.pop(),
    (b) => (b.people[0] = 21),
    (b) => (b.people[5] = 1),
    (b) => (b.active = 99),
  ]) {
    const bad = plain(s)
    change(bad)
    assert.throws(() => sim.restore(JSON.stringify(bad)), String(change))
  }
})

test('old news is kept, newest first', () => {
  const s = line()
  sim.tick(s, 60 * year)
  assert.equal(s.papers.length, 11)
  const seconds = [s.news, ...s.papers].map(({ second }) => second)
  assert.deepEqual(
    seconds,
    [...new Set(seconds)].sort((a, b) => b - a),
  )
  reloads(s)
  s.papers.push(s.papers[0])
  assert.throws(() => sim.restore(JSON.stringify(s)))
})
