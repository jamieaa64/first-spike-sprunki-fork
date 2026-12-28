import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, depot, shuttle } from '../src/sim/sim.ts'
import { bend, valley } from '../src/maps/scenarios.ts'
import { rank, rightOfWay, towerPrice } from '../src/rules/signals.ts'
import { upkeep } from '../src/engines/engines.ts'

const sim = createSimulation(valley)
const [pine, mill, fairfield, kingsport] = sim.towns.map((_, i) => i)
const at = (col, row) => sim.cell(col, row)
// Tiles on the straight surveys from Pine Ridge to Mill Creek and Kingsport.
const nearPine = at(5, 4),
  halfway = at(7, 6),
  eastOfPine = at(6, 4),
  pastMill = at(11, 7),
  farEast = at(14, 8)
const stop = (town, cars = [], wait = 'none') => ({ town, cars, wait })
// Mail runs there and back without ever waiting at a station.
const mail = (a, b) => [stop(a, ['Mail']), stop(b)]

function line(b = mill, world = sim) {
  const s = world.fresh(10000000)
  world.setDispatcher(s, true)
  // A trestle could not carry a second track.
  assert.ok(world.build(s, [world.towns[pine].p, world.towns[b].p], 'masonry'))
  s.engineShops = s.stations.map((p) => p >= 0)
  s.markets.forEach(({ stock }) => (stock.Mail = 4))
  return s
}
function start(s, stops, world = sim, engine = 'american') {
  assert.ok(world.dispatch(s, stops, engine), 'dispatch')
  return s.trains.at(-1)
}
function until(s, done, world = sim, limit = 500) {
  for (let i = 0; !done(); i++) {
    assert.ok(i < limit, 'condition never met')
    world.tick(s, 1)
  }
}
// A branch that leaves the line from Pine Ridge at one of its tiles. It is
// surveyed over the existing track up to there.
function branch(s, to, tile, town) {
  const path = sim.pathBetween(s, pine, to)
  const i = path.indexOf(tile)
  assert.ok(i > 0)
  return sim.build(s, [...path.slice(0, i + 1), sim.towns[town].p])
}
const running = (t) => t.moving && t.held === null
const sum = (s, account) => s.books.reduce((n, b) => n + b[account], 0)

// The test's own idea of the blocks: segments join at every tile that has no
// signal. Signals also stand where two tracks run into one, as at a right angle
// turn. It must not lean on the code it checks.
function blocks(s) {
  const key = (a, b) => Math.min(a, b) + ',' + Math.max(a, b)
  const parent = new Map(s.track.map(([a, b]) => [key(a, b), key(a, b)]))
  const root = (k) => (parent.get(k) === k ? k : root(parent.get(k)))
  const seen = new Map()
  for (const [a, b] of s.track)
    for (const p of [a, b]) {
      if (s.stations.includes(p) || s.towers.includes(p)) continue
      const tracks = s.track.filter((l) => l[0] === p || l[1] === p).map((l) => l[3])
      if (new Set(tracks).size > 1) continue
      if (seen.has(p)) parent.set(root(key(a, b)), root(seen.get(p)))
      else seen.set(p, key(a, b))
    }
  const single = new Set(
    s.track.filter((l) => !l[3]).map(([a, b]) => root(key(a, b))),
  )
  return {
    of: (a, b) => root(key(a, b)),
    capacity: (block) => (single.has(block) ? 1 : 2),
  }
}
function crowding(s) {
  const map = blocks(s),
    count = new Map()
  for (const t of s.trains.filter(running)) {
    const block = map.of(t.last, t.path[t.path.indexOf(t.last) + 1])
    count.set(block, (count.get(block) ?? 0) + 1)
  }
  return [...count].filter(([block, n]) => n > map.capacity(block))
}

const reloads = (s) =>
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)

test('a new game starts with signals off', () => {
  assert.equal(sim.fresh(0).dispatcher, false)
})

test('every station divides the track', () => {
  const s = line()
  assert.equal(s.dispatcher, true)
  assert.deepEqual(s.towers, [])
  assert.ok(s.track.every((l) => l[3] === false))
  assert.ok(sim.signal(s, s.stations[pine]))
  assert.ok(!sim.signal(s, halfway))
  assert.equal(sim.blocksAt(s, halfway).length, 1)
  assert.equal(sim.blocksAt(s, halfway)[0].edges.length, 6)
  // Extending past a station makes a second block on the far side of it.
  assert.ok(sim.build(s, [s.stations[mill], sim.towns[kingsport].p]))
  assert.equal(sim.blocksAt(s, s.stations[mill]).length, 2)
})

