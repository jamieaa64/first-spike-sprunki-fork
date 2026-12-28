import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'

const sim = createSimulation(valley)
const { towns, cell } = sim
const [pine, mill] = towns.map((_, i) => i)
const line = [towns[pine].p, towns[mill].p]

test('track runs anywhere on land and branches without a station', () => {
  const s = sim.fresh()
  assert.ok(sim.layTrack(s, [cell(6, 5), cell(7, 5)]))
  assert.ok(sim.layTrack(s, [cell(7, 5), cell(7, 7)]))
  assert.ok(s.stations.every((p) => p < 0))
  const river = [...Array(valley.cols * valley.rows).keys()].find(sim.water)
  assert.match(sim.trackQuote(s, [river - 1, river]).error, /on land/)
  assert.match(sim.trackQuote(s, [cell(6, 5), cell(7, 5)]).error, /already/)
  sim.tick(s, 60)
  assert.doesNotThrow(() => sim.restore(JSON.stringify(s)))
})

test('a new railway keeps enough for two depots and an engine', () => {
  const s = sim.fresh(sim.trackQuote(sim.fresh(), line).cost + 124999)
  assert.match(sim.trackQuote(s, line).error, /Reserve \$125,000/)
  s.cash++
  assert.equal(sim.trackQuote(s, line).error, '')
})

test('stations come in three sizes and stand on the player’s track', () => {
  for (const [reach, price] of [
    [1, 50000],
    [2, 100000],
    [3, 200000],
  ]) {
    const s = sim.fresh(3000000)
    assert.match(sim.stationQuote(s, towns[pine].p, reach).error, /own track/)
    sim.layTrack(s, line)
    const cash = s.cash
    assert.ok(sim.placeStation(s, towns[pine].p, reach))
    assert.deepEqual([s.reach[pine], cash - s.cash], [reach, price])
    assert.ok(s.engineShops[pine])
    assert.match(sim.stationQuote(s, towns[pine].p, 1).error, /already has/)
    assert.match(sim.stationQuote(s, cell(6, 9), 1).error, /own track/)
  }
})

test('track and stations built apart match a line built at once', () => {
  const apart = sim.fresh()
  sim.layTrack(apart, line)
  for (const p of line) assert.ok(sim.placeStation(apart, p, 1))
  const once = sim.fresh()
  sim.build(once, line)
  assert.deepEqual(
    { ...apart, offer: null },
    { ...once, offer: null },
  )
  assert.ok(sim.dispatch(apart, shuttle(pine, mill, 'Timber'), 'american'))
})

test('a large station may not overlap its neighbor', () => {
  const s = sim.fresh(3000000)
  sim.layTrack(s, line)
  sim.placeStation(s, line[0], 3)
  assert.match(sim.stationQuote(s, line[1], 3).error, /Too close/)
  assert.equal(sim.stationQuote(s, line[1], 2).error, '')
})

test('track runs straight through a station', () => {
  const s = sim.fresh(6000000)
  const p = cell(6, 6)
  assert.ok(sim.layTrack(s, [cell(5, 6), p]))
  assert.ok(sim.placeStation(s, p, 1))
  for (const q of [cell(6, 7), cell(7, 7), cell(7, 5), cell(5, 7)])
    assert.match(sim.trackQuote(s, [p, q]).error, /straight through a station/)
  // A line may not turn at it on the way past either.
  assert.match(sim.trackQuote(s, [cell(7, 6), p, cell(6, 7)]).error, /straight/)
  assert.ok(sim.layTrack(s, [p, cell(8, 6)]))
  // Nothing more fits there, but a line can branch off beside it.
  assert.match(sim.trackQuote(s, [p, cell(6, 7)]).error, /straight/)
  assert.ok(sim.layTrack(s, [cell(7, 6), cell(7, 8)]))
  assert.doesNotThrow(() => sim.restore(JSON.stringify(s)))
})

test('a station needs straight track or the end of a line', () => {
  const s = sim.fresh(6000000)
  assert.ok(sim.layTrack(s, [cell(4, 6), cell(6, 6), cell(6, 8)]))
  assert.match(sim.stationQuote(s, cell(6, 6), 1).error, /straight track/)
  assert.equal(sim.stationQuote(s, cell(5, 6), 1).error, '')
  assert.equal(sim.stationQuote(s, cell(6, 8), 1).error, '')
})
