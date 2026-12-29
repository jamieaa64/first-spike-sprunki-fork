import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { eastern, england, europe, startingIn, western } from '../src/maps/scenarios.ts'
import { catalog, engineModel } from '../src/engines/engines.ts'
import { industryType } from '../src/rules/growth.ts'
import { catchment } from '../src/rules/market.ts'
import { fullTrain, routeIncome } from '../src/rules/rivals.ts'

const east = createSimulation(eastern)
const sim = east
const west = createSimulation(western)
const albion = createSimulation(england)
const town = (name) => sim.towns.findIndex((t) => t.name === name)

test('the terrain fills the map and every city can be reached by land', () => {
  for (const sim of [east, west, albion]) {
    const { terrain } = sim.scenario
    assert.equal(terrain.length, sim.rows)
    assert.ok(terrain.every((row) => /^[0-9=~]+$/.test(row)))
    assert.ok(terrain.every((row) => row.length === sim.cols))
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
  }
})

test('a region can begin in a later year with the cities, trades and prices of it', () => {
  for (const base of [eastern, western, england, europe])
    for (const year of base.starts) {
      const scenario = startingIn(base, year)
      const sim = createSimulation(scenario)
      for (const seed of [1, 2, 3]) {
        const s = sim.fresh(undefined, seed)
        sim.shuffleIndustries(s)
        assert.equal(sim.year(s), year)
        // Everything due by then is there, and nothing that is still to come.
        for (const [kind, due] of Object.entries(scenario.later)) {
          const there = s.sites.some((site) => site.kind === kind)
          assert.equal(there, due <= year, base.id + ' ' + year + ' ' + kind)
        }
        scenario.towns.forEach(({ history }, i) =>
          assert.equal(s.people[i] > 0, history.founded <= year),
        )
        // The opening cash pays for the first line, its stations and a train.
        const { from, to, cargo } = sim.opening(s)
        assert.ok(sim.build(s, [sim.towns[from].p, sim.towns[to].p]))
        assert.ok(
          catalog(year, sim.stock).some(({ id }) =>
            sim.dispatch(s, shuttle(from, to, cargo), id),
          ),
        )
        sim.tick(s, 60)
        assert.deepEqual(sim.restore(JSON.stringify(s)), s)
      }
    }
  const s = createSimulation(startingIn(eastern, 1900)).fresh()
  assert.throws(() => east.restore(JSON.stringify(s)), /different year/)
  // Years that are not on offer change nothing.
  assert.equal(startingIn(eastern, 1901), eastern)
})

test('rivers can be bridged, and ferries cross open water slowly', () => {
  const s = sim.fresh(100000000)
  s.competition = 'off'
  const river = sim.trackQuote(s, [
    sim.towns[town('Philadelphia')].p,
    sim.towns[town('Philadelphia')].p + 2,
  ])
  assert.equal(river.error, '')
  assert.ok(river.bridges > 0)
  assert.equal(river.ferries, 0)
  // Straight from New York to Philadelphia lies some open water.
  const [from, to] = ['New York', 'Philadelphia'].map(town)
  const [start, end] = [from, to].map((i) => sim.towns[i].p)
  const ends = [start, end + 2, end]
  const line = sim.trackQuote(s, ends)
  assert.equal(line.error, '')
  assert.ok(line.ferries > 0)
  assert.ok(sim.build(s, ends))
  const boats = s.track.filter(([, , , , works]) => works === 'ferry')
  assert.equal(boats.length, line.ferries)
  assert.ok(boats.every(([a, b]) => sim.sea(a) || sim.sea(b)))
  // It costs what plain track does, carries one track and takes no tower.
  const [a, b] = boats[0]
  const wet = [a, b].find(sim.sea)
  assert.equal(
    sim.edgeCost(s, a, b, 'ferry'),
    sim.plainCost(a, b) + sim.landCost(s, a, b),
  )
  assert.ok(sim.blocksAt(s, wet).every(({ room }) =>
    room.every(([, , , , works]) => works !== 'ferry'),
  ))
  assert.match(sim.towerError(s, wet), /ferries|switches/)
  // Much slower than the land around it, and a fast engine gains little there.
  const crossing = [a, b]
  const time = (id) => sim.tripTime(s, crossing, engineModel(id), 1)
  assert.equal(time('hudson'), time('american'))
  assert.ok(time('american') >= 3 * sim.distance(a, b))
  assert.ok(sim.dispatch(s, shuttle(from, to, 'Passengers'), 'best-friend'))
  sim.tick(s, 480)
  assert.ok(s.trains[0].trips > 0)
  assert.deepEqual(sim.restore(JSON.stringify(s)), JSON.parse(JSON.stringify(s)))
  // No line may end on the water.
  assert.match(sim.trackQuote(s, [ends[0], wet]).error, /on land/)
})

