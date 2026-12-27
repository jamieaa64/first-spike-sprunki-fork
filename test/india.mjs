import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createSimulation, shuttle } from '../src/sim.ts'
import {
  india,
  scenarios,
  industries,
  commonKinds,
  startingIn,
} from '../src/scenarios.ts'
import { catalog } from '../src/engines.ts'
import { atHome } from '../src/resources.ts'
import { townGoods } from '../src/market.ts'
import { payClass } from '../src/pay.ts'
import { siteYield } from '../src/supply.ts'
import { oddNews, solemn, visitor } from '../src/surprises.ts'

const sim = createSimulation(india)
const town = (name) => sim.towns.findIndex((t) => t.name === name)
const at = (name) => sim.towns[town(name)].p
const year = 12 * india.secondsPerMonth
const kindsOf = ({ later, common }) => [
  ...commonKinds({ common }),
  ...industries.filter(({ id }) => id in later),
]
const height = (name) => Number(india.terrain[sim.y(at(name))][sim.x(at(name))])
const table = readFileSync(
  new URL('../docs/data/india-cities.csv', import.meta.url),
  'utf8',
)

test('the map is whole, north up, with room for every town', () => {
  const { terrain } = india
  assert.equal(terrain.length, sim.rows)
  assert.ok(terrain.every((row) => /^[0-9=~]+$/.test(row)))
  assert.ok(terrain.every((row) => row.length === sim.cols))
  assert.equal(sim.towns.length, 122)
  assert.ok(sim.towns.every(({ p }) => !sim.water(p)))
  assert.ok(sim.y(at('Lahore')) < sim.y(at('Bombay')))
  assert.ok(sim.x(at('Calcutta')) > sim.x(at('Delhi')))
  // Ceylon is left out: nothing but sea lies south and east of the tip.
  const [x, y] = [sim.x(at('Tuticorin')), sim.y(at('Tuticorin'))]
  assert.ok(terrain.slice(y).every((row) => /^~+$/.test(row.slice(x + 5, x + 40))))
  assert.ok(scenarios.includes(india))
})

test('the town table matches the map, and uses no unlicensed counts', () => {
  assert.ok(!/populstat/i.test(table))
  const names = new Set(
    table
      .split('\n')
      .slice(1)
      .filter(Boolean)
      .map((line) => line.split(',')[0]),
  )
  assert.deepEqual([...names].sort(), sim.towns.map(({ name }) => name).sort())
  for (const name of ['Bombay', 'Calcutta', 'Madras', 'Cawnpore', 'Lyallpur'])
    assert.ok(town(name) >= 0, name)
  for (const name of ['Mumbai', 'Kolkata', 'Chennai', 'Kanpur', 'Faisalabad'])
    assert.ok(town(name) < 0, name)
})

test('the towns of 1856 are not villages, and the young ones wait', () => {
  const s = sim.fresh()
  for (const name of ['Bombay', 'Calcutta', 'Lucknow', 'Lahore', 'Dacca'])
    assert.ok(s.people[town(name)] >= 4, name)
  assert.ok(s.people[town('Bombay')] > s.people[town('Karachi')])
  for (const name of ['Jamshedpur', 'Lyallpur', 'Bhilai', 'Chandigarh']) {
    assert.ok(!sim.towns[town(name)].history.sizes[0], name)
    assert.equal(s.people[town(name)], 0)
  }
  const later = createSimulation(startingIn(india, 1951)).fresh()
  for (const name of ['Jamshedpur', 'Lyallpur'])
    assert.ok(later.people[town(name)] > 0, name)
  assert.equal(later.people[town('Bhilai')], 0)
})

test('the Ghats and the Himalaya are climbs, and the plains are not', () => {
  const game = createSimulation(startingIn(india, 1881))
  const s = game.fresh(10000000000, 1)
  const line = (a, b) => game.survey(s, [at(a), at(b)])
  for (const top of ['Poona', 'Nasik']) {
    const ghat = line('Bombay', top)
    assert.equal(ghat.error, '')
    assert.ok(ghat.steepest >= 1 && ghat.steepest <= 3, top)
    assert.ok(height(top) - height('Bombay') >= 3)
  }
  for (const [a, b] of [['Karachi', 'Hyderabad (Sind)'], ['Calcutta', 'Patna']])
    assert.equal(line(a, b).grades, 0, a)
  assert.ok(line('Siliguri', 'Darjeeling').steepest >= 2)
  // The wall behind the hill stations.
  const [x, y] = [sim.x(at('Simla')), sim.y(at('Simla'))]
  assert.ok(
    india.terrain.slice(y - 8, y).some((row) => row.slice(x, x + 8).includes('9')),
  )
  // The delta can be built in.
  assert.equal(line('Calcutta', 'Dacca').error, '')
  assert.equal(line('Calcutta', 'Dacca').ferries, 0)
})

