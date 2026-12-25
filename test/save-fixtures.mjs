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
  assert.deepEqual(balances(s), [70, 5222, 4476, 17, 8, 5, 7])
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
  assert.deepEqual(balances(s), [18, 3954, 350, 1, 348, 49, 15])
  const copy = sim.restore(JSON.stringify(s))
  sim.tick(s, 54)
  sim.tick(copy, 54)
  assert.deepEqual(copy, s)
  assert.deepEqual(balances(s), [72, 5331, 1370, 5, 969, 130, 15])
  assert.deepEqual(sim.objective(s), { served: 2, delivered: 0, won: false })
})

test('published v7 save reopens unchanged with its multi-stop trains', () => {
  const sim = createSimulation(valley)
  const raw = fixture('iron-valley-v7')
  const s = sim.restore(raw)
  assert.deepEqual(s, JSON.parse(raw))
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
    [102.5, 22416, 4895, 20, 246, 2651, 7, 17, 0, 1],
  )
})