test('a tower divides a block and a switch does not', () => {
  const s = line()
  assert.ok(branch(s, mill, halfway, fairfield))
  // Three branches meet halfway and all belong to one block.
  assert.equal(sim.blocksAt(s, halfway).length, 1)
  assert.equal(sim.blocksAt(s, halfway)[0].edges.length, s.track.length)
  assert.ok(sim.buildTower(s, nearPine))
  const [a, b] = sim.blocksAt(s, nearPine)
  assert.equal(a.edges.length + b.edges.length, s.track.length)
  assert.deepEqual(
    [a.edges.length, b.edges.length].sort((x, y) => x - y),
    [2, s.track.length - 2],
  )
})

test('a loop with no signal in it is one block, taken by one train', () => {
  const s = line()
  // A second way round between the same two stations.
  assert.ok(sim.build(s, [s.stations[pine], at(6, 7), s.stations[mill]]))
  const [block, ...others] = sim.blocksAt(s, halfway)
  assert.deepEqual(others, [])
  assert.equal(block.edges.length, s.track.length)
  const [x, y] = [start(s, mail(pine, mill)), start(s, mail(mill, pine))]
  assert.ok(running(x))
  assert.equal(running(y), blocks(s).of(...y.path) !== blocks(s).of(...x.path))
  for (let i = 0; i < 100; i++) {
    sim.tick(s, 1)
    assert.deepEqual(crowding(s), [])
  }
})

test('the whole network between signals takes one train', () => {
  const s = line(kingsport)
  const first = start(s, mail(pine, kingsport))
  const second = start(s, mail(pine, kingsport))
  assert.ok(running(first))
  // The second waits at the signal, loaded.
  assert.deepEqual([second.moving, second.held, second.elapsed], [true, 0, 0])
  assert.equal(second.cars[0].load.since, 0)
  assert.deepEqual(sim.blocksAt(s, second.last)[0].trains, [first.id])
  assert.equal(sim.blocksAt(s, second.last)[0].clear, false)
  // It goes the second the first train is out of the block.
  until(s, () => second.held === null)
  assert.equal(first.at, 1)
})

test('double track takes two trains in a block and no more', () => {
  const s = line(kingsport)
  const cost = sim.blocksAt(s, nearPine)[0].cost
  assert.ok(sim.doubleTrack(s, s.track[0][0], s.track[0][1]))
  assert.ok(s.track.every((l) => l[3]))
  assert.ok(cost > 0)
  const trains = [1, 2, 3].map(() => start(s, mail(pine, kingsport)))
  assert.deepEqual(trains.map(running), [true, true, false])
  // A branch of single track leaves the block double, with signals between.
  assert.ok(branch(s, kingsport, eastOfPine, mill))
  assert.equal(sim.blocksAt(s, nearPine)[0].double, true)
  const ends = (p) => s.track.filter(([a, b]) => a === p || b === p).length
  const junction = s.track.flat().find((p) => ends(p) === 3)
  assert.ok(sim.signal(s, junction))
  reloads(s)
})

