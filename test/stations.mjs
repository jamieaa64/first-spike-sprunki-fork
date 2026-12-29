import test from 'node:test'
import assert from 'node:assert/strict'
import { stopTime } from '../src/rules/trains.ts'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'
import { rate } from '../src/rules/pay.ts'
import {
  engineShopPrice,
  shopPrice,
  stationSizes,
} from '../src/rules/stations.ts'
import { upkeep } from '../src/engines/engines.ts'
import { markets as makeMarkets } from '../src/rules/market.ts'
import { periodMonths } from '../src/rules/books.ts'

// Three seconds a month, so a fiscal period ends every 72 seconds.
const sim = createSimulation({ ...valley, secondsPerMonth: 3 })
const [pine, mill, , kingsport, ironHill] = sim.towns.map((_, i) => i)
const build = (s, a, b, world = sim) =>
  assert.ok(world.build(s, [world.towns[a].p, world.towns[b].p]))
function line(cash = 10000000) {
  const s = sim.fresh(cash)
  s.competition = 'off'
  build(s, pine, mill)
  return s
}
function start(s, stops, world = sim) {
  assert.ok(world.dispatch(s, stops, 'american'))
  return s.trains.at(-1)
}
const timberPay = (seconds, year) =>
  rate('Timber', Math.hypot(6, 4), seconds, year, 1872, 4)
// Sends one timber load from Pine Ridge to Mill Creek, 23 seconds away.
function delivery(leave, prepare = () => {}) {
  const s = line()
  sim.tick(s, leave)
  prepare(s)
  const t = start(s, shuttle(pine, mill, 'Timber'))
  const [{ load }] = t.cars
  sim.tick(s, 23)
  return { s, t, pay: timberPay(23, sim.year({ ...s, time: load.since })) }
}

test('a period is two years and reports its last month', () => {
  assert.equal(periodMonths, 24)
  const s = line()
  for (const [time, end] of [
    [0, { year: 1873, month: 11 }],
    [71, { year: 1873, month: 11 }],
    [72, { year: 1875, month: 11 }],
  ]) {
    sim.tick(s, time - s.time)
    assert.deepEqual(sim.periodEnd(s), end)
  }
})

test('double rates end exactly at the period boundary', () => {
  // Arrives on second 71, the last of the period.
  const before = delivery(48)
  assert.equal(before.s.time, 71)
  assert.equal(before.t.revenue, 2 * before.pay)
  // Picked up in the first period, delivered on the first second of the next.
  const after = delivery(49)
  assert.equal(after.s.time, 72)
  assert.equal(after.t.revenue, after.pay)
  assert.ok(sim.doubled(after.s, mill, 71.9))
  assert.ok(!sim.doubled(after.s, mill, 72))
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
  const quote = () => sim.forecast(s, stops, 'american').loads[0][0].pay
  const fare = rate('Passengers', Math.hypot(6, 4), 23, 1872, 1872, 4)
  assert.ok(Math.abs(quote() - 2 * fare) < 0.01)
  const t = start(s, stops)
  const aboard = t.cars[0].load.amount
  sim.tick(s, 23)
  assert.equal(s.passengers.fares, Math.round(2 * aboard * fare))
  s.opened[mill] = -1
  assert.equal(quote(), fare)
})

test('a station opened later in a period doubles only to the period end', () => {
  const s = line()
  assert.deepEqual(s.opened, [0, 0, null, null, null, null, null, null])
  sim.tick(s, 90)
  assert.ok(!sim.doubled(s, pine) && !sim.doubled(s, mill))
  build(s, mill, kingsport)
  assert.equal(s.opened[kingsport], 30)
  // Track to a station that exists does not open it again.
  assert.equal(s.opened[mill], 0)
  assert.ok(sim.doubled(s, kingsport))
  assert.ok(sim.doubled(s, kingsport, 143))
  assert.ok(!sim.doubled(s, kingsport, 144))
  assert.ok(!sim.doubled(s, ironHill))
})