test('every good has a maker and a buyer', () => {
  const all = kindsOf(india)
  assert.equal(
    all.length,
    india.common.length + Object.keys(india.later).length,
  )
  const due = ({ id }) => india.later[id] ?? 1856
  const bought = (cargo, by) =>
    townGoods.includes(cargo) ||
    india.townBuys.includes(cargo) ||
    all.some((o) => o.buys.includes(cargo) && due(o) <= by)
  for (const kind of all) {
    if (kind.input)
      assert.ok(
        all.some((o) => o.output === kind.input && due(o) <= due(kind)),
        kind.id,
      )
    if (kind.output)
      assert.ok(bought(kind.output, Math.max(1856, due(kind))), kind.id)
  }
  for (const none of ['ranch', 'packer'])
    assert.ok(!all.some(({ id }) => id === none))
})

test('each year has its industries', () => {
  for (const first of india.starts) {
    const game = createSimulation(startingIn(india, first))
    for (const seed of [1, 2, 3]) {
      const s = game.fresh(undefined, seed)
      game.shuffleIndustries(s)
      const kinds = new Set(s.sites.map(({ kind }) => kind))
      for (const kind of india.common)
        assert.ok(kinds.has(kind), first + ' ' + kind)
      for (const [kind, due] of Object.entries(india.later))
        assert.equal(kinds.has(kind), due <= first, first + ' ' + kind)
    }
  }
})

test('jute goes from the farm to the mill, and its cloth to town', () => {
  const kind = (id) => industries.find((i) => i.id === id)
  assert.equal(kind('jutefarm').output, 'Jute')
  assert.equal(kind('jutemill').input, 'Jute')
  assert.equal(kind('jutemill').output, 'Textiles')
  assert.ok(townGoods.includes('Textiles'))
  assert.equal(payClass('Jute'), payClass('Cotton'))
  assert.equal(siteYield('Jute'), siteYield('Cotton'))

  const s = sim.fresh(1000000000, 3)
  s.competition = 'off'
  const [farm, mill, buyer] = [town('Dacca'), town('Calcutta'), town('Patna')]
  const site = (name, k) => ({ p: at(name), kind: k, paid: 0 })
  s.sites = [site('Dacca', 'jutefarm'), site('Calcutta', 'jutemill')]
  assert.ok(sim.build(s, [at('Dacca'), at('Calcutta')]))
  assert.ok(sim.build(s, [at('Calcutta'), at('Patna')]))
  const engine = catalog(1856, sim.stock)[0].id
  assert.ok(sim.dispatch(s, shuttle(farm, mill, 'Jute', 3), engine))
  assert.ok(sim.dispatch(s, shuttle(mill, buyer, 'Textiles', 3), engine))
  sim.tick(s, 4 * year)
  assert.ok(s.markets[mill].delivered.Jute > 0)
  assert.ok(s.markets[buyer].delivered.Textiles > 0)
})

test('the harbor buys what the country sends abroad', () => {
  const port = industries.find(({ id }) => id === 'juteport')
  assert.equal(port.name, 'Harbor')
  assert.equal(port.output, 'Merchandise')
  for (const cargo of ['Jute', 'Cotton', 'Tea', 'Coffee', 'Rice', 'Ore'])
    assert.ok(port.takes.includes(cargo), cargo)
  const s = sim.fresh(undefined, 5)
  sim.shuffleIndustries(s)
  const ports = s.sites.filter(({ kind }) => kind === 'juteport')
  assert.ok(ports.length >= 3)
})

test('industries keep to their own part of the country', () => {
  const ids = new Set(sim.towns.map(({ id }) => id))
  const kinds = new Set(kindsOf(india).map(({ id }) => id))
  for (const [kind, towns] of Object.entries(india.homes)) {
    assert.ok(kinds.has(kind), kind)
    for (const id of towns) assert.ok(ids.has(id), id)
  }
  for (const first of india.starts) {
    const game = createSimulation(startingIn(india, first))
    const s = game.fresh(undefined, 4)
    game.shuffleIndustries(s)
    const homes = Object.fromEntries(
      Object.entries(india.homes).map(([kind, towns]) => [
        kind,
        game.towns
          .filter((t, i) => towns.includes(t.id) && s.people[i])
          .map(({ p }) => p),
      ]),
    )
    for (const { kind, p } of s.sites)
      assert.ok(atHome({ id: kind }, p, { cols: game.cols, homes }), kind)
  }
})

