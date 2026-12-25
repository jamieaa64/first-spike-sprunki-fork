import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim.ts'
import { valley } from '../src/scenarios.ts'

// Keep the worked examples in docs/operations.md reproducible.
test('handbook opening quotes and live passenger queues', () => {
  const sim = createSimulation(valley)
  for (const east of [false, true]) {
    const s = sim.fresh()
    const start = east ? sim.cell(4, 3) : sim.towns[0].p
    assert.ok(sim.build(s, [start, sim.towns[1].p]))
    assert.equal(s.track.length, east ? 5 : 6)
    assert.equal(valley.cash - s.cash, east ? 2690 : 2840)
    assert.equal(sim.options(0, 1, s.stations).includes('Grain'), east)
    const quote = (engine, cargo) => {
      const q = sim.forecast(s, shuttle(0, 1, cargo), engine)
      return [q.legs[0], q.loads[0][0].pay]
    }
    // Both stations are new, so every delivery pays double at first.
    assert.ok(sim.doubled(s, 0) && sim.doubled(s, 1))
    assert.deepEqual(quote('red-swift', 'Passengers'), [5, 26.7])
    assert.deepEqual(
      ['Timber', 'Mail'].map((c) => quote('sparrow', c)[1]),
      east ? [532, 370] : [520, 324],
    )
    assert.ok(sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'sparrow'))
    const t = s.trains[0]
    assert.deepEqual(
      [s.cash, t.duration, quote('sparrow', 'Passengers')[1]],
      east ? [4210, 7, 20.38] : [4060, 8, 18.4],
    )
    if (east) continue
    for (const expected of [
      [0, 10, 20, 20, 0, 0, 4060],
      [8, 16, 4, 20, 20, 368, 4412],
      [16, 2, 8, 20, 40, 736, 4758],
    ]) {
      sim.tick(s, expected[0] - s.time)
      const { waiting, riders, fares } = s.passengers
      const aboard = t.cars[0].load.amount
      assert.deepEqual(
        [s.time, waiting[0][1], waiting[1][0], aboard, riders, fares, s.cash],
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