test('a shop needs a station, the cash and an empty site', () => {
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
  assert.deepEqual(s.shops, [
    false,
    true,
    false,
    false,
    false,
    false,
    false,
    false,
  ])
  s.cash += 100000
  s.books[0].construction += 100000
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
  // The free engine shop at Pine Ridge would service the train too.
  s.engineShops[pine] = false
  return { s, t }
}

test('passing a shop without stopping halves what age adds to upkeep', () => {
  const { s, t } = through()
  const plain = through(false)
  assert.ok(!sim.serviced(s, t))
  assert.equal(sim.yearlyUpkeep(s, t), sim.yearlyUpkeep(plain.s, plain.t))
  const d = t.duration
  sim.tick(s, d)
  sim.tick(plain.s, d)
  assert.equal(t.serviced, Math.floor(d / 3))
  assert.equal(plain.t.serviced, -1)
  assert.ok(sim.serviced(s, t))
  // Both trains are the same age, so only the shop separates them.
  const year = (n) => [s, plain.s].map((x) => sim.yearlyUpkeep(x, x.trains[0], 12 * n))
  assert.deepEqual(year(0), [1500, 1500])
  const [cheap, full] = year(1)
  assert.ok(cheap < full)
})

test('the discount lapses with the period until the train passes again', () => {
  const { s, t } = through()
  sim.tick(s, 71)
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
    s.passengers.waiting[pine] = 40
    s.engineShops[pine] = true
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

// Stations of the three sizes and engine shops. Months are long enough here
// that only the bills a test asks for are paid.
const calm = createSimulation(valley)
const fairfield = 2
function valleyLine(cash = 10000000, a = pine, b = mill) {
  const s = calm.fresh(cash)
  build(s, a, b, calm)
  return s
}
const unchanged = (s, action) => {
  const before = structuredClone(s)
  assert.equal(action(), false)
  assert.deepEqual(s, before)
}

test('each larger station costs its full price', () => {
  assert.deepEqual(
    stationSizes.map((z) => [z.price, z.upkeep]),
    [
      [50000, 2000],
      [100000, 3000],
      [200000, 4000],
    ],
  )
  const s = valleyLine()
  assert.deepEqual(s.reach, [1, 1, 0, 0, 0, 0, 0, 0])
  for (const [reach, price] of [
    [2, 100000],
    [3, 200000],
  ]) {
    const { cash } = s,
      { construction } = s.books.at(-1)
    assert.equal(calm.enlargeError(s, pine), '')
    assert.ok(calm.enlarge(s, pine))
    assert.equal(s.reach[pine], reach)
    assert.equal(s.cash, cash - price)
    assert.equal(s.books.at(-1).construction, construction - price)
  }
  assert.equal(calm.enlargeError(s, pine), 'No larger station.')
  unchanged(s, () => calm.enlarge(s, pine))
  unchanged(s, () => calm.enlarge(s, kingsport))
  assert.deepEqual(calm.restore(JSON.stringify(s)), s)
})

test('a larger station needs the cash', () => {
  const s = valleyLine()
  s.books[0].construction += 99999 - s.cash
  s.cash = 99999
  assert.equal(calm.enlargeError(s, pine), 'Insufficient funds.')
  unchanged(s, () => calm.enlarge(s, pine))
  s.cash++
  s.books[0].construction++
  assert.ok(calm.enlarge(s, pine))
  assert.equal(s.cash, 0)
})

test('a square that two stations reach stays with the first', () => {
  // Pine Ridge and Mill Creek are six tiles apart, so two terminals meet.
  const [p, q] = [pine, mill].map((i) => calm.towns[i].p)
  const grow = (s, i) => assert.ok(calm.enlarge(s, i) && calm.enlarge(s, i))
  const squares = Array.from({ length: valley.cols * valley.rows }, (_, n) => n)
  const both = squares.filter((n) => calm.gap(n, p) <= 3 && calm.gap(n, q) <= 3)
  assert.ok(both.length)
  const holders = (s, n) =>
    s.stations.flatMap((_, i) => (calm.inReach(s, i, n) ? [i] : []))
  for (const [first, second] of [[pine, mill], [mill, pine]]) {
    const s = valleyLine()
    // An industry and people where the two areas meet.
    s.sites = [...s.sites.filter((site) => site.p !== both[0]), { p: both[0], kind: 'camp', paid: 0 }]
    grow(s, first)
    const had = structuredClone([calm.squaresOf(s, first), calm.makes(s, first)])
    const alone = structuredClone(s)
    grow(s, second)
    for (const n of both) assert.deepEqual(holders(s, n), [first])
    assert.deepEqual([calm.squaresOf(s, first), calm.makes(s, first)], had)
    assert.ok(calm.areaOf(s, first).outputs.includes('Timber'))
    const sites = (state, i) => calm.areaOf(state, i).sites.length
    // Each industry in reach of either is counted once.
    const reached = s.sites.filter((site) => calm.gap(site.p, p) <= 3 || calm.gap(site.p, q) <= 3)
    assert.equal(sites(s, first) + sites(s, second), reached.length)
    assert.ok(sites(alone, first) === sites(s, first))
    assert.deepEqual(calm.restore(JSON.stringify(s)), s)
  }
  // A new depot fits beside a terminal, but not on its squares.
  const t = valleyLine()
  grow(t, mill)
  assert.equal(calm.survey(t, [calm.towns[mill].p, calm.towns[fairfield].p]).error, '')
  // A save has to say who came first.
  for (const change of [
    (b) => delete b.claims,
    (b) => (b.claims = []),
    (b) => b.claims.push([kingsport, 1]),
    (b) => b.claims.push([mill, 2]),
  ]) {
    const bad = structuredClone(t)
    change(bad)
    assert.throws(() => calm.restore(JSON.stringify(bad)))
  }
})

test('larger stations draw more passengers and cost more to keep', () => {
  const s = valleyLine()
  const crowds = () => s.stations.map((_, i) => calm.crowd(s, i))
  // A depot takes in the town squares beside it, and a larger one those farther out.
  assert.deepEqual(crowds(), [3, 2, 2, 5, 1, 0, 0, 0])
  calm.enlarge(s, pine)
  calm.enlarge(s, mill)
  calm.enlarge(s, mill)
  assert.deepEqual(crowds(), [6, 4, 2, 5, 1, 0, 0, 0])
  calm.tick(s, s.calendar.secondsPerMonth - s.time)
  // A station and a terminal, plus six segments of track.
  const yearly = 3000 + 4000 + 4 * s.track.length * upkeep.segment
  assert.equal(s.books[0].lineUpkeep, -Math.round(yearly / 12))
})

test('cargo newly in reach opens with its stock and orders', () => {
  const s = valleyLine()
  s.markets[pine].stock.Timber = 1
  assert.ok(!calm.supplies(s, pine).includes('Grain'))
  const [initial] = makeMarkets([calm.coverage(s.stations[pine], 2)])
  assert.ok(calm.enlarge(s, pine))
  assert.ok(calm.supplies(s, pine).includes('Grain'))
  assert.ok(initial.stock.Grain > 0)
  assert.equal(s.markets[pine].stock.Grain, initial.stock.Grain)
  // Cargo it already handled is left alone, and it does not reopen as new.
  assert.equal(s.markets[pine].stock.Timber, 1)
  assert.equal(s.opened[pine], 0)
  const t = start(s, shuttle(pine, mill, 'Grain'), calm)
  assert.equal(t.cars[0].cargo, 'Grain')
  assert.deepEqual(calm.restore(JSON.stringify(s)), s)
})

test('the first station comes with the only free engine shop', () => {
  const s = valleyLine()
  assert.deepEqual(s.engineShops, [
    true,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
  ])
  build(s, mill, kingsport, calm)
  assert.deepEqual(s.engineShops, [
    true,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
  ])
})

test('an engine shop also does the work of a shop', () => {
  const s = valleyLine()
  unchanged(s, () => calm.buildEngineShop(s, pine))
  unchanged(s, () => calm.buildEngineShop(s, kingsport))
  unchanged(s, () => calm.buildShop(s, pine))
  s.books[0].construction += 99999 - s.cash
  s.cash = 99999
  unchanged(s, () => calm.buildEngineShop(s, mill))
  s.cash++
  s.books[0].construction++
  const { construction } = s.books[0]
  assert.ok(calm.buildEngineShop(s, mill))
  assert.equal(s.cash, 0)
  assert.equal(s.books[0].construction, construction - engineShopPrice)
  s.cash += 500000
  s.books[0].construction += 500000
  unchanged(s, () => calm.buildEngineShop(s, mill))
  assert.deepEqual(calm.restore(JSON.stringify(s)), s)
  // Passing it services a train.
  s.engineShops[pine] = false
  const t = start(s, shuttle(pine, mill, 'Mail'), calm)
  calm.tick(s, 2 * t.duration)
  assert.ok(calm.serviced(s, t))
})

test('a train is built at the first stop on its route with a shop', () => {
  const s = valleyLine()
  build(s, mill, kingsport, calm)
  s.engineShops = [false, true, false, true, false, false, false, false]
  const stops = shuttle(pine, mill, 'Mail')
  assert.equal(calm.startingShop(s, stops), mill)
  const t = start(s, stops, calm)
  assert.deepEqual([t.at, t.moving], [1, true])
  assert.equal(t.path[0], s.stations[mill])
  assert.equal(t.path.at(-1), s.stations[pine])
})

test('otherwise it runs out from the nearest shop to its first stop', () => {
  const s = valleyLine()
  build(s, mill, kingsport, calm)
  // With shops at both, Mill Creek is the nearer one to Kingsport.
  s.engineShops = [true, true, false, false, false, false, false, false]
  const stops = [
    { town: kingsport, cars: ['Mail'], wait: 'none' },
    { town: pine, cars: [], wait: 'none' },
  ]
  // Pine Ridge is on the route, so take its shop away to force the run out.
  s.engineShops[pine] = false
  assert.equal(calm.startingShop(s, stops), mill)
  const t = start(s, stops, calm)
  assert.deepEqual([t.at, t.moving, t.cars], [-1, true, []])
  assert.equal(t.path[0], s.stations[mill])
  assert.equal(t.path.at(-1), s.stations[kingsport])
  assert.deepEqual(calm.restore(JSON.stringify(s)), s)
  calm.tick(s, t.duration)
  assert.deepEqual([t.at, t.moving, t.changing], [0, false, stopTime + 1])
  calm.tick(s, stopTime + 1)
  assert.equal(t.at, 0)
  assert.deepEqual(
    t.cars.map((car) => car.load?.to),
    [pine],
  )
  assert.equal(t.path.at(-1), s.stations[pine])
})

test('a route with no connected engine shop gets no train', () => {
  const s = valleyLine()
  build(s, kingsport, ironHill, calm)
  const stops = shuttle(kingsport, ironHill, 'Mail')
  assert.equal(calm.startingShop(s, stops), -1)
  assert.equal(
    calm.service(s, stops, 'american').error,
    'No engine shop is connected to this route.',
  )
  unchanged(s, () => calm.dispatch(s, stops, 'american'))
  assert.ok(calm.buildEngineShop(s, ironHill))
  assert.ok(calm.dispatch(s, stops, 'american'))
})

test('restore rejects bad station sizes and engine shops', () => {
  const s = valleyLine()
  assert.ok(calm.restore(JSON.stringify(s)))
  for (const field of ['reach', 'engineShops']) {
    const bad = structuredClone(s)
    delete bad[field]
    assert.throws(() => calm.restore(JSON.stringify(bad)), field)
  }
  for (const change of [
    (b) => (b.reach[pine] = 0),
    (b) => (b.reach[pine] = 4),
    (b) => (b.reach[pine] = 1.5),
    (b) => (b.reach[pine] = -1),
    (b) => (b.reach[pine] = '1'),
    (b) => (b.reach[kingsport] = 1),
    (b) => (b.reach[kingsport] = null),
    (b) => b.reach.pop(),
    (b) => (b.engineShops[kingsport] = true),
    (b) => (b.engineShops[pine] = 1),
    (b) => b.engineShops.pop(),
  ]) {
    const bad = structuredClone(s)
    change(bad)
    assert.throws(
      () => calm.restore(JSON.stringify(bad)),
      /Invalid save/,
      String(change),
    )
  }
})

test('a delivery into a full warehouse stays within capacity', () => {
  const s = valleyLine()
  build(s, mill, kingsport, calm)
  s.engineShops[mill] = true
  s.markets[mill].stock.Paper = 12
  s.markets[pine].stock.Timber = 6
  // Paper waits at Mill Creek for a seventh car while timber is on the way.
  start(
    s,
    [
      { town: mill, cars: Array(7).fill('Paper'), wait: 'full' },
      { town: kingsport, cars: [], wait: 'none' },
    ],
    calm,
  )
  start(s, shuttle(pine, mill, 'Timber', 6), calm)
  // Retiring it returns its paper to a warehouse the timber will fill.
  assert.ok(calm.retire(s, 1))
  for (let i = 0; i < 40; i++) {
    calm.tick(s, 1)
    assert.ok(s.markets[mill].stock.Paper <= 12)
    calm.restore(JSON.stringify(s))
  }
  assert.ok(s.markets[mill].delivered.Timber > 0)
})

test('a change of route keeps a train’s place when a town comes twice', () => {
  const s = valleyLine()
  build(s, mill, fairfield, calm)
  s.engineShops[mill] = true
  const stops = [mill, pine, mill, fairfield].map((town) => ({
    town,
    cars: town === pine ? ['Passengers'] : [],
    wait: 'none',
  }))
  const t = start(s, stops, calm)
  while (t.at !== 1 || !t.moving) calm.tick(s, 1)
  assert.ok(calm.reroute(s, t.id, stops))
  assert.equal(t.at, 1)
  calm.tick(s, t.duration - t.elapsed + stopTime)
  assert.equal(t.at, 2)
  assert.equal(t.path.at(-1), s.stations[fairfield])
})

test('a waiting train keeps its loads through a change to the same route', () => {
  const s = valleyLine()
  const stops = [
    { town: pine, cars: Array(8).fill('Mail'), wait: 'full' },
    { town: mill, cars: [], wait: 'none' },
  ]
  const t = start(s, stops, calm)
  calm.tick(s, 3)
  assert.ok(!t.moving)
  const cars = structuredClone(t.cars)
  assert.ok(cars.some((car) => car.load))
  const stock = s.markets[pine].stock.Mail
  assert.ok(calm.reroute(s, t.id, stops))
  assert.deepEqual(t.cars, cars)
  assert.equal(s.markets[pine].stock.Mail, stock)
  calm.tick(s, 1)
  assert.equal(t.cars[0].load.since, 0)
})

test('loads a changed route no longer carries go back to the station', () => {
  const s = valleyLine()
  s.markets[pine].stock.Timber = 2
  s.markets[mill].orders.Timber = 4
  const full = (cars) => [
    { town: pine, cars, wait: 'full' },
    { town: mill, cars: [], wait: 'none' },
  ]
  const t = start(s, full(Array(3).fill('Timber')), calm)
  assert.ok(!t.moving)
  assert.equal(t.cars.filter((car) => car.load).length, 2)
  assert.ok(calm.reroute(s, t.id, full(['Timber', 'Mail'])))
  assert.equal(t.cars.filter((car) => car.load).length, 1)
  assert.equal(s.markets[pine].stock.Timber, 1)
  assert.equal(s.markets[mill].orders.Timber, 3)
  assert.deepEqual(calm.restore(JSON.stringify(s)), s)
})

test('a quote uses pickup year and the bonus left at each arrival', () => {
  const s = line()
  sim.tick(s, 27)
  s.priority = null
  for (const i of [pine, mill]) s.markets[i].stock.Mail = 4
  const stops = shuttle(pine, mill, 'Mail')
  const { loads } = sim.forecast(s, stops, 'american')
  assert.equal(loads[0][0].multiplier, 2)
  assert.equal(loads[1][0].multiplier, 1)
  const train = start(s, stops)
  sim.tick(s, 23)
  assert.equal(train.revenue, loads[0][0].pay)
  sim.tick(s, stopTime + 23)
  assert.equal(train.revenue, loads[0][0].pay + loads[1][0].pay)
})
