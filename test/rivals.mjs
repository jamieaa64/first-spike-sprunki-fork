import test from 'node:test'
import assert from 'node:assert/strict'
import { cityBlocks } from '../src/rules/supply.ts'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { scenarios, bend, eastern, southAfrica, startingIn, valley } from '../src/maps/scenarios.ts'
import { months } from '../src/rules/books.ts'
import {
  companies,
  quietMonths,
  rivalBonds,
  rivalCash,
  rivalService,
  rivalTrainUpkeep,
  routeIncome,
  warTrains,
  settleMonths,
} from '../src/rules/rivals.ts'
import { stationSize } from '../src/rules/stations.ts'
import { overdraftRate, upkeep } from '../src/engines/engines.ts'
import { patience } from '../src/rules/finance.ts'

// One month a second, so councils meet every 24 seconds.
const sim = createSimulation({ ...valley, secondsPerMonth: 1 })
const [pine, mill, fairfield, kingsport, ironHill] = sim.towns.map((_, i) => i)
const { towns } = sim
const refused = "You cannot cross a rival's track."
const col = (p, world = sim) => p % world.cols
const row = (p, world = sim) => Math.floor(p / world.cols)
const gap = (p, q) =>
  Math.max(Math.abs(col(p) - col(q)), Math.abs(row(p) - row(q)))
const distance = (a, b) =>
  (4 * Math.hypot(towns[a].x - towns[b].x, towns[a].y - towns[b].y)) / 40
const squares = (i) => sim.squaresWithin(sim.fresh(), towns[i].p, 1)
const income = (a, b) =>
  routeIncome(
    distance(a, b),
    cityBlocks(squares(a)) + cityBlocks(squares(b)),
  )
// What a rival pays for a month of track, depots and trains.
const bill = ({ routes, stations }) =>
  Math.round(
    (new Set(routes.flatMap(({ edges }) => edges.map((e) => e.toSorted().join()))).size *
      4 *
      upkeep.segment +
      stations.filter((p) => p >= 0).length * stationSize(1).upkeep +
      routes.length * rivalTrainUpkeep) /
      12,
  )
const reloads = (s, world = sim) =>
  assert.deepEqual(world.restore(JSON.stringify(s)), s)

// The line a railroad would survey between two towns of an empty valley.
function lineOf(a, b) {
  const s = sim.fresh(10000000)
  s.competition = 'off'
  assert.ok(sim.build(s, [towns[a].p, towns[b].p]))
  return s.track.map(([u, v]) => [u, v])
}
// A rival with the given routes. Its debts keep it from expanding.
function rival(s, routes, cash = -1000000) {
  const company = {
    ...companies[0],
    cash,
    stations: towns.map(() => -1),
    routes: routes.map(([a, b]) => ({ a, b, edges: lineOf(a, b) })),
    revenue: 0,
    bonds: [],
    founded: 0,
    holders: { average: 5, anger: 0 },
    held: 0,
    given: 0,
    moved: false,
    stake: 0,
    shares: { total: 100000, treasury: 0, price: 5 },
  }
  for (const [a, b] of routes)
    for (const i of [a, b]) company.stations[i] = towns[i].p
  s.rivals.push(company)
  return company
}
function build(s, a, b) {
  const points = [towns[a].p, towns[b].p]
  assert.equal(sim.survey(s, points).error, '')
  assert.ok(sim.build(s, points))
}
function start(s, stops) {
  assert.ok(sim.dispatch(s, stops, 'american'), 'dispatch')
  return s.trains.at(-1)
}
function game(cash = 10000000) {
  const s = sim.fresh(cash)
  s.dispatcher = false
  return s
}
// The player's line from Pine Ridge to Iron Hill, and a rival from Fairfield to
// Kingsport that the player then builds into from Iron Hill.
function contest(cash = 10000000) {
  const s = game(cash)
  build(s, pine, ironHill)
  rival(s, [[fairfield, kingsport]])
  build(s, ironHill, kingsport)
  return s
}
// Runs to the second before the given council, then sets the vote.
function vote(s, town, share, meeting = 2) {
  // Earlier councils find the two level.
  for (let k = 1; k < meeting; k++) {
    sim.tick(s, 24 * k - 1 - s.time)
    s.wars[town].service = [1000, 1000]
    sim.tick(s, 1)
  }
  sim.tick(s, 24 * meeting - 1 - s.time)
  s.wars[town].periods = meeting - 1
  s.wars[town].service = share
}

// No railroad shares or crosses another's track, or comes to a tile of it that
// is not a station where they meet.
function assertApart(s, world) {
  const lines = [
    s.track.map(([a, b]) => [a, b]),
    ...s.rivals.map((r) => r.routes.flatMap((route) => route.edges)),
  ]
  const stations = lines.map((_, k) =>
    k ? s.rivals[k - 1].stations : s.stations,
  )
  const cross = ([a, b], [c, d]) =>
    col(a, world) !== col(b, world) &&
    row(a, world) !== row(b, world) &&
    [c, d].sort().join() ===
      [
        row(a, world) * world.cols + col(b, world),
        row(b, world) * world.cols + col(a, world),
      ]
        .sort()
        .join()
  lines.forEach((mine, i) => {
    const tiles = new Set(mine.flat())
    lines.forEach((theirs, j) => {
      if (j <= i) return
      for (const [c, d] of theirs) {
        for (const p of [c, d])
          if (tiles.has(p))
            assert.ok(
              stations[i].includes(p) && stations[j].includes(p),
              'shared tile ' + p,
            )
        for (const [a, b] of mine) {
          assert.ok(!(a === c && b === d) && !(a === d && b === c), 'shared')
          assert.ok(!cross([a, b], [c, d]), 'crossed')
        }
      }
    })
  })
}

