import test from 'node:test'
import { legacy, oldTrain } from './support/legacy.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createSimulation } from '../src/sim.ts'
import { bend, valley } from '../src/scenarios.ts'

function fixture(name) {
  return readFileSync(
    new URL('./fixtures/' + name + '.json', import.meta.url),
    'utf8',
  )
}

test('published v3 save settles its loads at the saved rate, then uses current rates', () => {
  const sim = createSimulation(valley)
  const raw = fixture('iron-valley-v3')
  const s = sim.restore(raw)
  const original = JSON.parse(raw)
  assert.deepEqual(s.markets, original.markets)
  assert.deepEqual(legacy(s).track, original.track)
  assert.deepEqual(s.stations, original.stations)
  // Trains keep their place, load and saved rate, with money a tenth.
  const tenth = (n) => Math.round(n / 10)
  const kept = ({ pay, ridersByLeg, ...t }) => ({
    ...t,
    revenue: tenth(t.revenue),
  })
  assert.deepEqual(s.trains.map(oldTrain), original.trains.map(kept))
  assert.deepEqual(
    s.trains.map((t) => t.cars.map((car) => car.load?.pay)),
    [[350, 350], []],
  )
  assert.equal(s.stations[0], sim.cell(4, 3))
  assert.ok(sim.options(0, 1, s.stations).includes('Grain'))
  const balances = (state) => [
    state.time,
    state.cash,
    state.earned,
    state.loads,
    state.markets[1].stock.Lumber,
    ...state.trains.map((t) => t.trips),
  ]
  assert.deepEqual(balances(s), [6.5, 1212, 142, 1, 0, 0, 1])
  sim.tick(s, 1.5)
  assert.deepEqual(balances(s), [8, 1912, 842, 3, 2, 1, 1])
  const copy = sim.restore(JSON.stringify(s))
  sim.tick(s, 62)
  for (let i = 0; i < 248; i++) sim.tick(copy, 0.25)
  assert.deepEqual(copy, s)
  // The freight train now uncouples its empties for the way home, which saves
  // a second on the return and earns one more two-car delivery by now.
  assert.deepEqual(balances(s), [70, 5390, 4476, 17, 8, 5, 7])
})

test('published v4 save settles only the returning passengers and preserves the contract', () => {
  const sim = createSimulation(bend)
  const raw = fixture('cedar-bend-v4')
  assert.throws(() => createSimulation(valley).restore(raw))
  const s = sim.restore(raw)
  const original = JSON.parse(raw)
  const tenth = (n) => Math.round(n / 10)
  const { trains, cash, earned, passengers, ...world } = legacy(s)
  assert.deepEqual(world, {
    scenarioId: original.scenarioId,
    loads: original.loads,
    time: original.time,
    stations: original.stations,
    track: original.track,
    markets: s.markets,
  })
  assert.deepEqual([cash, earned], [3808, 350])
  const kept = ({ pay, ridersByLeg, ...t }) => ({
    ...t,
    revenue: tenth(t.revenue),
  })
  assert.deepEqual(s.trains.map(oldTrain), original.trains.map(kept))
  assert.deepEqual(
    s.trains[0].cars.map((car) => [car.load.amount, car.load.pay]),
    [
      [20, 7.1],
      [4, 7.1],
    ],
  )
  const balances = (state) => [
    state.time,
    state.cash,
    state.earned,
    state.loads,
    state.passengers.fares,
    state.passengers.riders,
    state.trains[0].cars.reduce((n, c) => n + (c.load?.amount ?? 0), 0),
  ]
  assert.deepEqual(balances(s), [12.25, 3808, 350, 1, 178, 25, 24])
  sim.tick(s, 5.75)
  assert.deepEqual(balances(s), [18, 3959, 350, 1, 348, 49, 15])
  const copy = sim.restore(JSON.stringify(s))
  sim.tick(s, 54)
  sim.tick(copy, 54)
  assert.deepEqual(copy, s)
  assert.deepEqual(balances(s), [72, 5457, 1370, 5, 969, 130, 15])
  assert.deepEqual(sim.objective(s), { served: 2, delivered: 0, won: false })
})

// What version 10 adds to an older save of a single network with every town
// built: depots, and one engine shop at the first station.
const sizes = {
  reach: [1, 1, 1, 1, 1],
  engineShops: [true, false, false, false, false],
}

// What version 12 adds to any older save: no rivals.
const rivalry = {
  version: 12,
  competition: 'off',
  rivals: [],
  wars: [null, null, null, null, null],
  news: null,
}

