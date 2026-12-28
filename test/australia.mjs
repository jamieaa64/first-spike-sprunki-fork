import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createSimulation, shuttle } from '../src/sim.ts'
import {
  australia,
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

const sim = createSimulation(australia)
const town = (name) => sim.towns.findIndex((t) => t.name === name)
const at = (name) => sim.towns[town(name)].p
const year = 12 * australia.secondsPerMonth
const kindsOf = ({ later, common }) => [
  ...commonKinds({ common }),
  ...industries.filter(({ id }) => id in later),
]
const tasmania = [
  'Hobart',
  'Launceston',
  'Devonport',
  'Burnie',
  'Queenstown',
  'Zeehan',
  'Campbell Town',
  'Scottsdale',
  'Smithton',
  'New Norfolk',
]
// Every square that can be walked to from a town without crossing the sea.
const walk = (name) => {
  const seen = new Set([at(name)])
  for (const p of seen)
    for (const dx of [-1, 0, 1])
      for (const dy of [-1, 0, 1]) {
        const [col, row] = [sim.x(p) + dx, sim.y(p) + dy]
        if (col < 0 || row < 0 || col >= sim.cols || row >= sim.rows) continue
        if (!sim.sea(sim.cell(col, row))) seen.add(sim.cell(col, row))
      }
  return seen
}
const square = (lon, lat) =>
  projection(regions.australia, 256, 192).toSquare([lon, lat]).map(Math.floor)

test('the mainland and Tasmania each hang together, with sea between', () => {
  const { terrain } = australia
  assert.equal(terrain.length, sim.rows)
  assert.ok(terrain.every((row) => /^[0-9=~]+$/.test(row)))
  assert.ok(terrain.every((row) => row.length === sim.cols))
  assert.equal(sim.towns.length, 126)
  const [main, island] = [walk('Sydney'), walk('Hobart')]
  assert.ok(!main.has(at('Hobart')))
  for (const { name, p } of sim.towns)
    assert.ok((tasmania.includes(name) ? island : main).has(p), name)
})

test('north is up and to the right, and the salt lakes are dry land', () => {
  const { toSquare } = projection(regions.australia, 256, 192)
  const [x, y] = toSquare([149.3, -34.55])
  const north = toSquare([149.3, -33.55])
  assert.ok(north[0] > x + 5 && north[1] < y - 10)
  // Lake Torrens, north of Port Augusta.
  const [i, j] = square(137.75, -31.6)
  assert.ok(i >= 0 && j >= 0 && i < 256 && j < 192)
  assert.notEqual(australia.terrain[j][i], '~')
})

test('the Blue Mountains and the Main Range are climbs, the Riverina is not', () => {
  // A later year, when the towns of the plain are there.
  const game = createSimulation(startingIn(australia, 1925))
  const s = game.fresh(1000000000)
  const line = (a, b) => {
    const ends = [a, b].map((name) => game.towns.find((t) => t.name === name).p)
    const quote = game.survey(s, ends)
    assert.equal(quote.error, '', a)
    return quote
  }
  const plain = line('Hay', 'Deniliquin')
  for (const [a, b] of [
    ['Sydney', 'Bathurst'],
    ['Ipswich', 'Toowoomba'],
  ])
    assert.ok(line(a, b).steepest > plain.steepest + 1, a)
})

test('every good has a maker and a buyer', () => {
  const all = kindsOf(australia)
  assert.equal(
    all.length,
    australia.common.length + Object.keys(australia.later).length,
  )
  for (const { output, input } of all) {
    if (input)
      assert.ok(
        all.some((other) => other.output === input),
        input,
      )
    if (output)
      assert.ok(
        [...townGoods, ...australia.townBuys].includes(output) ||
          all.some(({ buys }) => buys.includes(output)),
        output,
      )
  }
  assert.ok(!all.some(({ id }) => id === 'well' || id === 'oremine'))
  assert.ok(!all.some(({ buys }) => buys.includes('Diamonds')))
  const due = ({ id }) => australia.later[id] ?? 1855
  for (const kind of all)
    if (kind.input)
      assert.ok(
        all.some((o) => o.output === kind.input && due(o) <= due(kind)),
        kind.id,
      )
  assert.ok(scenarios.includes(australia))
})

test('industries keep to their own part of the country', () => {
  const ids = new Set(australia.towns.map(({ id }) => id))
  const kinds = new Set(kindsOf(australia).map(({ id }) => id))
  for (const [kind, towns] of Object.entries(australia.homes)) {
    assert.ok(kinds.has(kind), kind)
    for (const id of towns) assert.ok(ids.has(id), id)
  }
  for (const first of australia.starts) {
    const game = createSimulation(startingIn(australia, first))
    const s = game.fresh(undefined, 4)
    game.shuffleIndustries(s)
    const homes = Object.fromEntries(
      Object.entries(australia.homes).map(([kind, towns]) => [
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

test('each first year has its towns, trades and a first line it can pay for', () => {
  assert.deepEqual(australia.starts, [1855, 1885, 1925, 1955])
  for (const first of australia.starts) {
    const scenario = startingIn(australia, first)
    const game = createSimulation(scenario)
    assert.equal(game.money(1500), '£1,500')
    for (const seed of [1, 2, 3, 4, 5]) {
      const s = game.fresh(undefined, seed)
      game.shuffleIndustries(s)
      assert.equal(game.year(s), first)
      const kinds = new Set(s.sites.map(({ kind }) => kind))
      // A fading trade may have few left, or none, by a late start.
      for (const kind of australia.common)
        if (!(australia.fades[kind] < first)) assert.ok(kinds.has(kind), kind)
      for (const [kind, due] of Object.entries(australia.later))
        if (!(australia.fades[kind] < first))
          assert.equal(kinds.has(kind), due <= first, first + ' ' + kind)
      scenario.towns.forEach(({ history }, i) =>
        assert.equal(s.people[i] > 0, history.founded <= first),
      )
      for (const { p, kind } of s.sites) {
        assert.ok(!game.water(p) && !game.stranded(p), kind)
        if (industryType(kind).land === 'coast')
          assert.ok(
            [...Array(25).keys()].some((i) =>
              game.sea(
                game.cell(
                  game.x(p) + (i % 5) - 2,
                  game.y(p) + Math.floor(i / 5) - 2,
                ),
              ),
            ),
            kind,
          )
      }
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

test('gold is plentiful at first and scarce long after', () => {
  const mines = (first) => {
    const game = createSimulation(startingIn(australia, first))
    const s = game.fresh(undefined, 2)
    game.shuffleIndustries(s)
    return s.sites.filter(({ kind }) => kind === 'goldmine').length
  }
  assert.ok(mines(1855) > 5)
  assert.ok(mines(1955) >= 1 && mines(1955) < mines(1855) / 3)
})

test('the towns that come later come in their years', () => {
  const s = sim.fresh(1000000000, 2)
  sim.shuffleIndustries(s)
  s.years = 1000
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  sim.tick(s, (1880 - 1855) * year)
  assert.ok(!sim.settled(s, town('Broken Hill')))
  assert.ok(!sim.settled(s, town('Canberra')))
  sim.tick(s, (1930 - 1880) * year)
  assert.ok(sim.settled(s, town('Broken Hill')))
  assert.ok(sim.settled(s, town('Canberra')))
  for (const { kind } of s.sites)
    assert.ok((australia.later[kind] ?? 0) <= 1930, kind)
  for (const { history } of australia.towns)
    assert.equal(history.sizes.length, 16)
})

test('the town table matches the map, and uses no unlicensed counts', () => {
  const csv = readFileSync(
    new URL('../docs/data/australia-cities.csv', import.meta.url),
    'utf8',
  )
  assert.ok(!/populstat|compiled/i.test(csv))
  const names = new Set(
    csv
      .split('\n')
      .slice(1)
      .filter(Boolean)
      .map((line) => line.split(',')[0]),
  )
  assert.deepEqual(
    [...names].sort(),
    australia.towns.map(({ name }) => name).sort(),
  )
})

test('a short line earns pounds, meets rivals and reloads', () => {
  // Rivals never come in about half of the games with friendly ones. They do here.
  const s = sim.fresh(undefined, 1)
  sim.shuffleIndustries(s)
  s.competition = 'friendly'
  const [a, b] = [town('Melbourne'), town('Geelong')]
  assert.ok(sim.build(s, [at('Melbourne'), at('Geelong')]))
  const engine = catalog(1855, sim.stock)[0].id
  assert.ok(sim.dispatch(s, shuttle(a, b, 'Passengers', 2), engine))
  sim.tick(s, 2 * year)
  assert.ok(s.trains[0].revenue > 0)
  s.shares.treasury = s.shares.total / 2
  // No line between two towns pays for its upkeep at first, so rivals wait.
  for (let n = 0; n < 40 && !s.rivals.length; n++) sim.tick(s, year)
  assert.ok(s.rivals.length)
  for (const { id, routes } of s.rivals) {
    assert.ok(australia.companies.some((c) => c.id === id))
    for (const { edges } of routes)
      assert.ok(edges.flat().every((p) => !sim.sea(p)))
  }
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('the news is plain, and the war years have no fun', () => {
  const news = (y, m, served = []) =>
    oddNews('australia', y, m, served).toLowerCase()
  assert.match(news(1901, 1), /commonwealth/)
  assert.match(news(1938, 1), /day of mourning/)
  assert.match(news(1966, 2), /dollars/)
  assert.match(news(2008, 2), /stolen generations/)
  for (const [from, start, to, end] of [
    [1914, 8, 1918, 11],
    [1939, 9, 1945, 8],
  ]) {
    assert.match(news(from, start), /war/)
    assert.match(news(to, end), /war is over/)
    for (let y = from; y <= to; y++) {
      assert.ok(solemn('australia', y))
      for (let month = 0; month < 12; month++) {
        assert.ok(
          !/geelong\.|drop bear|platypus|kangaroo/.test(
            news(y, month, ['Geelong']).replace(
              'cars are now built at geelong.',
              '',
            ),
          ),
        )
        assert.equal(visitor('australia', y, month), null)
      }
    }
  }
  assert.ok(!solemn('australia', 1900) && !solemn('australia', 1925))
  const tales = [...Array(40).keys()].map((i) => news(1947 + 3 * i, 3, ['Hay']))
  assert.ok(tales.some((line) => /drop bear/.test(line)))
})
