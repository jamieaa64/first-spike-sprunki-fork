import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'
import { railRoute } from '../src/saving/route.ts'

test('the run matches the moving train and turns back after arrival without changing the save', () => {
  const sim = createSimulation(valley)
  const s = sim.fresh()
  const [a, b] = sim.towns
  assert.ok(sim.build(s, [a.p, b.p]))
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Timber'), 'american'))
  const train = s.trains[0]
  sim.tick(s, Math.floor(train.duration / 2))
  const before = structuredClone(s)
  const run = railRoute(sim, s, train)
  assert.deepEqual(s, before)
  assert.deepEqual(Object.keys(run), ['format', 'version', 'seed', 'name', 'nodes', 'tracks', 'journey'])
  assert.equal(run.journey.traction, 'steam')
  assert.equal(run.journey.moving, true)
  const { index, fraction } = run.journey
  const pos = sim.position(s, train)
  const { from, to } = run.tracks[index]
  assert.equal(from, 'p' + pos.from)
  assert.equal(to, 'p' + pos.to)
  assert.ok(Math.abs(fraction - Math.hypot(pos.x - sim.x(pos.from), pos.y - sim.y(pos.from)) / sim.distance(pos.from, pos.to)) < 1e-8)
  sim.tick(s, train.duration)
  const back = railRoute(sim, s, train)
  assert.equal(back.nodes[0].station, b.name)
  assert.equal(back.nodes.at(-1).station, a.name)
  assert.equal(back.journey.fraction, 0)
  assert.equal(back.journey.moving, false)
})