test('a new game has friendly rivals, and none without them', () => {
  const s = sim.fresh()
  assert.deepEqual(
    [s.competition, s.rivals, s.wars, s.news],
    ['friendly', [], Array(8).fill(null), null],
  )
  s.competition = 'off'
  build(s, pine, mill)
  sim.tick(s, 600)
  assert.deepEqual(s.rivals, [])
  assert.doesNotMatch(s.news?.text ?? '', /Blackwater|Rate war/)
})

test('no rival appears in the first year or before the player has a station', () => {
  const idle = sim.fresh()
  sim.tick(idle, 600)
  assert.deepEqual(idle.rivals, [])
  assert.doesNotMatch(idle.news?.text ?? '', /Blackwater|Rate war/)
  const founded = []
  for (let seed = 1; seed <= 60; seed++) {
    const s = sim.fresh(10000000, seed)
    build(s, pine, mill)
    sim.tick(s, quietMonths - 1)
    assert.deepEqual(s.rivals, [])
    while (!s.rivals.length) sim.tick(s, 1)
    founded.push(s.time)
    const [{ id, stations, routes, cash }] = s.rivals
    assert.equal(id, companies[0].id)
    assert.equal(routes.length, 1)
    const { a, b } = routes[0]
    assert.ok(![a, b].includes(pine) && ![a, b].includes(mill))
    assert.equal(stations.filter((p) => p >= 0).length, 2)
    assert.ok(cash >= 1000 && cash < rivalCash - 2 * stationSize(1).price)
    assert.match(s.news.text, /^Blackwater & Western has opened a line from /)
    assertApart(s, sim)
    reloads(s)
    const again = sim.fresh(10000000, seed)
    build(again, pine, mill)
    sim.tick(again, s.time)
    assert.deepEqual(again, s)
  }
  assert.equal(Math.min(...founded), quietMonths)
})

test('Cedar Bend has room for two rivals and the valley for one', () => {
  const most = (scenario) => {
    const world = createSimulation({ ...scenario, secondsPerMonth: 1 })
    const s = world.fresh(10000000, 3)
    const [a, b] = world.towns
    assert.ok(world.build(s, [a.p, b.p]))
    world.tick(s, 600)
    assertApart(s, world)
    reloads(s, world)
    return s.rivals.map((r) => r.id)
  }
  assert.deepEqual(most(valley), ['blackwater'])
  assert.deepEqual(most(bend), ['blackwater', 'northern-cross'])
})

test('a rival earns from each route once a month, and half in a rate war', () => {
  const s = game()
  build(s, pine, mill)
  const it = rival(s, [
    [fairfield, kingsport],
    [kingsport, ironHill],
  ])
  const before = it.cash
  sim.tick(s, 1)
  const full = income(fairfield, kingsport) + income(kingsport, ironHill) - bill(it)
  assert.equal(it.cash - before, full)
  build(s, pine, fairfield)
  sim.tick(s, 1)
  assert.equal(
    it.cash - before - full,
    Math.round(income(fairfield, kingsport) / 2) +
      income(kingsport, ironHill) -
      bill(it),
  )
})

test('railroads meet only in stations', () => {
  const s = game()
  rival(s, [[fairfield, kingsport]])
  const theirs = s.rivals[0].routes[0].edges
  const error = (...points) => sim.survey(s, points).error
  // Onto one of its tiles, along its line, or across it.
  const middle = theirs[6][0]
  const [a, b] = [towns[mill].p, towns[pine].p]
  assert.equal(error(a, middle, b), refused)
  assert.equal(error(a, theirs[5][0], theirs[6][1], b), refused)
  assert.equal(
    error(a, sim.cell(col(middle), row(middle) + 2), towns[ironHill].p),
    refused,
  )
  const before = structuredClone(s)
  assert.equal(sim.build(s, [a, middle, b]), false)
  assert.deepEqual(s, before)
  // A second station in its town is refused, and a click beside it snaps to it.
  const beside = towns[kingsport].p + 1
  assert.equal(error(towns[ironHill].p, towns[kingsport].p), '')
  assert.equal(
    sim.stakes(s, [towns[ironHill].p, beside]).at(-1),
    towns[kingsport].p,
  )
  assert.equal(
    error(towns[ironHill].p, beside),
    'Use the ' + companies[0].name + ' station in Kingsport.',
  )
})

