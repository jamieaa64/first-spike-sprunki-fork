import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim.ts'
import { valley } from '../src/scenarios.ts'
import { rate } from '../src/pay.ts'
import {
  engineShopPrice,
  shopPrice,
  shopRate,
  stationSizes,
} from '../src/stations.ts'
import { upkeep } from '../src/engines.ts'
import { markets as makeMarkets } from '../src/market.ts'
import { periodMonths } from '../src/books.ts'

// One month a second, so a fiscal period ends every 24 seconds.
const sim = createSimulation({ ...valley, secondsPerMonth: 1 })
const [pine, mill, , kingsport, ironHill] = sim.towns.map((_, i) => i)
const build = (s, a, b, world = sim) =>
  assert.ok(world.build(s, [world.towns[a].p, world.towns[b].p]))
function line(cash = 100000) {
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
  const quote = () => sim.forecast(s, stops, 'american').loads[0][0].pay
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
  assert.deepEqual(s.opened, [0, 0, null, null, null, null, null, null])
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
  // The free engine shop at Pine Ridge would service the train too.
  s.engineShops[pine] = false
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
function valleyLine(cash = 100000, a = pine, b = mill) {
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
    stationSizes.map((z) => [z.price, z.upkeep, z.riders]),
    [
      [850, 40, 1],
      [1700, 80, 1.5],
      [3400, 160, 2],
    ],
  )
  const s = valleyLine()
  assert.deepEqual(s.reach, [1, 1, 0, 0, 0, 0, 0, 0])
  for (const [reach, price] of [
    [2, 1700],
    [3, 3400],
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
  s.books[0].construction += 1699 - s.cash
  s.cash = 1699
  assert.equal(calm.enlargeError(s, pine), 'Insufficient funds.')
  unchanged(s, () => calm.enlarge(s, pine))
  s.cash++
  s.books[0].construction++
  assert.ok(calm.enlarge(s, pine))
  assert.equal(s.cash, 0)
})

test('station areas may not share a tile', () => {
  // Pine Ridge and Mill Creek are six tiles apart.
  const s = valleyLine()
  assert.ok(calm.enlarge(s, pine) && calm.enlarge(s, pine))
  assert.ok(calm.enlarge(s, mill))
  assert.match(calm.enlargeError(s, mill), /overlap/)
  unchanged(s, () => calm.enlarge(s, mill))
  // Mill Creek and Fairfield are four apart: a terminal leaves no room.
  const t = valleyLine()
  assert.ok(calm.enlarge(t, mill) && calm.enlarge(t, mill))
  const points = [calm.towns[mill].p, calm.towns[fairfield].p]
  assert.notEqual(calm.survey(t, points).error, '')
  unchanged(t, () => calm.build(t, points))
})

test('larger stations draw more passengers and cost more to keep', () => {
  const s = valleyLine()
  assert.deepEqual(calm.riders(s), [6, 4, 3, 9, 2, 0, 0, 0])
  calm.enlarge(s, pine)
  calm.enlarge(s, mill)
  calm.enlarge(s, mill)
  assert.deepEqual(calm.riders(s), [9, 8, 3, 9, 2, 0, 0, 0])
  const before = structuredClone(s.passengers.waiting)
  calm.tick(s, 6)
  assert.equal(s.passengers.waiting[pine][mill], before[pine][mill] + 9)
  assert.equal(s.passengers.waiting[mill][pine], before[mill][pine] + 8)
  calm.tick(s, s.calendar.secondsPerMonth - s.time)
  // A station and a terminal, plus six segments of track.
  const yearly = 80 + 160 + s.track.length * upkeep.segment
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

test('an engine shop costs 1700 and also does the work of a shop', () => {
  assert.equal(engineShopPrice, 1700)
  const s = valleyLine()
  unchanged(s, () => calm.buildEngineShop(s, pine))
  unchanged(s, () => calm.buildEngineShop(s, kingsport))
  unchanged(s, () => calm.buildShop(s, pine))
  s.books[0].construction += 1699 - s.cash
  s.cash = 1699
  unchanged(s, () => calm.buildEngineShop(s, mill))
  s.cash++
  s.books[0].construction++
  const { construction } = s.books[0]
  assert.ok(calm.buildEngineShop(s, mill))
  assert.equal(s.cash, 0)
  assert.equal(s.books[0].construction, construction - 1700)
  s.cash += 5000
  s.books[0].construction += 5000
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
  // It takes a second to couple the car.
  calm.tick(s, t.duration)
  assert.deepEqual([t.at, t.moving, t.changing], [0, false, 1])
  calm.tick(s, 1)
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
  s.markets[mill].stock.Lumber = 12
  s.markets[pine].stock.Timber = 6
  // Lumber waits at Mill Creek for a seventh car while timber is on the way.
  start(
    s,
    [
      { town: mill, cars: Array(7).fill('Lumber'), wait: 'full' },
      { town: kingsport, cars: [], wait: 'none' },
    ],
    calm,
  )
  start(s, shuttle(pine, mill, 'Timber', 6), calm)
  // Retiring it returns its lumber to a warehouse the timber will fill.
  assert.ok(calm.retire(s, 1))
  for (let i = 0; i < 40; i++) {
    calm.tick(s, 1)
    assert.ok(s.markets[mill].stock.Lumber <= 12)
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
  calm.tick(s, t.duration - t.elapsed)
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
  sim.tick(s, 9)
  const stops = shuttle(pine, mill, 'Mail')
  const { loads } = sim.forecast(s, stops, 'american')
  assert.equal(loads[0][0].multiplier, 2)
  assert.equal(loads[1][0].multiplier, 1)
  const train = start(s, stops)
  sim.tick(s, 8)
  assert.equal(train.revenue, loads[0][0].pay)
  sim.tick(s, 8)
  assert.equal(train.revenue, loads[0][0].pay + loads[1][0].pay)
})
