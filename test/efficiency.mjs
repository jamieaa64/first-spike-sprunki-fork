import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'

const sim = createSimulation(valley)
const ends = [sim.towns[0].p, sim.towns[1].p]

function railway() {
  const s = sim.fresh(6000000)
  assert.ok(sim.build(s, ends))
  return s
}

test('freight that comes home empty fills half of its car-miles', () => {
  const s = railway()
  s.markets[0].stock.Timber = 6
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Timber'), 'american'))
  const [t] = s.trains
  while (!t.trips) sim.tick(s, 1)
  const leg = sim.pathLength(t.path)
  assert.ok(Math.abs(s.work[0].run - leg) < 1e-9)
  assert.ok(Math.abs(s.work[0].loaded - leg) < 1e-9)
  assert.equal(s.work[0].carried, 1)
  while (s.work[0].run === t.run[0] && t.run[0] < 1.5 * leg) sim.tick(s, 1)
  assert.ok(Math.abs(t.run[0] - 2 * leg) < 1e-9)
  assert.ok(Math.abs(t.loaded[0] - leg) < 1e-9)
  assert.doesNotThrow(() => sim.restore(JSON.stringify(s)))
})

test('cargo is lost only at stations, once there is no room for it', () => {
  const idle = sim.fresh()
  sim.tick(idle, 200)
  assert.equal(idle.work[0].lost, 0)
  const s = railway()
  sim.tick(s, 5)
  assert.equal(s.work[0].lost, 0)
  sim.tick(s, 200)
  assert.ok(s.work[0].lost > 0)
  assert.equal(s.work[0].carried, 0)
})

test('riders count as a share of a coach, and full queues lose them', () => {
  const s = railway()
  s.passengers.waiting[0] = 10
  s.passengers.waiting[1] = 0
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'american'))
  const [t] = s.trains
  while (!t.trips) sim.tick(s, 1)
  assert.equal(s.work[0].carried, s.passengers.riders / 20)
  assert.ok(s.work[0].loaded <= s.work[0].run)
})

test('a new fiscal period starts new figures and keeps the last ones', () => {
  const s = railway()
  const period = 24 * s.calendar.secondsPerMonth
  sim.tick(s, period - 1 - s.time)
  const before = s.work[0].lost
  assert.ok(before > 0)
  sim.tick(s, 2)
  assert.ok(s.work[1].lost >= before)
  assert.ok(s.work[0].lost < before)
  assert.doesNotThrow(() => sim.restore(JSON.stringify(s)))
  s.work[0].run = -1
  assert.throws(() => sim.restore(JSON.stringify(s)))
})
