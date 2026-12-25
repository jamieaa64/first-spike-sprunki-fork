import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation } from '../src/sim.ts'
import { valley } from '../src/scenarios.ts'

// Keep the worked examples in docs/operations.md reproducible.
test('handbook opening quotes and live passenger queues', () => {
  const sim = createSimulation(valley)
  for (const east of [false, true]) {
    const s = sim.fresh()
    const start = east ? sim.cell(4, 3) : sim.towns[0].p
    assert.ok(sim.build(s, [start, sim.towns[1].p]))
    assert.equal(s.track.length, east ? 5 : 6)
    assert.equal(valley.cash - s.cash, east ? 26900 : 28400)
    assert.equal(sim.options(0, 1, s.stations).includes('Grain'), east)
    const swift = sim.service(s, 0, 1, 'red-swift', 'Passengers').train
    assert.deepEqual([swift.duration, swift.pay], [5, 144])
    assert.equal(sim.service(s, 0, 1, 'sparrow', 'Timber').train.pay, 3500)
    assert.equal(sim.service(s, 0, 1, 'sparrow', 'Mail').train.pay, 1420)
    assert.ok(sim.dispatch(s, 0, 1, 'sparrow', 'Passengers'))
    const t = s.trains[0]
    assert.deepEqual(
      [s.cash, t.duration, t.pay],
      east ? [42100, 7, 103] : [40600, 8, 90],
    )
    if (east) continue
    for (const expected of [
      [0, 10, 20, 20, 0, 0, 40600],
      [8, 16, 4, 20, 20, 1800, 42400],
      [16, 2, 8, 20, 40, 3600, 44200],
    ]) {
      sim.tick(s, expected[0] - s.time)
      const { waiting, riders, fares } = s.passengers
      assert.deepEqual(
        [s.time, waiting[0][1], waiting[1][0], t.loaded, riders, fares, s.cash],
        expected,
      )
    }
  }
})

test('published scenario atlas matches the simulation', async () => {
  const { atlas } = await import('../scripts/atlas.mjs')
  const { readFileSync } = await import('node:fs')
  const generated = atlas()
  assert.doesNotMatch(generated, /undefined|NaN/)
  assert.equal(
    readFileSync(
      new URL('../docs/atlas.md', import.meta.url),
      'utf8',
    ).replaceAll('\r\n', '\n'),
    generated,
    'Run node scripts/atlas.mjs and review the changed scenario quotes',
  )
})
