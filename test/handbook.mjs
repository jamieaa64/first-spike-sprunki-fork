import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim.ts'
import { bend, valley } from '../src/scenarios.ts'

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
    assert.deepEqual(quote('ten-wheeler', 'Passengers'), [5, east ? 22.62 : 26.7])
    assert.deepEqual(
      ['Timber', 'Mail'].map((c) => quote('american', c)[1]),
      east ? [514, 300] : [520, 324],
    )
    assert.ok(sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'american'))
    const t = s.trains[0]
    assert.deepEqual(
      [s.cash, t.duration, quote('american', 'Passengers')[1]],
      east ? [4210, 7, 17.38] : [4060, 8, 18.4],
    )
    if (east) continue
    for (const expected of [
      [0, 10, 20, 20, 0, 0, 4060],
      [8, 16, 4, 20, 20, 368, 4428],
      [16, 2, 8, 20, 40, 736, 4796],
    ]) {
      sim.tick(s, expected[0] - s.time)
      const { waiting, riders, fares } = s.passengers
      const aboard = t.cars[0].load.amount
      assert.deepEqual(
        [s.time, waiting[0][1], waiting[1][0], aboard, riders, fares, s.cash],
        expected,
      )
    }
    sim.tick(s, 4)
    assert.equal(s.cash, 4785)
  }
})

test('the slower calendar fits more paid trips without changing running times', () => {
  for (const [map, from, to, cargo, seconds, trips] of [
    [valley, 0, 1, 'Timber', 8, 15],
    [valley, 0, 3, 'Passengers', 20, 11],
    [bend, 1, 2, 'Timber', 9, 13],
  ]) {
    const sim = createSimulation(map)
    const s = sim.fresh()
    s.competition = 'off'
    assert.ok(sim.build(s, [sim.towns[from].p, sim.towns[to].p]))
    assert.ok(sim.dispatch(s, shuttle(from, to, cargo), 'american'))
    assert.equal(s.trains[0].duration, seconds)
    sim.tick(s, 239)
    assert.equal(s.books.length, 12)
    assert.equal(s.trains[0].trips, trips)
    sim.tick(s, 1)
    assert.equal(sim.year(s), 1873)
    assert.equal(s.books.length, 13)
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
