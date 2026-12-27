import assert from 'node:assert/strict'
import test from 'node:test'
import { createSimulation } from '../src/sim.ts'
import { scenarios, valley } from '../src/scenarios.ts'
import { cargoNames, townGoods } from '../src/market.ts'
import { industryType } from '../src/growth.ts'
import { rowsOf } from '../src/cargo-icons.ts'
import { wares } from '../src/wares.ts'

const sim = createSimulation(valley)
const all = (spots, part) => new Set(spots.flatMap((spot) => spot[part]))
const at = (spots, p) => spots.find((spot) => spot.p === p)

test('each industry is marked with what it makes and uses, once', () => {
  const s = sim.fresh(1e7)
  const spots = wares(sim, s, null)
  for (const { p, kind } of s.sites) {
    const { input, output } = industryType(kind)
    if (output) assert.ok(at(spots, p).makes.includes(output))
    if (input) assert.ok(at(spots, p).buys.includes(input))
  }
  for (const { buys } of spots) assert.equal(new Set(buys).size, buys.length)
  for (const part of ['makes', 'buys']) assert.ok(!all(spots, part).has('Mail'))
  for (const c of townGoods) assert.ok(!all(spots, 'buys').has(c))
})

test('a town is marked with what its industries bring it to buy', () => {
  const s = sim.fresh(1e7)
  const farm = s.sites.find(({ kind }) => kind === 'farm')
  const town = sim.towns.find(({ p, rural }) => !rural && sim.distance(p, farm.p) < 1.5)
  assert.ok(at(wares(sim, s, null), town.p).buys.includes('Furniture'))
  // A closed industry takes its marks with it.
  s.sites = s.sites.filter((site) => site !== farm)
  assert.ok(!at(wares(sim, s, null), farm.p)?.makes.includes('Grain'))
})

test('a chosen freight leaves only that one', () => {
  const s = sim.fresh(1e7)
  const spots = wares(sim, s, 'Grain')
  assert.ok(spots.length)
  for (const { makes, buys, all } of spots) {
    assert.ok(!all)
    for (const c of [...makes, ...buys]) assert.equal(c, 'Grain')
  }
})

test('a moderate city of a basic economy buys everything', () => {
  const s = sim.fresh(1e7)
  assert.ok(!wares(sim, s, null).some(({ all }) => all))
  s.complex = false
  assert.ok(wares(sim, s, null).some(({ all }) => all))
})

test('a city that is not founded yet has no marks', () => {
  const west = createSimulation(scenarios.find(({ id }) => id === 'western-usa'))
  const s = west.fresh(1e7)
  const spots = wares(west, s, null)
  const later = west.towns.filter((_, i) => !west.settled(s, i))
  assert.ok(later.length)
  const sites = new Set(s.sites.map(({ p }) => p))
  for (const { p } of later) if (!sites.has(p)) assert.ok(!at(spots, p))
})

test('every freight has a drawing ten squares a side', () => {
  const drawn = new Set()
  for (const picture of [...cargoNames, 'all']) {
    const rows = rowsOf(picture)
    assert.equal(rows.length, 10, picture)
    for (const row of rows) assert.match(row, /^[.#kwng]{10}$/, picture)
    drawn.add(rows.join())
  }
  assert.equal(drawn.size, cargoNames.length + 1)
})