test('two diagonals may not cross at a corner', () => {
  const s = game()
  const points = [towns[pine].p, towns[mill].p]
  const diagonal = sim
    .survey(s, points)
    .edges.find(([u, v]) => col(u) !== col(v) && row(u) !== row(v))
  const [u, v] = diagonal
  const across = [sim.cell(col(v), row(u)), sim.cell(col(u), row(v))]
  const other = rival(s, [])
  for (const edge of [across, across.toReversed()]) {
    other.routes = [{ a: fairfield, b: kingsport, edges: [edge] }]
    assert.equal(sim.survey(s, points).error, refused)
    assert.equal(sim.survey(s, points.toReversed()).error, refused)
  }
})

test('building into a rival station starts a rate war', () => {
  const s = game()
  build(s, pine, ironHill)
  rival(s, [[fairfield, kingsport]])
  assert.equal(sim.premium(s, ironHill), 2)
  build(s, ironHill, kingsport)
  assert.deepEqual(s.wars, [
    null,
    null,
    null,
    { rival: companies[0].id, periods: 0, service: [0, 0], extra: 0 },
    null,
    null,
    null,
    null,
  ])
  assert.equal(
    s.news.text,
    'Rate war with ' + companies[0].name + ' in Kingsport.',
  )
  assert.equal(sim.rivalAt(s, kingsport), s.rivals[0])
  // Halved, although the station is new.
  assert.equal(sim.premium(s, kingsport), 0.5)
  assert.ok(sim.doubled(s, kingsport))
  const before = structuredClone(s)
  assert.equal(sim.buildShop(s, kingsport), false)
  assert.equal(sim.buildEngineShop(s, kingsport), false)
  assert.deepEqual(s, before)
  assert.ok(sim.buildShop(s, ironHill))
  assert.ok(sim.buildEngineShop(s, ironHill))
  reloads(s)
})

test('deliveries in a rate war pay half, and every car counts', () => {
  const run = (fight) => {
    const s = game()
    s.competition = fight ? 'friendly' : 'off'
    build(s, pine, ironHill)
    if (fight) rival(s, [[fairfield, kingsport]])
    build(s, ironHill, kingsport)
    build(s, ironHill, mill)
    s.opened = s.opened.map((m) => (m === null ? null : -1))
    s.engineShops[mill] = true
    s.markets[mill].stock.Paper = 10
    const stops = [
      { town: mill, cars: ['Paper', 'Paper'], wait: 'none' },
      { town: kingsport, cars: [], wait: 'none' },
    ]
    const quote = sim.forecast(s, stops, 'american').loads[0][0].pay
    const t = start(s, stops)
    const cars = t.cars.filter((c) => c.load).length
    assert.ok(cars > 1)
    // Nearly there, so that no council meets on the way.
    t.elapsed = t.duration - 2
    while (!s.earned) sim.tick(s, 1)
    return { s, quote, cars }
  }
  const peace = run(false),
    war = run(true)
  assert.equal(war.quote, peace.quote / 2)
  // Each carload is rounded.
  assert.ok(Math.abs(war.s.earned - peace.s.earned / 2) <= war.cars / 2)
  // Carloads brought to the town.
  assert.equal(war.s.wars[kingsport].service[0], war.cars)
  // Carloads taken from it, riders counted by the car.
  const s = contest()
  s.engineShops[kingsport] = true
  s.passengers.waiting[kingsport] = 50
  const t = start(s, shuttle(kingsport, ironHill, 'Passengers'))
  const aboard = t.cars.reduce((n, c) => n + (c.load?.amount ?? 0), 0)
  assert.ok(aboard > 0)
  assert.equal(s.wars[kingsport].service[0], aboard / 20)
})

test('a rival brings service to a contested town every month', () => {
  const s = game()
  build(s, pine, mill)
  rival(s, [
    [fairfield, kingsport],
    [fairfield, mill],
  ])
  build(s, pine, fairfield)
  // Enough wait there that some goes to waste, which the rival is credited with.
  s.passengers.waiting[fairfield] = 100
  sim.tick(s, 20)
  const [mine, theirs] = s.wars[fairfield].service
  const waste = Object.values(s.tally[fairfield].lost)
    .flatMap((lost) => Object.values(lost))
    .reduce((sum, n) => sum + n, 0)
  assert.ok(waste > 0)
  assert.ok(Math.abs(theirs - 20 * rivalService(2) - waste) < 1e-9)
  assert.equal(mine, 0)
})

test('a cutthroat rival adds paid trains to one fight, while it can', () => {
  const run = (competition, cash) => {
    const s = game()
    build(s, pine, mill)
    const it = rival(s, [
      [fairfield, kingsport],
      [fairfield, mill],
    ])
    build(s, pine, fairfield)
    // A second contested town, without the track to it.
    s.wars[kingsport] = { ...structuredClone(s.wars[fairfield]) }
    s.competition = competition
    it.cash = cash
    // The player serves both towns, Kingsport less.
    s.wars[fairfield].service = [90, 0]
    s.wars[kingsport].service = [60, 0]
    sim.tick(s, 6)
    return { s, it }
  }
  const { s, it } = run('cutthroat', 10000000)
  assert.equal(s.wars[kingsport].extra, warTrains)
  assert.equal(s.wars[fairfield].extra, 0)
  assert.ok(s.wars[kingsport].service[1] > s.wars[fairfield].service[1] + 2)
  assert.ok(it.cash < 10000000)
  assert.equal(run('friendly', 100000).s.wars[kingsport].extra, 0)
  // Without money for a year of trains it adds none.
  assert.equal(run('cutthroat', 10000).s.wars[kingsport].extra, 0)
})

