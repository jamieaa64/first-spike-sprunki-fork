import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation } from '../src/sim/sim.ts'
import { bend, territory, valley } from '../src/maps/scenarios.ts'

for (const map of [valley, bend, territory])
  test('every new ' + map.title + ' deals its industries fairly', () => {
    const sim = createSimulation(map)
    const standard = sim.fresh()
    const kinds = (s) => s.sites.map(({ kind }) => kind)
    const layouts = new Set()
    for (let seed = 1; seed <= 300; seed++) {
      const s = sim.fresh(undefined, seed * 7919)
      sim.shuffleIndustries(s)
      layouts.add(kinds(s).join())
      // The same industries on the same land, with country places unmoved.
      assert.deepEqual(kinds(s).sort(), kinds(standard).sort())
      assert.deepEqual(
        s.sites.slice(map.sites.length),
        standard.sites.slice(map.sites.length),
      )
      const { from, to, cargo, next } = sim.opening(s)
      assert.ok(next)
      // The first run can be built with depots and an engine to spare.
      const line = [sim.towns[from].p, sim.towns[to].p]
      assert.ok(sim.build(s, line))
      assert.ok(sim.supplies(s, from).includes(cargo))
      assert.ok(s.markets[from].stock[cargo] > 0)
      assert.ok(s.cash >= 1600)
      assert.doesNotThrow(() => sim.restore(JSON.stringify(s)))
    }
    assert.ok(layouts.size > 20, layouts.size + ' layouts')
  })

test('the same seed deals the same map', () => {
  const sim = createSimulation(valley)
  const [a, b] = [1, 1].map(() => {
    const s = sim.fresh(undefined, 42)
    sim.shuffleIndustries(s)
    return s.sites
  })
  assert.deepEqual(a, b)
})
