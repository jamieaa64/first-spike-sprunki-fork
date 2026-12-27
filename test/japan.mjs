import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim.ts'
import {
  japan,
  europe,
  england,
  eastern,
  western,
  valley,
  bend,
  territory,
  industries,
  commonKinds,
  startingIn,
} from '../src/scenarios.ts'
import { catalog } from '../src/engines.ts'
import { townGoods } from '../src/market.ts'
import { oddNews, solemn, visitor } from '../src/surprises.ts'

const sim = createSimulation(japan)
const town = (name) => sim.towns.findIndex((t) => t.name === name)
const at = (name) => sim.towns[town(name)].p
const year = 12 * japan.secondsPerMonth
const own = ['Rice', 'Sake', 'Cocoons', 'Silk', 'Tea', 'Fish']
const kindsOf = ({ later, common }) => [
  ...commonKinds({ common }),
  ...industries.filter(({ id }) => id in later),
]
// The land that can be reached from a square without a ferry. Track also runs
// corner to corner, so corners count.
function island(p) {
  const seen = new Set([p])
  for (const q of seen)
    for (const dx of [-1, 0, 1])
      for (const dy of [-1, 0, 1]) {
        const [col, row] = [sim.x(q) + dx, sim.y(q) + dy]
        if (col < 0 || row < 0 || col >= sim.cols || row >= sim.rows) continue
        if (!sim.sea(sim.cell(col, row))) seen.add(sim.cell(col, row))
      }
  return seen
}
const islands = {
  Honshu: island(at('Tokyo')),
  Hokkaido: island(at('Sapporo')),
  Kyushu: island(at('Fukuoka')),
  Shikoku: island(at('Takamatsu')),
}

test('the terrain fills the map', () => {
  assert.equal(japan.terrain.length, sim.rows)
  assert.ok(japan.terrain.every((row) => /^[0-9=~]+$/.test(row)))
  assert.ok(japan.terrain.every((row) => row.length === sim.cols))
  // The coast is all there: no large island runs off the edge.
  for (const land of Object.values(islands))
    for (const p of land) {
      assert.ok(sim.x(p) > 0 && sim.x(p) < sim.cols - 1)
      assert.ok(sim.y(p) > 0 && sim.y(p) < sim.rows - 1)
    }
})

test('the four main islands lie apart, and every city stands on one', () => {
  const lands = Object.values(islands)
  lands.forEach((land, i) =>
    lands.forEach((other, j) => {
      if (i !== j) for (const p of land) assert.ok(!other.has(p))
    }),
  )
  assert.equal(sim.towns.length, 109)
  const count = (land) => sim.towns.filter(({ p }) => land.has(p)).length
  assert.deepEqual(lands.map(count), [73, 13, 17, 6])
  // In order of size, as in life.
  const { Honshu, Hokkaido, Kyushu, Shikoku } = islands
  assert.ok(Honshu.size > Hokkaido.size)
  assert.ok(Hokkaido.size > Kyushu.size && Kyushu.size > Shikoku.size)
  // Nothing else is large enough to be mistaken for playable land.
  const land = [...Array(sim.cols * sim.rows).keys()].filter((p) => !sim.sea(p))
  const rest = land.filter((p) => !lands.some((l) => l.has(p)))
  assert.ok(rest.length < 100)
})

test('a ferry can cross each strait, and nothing crosses without one', () => {
  for (const [from, to] of [
    ['Aomori', 'Hakodate'],
    ['Shimonoseki', 'Kokura'],
    ['Okayama', 'Takamatsu'],
  ]) {
    const s = sim.fresh(100000000)
    s.competition = 'off'
    const ends = [at(from), at(to)]
    const quote = sim.survey(s, ends)
    assert.equal(quote.error, '')
    assert.ok(quote.ferries > 0, from)
    assert.ok(sim.build(s, ends), from)
    const boats = s.track.filter(([, , , , works]) => works === 'ferry')
    assert.equal(boats.length, quote.ferries)
    assert.ok(boats.every(([a, b]) => sim.sea(a) || sim.sea(b)))
    const engine = catalog(1872, sim.stock)[0].id
    assert.ok(
      sim.dispatch(s, shuttle(town(from), town(to), 'Passengers'), engine),
    )
    sim.tick(s, year)
    assert.ok(s.trains[0].trips > 0, from)
    assert.deepEqual(
      sim.restore(JSON.stringify(s)),
      JSON.parse(JSON.stringify(s)),
    )
  }
})

