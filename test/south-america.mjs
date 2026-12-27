import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createSimulation, shuttle } from '../src/sim.ts'
import {
  southAmerica,
  scenarios,
  industries,
  commonKinds,
  startingIn,
} from '../src/scenarios.ts'
import { catalog } from '../src/engines.ts'
import { industryType } from '../src/growth.ts'
import { atHome } from '../src/resources.ts'
import { townGoods } from '../src/market.ts'
import { oddNews, solemn, visitor } from '../src/surprises.ts'
import { projection } from '../scripts/projection.mjs'
import { regions } from '../scripts/regions.mjs'

const sim = createSimulation(southAmerica)
const town = (name) => sim.towns.findIndex((t) => t.name === name)
const at = (name) => sim.towns[town(name)].p
const year = 12 * southAmerica.secondsPerMonth
const kindsOf = ({ later, common }) => [
  ...commonKinds({ common }),
  ...industries.filter(({ id }) => id in later),
]
const height = (name) =>
  Number(southAmerica.terrain[sim.y(at(name))][sim.x(at(name))])
// The highest square on the straight way between two towns.
const crest = (a, b) => {
  const [p, q] = [at(a), at(b)]
  return Math.max(
    ...[...Array(33).keys()].map((i) =>
      Number(
        southAmerica.terrain[
          Math.round(sim.y(p) + ((sim.y(q) - sim.y(p)) * i) / 32)
        ][Math.round(sim.x(p) + ((sim.x(q) - sim.x(p)) * i) / 32)],
      ) || 0,
    ),
  )
}

test('the map is whole, north up, with room for every town', () => {
  const { terrain } = southAmerica
  assert.equal(terrain.length, sim.rows)
  assert.ok(terrain.every((row) => /^[0-9=~]+$/.test(row)))
  assert.ok(terrain.every((row) => row.length === sim.cols))
  assert.equal(sim.towns.length, 111)
  assert.ok(sim.towns.every(({ p }) => !sim.water(p)))
  const [x, y] = [sim.x(at('Buenos Aires')), sim.y(at('Buenos Aires'))]
  assert.ok(sim.y(at('Iquique')) < y && sim.x(at('Rio de Janeiro')) > x)
})

test('the Andes and the Serra do Mar are climbs, and the pampas are not', () => {
  assert.ok(crest('Santiago', 'Mendoza') >= 8)
  // The crossing by Uspallata is lower than the peaks beside it.
  assert.ok(crest('Los Andes', 'Mendoza') <= crest('Santiago', 'Mendoza'))
  assert.ok(height('São Paulo') - height('Santos') >= 3)
  assert.ok(crest('Buenos Aires', 'Mar del Plata') <= 2)
  const game = createSimulation(startingIn(southAmerica, 1910))
  const s = game.fresh(10000000000, 1)
  const line = (a, b) =>
    game.survey(
      s,
      [a, b].map((name) => game.towns.find((t) => t.name === name).p),
    )
  const over = line('Los Andes', 'Mendoza')
  const flat = line('Buenos Aires', 'La Plata')
  assert.equal(over.error, '')
  // Most of the crossing is in the mountains, where track is dear.
  assert.ok(over.grades > over.edges.length / 2)
  assert.equal(flat.grades, 0)
  assert.ok(line('Santos', 'São Paulo').steepest >= 1.5)
})

test('every good has a maker and a buyer', () => {
  const all = kindsOf(southAmerica)
  assert.equal(
    all.length,
    southAmerica.common.length + Object.keys(southAmerica.later).length,
  )
  const due = ({ id }) => southAmerica.later[id] ?? 1870
  for (const kind of all) {
    if (kind.input)
      assert.ok(
        all.some((o) => o.output === kind.input && due(o) <= due(kind)),
        kind.id,
      )
    if (kind.output)
      assert.ok(
        [...townGoods, ...southAmerica.townBuys].includes(kind.output) ||
          all.some(({ buys }) => buys.includes(kind.output)),
        kind.output,
      )
  }
  // Coffee has buyers from the first year.
  assert.ok(southAmerica.townBuys.includes('Coffee'))
  assert.ok(scenarios.includes(southAmerica))
})