test('the first council cannot decide, and service starts again', () => {
  const s = contest()
  vote(s, kingsport, [100, 0], 1)
  sim.tick(s, 1)
  assert.equal(s.wars[kingsport].periods, 1)
  // The month's service is counted after the council.
  assert.deepEqual(s.wars[kingsport].service, [0, rivalService(1)])
  assert.match(
    s.news.text,
    /The council of Kingsport gives you 100% of its vote\. The rate war goes on\./,
  )
  assert.equal(s.stations[kingsport], towns[kingsport].p)
})

test('from the second council two thirds settles the war', () => {
  const outcome = (share, meeting) => {
    const s = contest()
    vote(s, kingsport, share, meeting)
    sim.tick(s, 1)
    if (s.wars[kingsport]) return 'war'
    return s.stations[kingsport] < 0 ? 'lost' : 'won'
  }
  assert.equal(outcome([2, 1], 2), 'won')
  assert.equal(outcome([1.99, 1.01], 2), 'war')
  assert.equal(outcome([1, 2], 2), 'lost')
  assert.equal(outcome([1.01, 1.99], 2), 'war')
  assert.equal(outcome([0, 0], 2), 'war')
  assert.equal(outcome([2, 1], 3), 'won')
})

test('towns that vote in the same second share the news', () => {
  const s = game()
  build(s, pine, ironHill)
  rival(s, [[fairfield, kingsport]])
  build(s, pine, fairfield)
  build(s, ironHill, kingsport)
  assert.match(s.news.text, /Fairfield\. Rate war with .* in Kingsport\.$/)
  sim.tick(s, 24)
  assert.match(s.news.text, /Fairfield .* council of Kingsport /)
  assert.equal(s.news.second, 24)
})

test('a winner keeps the town at double rates and the rival leaves it', () => {
  const s = game()
  build(s, pine, mill)
  rival(s, [
    [fairfield, kingsport],
    [kingsport, ironHill],
  ])
  const onward = lineOf(kingsport, ironHill)
  build(s, pine, fairfield)
  vote(s, fairfield, [30, 0])
  const track = s.track.length
  sim.tick(s, 1)
  const [it] = s.rivals
  assert.deepEqual(it.routes, [{ a: kingsport, b: ironHill, edges: onward }])
  assert.deepEqual(
    it.stations,
    towns.map((t, i) => (i === kingsport || i === ironHill ? t.p : -1)),
  )
  assert.equal(s.wars[fairfield], null)
  assert.equal(s.track.length, track)
  assert.equal(s.opened[fairfield], 48)
  assert.equal(sim.premium(s, fairfield), 2)
  assert.equal(sim.premium(s, fairfield, 71), 2)
  assert.equal(sim.premium(s, fairfield, 72), 1)
  assert.match(s.news.text, /^Fairfield chose your railway over /)
  assert.ok(sim.buildShop(s, fairfield))
  reloads(s)
})

test('a winner can still build out of the town it won', () => {
  const s = game()
  build(s, pine, ironHill)
  const it = rival(s, [[fairfield, mill]])
  // A second line that runs through Mill Creek on its way to Kingsport.
  it.routes.push({
    a: pine,
    b: kingsport,
    edges: [...lineOf(pine, mill), ...lineOf(mill, kingsport)],
  })
  for (const i of [pine, kingsport]) it.stations[i] = towns[i].p
  build(s, ironHill, mill)
  vote(s, mill, [30, 0])
  sim.tick(s, 1)
  assert.equal(s.wars[mill], null)
  assert.ok(!s.rivals.some(({ stations }) => stations[mill] >= 0))
  assert.notEqual(
    sim.survey(s, [towns[mill].p, towns[ironHill].p]).error,
    refused,
  )
  assertApart(s, sim)
})

test('a rival left without track closes, and its other wars end', () => {
  const s = game()
  build(s, pine, mill)
  rival(s, [[fairfield, kingsport]])
  build(s, pine, fairfield)
  build(s, pine, ironHill)
  build(s, ironHill, kingsport)
  vote(s, fairfield, [30, 0])
  s.wars[kingsport].periods = 0
  sim.tick(s, 1)
  assert.deepEqual(s.rivals, [])
  assert.deepEqual(s.wars, [null, null, null, null, null, null, null, null])
  reloads(s)
})

// The player's railway, with Kingsport reached from Iron Hill and fought over.
function losing() {
  const s = contest()
  build(s, ironHill, mill)
  build(s, pine, mill)
  return s
}

