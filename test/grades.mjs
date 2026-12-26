import test from 'node:test'
import assert from 'node:assert/strict'
import { climb, slowest } from '../src/grades.ts'
import { createSimulation, shuttle } from '../src/sim.ts'
import { bend, valley } from '../src/scenarios.ts'

const cedar = createSimulation(bend)
const [easton, larch] = [4, 5]
function line(...bends) {
  const s = cedar.fresh(100000)
  s.competition = 'off'
  const [from, to] = [easton, larch].map((i) => cedar.towns[i].p)
  assert.ok(cedar.build(s, [from, ...bends, to]))
  return s
}
// Seconds for each way of a coach between Easton and Larch.
const legs = (s) =>
  cedar.forecast(s, shuttle(easton, larch, 'Passengers'), 'american').legs

test('a climb takes longer the steeper it is, and a descent does not', () => {
  assert.equal(climb(-3), 1)
  assert.equal(climb(0), 1)
  assert.deepEqual([1, 2, 3].map(climb), [1.5, 3, 5.5])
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

test('a line around a hill is quicker than one over it', () => {
  const over = line()
  const around = line(cedar.cell(16, 6))
  const q = cedar.survey(cedar.fresh(), [
    cedar.towns[easton].p,
    cedar.towns[larch].p,
  ])
  assert.ok(q.steepest >= 1.5)
  assert.ok(around.track.length > over.track.length)
  for (const i of [0, 1]) assert.ok(legs(around)[i] < legs(over)[i])
})

test('trains take the quickest way, not the shortest', () => {
  const s = line()
  const over = cedar.pathBetween(s, easton, larch)
  assert.ok(
    cedar.build(s, [s.stations[easton], cedar.cell(16, 6), s.stations[larch]]),
  )
  const chosen = cedar.pathBetween(s, easton, larch)
  assert.ok(chosen.length > over.length)
  assert.ok(chosen.includes(cedar.cell(16, 6)))
})

test('up is slower than down on the same track', () => {
  const s = cedar.fresh(100000)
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
  assert.ok(Math.max(...steps) > 2 * Math.min(...steps))
})
