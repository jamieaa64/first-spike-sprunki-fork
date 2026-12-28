import { blocksOfTown, squareCount } from '../src/rules/supply.ts'
import { board } from '../src/map/board.ts'
import assert from 'node:assert/strict'
import test from 'node:test'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { capacity, cargoNames } from '../src/rules/market.ts'
import { startingIn, valley, western, scenarios } from '../src/maps/scenarios.ts'
import { pace } from '../src/rules/finance.ts'
import {
  arrivals,
  normalYear,
  queueLimit,
  siteYield,
  townMail,
  townRiders,
  wasted,
  wasting,
} from '../src/rules/supply.ts'
import { isWorks } from '../src/rules/resources.ts'
import { industryType } from '../src/rules/growth.ts'
import { seats } from '../src/rules/passengers.ts'
import { settle } from './support/settle.mjs'

const [pine, mill] = [0, 1]
const birchCamp = valley.towns.length
// No month closes, so towns, industries and the economy stay as set.
const still = createSimulation({ ...valley, secondsPerMonth: 1e6 })
const calm = createSimulation(valley)
const plain = (s) => JSON.parse(JSON.stringify(s))
function line(sim = still, a = pine, b = mill) {
  const s = sim.fresh(10000000)
  s.competition = 'off'
  assert.ok(sim.build(s, [sim.towns[a].p, sim.towns[b].p]))
  return settle(s)
}
// What appears at a station, taken away as it arrives.
function made(s, town, seconds) {
  const sum = { Passengers: 0 }
  const clear = () => {
    s.passengers.waiting[town] = 0
    for (const c of cargoNames) s.markets[town].stock[c] = 0
  }
  clear()
  for (let i = 0; i < seconds; i++) {
    still.tick(s, 1)
    sum.Passengers += s.passengers.waiting[town] / seats
    for (const c of cargoNames)
      sum[c] = (sum[c] ?? 0) + s.markets[town].stock[c]
    clear()
  }
  return sum
}
const near = (n, expected) =>
  assert.ok(Math.abs(n - expected) <= 1.01, `${n} is not ${expected}`)

test('a place sends what its yearly figures say, in any state of trade', () => {
  for (const climate of [0, 2, 4])
    for (const [size, reach] of [[3, 1], [10, 2], [20, 3]]) {
      const s = line()
      s.people[pine] = size
      s.reach[pine] = reach
      s.climate = climate
      const yearly = still.yearly(s, pine)
      const drawn = still.squaresWithin(s, s.stations[pine], reach)
      near(yearly.Mail, pace(climate) * townMail(drawn))
      near(yearly.Passengers, pace(climate) * townRiders(drawn))
      const sent = made(s, pine, 4 * normalYear)
      for (const kind of Object.keys(yearly))
        near(sent[kind] / 4, yearly[kind])
    }
})

test('small places send little, and a city of nine far more than three of three', () => {
  const [none, three, nine] = [0, 3, 9].map(blocksOfTown)
  assert.equal(townMail(none), 0)
  assert.ok(townMail(three) < 0.2 && townRiders(three) < 0.5)
  assert.ok(townMail(nine) > 2 * 3 * townMail(three))
  assert.ok(townRiders(nine) > 1.4 * 3 * townRiders(three))
})

test('a station serves the town squares in its area and none outside', () => {
  for (const id of ['western-usa', 'england', 'iron-valley']) {
    const world = createSimulation(scenarios.find((s) => s.id === id))
    const s = world.fresh(undefined, 5)
    // Counted on the map as it is drawn.
    const tiles = board(world, s)
    const drawn = (p, reach) => {
      const seen = { village: 0, city: 0 }
      tiles.forEach(({ block }, q) => {
        if (block && world.gap(p, q) <= reach) seen[block]++
      })
      return seen
    }
    let more = 0
    world.towns.forEach(({ p, rural }, i) => {
      if (rural || !s.people[i]) return
      for (const reach of [1, 2, 3])
        assert.deepEqual(world.squaresWithin(s, p, reach), drawn(p, reach))
      if (squareCount(drawn(p, 2)) > squareCount(drawn(p, 1))) more++
    })
    assert.ok(more > 0, id)
    // The whole of every town is on the map.
    const [people, blocks] = [
      s.people.reduce((a, b) => a + b, 0),
      tiles.filter(({ block }) => block).length,
    ]
    assert.ok(people - blocks <= 2 && blocks <= people, `${id} ${people} ${blocks}`)
  }
})

