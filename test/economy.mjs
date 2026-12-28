import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation } from '../src/sim/sim.ts'
import { kindsIn, scenarios } from '../src/maps/scenarios.ts'
import { catchment } from '../src/rules/market.ts'
import { industryType, siteRadius } from '../src/rules/growth.ts'
import { isWorks } from '../src/rules/resources.ts'

for (const map of scenarios) {
  const all = kindsIn(map, Infinity)
  test(`${map.title}: whatever is made has a buyer, and whatever is used a maker`, () => {
    const made = new Set(all.flatMap(({ output }) => output ?? []))
    const used = new Set(all.flatMap(({ input, takes = [] }) => [input ?? [], takes].flat()))
    for (const c of made) assert.ok(used.has(c) || map.wants.includes(c), c)
    for (const { input } of all) assert.ok(!input || made.has(input), input)
    for (const c of map.wants) assert.ok(made.has(c), c)
    // The original's maps have 11 kinds of cargo, with mail and passengers.
    assert.ok(made.size <= 9, [...made].join())
  })
  test(`${map.title}: a game opens with every industry of its first year`, () => {
    const sim = createSimulation(map)
    const s = sim.fresh(1000000, 7)
    sim.shuffleIndustries(s)
    const there = new Set(s.sites.map(({ kind }) => kind))
    for (const { id } of kindsIn(map, map.year)) assert.ok(there.has(id), id)
    for (const id of there) assert.ok(!(map.later[id] > map.year), id)
    assert.ok(sim.opening(s))
  })
}

test('a town buys freight only for its people or its industries', () => {
  const { wants } = scenarios[0]
  const plain = catchment([], false, wants).buys
  assert.deepEqual(plain, ['Mail', 'Food', 'Paper', 'Merchandise'])
  const steel = catchment([industryType('steelworks')], false, wants).buys
  assert.deepEqual(steel, [...plain, 'Coal'])
})

test('an industry can be paid for anywhere, and works beside a town', () => {
  const [map] = scenarios
  const sim = createSimulation(map)
  const s = sim.fresh(5000000, 7)
  const boston = sim.towns.findIndex(({ id }) => id === 'boston')
  const { p } = sim.towns[boston]
  const buildable = sim.kinds(s).filter((k) => k.price && isWorks(k))
  const kind = buildable.find((k) => !sim.investQuote(s, p, k.id).error)
  assert.ok(kind)
  const { price } = sim.investQuote(s, p, kind.id)
  const { cash } = s
  assert.ok(sim.invest(s, p, kind.id))
  assert.equal(s.cash, cash - price)
  assert.ok(sim.gap(s.sites.at(-1).p, p) <= siteRadius)
  // There is no electric power in 1830.
  assert.match(sim.investQuote(s, p, 'powerplant').error, /cannot be built/)
  assert.match(sim.investQuote(s, -1, 'farm').error, /Choose a place/)
})