// What version 13 adds to any older save: no debt, and half of a first issue of
// shares in the treasury, at what the railway is worth.
const finance = (old, price) => ({
  version: 13,
  books: old.books.map((book) => ({ ...book, bonds: 0, shares: 0 })),
  climate: 2,
  bonds: [],
  bankruptcies: 0,
  receivership: false,
  shares: { total: 1000, treasury: 500, price },
  holders: { average: price, anger: 0 },
  offer: null,
  dismissed: false,
})

// What version 11 adds to any older save: no towers, signals off, single
// track, and trains that run free.
const signals = (old, trains = old.trains) => ({
  ...rivalry,
  towers: [],
  dispatcher: false,
  track: old.track.map((line) => [...line, false]),
  trains: trains.map((t) => ({
    ...t,
    last: t.path[0],
    held: null,
    paused: false,
  })),
})
// Trains part of the way along a leg that runs through a station are past its
// signal.
const passed = (s, trains) =>
  trains.map((t, i) => ({ ...t, last: s.trains[i].last }))

test('published v7 save gains shops and keeps its stations at normal rates', () => {
  const sim = createSimulation(valley)
  const raw = fixture('iron-valley-v7')
  const s = sim.restore(raw)
  const old = JSON.parse(raw)
  assert.deepEqual(s, {
    ...old,
    books: old.books.map((book) => ({ ...book, priority: 0 })),
    seed: 63,
    ...sizes,
    priority: null,
    lastFee: 0,
    opened: [-1, -1, -1, -1, -1],
    shops: [false, false, false, false, false],
    ...signals(
      old,
      old.trains.map((t) => ({ ...t, serviced: -1, priority: false })),
    ),
    ...finance(old, 45.89),
    books: old.books.map((book) => ({
      ...book,
      priority: 0,
      bonds: 0,
      shares: 0,
    })),
  })
  assert.ok(s.stations.every((p, i) => p >= 0 && !sim.doubled(s, i)))
  // A mixed train on its way, a shuttle, one idle and one filling up.
  assert.deepEqual(
    s.trains.map((t) => [
      t.stops.length,
      t.moving,
      t.cars.filter((car) => car.load).length,
    ]),
    [
      [3, true, 2],
      [2, true, 1],
      [2, false, 0],
      [2, false, 5],
    ],
  )
  const balances = (state) => [
    state.time,
    state.cash,
    state.earned,
    state.loads,
    state.passengers.riders,
    state.passengers.fares,
    ...state.trains.map((t) => t.trips),
  ]
  assert.deepEqual(balances(s), [62.5, 20838, 3685, 15, 154, 1643, 4, 10, 0, 1])
  const copy = sim.restore(JSON.stringify(s))
  sim.tick(s, 40)
  for (let i = 0; i < 160; i++) sim.tick(copy, 0.25)
  assert.deepEqual(copy, s)
  assert.deepEqual(
    balances(s),
    [102.5, 22507, 4895, 20, 246, 2651, 7, 17, 0, 1],
  )
})

test('published v8 save gains priority shipments with its shop intact', () => {
  const sim = createSimulation(valley)
  const raw = fixture('iron-valley-v8')
  const s = sim.restore(raw)
  const old = JSON.parse(raw)
  // One train has already passed the signals at Mill Creek.
  assert.deepEqual(
    s.trains.map((t) => t.last === t.path[0]),
    [false, true, true],
  )
  assert.equal(s.trains[0].last, s.stations[1])
  // The seed follows from the time of the save.
  assert.deepEqual(s, {
    ...old,
    books: old.books.map((book) => ({ ...book, priority: 0 })),
    seed: 143,
    priority: null,
    lastFee: 0,
    // Depots, with an engine shop at the first one.
    reach: [1, 1, 0, 1, 1],
    engineShops: [true, false, false, false, false],
    ...signals(
      old,
      old.trains.map((t) => ({ ...t, priority: false })),
    ),
    trains: passed(
      s,
      signals(
        old,
        old.trains.map((t) => ({ ...t, priority: false })),
      ).trains,
    ),
    ...finance(old, 51.42),
    books: old.books.map((book) => ({
      ...book,
      priority: 0,
      bonds: 0,
      shares: 0,
    })),
  })
  assert.deepEqual(s.opened, [0, 0, null, 0, 26])
  assert.deepEqual(s.shops, [false, true, false, false, false])
  // Only Iron Hill opened in the current period.
  assert.deepEqual(
    s.towns.map((_, i) => sim.doubled(s, i)),
    [false, false, false, false, true],
  )
  // The mail and timber trains pass the shop. The Iron Hill train does not.
  assert.deepEqual(
    s.trains.map((t) => [t.serviced, sim.serviced(s, t), t.moving]),
    [
      [25, true, true],
      [27, true, true],
      [-1, false, true],
    ],
  )
  const balances = (state) => [
    state.time,
    state.cash,
    state.earned,
    state.loads,
    state.passengers.riders,
    state.passengers.fares,
    ...state.trains.map((t) => t.trips),
  ]
  assert.deepEqual(balances(s), [142.5, 34742, 10324, 21, 0, 0, 6, 9, 0])
  const copy = sim.restore(JSON.stringify(s))
  sim.tick(s, 40)
  for (let i = 0; i < 160; i++) sim.tick(copy, 0.25)
  assert.deepEqual(copy, s)
  assert.deepEqual(balances(s), [182.5, 37780, 11916, 27, 80, 1686, 8, 11, 4])
})

