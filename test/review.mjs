import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { bend, valley } from '../src/maps/scenarios.ts'

test('only the ends of a survey snap to an existing station', () => {
  const sim = createSimulation(valley)
  const s = sim.fresh()
  const [a, b, c] = sim.towns.map((t) => t.p)
  s.cash = 10000000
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
  const current = sim.fresh(10000000)
  current.competition = 'off'
  const [from, to] = [sim.towns[1].p, sim.towns[2].p]
  assert.ok(sim.build(current, [from, to]))
  sim.tick(current, 6)
  assert.ok(sim.dispatch(current, shuttle(1, 2, 'Passengers'), 'american'))
  assert.ok(sim.dispatch(current, shuttle(1, 2, 'Timber'), 'american'))
  sim.tick(current, 1)
  assert.ok(current.trains[0].cars[0].load)
  assert.ok(sim.restore(JSON.stringify(current)))
  const reject = (from, i, change) => {
    const bad = structuredClone(from)
    change(bad.trains[i])
    assert.throws(
      () => sim.restore(JSON.stringify(bad)),
      /Invalid save/,
      String(change),
    )
  }
  current.trains.forEach((_, i) => {
    reject(current, i, (t) => (t.engine = 'length'))
    reject(current, i, (t) => t.path.splice(1, 1))
    reject(current, i, (t) => (t.stops = [t.stops[0]]))
    reject(current, i, (t) => (t.stops[0].wait = 'soon'))
    reject(current, i, (t) => (t.at = 2))
    reject(current, i, (t) => (t.elapsed = t.duration))
    reject(current, i, (t) => (t.stops[0].cars[0] = 'Gold'))
  })
  for (const change of [
    (l) => (l.amount = 21),
    (l) => (l.amount = 0),
    (l) => (l.since = 1000),
    (l) => (l.to = l.from),
    (l) => (l.to = 5),
  ])
    reject(current, 0, (t) => change(t.cars[0].load))
})

test('network labels agree with the route search', () => {
  const sim = createSimulation(bend)
  const s = sim.fresh()
  s.cash = 100000000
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

test('a game saved in the middle of everything resumes exactly', () => {
  // This seed and timetable, and a rival with money to spend, put the company in
  // a raid during a boom.
  const sim = createSimulation({ ...valley, secondsPerMonth: 5 })
  const s = sim.fresh(valley.cash, 5)
  s.competition = 'cutthroat'
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  for (const cargo of ['Timber', 'Passengers', 'Mail'])
    assert.ok(sim.dispatch(s, shuttle(0, 1, cargo), 'american'))
  const raided = () => s.climate === 4 && s.rivals.some((r) => r.stake >= 20000)
  while (!raided() && !s.ending && s.time < 2000) {
    sim.tick(s, 1)
    if (s.climate >= 3)
      for (const r of s.rivals) r.cash = Math.max(r.cash, 3000000)
  }
  sim.tick(s, 0.5)
  // A boom, a raid under way, rate wars and trains on the line.
  assert.ok(raided())
  assert.ok(s.wars.some(Boolean))
  assert.ok(s.trains.some((t) => t.moving))
  const copy = sim.restore(JSON.stringify(s))
  assert.deepEqual(copy, s)
  // Numbering carries on after a reload.
  const next = structuredClone(copy)
  next.cash += 10000000
  next.books.at(-1).construction += 10000000
  assert.ok(sim.dispatch(next, shuttle(0, 1, 'Mail'), 'american'))
  assert.equal(next.trains.at(-1).id, s.trains.at(-1).id + 1)
  sim.tick(s, 30)
  for (let i = 0; i < 120; i++) sim.tick(copy, 0.25)
  assert.deepEqual(copy, s)
  const later = sim.restore(JSON.stringify(s))
  sim.tick(s, 400)
  for (let i = 0; i < 1600; i++) sim.tick(later, 0.25)
  assert.deepEqual(later, s)
  assert.equal(s.ending, 'takeover')
})

test('restore accepts only the current version', () => {
  const sim = createSimulation(valley)
  const s = sim.fresh()
  for (const version of [undefined, 5, s.version - 1, s.version + 1])
    assert.throws(
      () => sim.restore(JSON.stringify({ ...s, version })),
      /Save is from a different version/,
      String(version),
    )
})
