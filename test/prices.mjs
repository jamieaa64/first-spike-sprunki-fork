import test from 'node:test'
import assert from 'node:assert/strict'
import { dollar, priced } from '../src/prices.ts'
import { createSimulation } from '../src/sim.ts'
import { eastern, scenarios } from '../src/scenarios.ts'

test('prices follow the index, with 1872 as one', () => {
  assert.equal(dollar(1872), 1)
  assert.equal(dollar(1866), 44 / 36)
  assert.equal(dollar(1900), 25 / 36)
  assert.equal(dollar(1920), 60.2 / 36)
  // Years outside the table take its nearest one.
  assert.equal(dollar(1700), dollar(1825))
  assert.ok(Number.isFinite(dollar(2100)))
  assert.equal(priced({ dollar: 0.5 }, 1001), 501)
})
test('every map opens at the prices of its first year', () => {
  for (const scenario of scenarios) {
    const s = createSimulation(scenario).fresh()
    assert.equal(s.dollar, dollar(scenario.year), scenario.id)
  }
})
test('prices change each January, whatever the length of a tick', () => {
  const sim = createSimulation(eastern)
  const s = sim.fresh(1e6)
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  const copy = structuredClone(s)
  sim.tick(s, 240 * 2 - 1)
  assert.equal(s.dollar, dollar(1831))
  sim.tick(s, 1)
  assert.equal(s.dollar, dollar(1832))
  assert.notEqual(dollar(1832), dollar(1831))
  sim.tick(copy, 240 * 2)
  assert.deepEqual(copy, s)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  s.dollar = 1
  assert.throws(() => sim.restore(JSON.stringify(s)))
})
