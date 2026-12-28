import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim.ts'
import {
  europe,
  eastern,
  western,
  valley,
  bend,
  territory,
  industries,
  commonKinds,
} from '../src/scenarios.ts'
import { catalog, engineModel, engines, stocks } from '../src/engines.ts'
import { townGoods } from '../src/market.ts'
import { rate } from '../src/pay.ts'
import { industryType } from '../src/growth.ts'

const sim = createSimulation(europe)
const town = (name) => sim.towns.findIndex((t) => t.name === name)
const year = 12 * europe.secondsPerMonth
const own = ['Wool', 'Grapes', 'Wine', 'Nitrates', 'Fertilizer', 'Armaments']
const kindsOf = ({ later, common }) => [
  ...commonKinds({ common }),
  ...industries.filter(({ id }) => id in later),
]

test('every city of Europe stands on the mainland', () => {
  assert.ok(sim.towns.length >= 100 && sim.towns.length <= 110)
  const seen = new Set([sim.towns[0].p])
  for (const p of seen)
    for (const dx of [-1, 0, 1])
      for (const dy of [-1, 0, 1]) {
        const [col, row] = [sim.x(p) + dx, sim.y(p) + dy]
        if (col < 0 || row < 0 || col >= sim.cols || row >= sim.rows) continue
        if (!sim.sea(sim.cell(col, row))) seen.add(sim.cell(col, row))
      }
  assert.deepEqual(
    sim.towns.filter(({ p }) => !seen.has(p)).map(({ name }) => name),
    [],
  )
  // No industry is dealt where track cannot go, and harbors keep to the coast.
  for (const seed of [1, 2, 3, 4, 5]) {
    const s = sim.fresh(undefined, seed)
    sim.shuffleIndustries(s)
    assert.ok(s.sites.length > 200)
    for (const { p, kind } of s.sites) {
      assert.ok(!sim.water(p) && seen.has(p), kind)
      if (kind !== 'harbor') continue
      const near = [...Array(25).keys()].some((i) =>
        sim.sea(sim.cell(sim.x(p) + (i % 5) - 2, sim.y(p) + Math.floor(i / 5) - 2)),
      )
      assert.ok(near)
    }
    const first = sim.opening(s)
    const quote = sim.survey(s, [sim.towns[first.from].p, sim.towns[first.to].p])
    assert.equal(quote.error, '')
    assert.ok(quote.cost + 3000 < s.cash)
  }
})

test('every good of Europe has a maker and a buyer', () => {
  const all = kindsOf(europe)
  for (const { output, input } of all) {
    if (input) assert.ok(all.some((other) => other.output === input), input)
    assert.ok(
      townGoods.includes(output) || all.some(({ buys }) => buys.includes(output)),
      output,
    )
  }
})

test('the other maps neither make nor buy the goods of Europe', () => {
  for (const scenario of [eastern, western, valley, bend, territory]) {
    for (const { output } of kindsOf(scenario))
      assert.ok(!own.includes(output), output)
    const other = createSimulation(scenario)
    const s = other.fresh(undefined, 1)
    other.shuffleIndustries(s)
    for (const { buys, outputs } of other.areasOf(s))
      assert.ok(![...buys, ...outputs].some((c) => own.includes(c)))
  }
  const s = sim.fresh(undefined, 1)
  sim.shuffleIndustries(s)
  const made = new Set(kindsOf(europe).map(({ output }) => output))
  for (const { buys } of sim.areasOf(s))
    assert.ok(buys.every((c) => c === 'Mail' || made.has(c)), String(buys))
})

test('oil, automobiles and consumer goods arrive in their years', () => {
  const s = sim.fresh(1000000000, 2)
  sim.shuffleIndustries(s)
  s.years = 1000
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  const kinds = () => new Set(s.sites.map(({ kind }) => kind))
  assert.equal(kinds().size, europe.common.length)
  for (const y of [1915, 1928, 1965]) {
    sim.tick(s, (y - sim.year(s)) * year)
    for (const id of kinds()) assert.ok((europe.later[id] ?? 0) <= y, id)
  }
  for (const id of Object.keys(europe.later)) assert.ok(kinds().has(id), id)
  assert.ok(s.sites.every(({ kind }) => industryType(kind)))
})

test('Europe sells its own engines, with a choice in every year', () => {
  for (let y = 1900; y <= 2000; y++)
    assert.ok(catalog(y, stocks.europe).length >= 2, String(y))
  assert.ok(!catalog(1977, stocks.europe).some(({ id }) => id === 'tgv'))
  assert.ok(catalog(1978, stocks.europe).some(({ id }) => id === 'tgv'))
  // The high-speed sets are the fastest by a wide margin, and dear.
  const tgv = engineModel('tgv')
  const sets = [tgv, engineModel('eurostar')]
  // Japan's bullet trains are measured in japan-engines.mjs, the Gautrain in
  // africa-engines.mjs, Australia's fast trains in australia-engines.mjs,
  // South America's in southamerica-engines.mjs and India's in
  // india-engines.mjs.
  const bullets = [
    ...stocks.japan,
    ...stocks.africa,
    ...stocks.australia,
    ...stocks.southamerica,
    ...stocks.india,
  ].filter((m) => m.speed > 3)
  assert.ok(sets[1].speed > tgv.speed && sets[1].price > tgv.price)
  for (const other of engines.filter((m) => ![...sets, ...bullets].includes(m))) {
    assert.ok(tgv.speed >= 1.3 * other.speed, other.id)
    assert.ok(tgv.price > other.price, other.id)
  }
  // It gives way to an electric freight engine on a long train.
  const speed = (m, cars) => m.speed / (1 + m.drag * (cars - 1))
  assert.ok(speed(tgv, 8) < speed(engineModel('re66'), 8))
  assert.ok(speed(tgv, 4) > 1.15 * speed(engineModel('re66'), 4))
  // Passengers and mail pay more for it, though not out of proportion.
  for (const cargo of ['Passengers', 'Mail']) {
    const pay = (m) => rate(cargo, 100, 100 / m.speed, 1981, 1981)
    const gain = pay(tgv) / pay(engineModel('re66'))
    assert.ok(gain > 1.3 && gain < 1.45, cargo + gain)
  }
})

test('a first line in pounds earns money, meets rivals and reloads', () => {
  const s = sim.fresh(undefined, 7)
  sim.shuffleIndustries(s)
  s.competition = 'friendly'
  const [a, b] = [town('Cologne'), town('Düsseldorf')]
  // Over the Rhine at a place where a straight bridge fits.
  const { p } = sim.towns[a]
  const north = -europe.cols
  assert.ok(sim.build(s, [p, p + north, p + 3 * north + 2, sim.towns[b].p]))
  assert.equal(sim.dispatch(s, shuttle(a, b, 'Passengers'), 'american'), false)
  assert.ok(sim.dispatch(s, shuttle(a, b, 'Passengers'), 'de-glehn'))
  assert.equal(sim.money(1500), '£1,500')
  sim.tick(s, 480)
  assert.ok(s.trains[0].revenue > 0)
  s.shares.treasury = s.shares.total / 2
  sim.tick(s, 8 * year)
  assert.ok(s.rivals.length)
  assert.ok(s.rivals.every(({ id }) => europe.companies.some((c) => c.id === id)))
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})