test('industries are dealt out anew with room between works and suppliers', () => {
  const layouts = new Set()
  for (const sim of [east, west, albion])
    for (const seed of [1, 2, 3, 4, 5]) {
      const s = sim.fresh(undefined, seed)
      sim.shuffleIndustries(s)
      layouts.add(JSON.stringify(s.sites))
      assert.ok(s.sites.length > 200)
      assert.equal(new Set(s.sites.map((site) => site.p)).size, s.sites.length)
      assert.ok(s.sites.every((site) => !sim.water(site.p)))
      for (const works of s.sites.filter((site) => industryType(site.kind).input))
        for (const other of s.sites)
          if (industryType(other.kind).output === industryType(works.kind).input)
            assert.ok(sim.gap(works.p, other.p) > 3)
      // The hint names a first run that the opening funds can pay for.
      const first = sim.opening(s)
      const quote = sim.survey(s, [
        sim.towns[first.from].p,
        sim.towns[first.to].p,
      ])
      assert.equal(quote.error, '')
      assert.ok(quote.cost + 1000 < s.cash)
    }
  assert.equal(layouts.size, 15)
})

test('a first line earns money and there is no last goal to reach', () => {
  const s = sim.fresh(undefined, 7)
  const [a, b] = [town('Baltimore'), town('Washington')]
  assert.ok(sim.build(s, [sim.towns[a].p, sim.towns[b].p]))
  assert.ok(sim.dispatch(s, shuttle(a, b, 'Passengers'), 'best-friend'))
  sim.tick(s, 480)
  assert.ok(s.trains[0].revenue > 0)
  const goal = sim.objective(s)
  assert.equal(goal.served, 2)
  assert.equal(goal.total, 0)
  assert.equal(goal.won, false)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('rivals open on a region and none outearns a good train on a route', () => {
  assert.equal(routeIncome(60, 20, true), fullTrain(true))
  const s = sim.fresh(100000000, 3)
  s.competition = 'friendly'
  sim.build(s, [
    sim.towns[town('Baltimore')].p,
    sim.towns[town('Washington')].p,
  ])
  sim.tick(s, 20 * 12 * 8)
  assert.ok(s.rivals.length >= 2)
  for (const { routes } of s.rivals)
    for (const { edges } of routes)
      assert.ok(edges.flat().every((p) => !sim.sea(p)))
})

test('a city is absent until it is founded and brings its own industries', () => {
  const s = sim.fresh(100000000, 9)
  const chicago = town('Chicago')
  assert.equal(sim.year(s), 1830)
  assert.ok(!sim.settled(s, chicago))
  assert.ok(sim.places(s)[chicago].absent)
  assert.equal(sim.crowd(s, chicago), 0)
  assert.match(
    sim.survey(s, [sim.towns[chicago].p, sim.towns[town('Milwaukee')].p]).error,
    /beside a town/,
  )
  const near = (list) =>
    list.filter(({ p }) => sim.distance(p, sim.towns[chicago].p) < 3).length
  const before = near(s.sites)
  sim.tick(s, 240 * 3 + 1)
  assert.ok(sim.settled(s, chicago))
  assert.ok(!sim.places(s)[chicago].absent)
  assert.ok(near(s.sites) >= before)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('a station waiting where a city is founded serves it under its name', () => {
  const s = sim.fresh(100000000, 9)
  s.competition = 'off'
  const { p } = sim.towns[town('Chicago')]
  const line = [p, p + 1, p + 2, p + 3].filter((q) => !sim.water(q))
  const points = line.length > 1 ? line : [p, p - 1]
  assert.ok(sim.layTrack(s, points))
  assert.ok(sim.placeStation(s, p, 1))
  const slot = s.stations.indexOf(p)
  assert.ok(slot >= sim.towns.length)
  assert.notEqual(sim.nameOf(s, slot), 'Chicago')
  assert.equal(sim.crowd(s, slot), 0)
  sim.tick(s, 240 * 3 + 1)
  assert.equal(sim.nameOf(s, slot), 'Chicago')
  assert.ok(sim.crowd(s, slot) > 0)
  assert.ok(sim.areasOf(s)[slot].town)
  // The label is drawn once.
  assert.equal(
    sim.places(s).filter((q) => q.name === 'Chicago' && !q.absent).length,
    1,
  )
})

test('cities follow history and paid deliveries take one past it', () => {
  const grown = (served) => {
    let sum = 0
    for (const seed of [1, 2, 3]) {
      const s = sim.fresh(100000000, seed)
      s.competition = 'off'
      // An idle company would lose its president, which ends the game.
      s.shares.treasury = s.shares.total / 2 + 100
      for (let year = 0; year < 30; year++) {
        if (served) s.lively[town('Buffalo')] = true
        sim.tick(s, 240)
      }
      sum += s.people[town('Buffalo')]
      assert.ok(s.people[town('Chicago')] >= 4)
      assert.equal(s.people[town('Birmingham')], 0)
    }
    return sum / 3
  }
  const [alone, helped] = [grown(false), grown(true)]
  assert.ok(alone <= 7 && alone >= 4)
  assert.ok(helped > 7)
})

test('a village with service grows into a city', () => {
  const grown = (served) => {
    const s = sim.fresh(100000000, 1)
    s.competition = 'off'
    s.shares.treasury = s.shares.total / 2 + 100
    // Villages that history leaves small for the next thirty years.
    const small = sim.towns.flatMap(({ history }, i) =>
      s.people[i] && history.sizes.slice(0, 4).every((n) => n <= 3) ? [i] : [],
    )
    assert.ok(small.length > 5)
    for (let year = 0; year < 30; year++) {
      if (served) for (const i of small) s.lively[i] = true
      sim.tick(s, 240)
    }
    return small.reduce((n, i) => n + s.people[i], 0) / small.length
  }
  const [alone, helped] = [grown(false), grown(true)]
  assert.ok(alone <= 3 && helped >= alone + 2.5, `${alone} ${helped}`)
})

test('a western railway earns money and meets rivals', () => {
  const s = west.fresh(undefined, 3)
  west.shuffleIndustries(s)
  s.competition = 'friendly'
  const { from, to, cargo } = west.opening(s)
  const ends = [from, to].map((i) => west.towns[i].p)
  assert.ok(west.build(s, ends))
  assert.ok(west.dispatch(s, shuttle(from, to, cargo), 'american'))
  west.tick(s, 480)
  assert.ok(s.trains[0].revenue > 0)
  s.shares.treasury = s.shares.total / 2
  west.tick(s, 240 * 8)
  assert.ok(s.rivals.length)
  assert.deepEqual(west.restore(JSON.stringify(s)), s)
})

test('an English railway earns money, and industries keep to the mainland', () => {
  for (const seed of [1, 2, 3]) {
    const s = albion.fresh(undefined, seed)
    albion.shuffleIndustries(s)
    assert.ok(s.sites.every(({ p }) => !albion.stranded(p)))
    assert.ok(s.sites.some(({ kind }) => kind === 'dock'))
  }
  const s = albion.fresh(undefined, 3)
  albion.shuffleIndustries(s)
  s.competition = 'friendly'
  const { from, to, cargo } = albion.opening(s)
  assert.equal(cargo, 'Coal')
  assert.ok(albion.build(s, [from, to].map((i) => albion.towns[i].p)))
  assert.ok(albion.dispatch(s, shuttle(from, to, 'Passengers'), 'royal-george'))
  albion.tick(s, 480)
  assert.ok(s.trains[0].revenue > 0)
  s.shares.treasury = s.shares.total / 2
  albion.tick(s, 240 * 14)
  assert.ok(s.rivals.length >= 2)
  assert.ok(s.sites.some(({ kind }) => kind === 'chemplant'))
  assert.deepEqual(albion.restore(JSON.stringify(s)), s)
})

test('a harbor buys for export with no town in reach, and the towns buy beer', () => {
  const kind = (id) => industryType(id)
  assert.deepEqual(catchment([kind('dock')], true).buys, [
    'Merchandise',
    'Coal',
  ])
  const town = (scenario) =>
    catchment([], false, scenario.wants).buys.filter((c) =>
      ['Beer', 'Livestock'].includes(c),
    )
  assert.deepEqual(town(england), ['Beer', 'Livestock'])
  assert.deepEqual(town(eastern), [])
})