test('published v9 save keeps its priority shipment under way', () => {
  const sim = createSimulation(valley)
  const raw = fixture('iron-valley-v9')
  const s = sim.restore(raw)
  const old = JSON.parse(raw)
  assert.deepEqual(s, {
    ...old,
    ...signals(old),
    ...finance(old, 98.36),
    reach: [1, 1, 0, 1, 1],
    engineShops: [true, false, false, false, false],
  })
  assert.deepEqual(s.priority, {
    kind: 'Mail',
    from: 1,
    to: 4,
    since: 1355,
    stocked: [false, true, false, false, false],
  })
  assert.deepEqual(
    s.trains.map((t) => [t.priority, t.moving]),
    [
      [false, true],
      [true, true],
      [false, false],
      [false, true],
    ],
  )
  const balances = (state) => [
    state.time,
    state.cash,
    state.books.reduce((n, b) => n + b.priority, 0),
    state.lastFee,
    state.seed,
    sim.fee(state),
  ]
  assert.deepEqual(balances(s), [1366.5, 80721, 465, 465, 2419550607, 690])
  const copy = sim.restore(JSON.stringify(s))
  sim.tick(s, 40)
  for (let i = 0; i < 160; i++) sim.tick(copy, 0.25)
  assert.deepEqual(copy, s)
  // The yearly change in the economy draws on the same seed.
  assert.deepEqual(balances(s), [1406.5, 81614, 465, 465, 1444691097, 346])
  // Both mail trains now carry it and it has spread to two more stations.
  assert.deepEqual(s.priority.stocked, [true, true, false, true, false])
  assert.deepEqual(
    s.trains.map((t) => t.priority),
    [true, true, false, false],
  )
})

test('published v10 save gains signals, switched off, with a larger station and a train on its way out', () => {
  const sim = createSimulation(valley)
  const raw = fixture('iron-valley-v10')
  const s = sim.restore(raw)
  const old = JSON.parse(raw)
  assert.deepEqual(s, { ...old, ...signals(old), ...finance(old, 44.93) })
  assert.deepEqual(s.reach, [2, 1, 0, 1, 1])
  assert.deepEqual(s.engineShops, [true, false, false, false, false])
  assert.deepEqual(sim.riders(s), [9, 4, 3, 9, 2])
  // The third train left the shop at Pine Ridge, empty, for Kingsport.
  const t = s.trains[2]
  assert.deepEqual([t.at, t.moving, t.elapsed, t.cars], [-1, true, 3, []])
  assert.equal(t.path[0], s.stations[0])
  assert.equal(t.path.at(-1), s.stations[t.stops[0].town])
  const balances = (state) => [
    state.time,
    state.cash,
    state.earned,
    state.loads,
    state.passengers.riders,
    state.passengers.fares,
    ...state.trains.map((t) => t.trips),
  ]
  assert.deepEqual(balances(s), [65.5, 28035, 2080, 4, 82, 2407, 4, 5, 0])
  const copy = sim.restore(JSON.stringify(s))
  sim.tick(s, 40)
  for (let i = 0; i < 160; i++) sim.tick(copy, 0.25)
  assert.deepEqual(copy, s)
  assert.deepEqual(balances(s), [105.5, 31147, 4372, 9, 120, 3498, 7, 8, 2])
})

test('published v11 save reopens with a tower, double track and held trains', () => {
  const sim = createSimulation(valley)
  const raw = fixture('iron-valley-v11')
  const s = sim.restore(raw)
  const old = JSON.parse(raw)
  assert.deepEqual(s, { ...old, ...rivalry, ...finance(old, 43) })
  assert.equal(s.dispatcher, true)
  assert.deepEqual(s.towers, [190])
  assert.deepEqual(
    [s.track.filter((l) => l[3]).length, s.track.length],
    [4, 29],
  )
  assert.equal(sim.blocksAt(s, 238)[0].double, true)
  // Two run and two wait, loaded, at their signals.
  assert.deepEqual(
    s.trains.map((t) => [t.held, t.last]),
    [
      [null, 190],
      [null, 69],
      [94, 163],
      [82, 69],
    ],
  )
  const balances = (state) => [
    state.time,
    state.cash,
    state.earned,
    state.loads,
    state.passengers.riders,
    state.passengers.fares,
    ...state.trains.map((t) => t.trips),
  ]
  assert.deepEqual(balances(s), [107.5, 24309, 1502, 4, 38, 594, 2, 2, 1, 1])
  const copy = sim.restore(JSON.stringify(s))
  sim.tick(s, 40)
  for (let i = 0; i < 160; i++) sim.tick(copy, 0.25)
  assert.deepEqual(copy, s)
  assert.deepEqual(balances(s), [147.5, 24557, 1954, 6, 58, 723, 3, 3, 1, 2])
})

