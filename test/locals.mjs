import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'
import { trainTypes } from '../src/rules/trains.ts'
import { services, depots } from '../src/screens/roster.ts'

const sim = createSimulation(valley)
const [pine, mill, , kingsport] = sim.towns.map((_, i) => i)
const spot = (i) => sim.towns[i].p
const reloads = (s) => assert.deepEqual(sim.restore(JSON.stringify(s)), s)

// A line from Pine Ridge to Kingsport that runs through Mill Creek.
function line() {
  const s = sim.fresh(10000000, 1)
  s.competition = 'off'
  for (const [a, b] of [
    [pine, mill],
    [mill, kingsport],
  ])
    assert.ok(sim.build(s, [spot(a), spot(b)]))
  for (const i of [pine, mill, kingsport]) s.passengers.waiting[i] = 100
  return s
}
function start(s, type, cargo = 'Passengers', cars = 1) {
  assert.ok(sim.dispatch(s, shuttle(pine, kingsport, cargo, cars), 'american', type))
  return s.trains.at(-1)
}
// Runs until the train has arrived somewhere, and tells where.
function arrival(s, t) {
  while (!t.moving) sim.tick(s, 1)
  const end = t.path.at(-1)
  const path = t.path
  while (t.path === path && t.moving) sim.tick(s, 1)
  return s.stations.indexOf(end)
}

test('a Local calls at every station, and a Limited only where listed', () => {
  const s = line()
  const local = start(s, 'local')
  assert.deepEqual([1, 2, 3, 4, 5].map(() => arrival(s, local)), [
    mill,
    kingsport,
    mill,
    pine,
    mill,
  ])
  const u = line()
  const limited = start(u, 'limited')
  assert.deepEqual([1, 2, 3].map(() => arrival(u, limited)), [
    kingsport,
    pine,
    kingsport,
  ])
})

test('each type calls from its own size of station up', () => {
  for (const [reach, callers] of [
    [1, ['local']],
    [2, ['local', 'through']],
    [3, ['local', 'through', 'express']],
  ])
    for (const type of Object.keys(trainTypes)) {
      const s = line()
      while (s.reach[mill] < reach) assert.ok(sim.enlarge(s, mill))
      const t = start(s, type)
      assert.equal(arrival(s, t), callers.includes(type) ? mill : kingsport, type)
      reloads(s)
    }
})

test('a train notices when a station on its way is enlarged', () => {
  const s = line()
  s.reach[mill] = 1
  const t = start(s, 'through')
  assert.equal(arrival(s, t), kingsport)
  while (!t.moving) sim.tick(s, 1)
  s.reach[mill] = 2
  // It has already left for the far end.
  assert.deepEqual([arrival(s, t), arrival(s, t)], [pine, mill])
})

test('riders of a Local get off at each station, and others get on', () => {
  const s = line()
  const t = start(s, 'local')
  assert.equal(t.cars[0].load.to, mill)
  arrival(s, t)
  assert.equal(s.passengers.riders, 20)
  assert.equal(t.via, mill)
  while (!t.moving) sim.tick(s, 1)
  assert.deepEqual(
    [t.cars[0].load.from, t.cars[0].load.to, t.cars[0].load.amount],
    [mill, kingsport, 20],
  )
  arrival(s, t)
  assert.equal(s.passengers.riders, 40)
  assert.deepEqual([t.at, t.via], [1, -1])
})

test('a Limited is quicker and earns more for each rider', () => {
  const s = line()
  const stops = shuttle(pine, kingsport, 'Passengers')
  const [slow, fast] = ['local', 'limited'].map((type) =>
    sim.forecast(s, stops, 'american', undefined, type),
  )
  assert.ok(slow.legs[0] > fast.legs[0])
  assert.equal(slow.loads[0][0].to, mill)
  assert.equal(fast.loads[0][0].to, kingsport)
  assert.ok(fast.loads[0][0].pay > slow.loads[0][0].pay)
})

test('the plan of a Local matches what it earns', () => {
  const s = line()
  const [[quote]] = sim.forecast(
    s,
    shuttle(pine, kingsport, 'Passengers'),
    'american',
    undefined,
    'local',
  ).loads
  const t = start(s, 'local')
  arrival(s, t)
  assert.ok(Math.abs(t.revenue - 20 * quote.pay) <= 1)
})

