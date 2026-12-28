import { queueLimit } from '../src/rules/supply.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley, bend, scenarios } from '../src/maps/scenarios.ts'

test('all town centers are buildable and their station areas do not overlap', () => {
  for (const scenario of scenarios) {
    const sim = createSimulation(scenario)
    for (const [i, t] of sim.towns.entries()) {
      assert.ok(sim.valid(t.p) && !sim.water(t.p))
      for (const dx of [-1, 0, 1])
        for (const dy of [-1, 0, 1])
          assert.equal(sim.near(t.p + dx + dy * scenario.cols), i)
    }
  }
})
test('worlds use their own coordinates, terrain, industries and saves', () => {
  const a = createSimulation(valley),
    b = createSimulation(bend)
  const s = a.fresh(),
    other = b.fresh()
  assert.equal(b.cell(1, 1), 29)
  assert.ok(b.hills(b.cell(3, 3)))
  assert.equal(b.options(1, 2)[0], 'Timber')
  assert.equal(a.options(1, 2)[0], 'Paper')
  // Eight towns, then three industries.
  assert.equal(other.stations.length, 11)
  assert.throws(() => a.restore(JSON.stringify(other)))
  assert.equal(a.restore(JSON.stringify(s)).scenarioId, valley.id)
  assert.throws(() => b.restore(JSON.stringify(s)))
  delete s.scenarioId
  assert.throws(() => a.restore(JSON.stringify(s)), /different scenario/)
})
test('Cedar Bend can be won from starting cash, with people as well as freight', () => {
  // In some games an industry on this line closes, and the player must react.
  const sim = createSimulation(bend),
    s = sim.fresh(bend.cash, 2)
  // Rivals take towns, and track, that this plan needs.
  s.competition = 'off'
  const year = 240
  // The next line waits until it can be paid for.
  const route = (a, b, cargo) => {
    const ends = [sim.towns[a].p, sim.towns[b].p]
    const price = () => sim.survey(s, ends, 'masonry').cost + 90000
    while (s.cash < price() && s.time < 35 * year) sim.tick(s, 5)
    // Stone, so that floods seldom stop the trains.
    assert.ok(sim.build(s, ends, 'masonry'), a + ' to ' + b)
    const mixed = shuttle(a, b, 'Passengers')
    for (const { cars } of mixed) cars.push('Mail')
    assert.ok(sim.dispatch(s, mixed, 'american'))
    if (cargo) assert.ok(sim.dispatch(s, shuttle(a, b, cargo), 'american'))
  }
  route(1, 2, 'Timber')
  route(2, 4, 'Paper')
  route(4, 6, 'Food')
  assert.ok(!sim.objective(s).won)
  for (const [a, b] of [
    [0, 1],
    [3, 2],
    [5, 4],
    [7, 6],
  ])
    route(a, b)
  while (!sim.objective(s).won && !s.ending && s.time < 39 * year) sim.tick(s, 5)
  assert.equal(s.ending, null)
  assert.ok(s.time < 30 * year, String(s.time / year))
  assert.ok(sim.objective(sim.restore(JSON.stringify(s))).won)
})

test('survey towns expose scenario coordinates and live passenger demand', () => {
  for (const scenario of scenarios) {
    const sim = createSimulation(scenario)
    const s = sim.fresh()
    const before = structuredClone(s.passengers.waiting)
    sim.tick(s, 6)
    const towns = sim.towns.filter((town) => !town.rural)
    assert.equal(towns.length, scenario.towns.length)
    for (const [i, town] of towns.entries()) {
      const { id, name, col, row, demand, history } = town
      assert.deepEqual(
        { id, name, col, row, demand, history },
        scenario.towns[i],
      )
      assert.equal(sim.cell(col, row), town.p)
      assert.ok(
        demand
          ? s.passengers.waiting[i] >= before[i] &&
              s.passengers.waiting[i] <= queueLimit
          : s.passengers.waiting[i] === 0,
      )
    }
  }
})