test('a loser gives up everything within three tiles of the station', () => {
  const s = losing()
  vote(s, kingsport, [1, 30])
  const center = s.stations[kingsport]
  const near = (p) => gap(p, center) <= 3
  s.shops[mill] = true
  const far = s.track.filter(([a, b]) => !near(a) && !near(b))
  assert.ok(far.length < s.track.length)
  const cash = s.cash
  sim.tick(s, 1)
  assert.deepEqual(s.track, far)
  assert.deepEqual(
    [s.stations[kingsport], s.stationOwners[kingsport], s.opened[kingsport]],
    [-1, null, null],
  )
  assert.deepEqual([s.reach[kingsport], s.wars[kingsport]], [0, null])
  assert.equal(s.stations[mill], towns[mill].p)
  assert.ok(s.shops[mill])
  assert.equal(s.rivals.length, 1)
  assert.equal(s.rivals[0].stations[kingsport], center)
  assert.ok(s.cash <= cash)
  assert.match(s.news.text, /Kingsport chose .* Your line there is gone\./)
  reloads(s)
})

test('a lost town takes its trains, shortens routes and frees the cargo', () => {
  const s = losing()
  s.markets[mill].stock.Paper = 8
  s.markets[pine].stock.Timber = 8
  s.engineShops[mill] = true
  s.passengers.waiting[mill] = 40
  vote(s, kingsport, [1, 30])
  // There is the train for Kingsport, one that also calls there, and one that
  // never goes near.
  const lost = start(s, shuttle(mill, kingsport, 'Paper'))
  const cut = start(s, [
    { town: pine, cars: ['Timber'], wait: 'none' },
    { town: mill, cars: ['Passengers'], wait: 'none' },
    { town: kingsport, cars: [], wait: 'none' },
  ])
  const clear = start(s, shuttle(pine, mill, 'Timber'))
  assert.ok(lost.cars.some((c) => c.load))
  const { Paper } = s.markets[kingsport].orders
  sim.tick(s, 1)
  assert.deepEqual(
    s.trains.map((t) => t.id),
    [cut.id, clear.id],
  )
  assert.deepEqual(
    cut.stops.map((stop) => stop.town),
    [pine, mill],
  )
  assert.ok(s.markets[kingsport].orders.Paper > Paper)
  for (const t of s.trains)
    for (const { load } of t.cars) assert.ok(!load || load.to !== kingsport)
  reloads(s)
  for (let i = 0; i < 100; i++) {
    sim.tick(s, 1)
    reloads(s)
  }
  assert.ok(s.trains.every((t) => t.trips > 0))
})

test('a lost town cancels a priority shipment bound for it', () => {
  const s = losing()
  vote(s, kingsport, [1, 30])
  s.priority = {
    from: mill,
    to: kingsport,
    kind: 'Fast freight',
    since: s.time,
    stocked: towns.map((_, i) => i === mill),
  }
  s.markets[mill].stock.Paper = 8
  reloads(s)
  const t = start(s, shuttle(pine, mill, 'Timber'))
  sim.tick(s, 1)
  assert.equal(s.priority, null)
  assert.ok(!t.priority)
  reloads(s)
})

test('a save from every second of a war reloads, won or lost', () => {
  for (const share of [
    [200, 0],
    [0, 200],
  ]) {
    const s = losing()
    s.dispatcher = true
    s.engineShops[mill] = true
    start(s, shuttle(mill, kingsport, 'Paper'))
    start(s, shuttle(pine, mill, 'Timber'))
    start(s, shuttle(ironHill, mill, 'Mail'))
    for (let i = 0; i < 100; i++) {
      if (s.wars[kingsport] && i % 24 === 23)
        s.wars[kingsport].service = [...share]
      sim.tick(s, 1)
      reloads(s)
    }
    assert.equal(s.wars[kingsport], null)
    assert.equal(s.stations[kingsport] >= 0, share[0] > 0)
  }
})

test('one long tick matches many short ones across the councils', () => {
  const s = losing()
  s.engineShops[mill] = true
  start(s, shuttle(mill, kingsport, 'Paper'))
  start(s, shuttle(pine, mill, 'Timber'))
  const copy = structuredClone(s)
  sim.tick(s, 100)
  for (let i = 0; i < 400; i++) sim.tick(copy, 0.25)
  assert.ok(s.stations[kingsport] < 0)
  assert.deepEqual(copy, s)
})