test('a town adds a square for each step it grows, and keeps those it has', () => {
  const west = createSimulation(western)
  const s = west.fresh(undefined, 5)
  const i = west.towns.findIndex(({ name }) => name === 'Chicago')
  const squares = () =>
    board(west, s).flatMap(({ block }, p) =>
      block && west.gap(p, west.towns[i].p) <= 5 ? [p] : [],
    )
  s.people.fill(0)
  let before = []
  for (let size = 1; size <= 20; size++) {
    s.people[i] = size
    const now = squares()
    assert.equal(now.length, size)
    assert.ok(before.every((p) => now.includes(p)))
    before = now
  }
})

test('one more camp gives as much again', () => {
  const s = line()
  const one = still.yearly(s, pine)
  const site = s.sites.find(({ kind }) => kind === 'camp')
  // The list is replaced, never changed.
  s.sites = [...s.sites, { ...site }]
  assert.equal(still.yearly(s, pine).Timber, one.Timber + 2 * siteYield('Timber'))
})

test('farms, camps and mines send no mail or riders', () => {
  const s = line(still, birchCamp, mill)
  const yearly = still.yearly(s, birchCamp)
  assert.deepEqual(Object.keys(yearly), ['Timber'])
  assert.equal(still.crowd(s, birchCamp), 0)
})

test('loads arrive evenly, and what waits wastes away by class', () => {
  const year = Array.from({ length: normalYear }, (_, i) => arrivals(i + 1, 7))
  assert.equal(year.reduce((a, b) => a + b), 7)
  const order = ['Mail', 'Passengers', 'Merchandise', 'Grain', 'Coal']
  const shares = order.map(wasting)
  assert.deepEqual(shares, shares.toSorted((a, b) => b - a))
  let left = 10
  for (let second = 1; second <= 10 * normalYear; second++)
    left -= wasted(left, wasting('Coal'), second)
  assert.equal(left, 0)
})

test('what waits is never more than a station holds, and the loss is counted', () => {
  const s = line(calm)
  s.people[pine] = 20
  s.reach[pine] = 3
  calm.tick(s, normalYear - 1)
  assert.ok(s.passengers.waiting[pine] <= queueLimit)
  assert.ok(s.markets[pine].stock.Mail <= capacity)
  assert.ok(s.tally[pine].lost[0].Mail > 0)
  const all = s.tally.flatMap(({ lost }) => Object.values(lost[0]))
  assert.ok(Math.abs(s.work[0].lost - all.reduce((a, b) => a + b)) < 1e-6)
})

test('a store keeps its own kind of cargo from wasting away', () => {
  const run = (build) => {
    const s = line(calm)
    s.cash = 100000000
    if (build) assert.ok(calm.buildAmenity(s, pine, 'postoffices'))
    s.sites = []
    s.people[pine] = 0.001
    s.markets[pine].stock.Mail = 10
    calm.tick(s, normalYear - 1)
    return s.markets[pine].stock.Mail
  }
  assert.ok(run(false) < 6)
  assert.ok(run(true) >= 10)
})

test('a store is offered only where there is something to keep', () => {
  const s = line(still, birchCamp, mill)
  s.cash = 100000000
  assert.equal(still.buildAmenity(s, birchCamp, 'postoffices'), false)
  assert.equal(still.buildAmenity(s, birchCamp, 'warehouses'), false)
  assert.equal(still.buildAmenity(s, birchCamp, 'hotels'), false)
  assert.ok(still.buildAmenity(s, mill, 'postoffices'))
})

test('riders go wherever the next train goes', () => {
  const s = line()
  s.passengers.waiting[pine] = 25
  assert.ok(still.dispatch(s, shuttle(pine, mill, 'Passengers'), 'american'))
  assert.equal(s.passengers.waiting[pine], 5)
})