test('a new station on the line joins the run of a Local by itself', () => {
  const s = sim.fresh(10000000, 1)
  s.competition = 'off'
  assert.ok(sim.build(s, [spot(pine), sim.cell(9, 6), spot(kingsport)]))
  assert.equal(s.stations[mill], -1)
  const t = start(s, 'local')
  sim.tick(s, 3)
  // The train goes on to where it was bound, and calls from the next trip.
  assert.ok(sim.placeStation(s, sim.cell(9, 6), 1))
  assert.equal(s.stations[mill], sim.cell(9, 6))
  assert.equal(arrival(s, t), kingsport)
  assert.deepEqual([arrival(s, t), arrival(s, t)], [mill, pine])
  reloads(s)
})

test('freight stays aboard a Local until a station buys it', () => {
  const s = line()
  s.markets[pine].stock.Timber = 6
  const stops = shuttle(pine, kingsport, 'Timber')
  // Only Mill Creek on the way buys timber, so only a Local can carry it.
  assert.match(sim.idleCars(s, stops)[0][0], /No other stop buys Timber/)
  assert.deepEqual(sim.idleCars(s, stops, 'local'), [[], []])
  const t = start(s, 'local', 'Timber')
  assert.equal(t.cars[0].load.to, mill)
  arrival(s, t)
  assert.equal(s.markets[mill].delivered.Timber, 1)
})

test('changing between Local and Limited keeps the train and what still fits', () => {
  const s = line()
  const t = start(s, 'local')
  sim.tick(s, 3)
  const { path } = t
  // Bound for Mill Creek, which a Limited does not serve. Those riders are
  // still taken there.
  assert.ok(sim.reroute(s, t.id, t.stops, 'limited'))
  assert.deepEqual([t.type, t.at, t.via], ['limited', -2, -1])
  reloads(s)
  assert.equal(arrival(s, t), mill)
  assert.equal(s.passengers.riders, 20)
  assert.ok(path.length)
  assert.equal(arrival(s, t), pine)
  assert.ok(sim.reroute(s, t.id, t.stops, 'local'))
  assert.equal(t.type, 'local')
  assert.deepEqual([arrival(s, t), arrival(s, t)].at(-1), kingsport)
  reloads(s)
})

test('a changed list keeps the place of a Local between two stops', () => {
  const s = line()
  const t = start(s, 'local')
  arrival(s, t)
  assert.equal(t.via, mill)
  assert.ok(sim.reroute(s, t.id, shuttle(pine, kingsport, 'Passengers', 2)))
  assert.deepEqual([t.at, t.via], [0, mill])
  assert.equal(arrival(s, t), kingsport)
  assert.equal(t.at, 1)
})

test('a load whose station is no longer on the way goes to another', () => {
  const s = line()
  const t = start(s, 'local')
  arrival(s, t)
  while (!t.moving) sim.tick(s, 1)
  // As if new track had gone around the station it was for.
  t.cars[0].load.to = sim.towns.length - 1
  s.stations[sim.towns.length - 1] = -1
  sim.tick(s, t.duration + 5)
  assert.ok(t.cars.every(({ load }) => !load || s.stations[load.to] >= 0))
})

test('any second of a run reloads, and steps do not matter', () => {
  const s = line()
  start(s, 'local', 'Passengers', 2)
  start(s, 'local', 'Mail')
  start(s, 'limited')
  const jump = structuredClone(s)
  for (let i = 0; i < 300; i++) {
    sim.tick(s, 1)
    reloads(s)
  }
  sim.tick(jump, 300)
  assert.deepEqual(jump, s)
})

test('restore refuses a place on the way that makes no sense', () => {
  const s = line()
  const t = start(s, 'local')
  arrival(s, t)
  reloads(s)
  for (const change of [
    (t) => delete t.type,
    (t) => delete t.via,
    (t) => (t.via = 0.5),
    (t) => (t.via = 99),
    (t) => (t.via = pine),
    (t) => (t.sent = 99),
    (t) => delete t.sent,
    (t) => (t.type = 'toString'),
  ]) {
    const bad = structuredClone(s)
    change(bad.trains[0])
    assert.throws(() => sim.restore(JSON.stringify(bad)), /Invalid save/, String(change))
  }
})

test('the lists count the stations where a Local calls', () => {
  const s = line()
  start(s, 'local')
  start(s, 'limited')
  assert.equal(services(sim, s).length, 2)
  const at = (i) => depots(sim, s, sim.areasOf(s)).find((d) => d.i === i).trains
  assert.deepEqual([at(pine), at(mill), at(kingsport)], [2, 1, 2])
})