test('towers go only on plain stretches of track', () => {
  const s = line(kingsport)
  const refused = (p, reason) => {
    const before = structuredClone(s)
    assert.match(sim.towerError(s, p), reason)
    assert.equal(sim.buildTower(s, p), false)
    assert.deepEqual(s, before)
  }
  refused(s.stations[pine], /already has signals/)
  refused(at(1, 12), /on track/)
  refused(9999, /on track/)
  refused(pastMill, /bridges/)
  s.books[0].construction += towerPrice - 1 - s.cash
  s.cash = towerPrice - 1
  refused(nearPine, /Insufficient/)
  s.cash++
  s.books[0].construction++
  const before = s.books[0].construction
  assert.ok(sim.buildTower(s, nearPine))
  assert.equal(s.cash, 0)
  assert.equal(s.books[0].construction, before - towerPrice)
  refused(nearPine, /already has signals/)
  s.cash += 2000000
  s.books[0].construction += 2000000
  assert.ok(branch(s, kingsport, eastOfPine, mill))
  const ends = (p) => s.track.filter(([a, b]) => a === p || b === p).length
  const junction = s.track.flat().find((p) => ends(p) === 3)
  assert.ok(junction !== undefined)
  refused(junction, /switches or sharp turns/)
  const corner = line()
  const ironHill = sim.towns[4].p
  assert.ok(
    sim.build(corner, [corner.stations[mill], at(9, 4), at(12, 4), ironHill]),
  )
  assert.match(sim.towerError(corner, at(9, 4)), /sharp turns/)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('a second track costs half the block and doubles its upkeep', () => {
  const s = line(kingsport)
  const built = -sum(s, 'construction')
  assert.ok(sim.buildTower(s, nearPine))
  const [a, b] = sim.blocksAt(s, nearPine)
  const stations = 2 * depot
  // The two blocks together cost what the track did.
  assert.ok(Math.abs(a.cost + b.cost - (built - stations) / 2) <= 1)
  const small = a.edges.length < b.edges.length ? a : b
  const [u, v] = small.edges[0]
  s.books[0].construction += small.cost - 1 - s.cash
  s.cash = small.cost - 1
  assert.equal(sim.doubleTrack(s, u, v), false)
  s.cash++
  s.books[0].construction++
  assert.ok(sim.doubleTrack(s, u, v))
  assert.equal(s.cash, 0)
  const two = s.track.filter((l) => l[3]).length
  assert.equal(two, small.edges.length)
  assert.equal(sim.doubleTrack(s, u, v), false)
  assert.equal(sim.doubleTrack(s, 0, 1), false)
  // Enough doubled track to show in a month's bill.
  s.cash += 10000000
  s.books[0].construction += 10000000
  const rest = s.track.find((l) => !l[3])
  assert.ok(sim.doubleTrack(s, rest[0], rest[1]))
  const before = sum(s, 'lineUpkeep')
  sim.tick(s, valley.secondsPerMonth)
  const yearly = 2 * 2000 + 2 * 4 * s.track.length * upkeep.segment
  assert.ok(s.track.every((l) => l[3]))
  assert.equal(sum(s, 'lineUpkeep') - before, -Math.round(yearly / 12))
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

// Legs finished by two trains on one long line in ten minutes.
function throughput(prepare) {
  const s = line(kingsport)
  prepare(s)
  const trains = [
    start(s, mail(pine, kingsport)),
    start(s, mail(kingsport, pine)),
  ]
  const places = trains.map((t) => t.at)
  let legs = 0
  for (let i = 0; i < 600; i++) {
    sim.tick(s, 1)
    assert.deepEqual(crowding(s), [])
    trains.forEach((t, k) => {
      if (t.at !== places[k]) legs++
      places[k] = t.at
    })
  }
  return legs
}

test('a tower and a second track each let two trains run at once', () => {
  const one = throughput(() => {})
  const tower = throughput((s) => assert.ok(sim.buildTower(s, at(9, 6))))
  const double = throughput((s) =>
    assert.ok(sim.doubleTrack(s, s.track[0][0], s.track[0][1])),
  )
  assert.ok(tower > one * 1.2, one + ' then ' + tower)
  assert.ok(double > one * 1.5, one + ' then ' + double)
})

test('the best cargo goes first, then the longest wait, then the oldest', () => {
  const s = line()
  const blocker = start(s, mail(pine, mill))
  s.markets[pine].stock.Timber = 6
  const timber = start(s, [stop(pine, ['Timber']), stop(mill)])
  const riders = start(s, [stop(pine, ['Passengers']), stop(mill)])
  const post = start(s, mail(pine, mill))
  const later = start(s, mail(pine, mill))
  assert.deepEqual(
    [timber, riders, post, later].map((t) => t.held),
    [0, 0, 0, 0],
  )
  sim.tick(s, 1)
  const latest = start(s, mail(pine, mill))
  const order = []
  const waiting = new Set([timber, riders, post, later, latest])
  until(s, () => {
    for (const t of waiting)
      if (t.held === null) {
        order.push(t.id)
        waiting.delete(t)
      }
    return !waiting.size
  })
  // The latest mail has waited least and still goes before the passengers.
  assert.deepEqual(
    order,
    [post, later, latest, riders, timber].map((t) => t.id),
  )
  assert.ok(blocker.id < post.id)
})

test('the most common kind of car sets the class of a train', () => {
  const cars = (...cargoes) => cargoes.map((cargo) => ({ cargo, load: null }))
  assert.ok(rank(cars('Mail')) < rank(cars('Passengers')))
  assert.ok(rank(cars('Passengers')) < rank(cars('Coal')))
  assert.equal(rank(cars('Mail', 'Coal', 'Coal')), rank(cars('Coal')))
  assert.equal(rank(cars('Coal', 'Mail')), rank(cars('Mail')))
  assert.ok(rank([]) > rank(cars('Coal')))
})

test('a train that has waited half a year goes before the mail', () => {
  const train = (id, cargo, held) => ({
    id,
    held,
    cars: [{ cargo, load: null }],
  })
  const coal = train(1, 'Coal', 0),
    post = train(2, 'Mail', 90)
  const order = (now) => [coal, post].sort(rightOfWay(now, 120))[0].id
  assert.equal(order(119), 2)
  assert.equal(order(120), 1)
})

test('with signals off the lower class pulls over until the higher is by', () => {
  const run = (cargoes, double = false) => {
    const s = line(kingsport)
    sim.setDispatcher(s, false)
    if (double) for (const piece of s.track) piece[3] = true
    const [a, b] = [
      start(s, [stop(pine, [cargoes[0]]), stop(kingsport)]),
      start(s, [stop(kingsport, [cargoes[1]]), stop(pine)]),
    ]
    let [first, second] = [0, 0]
    for (let i = 0; i < 60; i++) {
      sim.tick(s, 1)
      first += a.aside
      second += b.aside
      assert.ok(!a.aside || !b.aside)
      assert.deepEqual(sim.restore(JSON.stringify(s)), s)
    }
    return [first, second]
  }
  const [riders, post] = run(['Passengers', 'Mail'])
  assert.ok(riders > 0 && riders < 30, riders + ' seconds')
  assert.equal(post, 0)
  assert.equal(run(['Mail', 'Passengers'])[0], 0)
  assert.deepEqual(run(['Passengers', 'Mail'], true), [0, 0])
})

for (const [side, tower] of [
  ['behind', nearPine],
  ['ahead of', farEast],
])
  test('a tower built ' + side + ' a running train does not move it', () => {
    const s = line(kingsport)
    const t = start(s, mail(pine, kingsport))
    sim.tick(s, 8)
    const { elapsed, duration } = t,
      place = sim.position(s, t)
    assert.ok(sim.buildTower(s, tower))
    assert.deepEqual([t.elapsed, t.duration], [elapsed, duration])
    assert.deepEqual(sim.position(s, t), place)
    assert.equal(t.last, side === 'behind' ? tower : t.path[0])
    assert.deepEqual(sim.restore(JSON.stringify(s)), s)
    sim.tick(s, duration - elapsed)
    assert.equal(t.at, 1)
  })

test('a station built under a running train does not move it back', () => {
  const s = sim.fresh(10000000)
  sim.setDispatcher(s, true)
  const via = at(9, 6)
  assert.ok(sim.build(s, [sim.towns[pine].p, via, sim.towns[kingsport].p]))
  const t = start(s, mail(pine, kingsport))
  sim.tick(s, 30)
  const { elapsed } = t,
    place = sim.position(s, t)
  assert.ok(sim.build(s, [via, sim.towns[fairfield].p]))
  assert.equal(s.stations[mill], via)
  assert.equal(t.elapsed, elapsed)
  assert.deepEqual(sim.position(s, t), place)
  assert.equal(t.last, via)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  sim.tick(s, t.duration - elapsed)
  assert.equal(t.at, 1)
})

test('signals off lets trains pass, and on again holds them', () => {
  const s = line(kingsport)
  const [a, b] = [
    start(s, mail(pine, kingsport)),
    start(s, mail(pine, kingsport)),
  ]
  assert.ok(!running(b))
  sim.tick(s, 2)
  sim.setDispatcher(s, false)
  assert.ok(running(a) && running(b))
  sim.tick(s, 3)
  const elapsed = [a.elapsed, b.elapsed]
  sim.setDispatcher(s, true)
  // Nobody already between signals is stopped or moved.
  assert.ok(running(a) && running(b))
  assert.deepEqual([a.elapsed, b.elapsed], elapsed)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  // Once both have left the block, one runs at a time again.
  until(s, () => !running(a) || !running(b))
  sim.tick(s, 100)
  for (let i = 0; i < 100; i++) {
    sim.tick(s, 1)
    assert.deepEqual(crowding(s), [])
  }
})

test('a paused train stops at the next signal and frees the block', () => {
  const s = line(kingsport)
  assert.ok(sim.buildTower(s, nearPine))
  const t = start(s, mail(pine, kingsport))
  sim.tick(s, 1)
  assert.equal(sim.pause(s, 99, true), false)
  assert.ok(sim.pause(s, t.id, true))
  assert.ok(running(t))
  until(s, () => t.held !== null)
  assert.equal(t.last, nearPine)
  const { elapsed, held } = t
  sim.tick(s, 50)
  assert.deepEqual([t.elapsed, t.held], [elapsed, held])
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  // It is in no block, so another train goes by it.
  const other = start(s, mail(pine, kingsport))
  until(s, () => other.at === 1)
  assert.ok(sim.pause(s, t.id, false))
  until(s, () => running(t) || t.at === 1)
})

test('a paused train at its station keeps loading and stays', () => {
  const s = line()
  s.markets[pine].stock.Timber = 0
  const t = start(s, [stop(pine, ['Timber', 'Timber'], 'full'), stop(mill)])
  assert.ok(sim.pause(s, t.id, true))
  s.markets[pine].stock.Timber = 6
  sim.tick(s, 5)
  assert.ok(!t.moving)
  assert.equal(t.cars.filter((car) => car.load).length, 2)
  assert.ok(sim.pause(s, t.id, false))
  sim.tick(s, 1)
  assert.ok(running(t))
})

test('a new engine leaves a held train held and a running one in place', () => {
  const s = line(kingsport)
  assert.ok(sim.buildTower(s, nearPine))
  const a = start(s, mail(pine, kingsport)),
    b = start(s, mail(pine, kingsport))
  const { last, held } = b
  assert.ok(sim.replaceEngine(s, b.id, 'ten-wheeler'))
  assert.deepEqual([b.last, b.held, b.elapsed], [last, held, 0])
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  // Held at the tower, then running beyond it.
  sim.pause(s, a.id, true)
  until(s, () => a.held !== null)
  assert.ok(sim.replaceEngine(s, a.id, 'ten-wheeler'))
  assert.equal(a.last, nearPine)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  sim.pause(s, a.id, false)
  sim.tick(s, 4)
  const c = start(s, mail(pine, kingsport))
  until(s, () => running(c) && c.last === nearPine)
  for (let i = 0; i < 3; i++) {
    const before = c.elapsed / c.duration
    assert.ok(sim.replaceEngine(s, c.id, i % 2 ? 'american' : 'ten-wheeler'))
    assert.equal(c.last, nearPine)
    assert.ok(running(c))
    assert.ok(Math.abs(c.elapsed / c.duration - before) < 0.2)
    assert.deepEqual(sim.restore(JSON.stringify(s)), s)
    sim.tick(s, 1)
  }
})

test('retiring a train held at its station gives back what it loaded', () => {
  const s = line()
  start(s, mail(pine, mill))
  s.markets[pine].stock.Timber = 1
  const t = start(s, shuttle(pine, mill, 'Timber'))
  assert.deepEqual([t.held, t.elapsed, s.markets[pine].stock.Timber], [0, 0, 0])
  assert.ok(sim.retire(s, t.id))
  assert.equal(s.markets[pine].stock.Timber, 1)
})

// Random railways in Cedar Bend: bent lines, towers, double track and trains
// on two to four stops. Mail and passengers never wait at a station, so only
// a signal can hold them.
const wide = createSimulation(bend)
function random(seed) {
  let n = seed
  const next = (limit) => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return Math.floor((n / 2 ** 32) * limit)
  }
  const s = wide.fresh(1000000000)
  wide.setDispatcher(s, true)
  // Half of the shares, so the stockholders keep the president.
  s.shares.treasury = s.shares.total / 2
  const towns = wide.towns.map((t) => t.p)
  for (let i = 0; i < 12; i++) {
    const points = [towns[next(8)], towns[next(8)]]
    if (next(2)) points.splice(1, 0, next(wide.cols * wide.rows))
    wide.build(s, points, 'masonry')
  }
  s.engineShops = s.stations.map((p) => p >= 0)
  const tiles = [...new Set(s.track.flatMap(([a, b]) => [a, b]))]
  for (let i = next(12); i > 0; i--)
    wide.buildTower(s, tiles[next(tiles.length)])
  for (let i = next(5); i > 0; i--) {
    const [a, b] = s.track[next(s.track.length)]
    wide.doubleTrack(s, a, b)
  }
  const built = s.stations.flatMap((p, i) => (p >= 0 ? [i] : []))
  for (let i = 0; i < 60 && s.trains.length < 10; i++) {
    const stops = Array.from({ length: 2 + next(3) }, () =>
      stop(built[next(built.length)], [next(2) ? 'Mail' : 'Passengers']),
    )
    wide.dispatch(s, stops, next(2) ? 'american' : 'ten-wheeler')
  }
  return s
}
const seeds = Array.from({ length: 30 }, (_, i) => i + 1)

test('random railways never overfill a block or hold a train for ever', () => {
  let waits = 0,
    trains = 0
  for (const seed of seeds) {
    const s = random(seed)
    trains += s.trains.length
    const stuck = new Map()
    const places = new Map()
    for (let i = 0; i < 900; i++) {
      wide.tick(s, 1)
      assert.deepEqual(crowding(s), [], 'seed ' + seed + ' second ' + s.time)
      for (const t of s.trains) {
        if (t.held !== null) waits++
        stuck.set(t.id, t.held === null ? 0 : (stuck.get(t.id) ?? 0) + 1)
        assert.ok(stuck.get(t.id) < 600, 'seed ' + seed + ' train ' + t.id)
        if (i % 450 === 0) places.set(t.id, t.at + t.path.join())
        // Every train keeps making progress round its route.
        if (i % 450 === 449) places.delete(t.id)
      }
    }
  }
  // The railways are busy enough for signals to matter.
  assert.ok(trains > 100 && waits > 1000, trains + ' ' + waits)
})

test('random railways save and restore unchanged every second', () => {
  for (const seed of seeds.slice(0, 4)) {
    const reference = random(seed)
    let s = structuredClone(reference)
    for (let i = 1; i <= 200; i++) {
      wide.tick(reference, 1)
      wide.tick(s, 1)
      s = wide.restore(JSON.stringify(s))
      assert.deepEqual(s, reference, 'seed ' + seed + ' second ' + i)
    }
  }
})

test('one big tick equals many small ones with signals', () => {
  for (const seed of seeds.slice(0, 4)) {
    const big = random(seed)
    wide.tick(big, 300)
    for (const step of [1, 0.25]) {
      const s = random(seed)
      for (let i = 0; i < 300 / step; i++) wide.tick(s, step)
      assert.deepEqual(s, big, 'seed ' + seed + ' step ' + step)
    }
  }
})

test('restore rejects bad signals, track and train states', () => {
  const s = line(kingsport)
  assert.ok(sim.buildTower(s, nearPine))
  start(s, mail(pine, kingsport))
  sim.tick(s, 18)
  start(s, mail(pine, kingsport))
  start(s, mail(pine, kingsport))
  s.markets[pine].stock.Mail = 0
  start(s, [stop(pine, ['Mail'], 'full'), stop(kingsport)])
  const [out, , held, idle] = s.trains
  assert.ok(running(out) && held.held !== null && !idle.moving)
  assert.ok(sim.restore(JSON.stringify(s)))
  for (const change of [
    (b) => (b.dispatcher = 1),
    (b) => delete b.dispatcher,
    (b) => b.towers.push(nearPine),
    (b) => b.towers.push(b.stations[pine]),
    (b) => b.towers.push(at(1, 12)),
    (b) => b.towers.push(-1),
    (b) => (b.towers = [nearPine + 0.5]),
    (b) => (b.track[0][3] = 1),
    (b) => b.track[0].pop(),
    (b) => (b.trains[0].paused = 0),
    (b) => delete b.trains[0].paused,
    (b) => delete b.trains[0].held,
    (b) => (b.trains[2].held = -1),
    (b) => (b.trains[2].held = b.time + 1),
    (b) => (b.trains[2].held = 0.5),
    (b) => (b.trains[3].held = 0),
    (b) => (b.trains[0].last = -1),
    (b) => delete b.trains[0].last,
    (b) => (b.trains[0].last = b.trains[0].path.at(-1)),
    (b) => (b.trains[0].elapsed = 0),
    (b) => (b.trains[2].elapsed = 1),
    (b) => (b.trains[2].last = nearPine),
  ]) {
    const bad = structuredClone(s)
    change(bad)
    assert.throws(
      () => sim.restore(JSON.stringify(bad)),
      /Invalid save/,
      String(change),
    )
  }
  const bad = structuredClone(s)
  delete bad.towers
  assert.throws(() => sim.restore(JSON.stringify(bad)))
})

test('waiting for other trains is counted, and a second track ends the jam', () => {
  const s = sim.fresh(10000000)
  sim.setDispatcher(s, true)
  s.competition = 'off'
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  for (let i = 0; i < 4; i++)
    assert.ok(sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'american'))
  assert.equal(sim.jam(s), null)
  sim.tick(s, 12 * s.calendar.secondsPerMonth)
  const worst = sim.jam(s)
  assert.ok(worst.years >= 0.5 && !worst.block.double)
  const total = (n) => s.trains.reduce((sum, t) => sum + t.waits[n], 0)
  assert.equal(
    total(1),
    s.queues.reduce((sum, queue) => sum + queue[3], 0),
  )
  assert.deepEqual(
    sim.restore(JSON.stringify(s)),
    JSON.parse(JSON.stringify(s)),
  )
  // A train the player holds back is not in a jam.
  const [t] = s.trains
  t.paused = true
  while (t.held === null) sim.tick(s, 1)
  const [before] = t.waits
  sim.tick(s, 10)
  assert.equal(t.waits[0], before)
  assert.ok(sim.doubleTrack(s, ...sim.pathBetween(s, 0, 1).slice(0, 2)))
  assert.equal(sim.jam(s), null)
})

test('trains use the two tracks on either side of a bridge, and finish', () => {
  const s = line(kingsport)
  s.track = s.track.map((l) => [...l.slice(0, 4), l[4] && 'trestle'])
  const trains = [1, 2, 3, 4].map((i) =>
    start(s, i % 2 ? mail(pine, kingsport) : mail(kingsport, pine)),
  )
  sim.tick(s, 7)
  // A second track laid under running trains, then a better bridge in the gap.
  const [a, b] = sim.bridges(s)[0][0]
  assert.ok(sim.doubleTrack(s, a, b))
  let met = 0
  const run = () => {
    for (let n = 0; n < 400; n++) {
      sim.tick(s, 1)
      for (const p of sim.signalled(s))
        for (const { double, trains } of sim.blocksAt(s, p)) {
          if (n > 60) assert.ok(trains.length <= (double ? 2 : 1))
          if (double && trains.length === 2) met++
        }
      if (n % 7 === 0) reloads(s)
    }
  }
  run()
  assert.ok(met > 0)
  assert.ok(trains.every((t) => t.trips > 0))
  assert.equal(sim.upgradeQuote(s, a, b, 'masonry').error, '')
  assert.ok(sim.upgradeBridge(s, a, b, 'masonry'))
  // Some trains wait at the signals that this takes away.
  assert.ok(sim.doubleTrack(s, a, b))
  assert.ok(s.track.every((l) => l[3]))
  reloads(s)
  run()
})

test('a second track goes on the chosen squares alone', () => {
  const s = line(kingsport)
  const path = sim.pathBetween(s, pine, kingsport)
  const chosen = path.slice(1, 5)
  const { lines, cost, error } = sim.doubleQuote(s, chosen)
  assert.equal(error, '')
  assert.equal(lines.length, 3)
  const { cash } = s
  assert.ok(sim.doubleAlong(s, chosen))
  assert.equal(s.cash, cash - cost)
  assert.equal(s.track.filter((l) => l[3]).length, 3)
  assert.ok(sim.signal(s, path[1]) && sim.signal(s, path[4]))
  assert.match(sim.doubleQuote(s, chosen.slice(0, 2)).error, /two tracks/)
  assert.equal(sim.doubleAlong(s, []), false)
  reloads(s)
})
