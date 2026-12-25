import test from 'node:test'
import { legacy } from './support/legacy.mjs'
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
  assert.deepEqual(
    legacy(s).trains,
    original.trains.map((t) => ({ ...t, ridersByLeg: [0, 0] })),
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
  assert.deepEqual(balances(s), [6.5, 12120, 1420, 1, 0, 0, 1])
  sim.tick(s, 1.5)
  assert.deepEqual(balances(s), [8, 19120, 8420, 3, 2, 1, 1])
  const copy = sim.restore(JSON.stringify(s))
  sim.tick(s, 62)
  for (let i = 0; i < 248; i++) sim.tick(copy, 0.25)
  assert.deepEqual(copy, s)
  assert.deepEqual(balances(s), [70, 50248, 39548, 15, 6, 4, 7])
})

test('published v4 save settles only the returning passengers and preserves the contract', () => {
  const sim = createSimulation(bend)
  const raw = fixture('cedar-bend-v4')
  assert.throws(() => createSimulation(valley).restore(raw))
  const s = sim.restore(raw)
  assert.deepEqual(legacy(s), JSON.parse(raw))
  const balances = (state) => [
    state.time,
    state.cash,
    state.earned,
    state.loads,
    state.passengers.fares,
    state.passengers.riders,
    state.trains[0].loaded,
  ]
  assert.deepEqual(balances(s), [12.25, 38075, 3500, 1, 1775, 25, 24])
  sim.tick(s, 5.75)
  assert.deepEqual(balances(s), [18, 39779, 3500, 1, 3479, 49, 15])
  assert.deepEqual(s.trains[0].ridersByLeg, [25, 24])
  const copy = sim.restore(JSON.stringify(s))
  sim.tick(s, 54)
  sim.tick(copy, 54)
  assert.deepEqual(copy, s)
  assert.deepEqual(balances(s), [72, 56196, 13680, 5, 9716, 130, 15])
  assert.deepEqual(sim.objective(s), { served: 2, delivered: 0, won: false })
})
