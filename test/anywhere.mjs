import { squareCount } from '../src/rules/supply.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { territory, valley } from '../src/maps/scenarios.ts'

const sim = createSimulation(valley)
const { towns, cell } = sim
const [pine, mill] = towns.map((_, i) => i)
const line = [towns[pine].p, towns[mill].p]

// Pine Ridge to Mill Creek, with a station at the first only.
function railway(cash = 6000000) {
  const s = sim.fresh(cash)
  assert.ok(sim.layTrack(s, line))
  assert.ok(sim.placeStation(s, towns[pine].p, 1))
  return s
}
const reload = (s) => sim.restore(JSON.stringify(s))

test('a station in open country gets a name and a place of its own', () => {
  const s = railway()
  const p = cell(6, 5)
  const quote = sim.stationQuote(s, p, 1)
  assert.equal(quote.error, '')
  assert.deepEqual(quote.serves, [])
  assert.ok(sim.placeStation(s, p, 1))
  const i = towns.length
  assert.equal(s.stations[i], p)
  assert.equal(sim.places(s)[i].name, quote.name)
  assert.match(quote.name, / Junction$/)
  assert.ok(!sim.supplies(s, i).includes('Passengers'))
  assert.ok(sim.pathBetween(s, pine, i).length)
  assert.equal(sim.objective(s).total, 5)
  sim.tick(s, 60)
  assert.equal(sim.crowd(s, i), 0)
  assert.doesNotThrow(() => reload(s))
})

test('a large station away from a town serves it under its name', () => {
  const s = railway()
  // Three squares from Mill Creek, out of reach of a depot.
  const p = cell(8, 10)
  assert.ok(sim.layTrack(s, [towns[mill].p, cell(8, 8), p]))
  assert.equal(sim.stationQuote(s, p, 1).town, towns.length)
  const quote = sim.stationQuote(s, p, 3)
  assert.equal(quote.town, mill)
  assert.deepEqual(quote.serves[0], mill)
})

test('riders and pay follow the station, not the middle of the town', () => {
  const s = sim.fresh(6000000)
  const p = cell(7, 6)
  assert.ok(sim.layTrack(s, [line[0], cell(6, 6), cell(8, 6), line[1]]))
  assert.ok(sim.placeStation(s, p, 2))
  assert.equal(s.stations[mill], p)
  // The larger area takes in all four of its squares.
  assert.equal(sim.crowd(s, mill), 4)
  assert.ok(sim.placeStation(s, towns[pine].p, 1))
  const pay = (state) =>
    sim.forecast(state, shuttle(pine, mill, 'Mail'), 'american').loads[0][0].pay
  const direct = sim.fresh(6000000)
  assert.ok(sim.build(direct, line))
  assert.ok(pay(s) < pay(direct))
  assert.ok(sim.dispatch(s, shuttle(pine, mill, 'Passengers'), 'american'))
  sim.tick(s, 60)
  assert.ok(s.passengers.riders)
  assert.ok(s.served[mill])
  assert.doesNotThrow(() => reload(s))
})

test('a country station that grows over a town takes on its people', () => {
  const s = sim.fresh(6000000)
  assert.ok(sim.layTrack(s, line))
  assert.ok(sim.placeStation(s, cell(6, 5), 1))
  const i = towns.length
  assert.ok(sim.enlarge(s, i))
  assert.ok(sim.enlarge(s, i))
  assert.deepEqual(sim.townsWithin(s.stations[i], 3), [pine, mill])
  assert.ok(sim.places(s)[pine].hidden && sim.places(s)[mill].hidden)
  assert.ok(!sim.places(s)[i].rural)
  assert.equal(sim.crowd(s, i), squareCount(sim.squaresWithin(s, s.stations[i], 3)))
  assert.ok(sim.crowd(s, i) > s.people[mill])
  // Nobody waits at the towns themselves any more.
  assert.ok(!s.passengers.waiting[pine])
  sim.tick(s, 60)
  assert.match(sim.stationQuote(s, towns[mill].p, 1).error, /already has this square/)
  assert.doesNotThrow(() => reload(s))
})

test('a works in open country takes the material it uses', () => {
  const s = railway()
  const p = cell(6, 5)
  s.sites = [...s.sites, { p: cell(6, 4), kind: 'papermill', paid: 0 }]
  assert.ok(sim.placeStation(s, p, 1))
  const i = towns.length
  assert.ok(sim.dispatch(s, shuttle(pine, i, 'Timber'), 'american'))
  sim.tick(s, 40)
  assert.ok(s.markets[i].delivered.Timber)
  assert.ok(s.markets[i].stock.Paper)
  assert.doesNotThrow(() => reload(s))
})

test('no more stations than the limit', () => {
  const big = createSimulation(territory)
  const s = big.fresh(100000000)
  for (let row = 1; row < 40; row += 6)
    assert.ok(big.layTrack(s, [big.cell(0, row), big.cell(24, row)]))
  let built = 0
  for (let row = 1; row < 40; row += 6)
    for (let col = 1; col < 24; col += 4)
      if (big.placeStation(s, big.cell(col, row), 1)) built++
  assert.equal(built, 32)
  assert.equal(new Set(s.outposts).size, s.outposts.length)
  assert.ok(big.stationQuote(s, big.cell(21, 37), 1).error)
  assert.doesNotThrow(() => big.restore(JSON.stringify(s)))
})

test('names and places are used again after a station is lost', () => {
  const s = sim.fresh(6000000)
  s.competition = 'cutthroat'
  assert.ok(sim.layTrack(s, line))
  assert.ok(sim.placeStation(s, cell(6, 5), 1))
  const i = towns.length
  // As eviction leaves it.
  s.stations[i] = -1
  s.stationOwners[i] = s.opened[i] = null
  s.reach[i] = 0
  s.claims = []
  s.engineShops[i] = false
  assert.ok(sim.places(s)[i].hidden)
  assert.doesNotThrow(() => reload(s))
  assert.ok(sim.placeStation(s, cell(6, 5), 1))
  assert.equal(s.stations.length, towns.length + 1)
})

test('a railroad is named for its first two places until the player renames it', () => {
  // Mill Creek opens first here, so it comes first.
  const s = sim.fresh(6000000)
  assert.equal(s.name, '')
  assert.ok(sim.layTrack(s, line))
  assert.ok(sim.placeStation(s, towns[mill].p, 1))
  assert.equal(s.name, '')
  // A station in open country has no name to give.
  assert.ok(sim.placeStation(s, cell(6, 5), 1))
  assert.equal(s.name, '')
  assert.ok(sim.placeStation(s, towns[pine].p, 1))
  assert.equal(s.name, 'Mill Creek & Pine Ridge Railroad')
  sim.nameRailroad(s, '  Great   Eastern ')
  assert.equal(s.name, 'Great Eastern')
  assert.equal(reload(s).name, 'Great Eastern')
  sim.nameRailroad(s, 'x'.repeat(60))
  assert.equal(reload(s).name.length, 48)
  sim.nameRailroad(s, ' ')
  assert.equal(s.name, 'Mill Creek & Pine Ridge Railroad')
  assert.throws(() => reload({ ...s, name: 5 }))
  assert.throws(() => reload({ ...s, name: 'x'.repeat(49) }))

  // A name chosen before the first station stays.
  const named = sim.fresh(6000000)
  sim.nameRailroad(named, 'Great Eastern')
  assert.ok(sim.build(named, line))
  assert.equal(named.name, 'Great Eastern')
})