test('published v12 save reopens in the middle of a rate war', () => {
  const sim = createSimulation(valley)
  const raw = fixture('iron-valley-v12')
  const s = sim.restore(raw)
  // The rival gains stock too, with no bond and nothing held by the player.
  const old = JSON.parse(raw)
  assert.deepEqual(s, {
    ...old,
    ...finance(old, 72),
    rivals: old.rivals.map((r) => ({
      ...r,
      revenue: 0,
      bonds: 0,
      held: 0,
      shares: { total: 1000, treasury: 0, price: 14.39 },
    })),
  })
  assert.equal(s.competition, 'friendly')
  const [rival] = s.rivals
  assert.deepEqual(
    [rival.id, rival.cash, rival.stations],
    ['blackwater', 8702, [-1, -1, 247, 238, -1]],
  )
  // The player shares Kingsport, after one council that could not decide.
  assert.equal(s.stations[3], rival.stations[3])
  assert.deepEqual(s.wars, [
    null,
    null,
    null,
    { rival: 'blackwater', periods: 1, service: [6, 9.1] },
    null,
  ])
  assert.equal(sim.premium(s, 3), 0.5)
  assert.equal(s.news.second, 240)
  const balances = (state) => [
    state.time,
    state.cash,
    state.earned,
    state.loads,
    state.passengers.riders,
    state.passengers.fares,
    state.rivals[0].cash,
    ...state.trains.map((t) => t.trips),
  ]
  assert.deepEqual(
    balances(s),
    [300.5, 55236, 7150, 28, 540, 3673, 8702, 9, 18, 10, 9],
  )
  const copy = sim.restore(JSON.stringify(s))
  sim.tick(s, 70)
  for (let i = 0; i < 280; i++) sim.tick(copy, 0.25)
  assert.deepEqual(copy, s)
  assert.deepEqual(
    balances(s),
    [370.5, 56373, 8298, 37, 684, 4352, 10354, 11, 22, 15, 13],
  )
  assert.equal(s.wars[3].periods, 2)
  assert.match(s.news.text, /^The council of Kingsport gives you 44% /)
  // The stockholders meet in the same second, and the shares split.
  assert.deepEqual(s.shares, { total: 2000, treasury: 1000, price: 53.26 })
})

test('published v13 save reopens with bonds, stock and an open offer', () => {
  const sim = createSimulation(valley)
  const raw = fixture('iron-valley-v13')
  const s = sim.restore(raw)
  assert.deepEqual(s, JSON.parse(raw))
  assert.deepEqual(s.bonds, [4, 5])
  assert.deepEqual(s.shares, { total: 1000, treasury: 300, price: 74.6 })
  assert.deepEqual(s.holders, { average: 38.28, anger: -1 })
  assert.deepEqual(s.offer, { town: 4, price: 74.6 })
  const [rival] = s.rivals
  assert.deepEqual(
    [rival.held, rival.bonds, rival.cash, rival.revenue, rival.shares],
    [200, 1, 2517, 1175, { total: 1000, treasury: 200, price: 11.99 }],
  )
  assert.equal(sim.worth(s), 40219)
  assert.equal(sim.yearlyInterest(s), 360)
  assert.equal(sim.nextRate(s), 6)
  const balances = (state) => [
    state.time,
    state.cash,
    state.earned,
    state.shares.price,
    state.rivals[0].cash,
    state.rivals[0].shares.price,
    ...state.trains.map((t) => t.trips),
  ]
  assert.deepEqual(
    balances(s),
    [145.5, 14834, 3463, 74.6, 2517, 11.99, 3, 5, 6],
  )
  const copy = sim.restore(JSON.stringify(s))
  sim.tick(s, 100)
  for (let i = 0; i < 400; i++) sim.tick(copy, 0.25)
  assert.deepEqual(copy, s)
  assert.deepEqual(
    balances(s),
    [245.5, 15268, 4495, 47.48, 6897, 24.43, 5, 9, 9],
  )
  // The offer lapsed at the meeting.
  assert.equal(s.offer, null)
  assert.equal(s.climate, 3)
})