test('the coast is easier than the mountains', () => {
  const s = sim.fresh(100000000)
  const line = (a, b) => sim.survey(s, [at(a), at(b)])
  const coast = line('Shizuoka', 'Hamamatsu')
  const inland = line('Toyama', 'Matsumoto')
  assert.equal(coast.error + inland.error, '')
  assert.ok(coast.steepest < inland.steepest)
  // The high Alps lie between Takayama and Matsumoto.
  const [a, b] = [at('Takayama'), at('Matsumoto')]
  const between = [...islands.Honshu].filter(
    (p) =>
      sim.x(p) > sim.x(a) &&
      sim.x(p) < sim.x(b) &&
      Math.abs(sim.y(p) - sim.y(a)) < 6,
  )
  assert.ok(between.filter(sim.hills).length > between.length / 2)
})

test('every good of Japan has a maker and a buyer', () => {
  const all = kindsOf(japan)
  for (const { output, input } of all) {
    if (input)
      assert.ok(
        all.some((other) => other.output === input),
        input,
      )
    if (output)
      assert.ok(
        [...townGoods, ...japan.townBuys].includes(output) ||
          all.some(({ buys }) => buys.includes(output)),
        output,
      )
  }
  assert.ok(!all.some(({ output }) => output === 'Armaments'))
  // From cocoons to cloth with what is there at the start.
  const first = commonKinds(japan)
  const makes = (input, output) =>
    first.some((kind) => kind.input === input && kind.output === output)
  assert.ok(makes('Cocoons', 'Silk') && makes('Silk', 'Textiles'))
  assert.ok(makes('Rice', 'Sake') && makes('Cotton', 'Textiles'))
})

test('the other maps neither make nor buy the goods of Japan', () => {
  for (const scenario of [
    eastern,
    western,
    england,
    europe,
    valley,
    bend,
    territory,
  ]) {
    for (const { output } of kindsOf(scenario)) assert.ok(!own.includes(output))
    const other = createSimulation(scenario)
    const s = other.fresh(undefined, 1)
    other.shuffleIndustries(s)
    for (const { buys, outputs } of other.areasOf(s))
      assert.ok(![...buys, ...outputs].some((c) => own.includes(c)))
  }
})