test('restore refuses rivals, wars and news that do not add up', () => {
  const s = contest()
  sim.tick(s, 1)
  reloads(s)
  const water = [...Array(sim.cols * sim.rows).keys()].find(
    (p) => sim.water(p) && sim.near(p) === ironHill,
  )
  const bad = [
    (b) => (b.competition = 'fierce'),
    (b) => delete b.competition,
    (b) => delete b.rivals,
    (b) => delete b.wars,
    (b) => delete b.news,
    (b) =>
      b.rivals.push({
        ...b.rivals[0],
        stations: [-1, -1, -1, -1, -1, -1, -1, -1],
      }),
    (b) => (b.rivals[0].id = b.wars[kingsport].rival = 'acme'),
    (b) => (b.rivals[0].name = 7),
    (b) => delete b.rivals[0].president,
    (b) => (b.rivals[0].cash = 0.5),
    (b) => b.rivals[0].stations.pop(),
    (b) => (b.rivals[0].stations[ironHill] = towns[pine].p),
    (b) => (b.rivals[0].stations[ironHill] = -2),
    (b) => (b.rivals[0].stations[fairfield] = -1),
    (b) => (b.rivals[0].routes[0].b = ironHill),
    (b) => (b.rivals[0].routes[0].edges = []),
    (b) => (b.rivals[0].routes[0].edges[0] = [0, 5]),
    (b) => (b.rivals[0].routes[0].edges[0] = [0, 0]),
    (b) => (b.rivals[0].routes[0].edges[0] = [-1, 0]),
    (b) => b.wars.pop(),
    (b) => (b.wars[kingsport] = null),
    (b) => (b.wars[mill] = { ...b.wars[kingsport] }),
    (b) => (b.wars[kingsport].rival = companies[1].id),
    (b) => (b.wars[kingsport].periods = -1),
    (b) => (b.wars[kingsport].periods = 0.5),
    (b) => (b.wars[kingsport].service = [1]),
    (b) => (b.wars[kingsport].service = [-1, 0]),
    (b) => (b.wars[kingsport].service = [0, null]),
    (b) => (b.news.text = 5),
    (b) => (b.news.second = -1),
  ]
  if (water !== undefined)
    bad.push((b) => (b.rivals[0].stations[ironHill] = water))
  for (const spoil of bad) {
    const copy = structuredClone(s)
    spoil(copy)
    assert.throws(() => sim.restore(JSON.stringify(copy)), spoil.toString())
  }
})

test('friendly rivals never build into the player’s stations', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const s = sim.fresh(10000000, seed)
    build(s, pine, mill)
    sim.tick(s, 600)
    assert.ok(s.rivals.length)
    assert.deepEqual(s.wars, [null, null, null, null, null, null, null, null])
    assertApart(s, sim)
  }
})

test('only a cutthroat rival attacks when no town is left', () => {
  const routes = (competition) => {
    const s = game()
    s.competition = competition
    build(s, pine, ironHill)
    build(s, pine, mill)
    rival(s, [[fairfield, kingsport]], 1000000)
    sim.tick(s, 200)
    return s.rivals.flatMap((r) => r.routes).length
  }
  assert.equal(routes('friendly'), 1)
  assert.ok(routes('cutthroat') > 1)
})

test('a cutthroat rival leaves a new station alone for two years', () => {
  // How many of 20 games see a rate war in the quiet months.
  const wars = (age) => {
    let count = 0
    for (let seed = 1; seed <= 20; seed++) {
      const s = game()
      s.seed = seed * 7919
      s.competition = 'cutthroat'
      build(s, pine, ironHill)
      build(s, pine, mill)
      rival(s, [[fairfield, kingsport]], 1000000)
      const month = months(s.calendar, s.time) - age
      s.opened = s.opened.map((m) => (m === null ? null : month))
      let fought = false
      for (let i = 0; i < settleMonths - 1; i++) {
        sim.tick(s, 1)
        fought ||= s.wars.some(Boolean)
      }
      if (fought) count++
    }
    return count
  }
  assert.equal(wars(0), 0)
  assert.ok(wars(settleMonths) > 10)
})

test('a loss takes towers, and goods that came from the town', () => {
  const s = losing()
  const center = s.stations[kingsport]
  const inside = s.track
    .flat()
    .find((p) => gap(p, center) <= 3 && sim.buildTower(s, p))
  const outside = s.track
    .flat()
    .find((p) => gap(p, center) > 4 && sim.buildTower(s, p))
  assert.ok(inside !== undefined && outside !== undefined)
  s.engineShops[pine] = true
  const t = start(s, shuttle(pine, mill, 'Timber'))
  vote(s, kingsport, [1, 30])
  const load = { from: kingsport, to: mill, amount: 1, since: s.time }
  t.cars = [{ cargo: 'Mail', load }]
  reloads(s)
  sim.tick(s, 1)
  assert.deepEqual(s.towers, [outside])
  assert.ok(s.trains.includes(t))
  assert.ok(t.cars.every((c) => c.load?.from !== kingsport))
  reloads(s)
})

test('a rival earns at the pace of the economy', () => {
  for (const [climate, share] of [
    [0, 4 / 6],
    [2, 1],
    [4, 8 / 6],
  ]) {
    const s = game()
    s.climate = climate
    const it = rival(s, [[fairfield, kingsport]])
    const before = it.cash
    sim.tick(s, 1)
    assert.equal(
      it.cash - before,
      Math.round(income(fairfield, kingsport) * share) - bill(it),
    )
  }
})

test('a controlled rival brings no service to a rate war', () => {
  const s = contest()
  s.rivals[0].held = 60000
  sim.tick(s, 30)
  assert.equal(s.wars[kingsport].service[1], 0)
})

