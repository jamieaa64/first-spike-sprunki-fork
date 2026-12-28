import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation } from '../src/sim/sim.ts'
import {
  valley,
  bend,
  territory,
  eastern,
  western,
  startingIn,
} from '../src/maps/scenarios.ts'
import { industryType } from '../src/rules/growth.ts'
import { catchment } from '../src/rules/market.ts'
import { shuttle } from '../src/rules/trains.ts'

const year = 12 * valley.secondsPerMonth
const plain = (s) => JSON.parse(JSON.stringify(s))
function world(scenario, seed) {
  const sim = createSimulation(scenario)
  const s = sim.fresh(10000000, seed)
  sim.shuffleIndustries(s)
  s.years = 1000
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  return { sim, s }
}

test('small maps gain only their own industries, in time', () => {
  for (const scenario of [valley, bend, territory])
    for (let seed = 1; seed <= 12; seed++) {
      const { sim, s } = world(scenario, seed)
      const late = () =>
        new Set(s.sites.map(({ kind }) => kind).filter((k) => k in scenario.later))
      assert.equal(late().size, 0)
      sim.tick(s, 20 * year)
      assert.deepEqual([...late()].sort(), Object.keys(scenario.later).sort())
      assert.deepEqual(plain(sim.restore(JSON.stringify(s))), plain(s))
    }
})
test('a kind cannot be paid for before its year or on another map', () => {
  const { sim, s } = world(valley, 1)
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  assert.match(sim.investQuote(s, sim.towns[0].p, 'steelworks').error, /cannot be built/)
  assert.ok(!sim.kinds(s).some(({ id }) => id === 'steelworks'))
  s.calendar.year = 1880
  assert.ok(sim.kinds(s).some(({ id }) => id === 'steelworks'))
  assert.match(sim.investQuote(s, sim.towns[0].p, 'packer').error, /cannot be built/)
})
test('a region starts simple and grows more diverse over a century', () => {
  const { sim, s } = world(eastern, 5)
  const kinds = () => new Set(s.sites.map(({ kind }) => kind))
  const until = (y) => sim.tick(s, (y - sim.year(s)) * year)
  assert.equal(kinds().size, 6)
  const sizes = [6]
  for (const y of [1842, 1862, 1880, 1890, 1912]) {
    until(y)
    for (const id of kinds()) assert.ok((eastern.later[id] ?? 0) <= y, id)
    sizes.push(kinds().size)
  }
  assert.deepEqual(sizes, [6, 6, 8, 13, 14, 14])
  const share = () =>
    s.sites.filter(({ kind }) => kind in eastern.later).length /
    s.sites.length
  const before = share()
  until(1930)
  assert.ok(share() > before && share() > 0.15, String(share()))
  // Works never share an area with a rival for their material.
  const works = s.sites.filter(({ kind }) => industryType(kind).input)
  for (const a of works)
    for (const b of works)
      if (a !== b && industryType(a.kind).input === industryType(b.kind).input)
        assert.ok(sim.gap(a.p, b.p) > 6)
})
test('the West opens with its own industries and gains the rest in time', () => {
  for (const seed of [1, 2, 3]) {
    const { sim, s } = world(western, seed)
    const kinds = () => new Set(s.sites.map(({ kind }) => kind))
    const ground = () => {
      for (const { p, kind } of s.sites) {
        const { land } = industryType(kind)
        if (land === 'high' || land === 'low')
          assert.equal(sim.height(p) >= 3, land === 'high', kind)
      }
    }
    assert.equal(sim.year(s), 1866)
    for (const id of ['ranch', 'packer', 'seaport', 'landing'])
      assert.ok(kinds().has(id), id)
    assert.equal(kinds().size, western.common.length)
    ground()
    sim.tick(s, 52 * year)
    assert.equal(kinds().size, western.common.length + Object.keys(western.later).length)
    ground()
  }
})
test('coal becomes steel and steel becomes merchandise', () => {
  const sim = createSimulation(valley)
  const s = sim.fresh(100000000, 1)
  s.competition = 'off'
  const towns = sim.towns.slice(0, 4).map(({ p }) => p)
  const [mine, mill, works, buyer] = [0, 1, 3, 2]
  s.sites = [
    [towns[mine], 'mine'],
    [towns[mill], 'steelworks'],
    [towns[works], 'factory'],
  ].map(([p, kind]) => ({ p, kind, paid: 0 }))
  assert.ok(sim.build(s, [towns[mine], towns[mill]]))
  assert.ok(sim.build(s, [towns[mill], towns[works]]))
  assert.ok(sim.build(s, [towns[works], towns[buyer]]))
  s.markets[mine].stock.Coal = 6
  s.markets[mill].orders.Coal = s.markets[works].orders.Steel = 6
  s.markets[buyer].orders.Merchandise = 6
  for (const [a, b, cargo] of [
    [mine, mill, 'Coal'],
    [mill, works, 'Steel'],
    [works, buyer, 'Merchandise'],
  ])
    assert.ok(sim.dispatch(s, shuttle(a, b, cargo), 'american'), cargo)
  sim.tick(s, 1200)
  assert.ok(s.markets[buyer].delivered.Merchandise > 0)
})
test('a drawn map of any size changes few industries a year', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const { sim, s } = world(territory, seed)
    // Past every arrival.
    sim.tick(s, 10 * year)
    let changes = 0
    for (let i = 0; i < 40; i++) {
      const before = new Set(s.sites.map(({ p, kind }) => p + kind))
      const { length } = s.sites
      sim.tick(s, year)
      const fresh = s.sites.filter(({ p, kind }) => !before.has(p + kind)).length
      const change = Math.max(fresh, length - s.sites.length)
      assert.ok(change <= 3, String(change))
      changes += change
    }
    assert.ok(changes < 30, String(changes))
  }
})
test('harbors, river landings and power plants serve the big American maps', () => {
  for (const [map, power] of [
    [eastern, 1882],
    [western, 1892],
  ]) {
    const { sim, s } = world(map, 5)
    const some = (kind) => s.sites.filter((site) => site.kind === kind)
    for (const kind of ['seaport', 'landing'])
      assert.ok(some(kind).length > 3, map.id + kind + some(kind).length)
    assert.equal(some('powerplant').length, 0)
    assert.equal(map.later.powerplant, power)
    assert.deepEqual(plain(sim.restore(JSON.stringify(s))), plain(s))
    const { sim: later, s: modern } = world(startingIn(map, map.starts.at(-1)), 5)
    assert.ok(modern.sites.some(({ kind }) => kind === 'powerplant'))
    assert.ok(later.opening(modern))
  }
  for (const map of [valley, bend, territory]) assert.ok(!map.later.landing)
  // Each buys for itself, far from any town, and only the harbor sells.
  const alone = (kind) => catchment([industryType(kind)], true)
  assert.deepEqual(alone('seaport').buys, ['Grain', 'Coal', 'Timber'])
  assert.deepEqual(alone('seaport').outputs, ['Merchandise'])
  assert.deepEqual(alone('landing').buys, ['Grain', 'Coal', 'Timber'])
  assert.deepEqual(alone('landing').outputs, [])
  assert.deepEqual(alone('powerplant').buys, ['Coal', 'Oil', 'Timber'])
})

