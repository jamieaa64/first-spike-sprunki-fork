import test from 'node:test'
import assert from 'node:assert/strict'
import { climb, slowest, steepGrade } from '../src/rules/grades.ts'
import { engineModel, engines, strain } from '../src/engines/engines.ts'
import { mph } from '../src/rules/units.ts'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { bend, valley } from '../src/maps/scenarios.ts'

const cedar = createSimulation(bend)
const [easton, larch] = [4, 5]
function line(...bends) {
  const s = cedar.fresh(10000000)
  s.competition = 'off'
  const [from, to] = [easton, larch].map((i) => cedar.towns[i].p)
  assert.ok(cedar.build(s, [from, ...bends, to]))
  return s
}
// Seconds for each way between Easton and Larch.
const legs = (s, engine = 'american', cars = 4) =>
  cedar.forecast(s, shuttle(easton, larch, 'Passengers', cars), engine).legs

test('a climb takes longer the steeper it is, and a descent does not', () => {
  assert.equal(climb(-3), 1)
  assert.equal(climb(0), 1)
  assert.deepEqual([1, 2, 3].map(climb), [1.125, 1.5, 2.125])
  assert.equal(climb(6), slowest)
})

test('towns, rivers and the opening line lie level', () => {
  for (const scenario of [valley, bend]) {
    const sim = createSimulation(scenario)
    for (let p = 0; p < scenario.cols * scenario.rows; p++) {
      assert.ok(Number.isInteger(sim.height(p)) && sim.height(p) >= 0)
      if (sim.water(p)) assert.equal(sim.height(p), 0)
    }
    for (const { p } of sim.towns)
      if (!sim.hills(p)) assert.equal(sim.height(p), 0)
  }
  const sim = createSimulation(valley)
  const { steepest } = sim.survey(sim.fresh(), [sim.towns[0].p, sim.towns[1].p])
  assert.equal(steepest, 0)
})

test('a long train is quicker around a hill than over it', () => {
  const over = line()
  const around = line(cedar.cell(20, 8))
  const q = cedar.survey(cedar.fresh(), [
    cedar.towns[easton].p,
    cedar.towns[larch].p,
  ])
  assert.ok(q.steepest >= 1.5)
  assert.ok(around.track.length > over.track.length)
  const slowest = (s) => Math.max(...legs(s, 'norris', 8))
  assert.ok(slowest(around) < slowest(over))
})

test('a survey lists the steep pieces from the low end to the high end', () => {
  const s = cedar.fresh()
  const ends = [easton, larch].map((i) => cedar.towns[i].p)
  const { steep, steepest } = cedar.survey(s, ends)
  assert.ok(steep.length > 0)
  assert.equal(Math.max(...steep.map(({ percent }) => percent)), steepest)
  for (const { from, to, percent } of steep) {
    assert.ok(percent >= steepGrade)
    assert.ok(cedar.height(from) < cedar.height(to))
  }
  // The same pieces, whichever end the line starts from.
  const sorted = (list) => list.map((p) => p.from + '-' + p.to).sort()
  assert.deepEqual(
    sorted(cedar.survey(s, ends.toReversed()).steep),
    sorted(steep),
  )
  const flat = createSimulation(valley)
  assert.deepEqual(
    flat.survey(flat.fresh(), [flat.towns[0].p, flat.towns[1].p]).steep,
    [],
  )
})

test('a strong engine goes over the hill quicker than around it', () => {
  const over = line()
  const around = line(cedar.cell(20, 8))
  assert.ok(legs(over, 'consolidation')[0] < legs(around, 'consolidation')[0])
})

test('power and length decide how much a climb costs', () => {
  const [american, camel, consolidation] = [
    'american',
    'camel',
    'consolidation',
  ].map(engineModel)
  // The standard that the other trains are measured by.
  assert.ok(Math.abs(strain(american, 3) - 1) < 0.05)
  assert.ok(strain(consolidation, 6) < strain(american, 1))
  for (const model of engines)
    for (let cars = 0; cars < 8; cars++)
      assert.ok(strain(model, cars) < strain(model, cars + 1))
  // Quicker on the level, slower uphill.
  assert.ok(mph(american, 2) > mph(camel, 2))
  assert.ok(mph(american, 2, 2) < mph(camel, 2, 2))
})

test('trains take the quickest way, not the shortest', () => {
  const s = line()
  const over = cedar.pathBetween(s, easton, larch)
  assert.ok(
    cedar.build(s, [s.stations[easton], cedar.cell(20, 8), s.stations[larch]]),
  )
  const chosen = cedar.pathBetween(s, easton, larch)
  assert.ok(chosen.length > over.length)
  assert.ok(chosen.includes(cedar.cell(20, 8)))
})

test('up is slower than down on the same track', () => {
  const s = cedar.fresh(10000000)
  // Coal Bluff lies in the mountains and South Farm below them.
  const [bluff, farm] = [7, 9]
  assert.ok(cedar.build(s, [cedar.towns[bluff].p, cedar.towns[farm].p]))
  const { legs } = cedar.forecast(s, shuttle(farm, bluff, 'Grain'), 'american')
  assert.ok(legs[0] > legs[1])
})

test('a train moves along every segment and slows on the climb', () => {
  const s = line()
  assert.ok(cedar.dispatch(s, shuttle(easton, larch, 'Passengers'), 'american'))
  const [t] = s.trains
  while (!t.moving || t.held !== null) cedar.tick(s, 1)
  const steps = []
  let last = cedar.position(s, t)
  while (t.path[0] === s.stations[easton] && t.moving) {
    cedar.tick(s, 1)
    if (!t.moving || t.path[0] !== s.stations[easton]) break
    const now = cedar.position(s, t)
    steps.push(Math.hypot(now.x - last.x, now.y - last.y))
    last = now
    assert.deepEqual(
      cedar.restore(JSON.stringify(s)),
      JSON.parse(JSON.stringify(s)),
    )
  }
  assert.ok(steps.every((step) => step > 0 && step <= 1.5))
  assert.ok(Math.max(...steps) > 1.3 * Math.min(...steps))
})