test('random cutthroat games stay loadable, apart and on their track', () => {
  const seen = { war: 0, won: 0, lost: 0, trains: 0 }
  for (let game = 0; game < 60; game++) {
    const scenario = game % 2 ? bend : valley
    const world = createSimulation({ ...scenario, secondsPerMonth: 1 })
    let random = game + 1
    const draw = (n) => {
      random = (Math.imul(random, 1664525) + 1013904223) >>> 0
      return Math.floor((random / 2 ** 32) * n)
    }
    const s = world.fresh(100000000, game + 1)
    s.competition = 'cutthroat'
    for (let turn = 0; turn < 60; turn++) {
      const built = s.stations.flatMap((p, i) => (p >= 0 ? [i] : []))
      if (turn % 4 === 0) {
        const from = built.length ? built[draw(built.length)] : draw(5)
        const to = draw(world.towns.length)
        if (from !== to)
          world.build(s, [world.towns[from].p, world.towns[to].p])
      } else if (built.length > 1) {
        // Passengers and mail travel between any two stations.
        const stops = [...Array(2 + draw(3))].map(() => ({
          town: built[draw(built.length)],
          cars: [['Passengers', 'Mail'][draw(2)]],
          wait: 'none',
        }))
        if (world.dispatch(s, stops, 'american')) seen.trains++
      }
      for (let second = 0; second < 10; second++) {
        const wars = s.wars.filter(Boolean).length
        const mine = s.stations.filter((p) => p >= 0).length
        // Some councils are given a result, so both sides win some.
        if (s.time % 24 === 23)
          for (const war of s.wars) if (war && draw(2)) war.service = [1000, 0]
        world.tick(s, 1)
        if (s.wars.filter(Boolean).length > wars) seen.war++
        if (s.news?.second === s.time && /chose your/.test(s.news.text))
          seen.won++
        if (s.stations.filter((p) => p >= 0).length < mine) seen.lost++
        const where = 'game ' + game + ' second ' + s.time
        assert.doesNotThrow(() => world.restore(JSON.stringify(s)), where)
        assertApart(s, world)
        const track = new Set(
          s.track.flatMap(([a, b]) => [a + ' ' + b, b + ' ' + a]),
        )
        for (const t of s.trains)
          assert.ok(
            t.path.slice(1).every((p, i) => track.has(t.path[i] + ' ' + p)),
            where,
          )
      }
    }
  }
  assert.ok(
    seen.war > 20 && seen.won > 5 && seen.lost > 10 && seen.trains > 50,
    JSON.stringify(seen),
  )
})

test('no more rivals open than the player chose', () => {
  const far = createSimulation(eastern)
  const open = (most) => {
    const s = far.fresh(undefined, 7)
    s.mostRivals = most
    const i = far.towns.findIndex(({ name }) => name === 'Baltimore')
    s.stations[i] = far.towns[i].p
    s.opened[i] = 0
    let seen = 0
    for (let n = 0; n < 72; n++) {
      far.tick(s, far.scenario.secondsPerMonth)
      seen = Math.max(seen, s.rivals.length)
    }
    return seen
  }
  assert.deepEqual([1, 2, 3].map(open), [1, 2, 3])
  const s = sim.fresh()
  const kept = (n) => sim.restore(JSON.stringify({ ...s, mostRivals: n }))
  assert.equal(kept(1).mostRivals, 1)
  assert.throws(() => kept(0))
  assert.throws(() => kept(sim.scenario.rivals + 1))
  // Without the number a game runs on.
  assert.ok(kept(undefined))
})
test('on a large map a rival sells a bond to reach a town, up to three', () => {
  const world = createSimulation(eastern)
  const s = world.fresh(10000000, 1)
  s.shares.treasury = s.shares.total / 2
  const at = (name) => world.towns.find((t) => t.name === name).p
  const philadelphia = at('Philadelphia')
  assert.ok(world.build(s, [at('New York'), philadelphia + 2, philadelphia]))
  let most = 0
  for (let n = 0; n < 12 * 12; n++) {
    const before = new Map(s.rivals.map((r) => [r.id, r.bonds.length]))
    const count = s.rivals.length
    world.tick(s, 20)
    // One that buys another takes on its bonds as well.
    if (s.rivals.length < count) continue
    for (const { id, bonds } of s.rivals)
      if (bonds.length > (before.get(id) ?? 0)) most = Math.max(most, bonds.length)
  }
  // How many it comes to is a matter of chance.
  assert.ok(most >= 1 && most <= rivalBonds, String(most))
})

test('each bond costs a rival its own rate, and so does an overdraft', () => {
  const year = (cash, bonds) => {
    const s = game()
    build(s, pine, mill)
    const it = rival(s, [[fairfield, kingsport]], cash)
    it.bonds = bonds
    // One the player controls spends nothing by itself.
    it.held = 60000
    sim.tick(s, 11)
    const before = it.cash
    const month = income(fairfield, kingsport) - bill(it)
    sim.tick(s, 1)
    return it.cash - before - month
  }
  assert.equal(year(800000, []), 0)
  assert.equal(year(800000, [4, 5, 6]), -75000)
  assert.ok(Math.abs(year(-1000000, []) / (1000000 * overdraftRate) + 1) < 0.1)
})