test('a year of work is remembered, then the one before it', () => {
  const s = line(calm)
  assert.ok(calm.dispatch(s, shuttle(pine, mill, 'Passengers'), 'american'))
  calm.tick(s, normalYear - 1)
  const { Passengers } = s.tally[pine].taken[0]
  assert.ok(Passengers > 0)
  calm.tick(s, 1)
  assert.deepEqual(s.tally[pine].taken[0], {})
  assert.ok(s.tally[pine].taken[1].Passengers >= Passengers)
  assert.ok(s.tally[pine].crowd > 0)
  assert.deepEqual(calm.restore(JSON.stringify(s)), plain(s))
  s.tally[pine].taken[1].Passengers = -1
  assert.throws(() => calm.restore(JSON.stringify(s)))
})

test('large maps have fields of one kind that a single station can reach', () => {
  for (const id of ['eastern-usa', 'western-usa', 'england']) {
    const sim = createSimulation(scenarios.find((s) => s.id === id))
    const s = sim.fresh(undefined, 1)
    const best = Math.max(
      ...s.sites.map(
        ({ p, kind }) =>
          s.sites.filter((o) => o.kind === kind && sim.distance(p, o.p) < 1.5)
            .length,
      ),
    )
    assert.ok(best >= 3, id)
    // Few towns have one at the door. The rest is to be looked for.
    const raw = s.sites.filter(({ kind }) => !isWorks(industryType(kind)))
    const homes = sim.towns.filter((_, i) => s.people[i])
    const beside = homes.filter((t) => raw.some(({ p }) => sim.gap(p, t.p) <= 1))
    assert.ok(beside.length < homes.length / 3, id + ' ' + beside.length)
    assert.ok(raw.length > 230 && raw.length < 290, id + ' ' + raw.length)
  }
})
test('on a large map only larger towns buy passengers, and larger ones still mail and goods', () => {
  const sim = createSimulation(western)
  const s = sim.fresh(undefined, 3)
  const i = sim.towns.findIndex(({ name }) => name === 'Peoria')
  s.sites = []
  const at = (size) => {
    s.people[i] = size
    const { town, riders, buys } = sim.areaOf(s, i)
    return [town, riders, buys.includes('Mail'), buys.includes('Merchandise')]
  }
  assert.deepEqual(at(2), [true, false, false, false])
  assert.deepEqual(at(3), [true, true, false, false])
  // Its fourth square is out of a depot's reach, but not a station's.
  assert.deepEqual(at(4), [true, true, false, false])
  const { buys } = sim.coverage(sim.towns[i].p, 2, s.sites, s.people)
  assert.ok(buys.includes('Mail') && buys.includes('Merchandise'))
  // A works in a small town still takes what it uses.
  s.people[i] = 1
  s.sites = [{ p: sim.towns[i].p, kind: 'steelworks', paid: 0 }]
  const { input } = sim.areaOf(s, i).sites[0]
  assert.deepEqual(sim.areaOf(s, i).buys, [input])
})
test('every start has towns to run passengers between that the opening cash can join', () => {
  for (const scenario of scenarios.filter(({ terrain }) => terrain))
    for (const year of scenario.starts) {
      const sim = createSimulation(startingIn(scenario, year))
      const s = sim.fresh()
      const buyers = sim.towns.flatMap(({ p, rural }, i) =>
        !rural && sim.areaOf(s, i).riders ? [p] : [],
      )
      const joined = buyers.some((a, n) =>
        buyers
          .slice(n + 1)
          .some(
            (b) =>
              sim.distance(a, b) <= 20 &&
              !sim.survey(s, [a, b]).error &&
              sim.survey(s, [a, b]).cost < 0.6 * s.cash,
          ),
      )
      assert.ok(joined, `${scenario.id} ${year}`)
    }
})
test('a new station on a large map opens nearly empty', () => {
  const sim = createSimulation(western)
  const s = sim.fresh(100000000, 3)
  const i = sim.towns.findIndex(({ name }) => name === 'Chicago')
  const j = sim.towns.findIndex(({ name }) => name === 'Milwaukee')
  sim.tick(s, 480)
  const [a, b] = [sim.towns[i].p, sim.towns[j].p]
  assert.ok(sim.build(s, [a, b]))
  const made = sim.yearly(s, i)
  assert.equal(s.markets[i].stock.Mail, Math.round(made.Mail / 4))
  assert.ok(s.passengers.waiting[i] <= Math.ceil((made.Passengers * 20) / 4))
})
