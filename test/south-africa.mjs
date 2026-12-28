import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim.ts'
import {
  southAfrica,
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

// Most of these begin where its history does, before the gold.
const early = startingIn(southAfrica, 1870)
const sim = createSimulation(early)
const town = (name) => sim.towns.findIndex((t) => t.name === name)
const at = (name) => sim.towns[town(name)].p
const year = 12 * southAfrica.secondsPerMonth
const own = ['Diamonds']
const kindsOf = ({ later, common }) => [
  ...commonKinds({ common }),
  ...industries.filter(({ id }) => id in later),
]

test('every projection can be undone, north and south of the equator', () => {
  for (const [id, region] of Object.entries(regions)) {
    const { toSquare, toDegrees } = projection(region, 256, 192)
    for (let x = 0; x <= 256; x += 32)
      for (let y = 0; y <= 192; y += 32) {
        const [i, j] = toSquare(toDegrees(x, y))
        assert.ok(Math.hypot(i - x, j - y) < 1e-6, id + ' ' + x + ' ' + y)
      }
    const [i, j] = toSquare(region.center)
    assert.ok(Math.hypot(i - 128, j - 96) < 1e-6, id)
  }
  // North is up and east is on the right.
  const { toSquare, toDegrees } = projection(regions['south-africa'], 256, 192)
  const [x, y] = toSquare([24.7, -28.6])
  assert.ok(toSquare([24.7, -27.6])[1] < y - 10)
  assert.ok(toSquare([25.7, -28.6])[0] > x + 10)
  const [lon, lat] = toDegrees(...toSquare([31.05, -29.883]))
  assert.ok(Math.abs(lon - 31.05) < 1e-9 && Math.abs(lat + 29.883) < 1e-9)
})

test('the terrain fills the map and every city can be reached by land', () => {
  const { terrain } = southAfrica
  assert.equal(terrain.length, sim.rows)
  assert.ok(terrain.every((row) => /^[0-9=~]+$/.test(row)))
  assert.ok(terrain.every((row) => row.length === sim.cols))
  // Open sea lies south of the land along the whole edge.
  assert.match(terrain.at(-1), /^~+$/)
  assert.equal(sim.towns.length, 117)
  const seen = new Set([at('Cape Town')])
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
  // The neighbors have their towns, and most of them from the start.
  for (const name of ['Maseru', 'Lourenço Marques', 'Windhoek', 'Molepolole'])
    assert.ok(sim.towns[town(name)].demand > 0, name)
})

test('the way inland from Durban is a climb, and the high plains are easy', () => {
  const s = sim.fresh(100000000)
  const line = (a, b) => {
    const quote = sim.survey(s, [at(a), at(b)])
    assert.equal(quote.error, '', a)
    return quote
  }
  const climbs = [
    line('Pietermaritzburg', 'Estcourt'),
    line('Paarl', 'Worcester'),
  ]
  for (const [a, b] of [
    ['Beaufort West', 'Colesberg'],
    ['Colesberg', 'Bloemfontein'],
    ['Bloemfontein', 'Kroonstad'],
    ['Potchefstroom', 'Pretoria'],
  ]) {
    const plain = line(a, b)
    for (const climb of climbs)
      assert.ok(climb.steepest > plain.steepest, a)
  }
  assert.ok(sim.hills(sim.cell(181, 104)), 'the Drakensberg are mountains')
})

test('every good has a maker and a buyer, and no other map has the new ones', () => {
  const all = kindsOf(southAfrica)
  assert.equal(
    all.length,
    southAfrica.common.length + Object.keys(southAfrica.later).length,
  )
  for (const { output, input } of all) {
    if (input)
      assert.ok(
        all.some((other) => other.output === input),
        input,
      )
    if (output)
      assert.ok(
        [...townGoods, ...southAfrica.townBuys].includes(output) ||
          all.some(({ buys }) => buys.includes(output)),
        output,
      )
  }
  assert.ok(!all.some(({ id }) => id === 'well'))
  // A works never arrives before what it needs.
  const due = ({ id }) => southAfrica.later[id] ?? 1870
  for (const kind of all)
    if (kind.input)
      assert.ok(
        all.some((o) => o.output === kind.input && due(o) <= due(kind)),
        kind.id,
      )
  for (const scenario of scenarios)
    if (scenario !== southAfrica)
      for (const { output } of kindsOf(scenario))
        assert.ok(!own.includes(output), scenario.id)
})

test('industries keep to their own part of the country', () => {
  const ids = new Set(southAfrica.towns.map(({ id }) => id))
  const kinds = new Set(kindsOf(southAfrica).map(({ id }) => id))
  for (const [kind, towns] of Object.entries(southAfrica.homes)) {
    assert.ok(kinds.has(kind), kind)
    for (const id of towns) assert.ok(ids.has(id), id)
  }
  for (const first of southAfrica.starts) {
    const game = createSimulation(startingIn(southAfrica, first))
    const s = game.fresh(undefined, 4)
    game.shuffleIndustries(s)
    const homes = Object.fromEntries(
      Object.entries(southAfrica.homes).map(([kind, towns]) => [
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

test('each first year has its cities, trades and a first line it can pay for', () => {
  assert.deepEqual(southAfrica.starts, [1870, 1886, 1925, 1975])
  // It opens with the gold rush.
  assert.equal(southAfrica.year, 1886)
  for (const first of southAfrica.starts) {
    const scenario = startingIn(southAfrica, first)
    const game = createSimulation(scenario)
    assert.equal(game.money(1500), first < 1961 ? '£1,500' : 'R1,500')
    for (const seed of [1, 2, 3, 4, 5]) {
      const s = game.fresh(undefined, seed)
      game.shuffleIndustries(s)
      assert.equal(game.year(s), first)
      const kinds = new Set(s.sites.map(({ kind }) => kind))
      for (const kind of southAfrica.common) assert.ok(kinds.has(kind), kind)
      for (const [kind, due] of Object.entries(southAfrica.later))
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

test('gold founds Johannesburg, which passes every other city', () => {
  const s = sim.fresh(1000000000, 2)
  sim.shuffleIndustries(s)
  s.years = 1000
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  const has = (id) => s.sites.some(({ kind }) => kind === id)
  sim.tick(s, (1885 - 1870) * year + 1)
  assert.ok(!sim.settled(s, town('Johannesburg')) && !has('goldmine'))
  assert.ok(sim.settled(s, town('Kimberley')))
  sim.tick(s, year)
  assert.ok(sim.settled(s, town('Johannesburg')) && has('goldmine'))
  const mines = s.sites.filter(({ kind }) => kind === 'goldmine')
  assert.ok(mines.some(({ p }) => sim.distance(p, at('Johannesburg')) < 15))
  // Later industries arrive in their years, and all of them do.
  for (const y of [1900, 1930, 1950, 1975]) {
    sim.tick(s, (y - sim.year(s)) * year)
    for (const { kind } of s.sites)
      assert.ok((southAfrica.later[kind] ?? 0) <= y, kind)
  }
  for (const id of Object.keys(southAfrica.later)) assert.ok(has(id), id)
  // Sizes run to 2020, so a game from 1975 follows them to its end.
  const sizes = (name) => southAfrica.towns[town(name)].history.sizes
  for (const { history } of southAfrica.towns)
    assert.equal(history.sizes.length, 16)
  for (let i = 5; i < 16; i++)
    assert.ok(
      southAfrica.towns.every(
        ({ name }) => sizes('Johannesburg')[i] >= sizes(name)[i],
      ),
    )
  assert.ok(sizes('Johannesburg')[14] > sizes('Johannesburg')[11])
})

test('a mine at Kimberley sells diamonds only to a harbor until they are cut', () => {
  const buyers = kindsOf(southAfrica).filter(({ buys }) =>
    buys.includes('Diamonds'),
  )
  assert.deepEqual(buyers.map(({ id }) => id).sort(), [
    'cutter',
    'exportharbor',
  ])
  assert.ok(industryType('exportharbor').takes.includes('Metal'))
})

test('Cape Town to Paarl earns pounds, meets rivals and reloads', () => {
  const s = sim.fresh(20000000, 7)
  sim.shuffleIndustries(s)
  s.competition = 'friendly'
  const [a, b] = [town('Cape Town'), town('Paarl')]
  assert.ok(sim.build(s, [at('Cape Town'), at('Paarl')]))
  const engine = catalog(1870, sim.stock)[0].id
  assert.ok(sim.dispatch(s, shuttle(a, b, 'Passengers', 2), engine))
  // One train between two towns earns, but need not make a living.
  sim.tick(s, 2 * year)
  assert.ok(s.trains[0].revenue > 0)
  s.shares.treasury = s.shares.total / 2
  // No line between two towns pays for its upkeep at first, so rivals wait.
  for (let n = 0; n < 40 && !s.rivals.length; n++) sim.tick(s, year)
  assert.ok(s.rivals.length)
  for (const { id, routes } of s.rivals) {
    assert.ok(southAfrica.companies.some((c) => c.id === id))
    for (const { edges } of routes)
      assert.ok(edges.flat().every((p) => !sim.sea(p)))
  }
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('the news is plain, and the quiet years have no fun', () => {
  const news = (y, m, served = []) =>
    oddNews('south-africa', y, m, served).toLowerCase()
  assert.match(news(1886, 9), /gold/)
  assert.match(news(1948, 5), /apartheid/)
  assert.match(news(1994, 4), /every race/)
  for (const [from, start, to, end] of [
    [1899, 10, 1902, 5],
    [1914, 8, 1918, 11],
    [1939, 9, 1945, 5],
  ]) {
    assert.match(news(from, start), /war/)
    assert.match(news(to, end), /war .*is over/)
    let lines = 0
    for (let y = from; y <= to; y++) {
      assert.ok(solemn('south-africa', y))
      for (let month = 0; month < 12; month++) {
        // The first January may still bring last December's news.
        if ((y > from || month) && news(y, month, ['Paarl'])) lines++
        assert.equal(visitor('south-africa', y, month), null)
      }
    }
    assert.equal(lines, 2)
  }
  for (const y of [1960, 1976]) {
    assert.ok(solemn('south-africa', y))
    for (let month = 0; month < 12; month++)
      assert.ok(!/paarl/.test(news(y, month, ['Paarl'])))
  }
  assert.ok(!solemn('south-africa', 1886) && !solemn('south-africa', 1994))
  assert.match(news(1887, 3, ['Paarl']), /paarl/)
})
