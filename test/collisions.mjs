import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'

const sim = createSimulation(valley)
const [pine, kingsport] = [0, 3]
const nearPine = sim.cell(5, 4)
function line(b = kingsport) {
  const s = sim.fresh(10000000)
  sim.setDispatcher(s, true)
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  const ends = [sim.towns[pine].p, sim.towns[b].p]
  assert.ok(sim.build(s, ends, 'masonry'))
  s.engineShops = s.stations.map((p) => p >= 0)
  return s
}
const start = (s, a, b, engine = 'american', cargo = 'Mail') => {
  const stops = shuttle(a, b, cargo).map((stop) => ({ ...stop, wait: 'none' }))
  assert.ok(sim.dispatch(s, stops, engine))
  return s.trains.at(-1)
}
const running = (t) => t.moving && t.held === null
// The first tile on the way from one town to another.
const way = (s, a, b) => sim.pathBetween(s, a, b)[1]
const order = (s, a, b, what) =>
  assert.ok(sim.setSignal(s, s.stations[a], way(s, a, b), what))
const plain = (s) => JSON.parse(JSON.stringify(s))

test('Hold stops every train until the signal is normal again', () => {
  const s = line()
  order(s, pine, kingsport, 'hold')
  const t = start(s, pine, kingsport)
  sim.tick(s, 100)
  assert.ok(t.held !== null && t.last === s.stations[pine])
  assert.deepEqual(plain(sim.restore(JSON.stringify(s))), plain(s))
  order(s, pine, kingsport, null)
  assert.ok(running(t))
  assert.deepEqual(s.overrides, [])
})

test('Hold guards one direction only', () => {
  const s = line()
  order(s, pine, kingsport, 'hold')
  const back = start(s, kingsport, pine)
  assert.ok(running(back))
})

test('Proceed lets one train into a full block, then is normal', () => {
  const s = line()
  start(s, pine, kingsport, 'ten-wheeler')
  sim.tick(s, 9)
  const second = start(s, pine, kingsport)
  const third = start(s, pine, kingsport)
  assert.ok(!running(second) && !running(third))
  order(s, pine, kingsport, 'proceed')
  assert.ok(running(second) && second.forced)
  assert.ok(!running(third))
  assert.deepEqual(s.overrides, [])
  // The faster train ahead stays ahead.
  sim.tick(s, 30)
  assert.equal(s.trains.length, 3)
})

test('head on, both trains are lost with all cargo of their kind', () => {
  const s = line()
  const [a, b] = [start(s, pine, kingsport), start(s, kingsport, pine)]
  sim.tick(s, 2)
  assert.ok(running(a) && !running(b))
  order(s, kingsport, pine, 'proceed')
  const twin = sim.restore(JSON.stringify(s))
  let stock = null
  for (let i = 0; i < 60 && s.trains.length; i++) {
    sim.tick(s, 1)
    if (!s.trains.length)
      stock = s.stations.map((p, k) => p < 0 || s.markets[k].stock.Mail)
  }
  assert.deepEqual(s.trains, [])
  assert.match(s.news.text, /Trains 1 and 2 have collided/)
  assert.match(s.news.text, /withdrawn all mail/)
  assert.ok(stock.every((n) => n === true || n <= 1))
  while (twin.time < s.time) sim.tick(twin, 0.25)
  assert.deepEqual(plain(twin), plain(s))
  assert.deepEqual(plain(sim.restore(JSON.stringify(s))), plain(s))
})

test('a fast train runs into a slow one ahead', () => {
  const s = line()
  start(s, pine, kingsport)
  sim.tick(s, 12)
  start(s, pine, kingsport, 'ten-wheeler')
  order(s, pine, kingsport, 'proceed')
  sim.tick(s, 36)
  assert.equal(s.trains.length, 0)
})

test('two trains pass on double track, a third does not fit', () => {
  const s = line()
  assert.ok(sim.doubleTrack(s, ...s.track[0].slice(0, 2)))
  start(s, pine, kingsport)
  start(s, kingsport, pine)
  sim.tick(s, 1)
  assert.equal(s.trains.filter(running).length, 2)
  // Right behind the first, so three meet.
  const third = start(s, pine, kingsport)
  sim.setSignal(s, s.stations[pine], way(s, pine, kingsport), 'proceed')
  assert.ok(third.forced)
  third.elapsed = s.trains[0].elapsed
  sim.tick(s, 36)
  assert.equal(s.trains.length, 0)
})

test('without signals nothing collides and orders are ignored', () => {
  const s = line()
  order(s, pine, kingsport, 'hold')
  sim.setDispatcher(s, false)
  const [a, b] = [start(s, pine, kingsport), start(s, kingsport, pine)]
  assert.ok(running(a) && running(b))
  sim.tick(s, 600)
  assert.equal(s.trains.length, 2)
})

test('Proceed sends a train into a washed out bridge', () => {
  const s = line()
  s.washout = sim.bridges(s)[0].map(([a, b]) => [a, b])
  start(s, pine, kingsport)
  sim.tick(s, 10)
  assert.equal(s.trains.length, 1)
  order(s, pine, kingsport, 'proceed')
  while (s.trains.length && s.time < 200) sim.tick(s, 1)
  assert.equal(s.trains.length, 0)
  assert.match(s.news.text, /washed out bridge/)
})

test('orders need a signal and track, and restore checks them', () => {
  const s = line()
  assert.equal(
    sim.setSignal(s, nearPine, way(s, pine, kingsport), 'hold'),
    false,
  )
  assert.equal(sim.setSignal(s, s.stations[pine], 0, 'hold'), false)
  order(s, pine, kingsport, 'hold')
  order(s, pine, kingsport, 'hold')
  assert.equal(s.overrides.length, 1)
  start(s, pine, kingsport)
  for (const change of [
    (b) => (b.overrides[0][2] = 'go'),
    (b) => (b.overrides[0][0] = nearPine),
    (b) => (b.overrides[0][1] = 0),
    (b) => b.overrides.push(b.overrides[0]),
    (b) => (b.trains[0].forced = true),
    (b) => delete b.trains[0].forced,
    (b) => delete b.overrides,
  ]) {
    const bad = plain(s)
    change(bad)
    assert.throws(() => sim.restore(JSON.stringify(bad)), String(change))
  }
})