test('each first year has a first line it can pay for, in rupees', () => {
  assert.deepEqual(india.starts, [1856, 1881, 1911, 1951])
  for (const first of india.starts) {
    const scenario = startingIn(india, first)
    const game = createSimulation(scenario)
    assert.equal(game.money(1500), 'Rs1,500')
    assert.equal(scenario.cash, 1000000)
    const s = game.fresh(undefined, 2)
    game.shuffleIndustries(s)
    scenario.towns.forEach(({ history }, i) =>
      assert.equal(s.people[i] > 0, history.founded <= first),
    )
    for (const { p, kind } of s.sites)
      assert.ok(!game.water(p) && !game.stranded(p), kind)
    const { from, to, cargo } = game.opening(s)
    const ends = [game.towns[from].p, game.towns[to].p]
    assert.equal(game.survey(s, ends).ferries, 0)
    assert.ok(game.build(s, ends))
    assert.ok(
      catalog(first, game.stock).some(({ id }) =>
        game.dispatch(s, shuttle(from, to, cargo), id),
      ),
    )
    game.tick(s, 60)
    assert.deepEqual(game.restore(JSON.stringify(s)), s)
  }
})

test('the towns that come later come in their years', () => {
  const s = sim.fresh(1000000000, 2)
  sim.shuffleIndustries(s)
  s.years = 1000
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  sim.tick(s, (1900 - 1856) * year)
  assert.ok(sim.settled(s, town('Lyallpur')))
  assert.ok(!sim.settled(s, town('Jamshedpur')))
  sim.tick(s, (1966 - 1900) * year)
  for (const name of ['Jamshedpur', 'Bhilai', 'Rourkela', 'Chandigarh', 'Bokaro'])
    assert.ok(sim.settled(s, town(name)), name)
  for (const { kind } of s.sites)
    assert.ok((india.later[kind] ?? 0) <= 1966, kind)
  for (const { history } of india.towns)
    assert.equal(history.sizes.length, 16)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('a short line earns, meets rivals and reloads', () => {
  const s = sim.fresh(undefined, 7)
  sim.shuffleIndustries(s)
  s.competition = 'friendly'
  const [from, to] = [town('Bombay'), town('Poona')]
  assert.ok(sim.build(s, [at('Bombay'), at('Poona')]))
  const engine = catalog(1856, sim.stock)[0].id
  assert.ok(sim.dispatch(s, shuttle(from, to, 'Passengers', 2), engine))
  const before = s.cash
  sim.tick(s, 2 * year)
  assert.ok(s.trains[0].revenue > 0)
  assert.ok(s.cash > before)
  s.shares.treasury = s.shares.total / 2
  sim.tick(s, 8 * year)
  assert.equal(s.rivals.length, 3)
  for (const { id, routes } of s.rivals) {
    assert.ok(india.companies.some((c) => c.id === id))
    for (const { edges } of routes)
      assert.ok(edges.flat().every((p) => !sim.sea(p)))
  }
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('the news is plain, and the hard years have no fun', () => {
  const news = (y, m, served = []) => oddNews('india', y, m, served)
  assert.match(news(1857, 5), /Meerut/)
  assert.match(news(1877, 11), /Famine/)
  assert.match(news(1919, 4), /unarmed/)
  assert.match(news(1947, 8), /independent/)
  assert.match(news(1912, 0), /Delhi/)
  assert.match(news(1985, 0), /Bhopal/)
  assert.match(news(2003, 0), /Metro/)
  const hard = [
    1857, 1858, 1859, 1876, 1877, 1878, 1896, 1900, 1914, 1918, 1919, 1939,
    1945, 1947, 1948, 1962, 1965, 1971, 1984,
  ]
  const fun = /monkey|peacock|rain of the year|lunch|cricket match|tea seller|mangoes|goat|clock|headlight|stationmaster/
  for (const y of hard) {
    assert.ok(solemn('india', y), String(y))
    for (let month = 0; month < 12; month++) {
      assert.ok(!fun.test(news(y, month, ['Agra'])), y + ' ' + month)
      assert.equal(visitor('india', y, month), null)
    }
  }
  assert.ok(!solemn('india', 1900 + 1) && !solemn('india', 1951))
  const told = [...Array(40).keys()].map((i) => news(1986 + 3 * i, 3, ['Agra']))
  assert.ok(told.some((line) => /monkey/.test(line)))
  assert.ok(!told.some((line) => /cow/i.test(line)))
})

test('a name brings no joke in a hard year', () => {
  const s = sim.fresh(1000000000, 1)
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  const jokes = () =>
    s.news.stories.filter(({ text }) => text.includes('Listen for')).length
  sim.nameRailroad(s, 'Cannonball')
  assert.equal(jokes(), 1)
  sim.tick(s, year)
  sim.nameRailroad(s, 'Cannonball')
  assert.equal(jokes(), 1)
})