test('stockholders who lose patience close a rival, and pay out its shares', () => {
  const run = (change) => {
    const s = contest()
    const it = rival(s, [[fairfield, kingsport]], 100000)
    s.rivals = [it]
    it.held = 20000
    // Its shares have fallen far.
    it.shares.price = 60
    it.holders = { average: 60, anger: patience - 1 }
    change(it)
    s.competition = 'friendly'
    sim.tick(s, 24)
    return s
  }
  const s = run(() => {})
  assert.deepEqual(s.rivals, [])
  assert.ok(s.wars.every((war) => !war))
  assert.ok(s.books.reduce((n, b) => n + b.shares, 0) > 0)
  assert.ok(
    [s.news, ...s.papers].some((n) => /have closed the company/.test(n?.text)),
  )
  reloads(s)
  // They have no say once the player, or the company itself, holds enough.
  assert.equal(run((it) => (it.held = 60000)).rivals.length, 1)
  assert.equal(run((it) => (it.shares.treasury = 50000)).rivals.length, 1)
})

test('on a large map no rival opens or builds a line that loses money', () => {
  const world = createSimulation(startingIn(southAfrica, 1870))
  const s = world.fresh(20000000, 1)
  s.shares.treasury = s.shares.total / 2
  const at = (name) => world.towns.find((t) => t.name === name).p
  assert.ok(world.build(s, [at('Cape Town'), at('Paarl')]))
  world.tick(s, 6 * 240)
  assert.deepEqual(s.rivals, [])
})

test('two rivals fight over a town, and the loser leaves it', () => {
  const s = game()
  s.competition = 'friendly'
  build(s, pine, mill)
  const strong = rival(s, [[fairfield, kingsport]])
  rival(s, [[ironHill, kingsport]])
  const weak = s.rivals[1]
  Object.assign(weak, { id: companies[1].id, name: companies[1].name })
  const feud = {
    town: kingsport,
    sides: [weak.id, strong.id],
    periods: 0,
    service: [0, 0],
  }
  s.feuds.push(feud)
  reloads(s)
  // Both earn half there, and the player has to wait.
  assert.match(
    sim.survey(s, [towns[pine].p, towns[kingsport].p]).error,
    /fighting over this town/,
  )
  sim.tick(s, 47)
  assert.equal(s.feuds.length, 1)
  s.feuds[0].service = [1, 9]
  sim.tick(s, 1)
  assert.deepEqual(s.feuds, [])
  assert.ok(!s.rivals.some(({ id }) => id === weak.id))
  assert.ok(s.rivals.some(({ id }) => id === strong.id))
  reloads(s)
})

test('a rival with the money for a majority takes a weaker one over', () => {
  const s = game()
  s.competition = 'friendly'
  const buyer = rival(s, [[fairfield, kingsport]], 3000000)
  const it = rival(s, [[ironHill, mill]], 400000)
  Object.assign(it, { id: companies[1].id, name: companies[1].name, held: 10000 })
  it.bonds = [4]
  // The player keeps the job meanwhile.
  s.shares.treasury = s.shares.total / 2
  for (let n = 0; n < 400 && s.rivals.length > 1; n++) {
    buyer.cash = Math.max(buyer.cash, 3000000)
    // A rate war between the two would end it another way.
    s.feuds = []
    sim.tick(s, 1)
  }
  assert.equal(s.rivals.length, 1)
  assert.ok(buyer.routes.length >= 2)
  assert.ok(buyer.stations[ironHill] >= 0 && buyer.stations[mill] >= 0)
  assert.ok(s.books.reduce((n, b) => n + b.shares, 0) > 0)
  reloads(s)
})

test('a rival never branches off in the middle of a bridge', () => {
  for (const id of ['western-usa', 'india', 'cedar-bend']) {
    const world = createSimulation(scenarios.find((s) => s.id === id))
    for (const seed of [1, 2]) {
      const s = world.fresh(20000000, seed)
      s.competition = 'friendly'
      s.shares.treasury = s.shares.total / 2
      // The player's station lets rivals in.
      s.stations[0] = world.towns[0].p
      s.opened[0] = 0
      world.tick(s, 20 * 12 * world.scenario.secondsPerMonth)
      for (const { routes } of s.rivals) {
        const pieces = new Map()
        for (const [a, b] of routes.flatMap(({ edges }) => edges)) {
          const piece = [a, b].sort((p, q) => p - q).join()
          for (const p of [a, b])
            if (world.water(p)) pieces.set(p, (pieces.get(p) ?? new Set()).add(piece))
        }
        for (const [p, set] of pieces) assert.ok(set.size <= 2, id + ' ' + p)
      }
    }
  }
})

test('the player cannot branch off a bridge either', () => {
  const world = createSimulation(scenarios.find((s) => s.id === 'western-usa'))
  const wet = (p) => world.water(p) && !world.sea(p)
  const s = world.fresh(20000000)
  let tried = 0
  for (let row = 5; row < world.rows - 5 && !tried; row++)
    for (let col = 5; col < world.cols - 5 && !tried; col++) {
      const p = world.cell(col, row)
      const [west, east, north] = [
        world.cell(col - 1, row),
        world.cell(col + 1, row),
        world.cell(col, row - 1),
      ]
      if (!wet(p) || [west, east].some(world.water) || world.sea(north)) continue
      const over = world.survey(s, [west, p, east])
      if (!world.layTrack(s, [west, p, east])) continue
      assert.equal(over.edges.length, 2)
      tried++
      assert.equal(world.layTrack(s, [p, north]), false)
    }
  assert.equal(tried, 1)
})
