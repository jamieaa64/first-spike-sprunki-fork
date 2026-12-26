import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim.ts'
import { bend, scenarios, valley } from '../src/scenarios.ts'

const sim = createSimulation(valley)
const [mill, kingsport] = [1, 3]
const [camp, farm, pit] = [5, 6, 7]
function line(a, b, world = sim) {
  const s = world.fresh(100000)
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  assert.ok(world.build(s, [world.towns[a].p, world.towns[b].p], 'masonry'))
  return s
}
const copy = (s) => JSON.parse(JSON.stringify(s))

test('places lie on dry land, four tiles or more from every town', () => {
  for (const scenario of scenarios) {
    const world = createSimulation(scenario)
    const towns = world.towns.filter((t) => !t.rural)
    const places = world.towns.filter((t) => t.rural)
    assert.equal(places.length, scenario.places.length)
    for (const place of places) {
      assert.ok(!world.water(place.p), place.name)
      for (const t of towns)
        assert.ok(
          Math.max(Math.abs(t.col - place.col), Math.abs(t.row - place.row)) >=
            4,
          place.name + ' and ' + t.name,
        )
    }
  }
})

test('a rural station sends raw goods and nothing else', () => {
  const s = line(camp, mill)
  assert.deepEqual(sim.supplies(s, camp), ['Timber'])
  assert.deepEqual(sim.options(camp, mill, s.stations), ['Timber'])
  assert.deepEqual(sim.options(mill, camp, s.stations), [])
  for (const cargo of ['Mail', 'Passengers'])
    for (const [a, b] of [
      [camp, mill],
      [mill, camp],
    ])
      assert.ok(sim.planError(s, shuttle(a, b, cargo)), cargo)
  sim.tick(s, 600)
  assert.equal(s.markets[camp].stock.Mail, 0)
  assert.ok(Object.values(s.markets[camp].orders).every((n) => n === 0))
  assert.ok(s.passengers.waiting[camp].every((n) => n === 0))
  assert.ok(s.passengers.waiting.every((row) => row[camp] === 0))
  assert.deepEqual(copy(sim.restore(JSON.stringify(s))), copy(s))
})

test('timber from a camp feeds the sawmill and pays', () => {
  const s = line(camp, mill)
  assert.ok(sim.dispatch(s, shuttle(camp, mill, 'Timber'), 'american'))
  sim.tick(s, 60)
  assert.ok(s.earned > 0)
  assert.ok(s.markets[mill].delivered.Timber > 0)
  assert.ok(s.markets[mill].stock.Lumber > 0)
  // The mill counts as served. The camp is not a town.
  assert.equal(sim.objective(s).served, 1)
  assert.equal(sim.objective(s).total, 5)
})

test('priority shipments and share offers are for towns only', () => {
  const s = line(camp, mill)
  assert.ok(sim.build(s, [s.stations[mill], sim.towns[kingsport].p]))
  s.offer = null
  assert.ok(sim.build(s, [s.stations[kingsport], sim.towns[farm].p]))
  assert.equal(s.offer, null)
  let seen = 0
  // This run outlasts a career.
  s.years = 1000
  for (let i = 0; i < 4000; i++) {
    sim.tick(s, 1)
    if (!s.priority) continue
    seen++
    assert.ok(!sim.towns[s.priority.from].rural)
    assert.ok(!sim.towns[s.priority.to].rural)
  }
  assert.ok(seen > 0)
})

test('rivals stay in the towns', () => {
  for (const scenario of [valley, bend]) {
    const world = createSimulation(scenario)
    let stations = 0
    for (let seed = 1; seed <= 8; seed++) {
      const s = world.fresh(1e6, seed)
      s.competition = 'cutthroat'
      s.shares.treasury = s.shares.total / 2
      const [a, b] = [camp, farm].map((i) => (scenario === bend ? i + 3 : i))
      assert.ok(world.build(s, [world.towns[a].p, world.towns[b].p]))
      for (let i = 0; i < 200; i++) world.tick(s, 10)
      for (const rival of s.rivals)
        rival.stations.forEach((p, i) => {
          if (p < 0) return
          stations++
          assert.ok(!world.towns[i].rural)
        })
      if (s.rivals.length) {
        s.rivals[0].held = s.rivals[0].shares.total
        const from = s.rivals[0].stations.findIndex((p) => p >= 0)
        const to = world.towns.length - 1
        assert.match(
          world.orderQuote(s, s.rivals[0].id, from, to).error,
          /Choose a town/,
        )
      }
    }
    assert.ok(stations > 0)
  }
})

test('ore travels the whole map to the workshop', () => {
  const s = line(pit, mill)
  assert.ok(sim.build(s, [s.stations[mill], sim.towns[kingsport].p], 'masonry'))
  const far = sim.forecast(s, shuttle(pit, kingsport, 'Coal'), 'american')
  const near = sim.forecast(s, shuttle(mill, kingsport, 'Lumber'), 'american')
  assert.ok(far.loads[0][0].pay > near.loads[0][0].pay)
  assert.ok(sim.planError(s, shuttle(pit, mill, 'Coal')))
})
