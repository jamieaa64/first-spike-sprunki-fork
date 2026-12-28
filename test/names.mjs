import test from 'node:test'
import assert from 'node:assert/strict'
import { settle } from './support/settle.mjs'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'

function railway() {
  const sim = createSimulation(valley)
  const s = sim.fresh(5000000)
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  settle(s, { engineShops: false })
  return { sim, s }
}
const untilRecord = (sim, s, id, most = 600) => {
  for (let i = 0; i < most; i++) {
    sim.tick(s, 1)
    if (s.trains.find((t) => t.id === id).nameable) return true
  }
  return false
}

test('a record earns one name, and the next needs a clearly faster trip', () => {
  const { sim, s } = railway()
  sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'american')
  const [t] = s.trains
  // Nothing has been earned yet.
  assert.equal(sim.nameTrain(s, t.id, 'Valley Flyer'), false)
  assert.ok(untilRecord(sim, s, t.id))
  assert.ok(s.record > 0)
  assert.match(s.news.text, /^Speed record! Train № 1 averaged \d+ mph from /)
  assert.ok(sim.nameTrain(s, t.id, '  Valley   Flyer and much too long a name '))
  assert.equal(t.name, 'Valley Flyer and much to')
  assert.equal(sim.nameTrain(s, t.id, 'Other'), false)
  // The same train at the same pace sets no more records.
  const { record } = s
  assert.equal(untilRecord(sim, s, t.id), false)
  assert.equal(s.record, record)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  // A name outlives a change of engine. Declining a new one keeps it.
  assert.ok(sim.replaceEngine(s, t.id, 'ten-wheeler'))
  assert.equal(t.name, 'Valley Flyer and much to')
  t.nameable = true
  assert.ok(sim.nameTrain(s, t.id, ' '))
  assert.equal(t.name, 'Valley Flyer and much to')
  assert.equal(t.nameable, false)
})

test('riders pay a named train a quarter more, and freight pays the same', () => {
  for (const [cargo, more] of [
    ['Passengers', 1.25],
    ['Mail', 1],
  ]) {
    const [plain, named] = ['', 'Valley Flyer'].map((name) => {
      const { sim, s } = railway()
      sim.dispatch(s, shuttle(0, 1, cargo), 'american')
      s.trains[0].name = name
      while (!s.trains[0].trips) sim.tick(s, 1)
      return s.trains[0].revenue
    })
    assert.ok(plain > 0)
    assert.ok(Math.abs(named - plain * more) <= 1, cargo)
  }
})

test('an empty run sets no record', () => {
  const { sim, s } = railway()
  sim.dispatch(
    s,
    [
      { town: 0, cars: ['Coal'], wait: 'none' },
      { town: 1, cars: [], wait: 'none' },
    ],
    'american',
  )
  sim.tick(s, 100)
  assert.equal(s.record, 0)
})