test('industries keep to their own part of the country', () => {
  const ids = new Set(southAmerica.towns.map(({ id }) => id))
  const kinds = new Set(kindsOf(southAmerica).map(({ id }) => id))
  for (const [kind, towns] of Object.entries(southAmerica.homes)) {
    assert.ok(kinds.has(kind), kind)
    for (const id of towns) assert.ok(ids.has(id), id)
  }
  for (const first of southAmerica.starts) {
    const game = createSimulation(startingIn(southAmerica, first))
    const s = game.fresh(undefined, 4)
    game.shuffleIndustries(s)
    const homes = Object.fromEntries(
      Object.entries(southAmerica.homes).map(([kind, towns]) => [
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

test('each first year has its trades and a first line it can pay for', () => {
  assert.deepEqual(southAmerica.starts, [1870, 1890, 1910, 1950])
  for (const first of southAmerica.starts) {
    const scenario = startingIn(southAmerica, first)
    const game = createSimulation(scenario)
    assert.equal(game.money(1500), '$1,500')
    for (const seed of [1, 2, 3, 4, 5]) {
      const s = game.fresh(undefined, seed)
      game.shuffleIndustries(s)
      const kinds = new Set(s.sites.map(({ kind }) => kind))
      for (const kind of southAmerica.common)
        assert.ok(kinds.has(kind), first + ' ' + kind)
      for (const [kind, due] of Object.entries(southAmerica.later))
        assert.equal(kinds.has(kind), due <= first, first + ' ' + kind)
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
  }
})

test('nitrates and coffee are fewer long after their great days', () => {
  const count = (first, kind) => {
    const game = createSimulation(startingIn(southAmerica, first))
    const s = game.fresh(undefined, 2)
    game.shuffleIndustries(s)
    return s.sites.filter((site) => site.kind === kind).length
  }
  for (const kind of ['nitratepit', 'coffeeestate']) {
    assert.ok(count(1950, kind) >= 1, kind)
    assert.ok(count(1950, kind) < count(1910, kind) / 2, kind)
  }
})

test('the towns that come later come in their years', () => {
  const s = sim.fresh(1000000000, 2)
  sim.shuffleIndustries(s)
  s.years = 1000
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  sim.tick(s, (1880 - 1870) * year)
  assert.ok(!sim.settled(s, town('Londrina')))
  assert.ok(!sim.settled(s, town('Volta Redonda')))
  sim.tick(s, (1950 - 1880) * year)
  assert.ok(sim.settled(s, town('Londrina')))
  assert.ok(sim.settled(s, town('Volta Redonda')))
  for (const { kind } of s.sites)
    assert.ok((southAmerica.later[kind] ?? 0) <= 1950, kind)
  for (const { history } of southAmerica.towns)
    assert.equal(history.sizes.length, 15)
})

test('the town table matches the map, and uses no unlicensed counts', () => {
  const csv = readFileSync(
    new URL('../docs/data/south-america-cities.csv', import.meta.url),
    'utf8',
  )
  assert.ok(!/populstat/i.test(csv))
  const names = new Set(
    csv
      .split('\n')
      .slice(1)
      .filter(Boolean)
      .map((line) => line.split(',')[0]),
  )
  assert.deepEqual(
    [...names].sort(),
    southAmerica.towns.map(({ name }) => name).sort(),
  )
})

test('a short line earns, meets rivals and reloads', () => {
  const s = sim.fresh(undefined, 7)
  sim.shuffleIndustries(s)
  s.competition = 'friendly'
  const [a, b] = [town('Buenos Aires'), town('La Plata')]
  const [from, to] = [town('Santiago'), town('Valparaíso')]
  assert.ok(a >= 0 && b >= 0)
  assert.ok(sim.build(s, [at('Santiago'), at('Valparaíso')]))
  const engine = catalog(1870, sim.stock)[0].id
  assert.ok(sim.dispatch(s, shuttle(from, to, 'Passengers', 2), engine))
  const before = s.cash
  sim.tick(s, 2 * year)
  assert.ok(s.trains[0].revenue > 0)
  assert.ok(s.cash > before)
  s.shares.treasury = s.shares.total / 2
  sim.tick(s, 8 * year)
  assert.equal(s.rivals.length, 3)
  for (const { id, routes } of s.rivals) {
    assert.ok(southAmerica.companies.some((c) => c.id === id))
    for (const { edges } of routes)
      assert.ok(edges.flat().every((p) => !sim.sea(p)))
  }
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('the news is plain, and the hard years have no fun', () => {
  const news = (y, m, served = []) =>
    oddNews('south-america', y, m, served).toLowerCase()
  assert.match(news(1888, 5), /slavery/)
  assert.match(news(1907, 11), /soldiers have killed/)
  assert.match(news(1976, 3), /disappearing/)
  assert.ok(!/conquest of|pacification/.test(JSON.stringify([news(1879, 2)])))
  for (const y of [1870, 1879, 1884, 1907, 1919, 1932, 1935, 1973, 1976]) {
    assert.ok(solemn('south-america', y), String(y))
    for (let month = 0; month < 12; month++) {
      assert.ok(!/rhea|capybara|parrot/.test(news(y, month, ['Azul'])))
      assert.equal(visitor('south-america', y, month), null)
    }
  }
  assert.ok(!solemn('south-america', 1900) && !solemn('south-america', 1950))
  const tales = [...Array(40).keys()].map((i) => news(1941 + 3 * i, 3, ['Azul']))
  assert.ok(tales.some((line) => /rhea/.test(line)))
})
