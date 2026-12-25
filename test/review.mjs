import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createSimulation } from '../src/sim.ts'
import { bend, valley } from '../src/scenarios.ts'

const saved = JSON.parse(
  readFileSync(new URL('./fixtures/cedar-bend-v4.json', import.meta.url)),
)

test('only the ends of a survey snap to an existing station', () => {
  const sim = createSimulation(valley)
  const s = sim.fresh()
  const [a, b, c] = sim.towns.map((t) => t.p)
  s.cash = 1e6
  assert.ok(sim.build(s, [a, b]))
  const beside = b + 1
  assert.deepEqual(sim.stakes(s, [a + 1, beside, c]), [a, beside, c])
  assert.deepEqual(sim.stakes(s, [c, beside]), [c, b])
  assert.deepEqual(sim.stakes(s, []), [])
  assert.ok(sim.build(s, sim.stakes(s, [a + 1, beside, c])))
  assert.ok(s.track.flat().includes(beside))
})

test('restore rejects trains that would break the railway', () => {
  const sim = createSimulation(bend)
  assert.ok(sim.restore(JSON.stringify(saved)))
  assert.ok(saved.trains.some((t) => t.cargo === 'Passengers'))
  saved.trains.forEach((_, i) => {
    for (const change of [
      (t) => (t.pay = -1),
      (t) => (t.engine = 'length'),
      (t) => t.path.splice(1, 1),
    ]) {
      const bad = structuredClone(saved)
      change(bad.trains[i])
      assert.throws(() => sim.restore(JSON.stringify(bad)), /Invalid save/)
    }
  })
})

test('network labels agree with the route search', () => {
  const sim = createSimulation(bend)
  const s = sim.fresh()
  s.cash = 1e7
  const p = sim.towns.map((t) => t.p)
  const check = () => {
    const labels = sim.networks(s)
    for (let a = 0; a < p.length; a++)
      for (let b = 0; b < p.length; b++)
        if (a !== b)
          assert.equal(
            labels[a] >= 0 && labels[a] === labels[b],
            sim.pathBetween(s, a, b).length > 0,
          )
  }
  check()
  for (const [a, b] of [
    [0, 1],
    [2, 3],
    [1, 2],
  ]) {
    assert.ok(sim.build(s, [p[a], p[b]]))
    check()
  }
})