test('each first year has its cities, trades and a first line it can pay for', () => {
  assert.deepEqual(japan.starts, [1872, 1910, 1930, 1955])
  for (const first of japan.starts) {
    const scenario = startingIn(japan, first)
    const game = createSimulation(scenario)
    for (const seed of [1, 2, 3, 4, 5]) {
      const s = game.fresh(undefined, seed)
      game.shuffleIndustries(s)
      assert.equal(game.year(s), first)
      const kinds = new Set(s.sites.map(({ kind }) => kind))
      for (const kind of japan.common) assert.ok(kinds.has(kind), kind)
      for (const [kind, due] of Object.entries(japan.later))
        assert.equal(kinds.has(kind), due <= first, first + ' ' + kind)
      scenario.towns.forEach(({ history }, i) =>
        assert.equal(s.people[i] > 0, history.founded <= first),
      )
      // Industries stand on the main islands, where track can reach them.
      for (const { p, kind } of s.sites) {
        assert.ok(
          Object.values(islands).some((land) => land.has(p)),
          kind,
        )
        assert.ok(!game.water(p) && !game.stranded(p), kind)
        if (['treatyport', 'fishery', 'shipyard', 'oilport'].includes(kind))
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

test('cities keep growing to the end of the century', () => {
  const sizes = (name) => japan.towns[town(name)].history.sizes
  for (const { history } of japan.towns) assert.equal(history.sizes.length, 14)
  // Sapporo passes Hakodate, and Tokyo is the largest throughout.
  assert.ok(sizes('Sapporo')[0] < sizes('Hakodate')[0])
  assert.ok(sizes('Sapporo')[9] > sizes('Hakodate')[9])
  for (let i = 0; i < 14; i++)
    assert.ok(
      japan.towns.every(({ name }) => sizes('Tokyo')[i] >= sizes(name)[i]),
    )
  assert.ok(sizes('Sapporo')[13] > sizes('Sapporo')[8])
})

test('later industries arrive in their years', () => {
  const s = sim.fresh(1000000000, 2)
  sim.shuffleIndustries(s)
  s.years = 1000
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  const kinds = () => new Set(s.sites.map(({ kind }) => kind))
  assert.equal(kinds().size, japan.common.length)
  for (const y of [1885, 1905, 1920, 1965]) {
    sim.tick(s, (y - sim.year(s)) * year)
    for (const id of kinds()) assert.ok((japan.later[id] ?? 0) <= y, id)
  }
  for (const id of Object.keys(japan.later)) assert.ok(kinds().has(id), id)
})

test('Tokyo to Yokohama earns money in yen, meets rivals and reloads', () => {
  const s = sim.fresh(undefined, 7)
  sim.shuffleIndustries(s)
  s.competition = 'friendly'
  const [a, b] = [town('Tokyo'), town('Yokohama')]
  assert.ok(sim.build(s, [at('Tokyo'), at('Yokohama')]))
  const engine = catalog(1872, sim.stock)[0].id
  assert.ok(sim.dispatch(s, shuttle(a, b, 'Passengers', 2), engine))
  assert.equal(sim.money(1500), '¥1,500')
  const before = s.cash
  sim.tick(s, 2 * year)
  assert.ok(s.trains[0].revenue > 0)
  assert.ok(s.cash > before)
  s.shares.treasury = s.shares.total / 2
  sim.tick(s, 8 * year)
  assert.equal(s.rivals.length, 3)
  assert.ok(
    s.rivals.every(({ id }) => japan.companies.some((c) => c.id === id)),
  )
  // Rivals keep to dry land.
  for (const { routes } of s.rivals)
    for (const { edges } of routes)
      assert.ok(edges.flat().every((p) => !sim.sea(p)))
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('the news is Japanese, and there is no fun in the war years', () => {
  assert.match(oddNews('japan', 1872, 10, []), /Yokohama/)
  assert.match(oddNews('japan', 1964, 10, []), /Osaka/)
  assert.match(oddNews('japan', 1902, 3, ['Kyoto']), /Kyoto/)
  for (let y = 1937; y <= 1945; y++) {
    assert.ok(solemn('japan', y))
    for (let month = 0; month < 12; month++) {
      assert.ok(!/Kyoto/.test(oddNews('japan', y, month, ['Kyoto'])))
      assert.equal(visitor('japan', y, month), null)
    }
  }
  assert.ok(solemn('japan', 1954))
  assert.ok(!japan.starts.some((y) => y >= 1937 && y <= 1950))
})

test('silk fades after 1930, but never quite dies', () => {
  const silk = ['mulberry', 'silkmill', 'weaver']
  const count = (s) =>
    silk.map((kind) => s.sites.filter((site) => site.kind === kind).length)
  const sum = (list) => list.reduce((a, b) => a + b, 0)
  const start = (first, seed) => {
    const world = createSimulation(startingIn(japan, first))
    const s = world.fresh(undefined, seed)
    world.shuffleIndustries(s)
    s.competition = 'off'
    s.shares.treasury = s.shares.total / 2
    return { world, s }
  }
  let [early, before, after, late] = [0, 0, 0, 0]
  for (const seed of [1, 2, 3]) {
    early += sum(count(start(1872, seed).s))
    late += sum(count(start(1955, seed).s))
    const { world, s } = start(1930, seed)
    before += sum(count(s))
    for (let i = 0; i < 30; i++) {
      world.tick(s, year)
      assert.ok(count(s).every((n) => n > 0))
    }
    assert.equal(world.year(s), 1960)
    after += sum(count(s))
  }
  assert.ok(after < before / 3, after + ' of ' + before)
  assert.ok(late < early / 3, late + ' of ' + early)
  assert.match(oddNews('japan', 1930, 10, []), /silk/)
})
