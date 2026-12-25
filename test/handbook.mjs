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
    assert.deepEqual([swift.duration, swift.pay], [5, 133])
    assert.deepEqual(
      ['Timber', 'Mail'].map(
        (c) => sim.service(s, 0, 1, 'sparrow', c).train.pay,
      ),
      east ? [2655, 1851] : [2596, 1620],
    )
    assert.ok(sim.dispatch(s, 0, 1, 'sparrow', 'Passengers'))
    const t = s.trains[0]
    assert.deepEqual(
      [s.cash, t.duration, t.pay],
      east ? [42100, 7, 102] : [40600, 8, 92],
    )
    if (east) continue
    for (const expected of [
      [0, 10, 20, 20, 0, 0, 40600],
      [8, 16, 4, 20, 20, 1840, 42287],
      [16, 2, 8, 20, 40, 3680, 43821],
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
