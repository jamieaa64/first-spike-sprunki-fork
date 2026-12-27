import assert from 'node:assert/strict'
import test from 'node:test'
import { createSimulation, shuttle } from '../src/sim.ts'
import { capacity, cargoNames } from '../src/market.ts'
import { valley, scenarios } from '../src/scenarios.ts'
import { pace } from '../src/finance.ts'
import {
  arrivals,
  mailYield,
  normalYear,
  queueLimit,
  riderYield,
  loneYield,
  wasted,
  wasting,
} from '../src/supply.ts'
import { seats } from '../src/passengers.ts'
import { settle } from './support/settle.mjs'

const [pine, mill] = [0, 1]
const birchCamp = valley.towns.length
// No month closes, so towns, industries and the economy stay as set.
const still = createSimulation({ ...valley, secondsPerMonth: 1e6 })
const calm = createSimulation(valley)
const plain = (s) => JSON.parse(JSON.stringify(s))
function line(sim = still, a = pine, b = mill) {
  const s = sim.fresh(100000)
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
      const drawn = size * [1, 1.5, 2][reach - 1] * pace(climate)
      near(yearly.Mail, drawn * mailYield)
      near(yearly.Passengers, drawn * riderYield)
      const sent = made(s, pine, 4 * normalYear)
      for (const kind of Object.keys(yearly))
        near(sent[kind] / 4, yearly[kind])
    }
})

test('one more camp gives as much again', () => {
  const s = line()
  const one = still.yearly(s, pine)
  assert.equal(one.Timber % loneYield, 0)
  const site = s.sites.find(({ kind }) => kind === 'camp')
  // The list is replaced, never changed.
  s.sites = [...s.sites, { ...site }]
  assert.equal(still.yearly(s, pine).Timber, one.Timber + loneYield)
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
    s.cash = 1e6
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
  s.cash = 1e6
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
  }
})
