import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { engineModel } from '../src/engines/engines.ts'
import { scenarios, valley } from '../src/maps/scenarios.ts'

const sim = createSimulation(valley)
const { towns, cell } = sim
const [pine, mill] = towns.map((_, i) => i)
const line = [towns[pine].p, towns[mill].p]

test('track runs anywhere on land and branches without a station', () => {
  const s = sim.fresh()
  assert.ok(sim.layTrack(s, [cell(6, 5), cell(7, 5)]))
  assert.ok(sim.layTrack(s, [cell(7, 5), cell(9, 5)]))
  assert.ok(sim.layTrack(s, [cell(8, 5), cell(9, 6)]))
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

test('a station may overlap its neighbor but not stand on its squares', () => {
  const s = sim.fresh(3000000)
  sim.layTrack(s, line)
  sim.placeStation(s, line[0], 3)
  const near = s.track.map(([a]) => a).find((p) => sim.gap(p, line[0]) === 3)
  assert.match(sim.stationQuote(s, near, 1).error, /already has this square/)
  assert.equal(sim.stationQuote(s, line[1], 3).error, '')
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
  assert.ok(sim.layTrack(s, [cell(7, 6), cell(8, 7)]))
  assert.doesNotThrow(() => sim.restore(JSON.stringify(s)))
})

test('a station needs straight track or the end of a line', () => {
  const s = sim.fresh(6000000)
  assert.ok(sim.layTrack(s, [cell(4, 6), cell(6, 6), cell(6, 8)]))
  assert.match(sim.stationQuote(s, cell(6, 6), 1).error, /straight track/)
  assert.equal(sim.stationQuote(s, cell(5, 6), 1).error, '')
  assert.equal(sim.stationQuote(s, cell(6, 8), 1).error, '')
})

// The pictures in the original's manual (M 51), around the square 6, 6.
test('track takes the shapes of the original and no others', () => {
  const west = cell(5, 6), east = cell(7, 6), p = cell(6, 6)
  const quote = (...lines) => {
    const s = sim.fresh(6000000)
    for (const line of lines.slice(0, -1)) assert.ok(sim.layTrack(s, line))
    return sim.trackQuote(s, lines.at(-1)).error
  }
  for (const to of [east, cell(7, 5), cell(7, 7), cell(6, 5), cell(6, 7)])
    assert.equal(quote([west, p, to]), '')
  for (const to of [cell(5, 5), cell(5, 7)])
    assert.match(quote([west, p, to]), /turn back/)
  for (const to of [cell(5, 5), cell(7, 5), cell(5, 7), cell(7, 7)])
    assert.equal(quote([west, p, east], [p, to]), '')
  for (const to of [cell(6, 5), cell(6, 7)])
    assert.match(quote([west, p, east], [p, to]), /gentle angle/)
  // A Y, and a branch off a bend.
  assert.match(quote([west, p, cell(7, 5)], [p, cell(7, 7)]), /gentle angle/)
  // A second branch, and crossings on a square and between squares.
  assert.match(quote([west, p, east], [p, cell(7, 5)], [p, cell(7, 7)]), /only one line/)
  assert.match(quote([west, p, east], [cell(6, 5), p, cell(6, 7)]), /cannot cross/)
  assert.match(quote([west, cell(6, 7)], [p, cell(5, 7)]), /cannot cross/)
})

test('a right angle slows trains and keeps one track', () => {
  const s = sim.fresh(6000000)
  const [a, b, c] = [cell(3, 8), cell(6, 8), cell(6, 11)]
  assert.ok(sim.layTrack(s, [a, b, c]))
  const american = engineModel('american')
  const time = (path) => sim.tripTime(s, path, american, 3)
  const level = [a, cell(4, 8), cell(5, 8), b]
  const turning = [cell(5, 8), b, cell(6, 9)]
  assert.equal(sim.turnAt(...turning), 2)
  assert.equal(sim.turnAt(...level.slice(0, 3)), 0)
  assert.ok(time(turning) > time(level.slice(0, 3)))
  assert.match(sim.doubleQuote(s, turning).error, /right angle/)
  const { lines, error } = sim.doubleQuote(s, [...level, cell(6, 9), cell(6, 10), c])
  assert.equal(error, '')
  assert.equal(lines.length, 4)
  // Nor can the end of a double line turn that way later.
  assert.ok(sim.layTrack(s, [cell(8, 11), cell(10, 11)]))
  assert.ok(sim.doubleAlong(s, [cell(9, 11), cell(10, 11)]))
  assert.match(sim.trackQuote(s, [cell(10, 11), cell(10, 12)]).error, /Two tracks/)
})

test('a triangle lets trains leave a spur both ways', () => {
  const s = sim.fresh(6000000)
  // A spur south from a line running west to east.
  assert.ok(sim.layTrack(s, [cell(2, 8), cell(9, 8)]))
  assert.ok(sim.layTrack(s, [cell(6, 8), cell(5, 9), cell(5, 12)]))
  assert.ok(sim.layTrack(s, [cell(3, 8), cell(5, 10)]))
  for (const end of [cell(2, 8), cell(9, 8)]) {
    const path = sim.route(s, cell(5, 12), end)
    assert.equal(path.at(-1), end)
    for (let i = 2; i < path.length; i++)
      assert.ok(sim.turnAt(...path.slice(i - 2, i + 1)) < 2)
  }
})

test('removing track never leaves a hairpin', () => {
  const s = sim.fresh(6000000)
  const p = cell(8, 5)
  assert.ok(sim.layTrack(s, [cell(6, 5), cell(10, 5)]))
  assert.ok(sim.layTrack(s, [p, cell(9, 6)]))
  assert.match(sim.removalQuote(s, p, cell(7, 5)).error, /branch first/)
  assert.equal(sim.removeTrack(s, p, cell(7, 5)), false)
  assert.ok(sim.removeTrack(s, p, cell(9, 6)))
  assert.ok(sim.removeTrack(s, p, cell(7, 5)))
  assert.equal(s.track.length, 0)
})

test('a bridge half doubled is removed whole', () => {
  const s = sim.fresh(6000000)
  const river = [...Array(valley.cols * valley.rows).keys()].find(
    (p) => sim.water(p) && !sim.water(p - 1) && !sim.water(p + 1),
  )
  assert.ok(sim.layTrack(s, [river - 2, river + 2], 'masonry'))
  assert.ok(sim.doubleAlong(s, [river - 1, river]))
  assert.ok(sim.removeTrack(s, river, river + 1))
  assert.ok(!s.track.some(([a, b]) => a === river || b === river))
})

test('a ferry cannot end at sea by going out and back', () => {
  const europe = createSimulation(scenarios.find(({ id }) => id === 'europe'))
  const s = europe.fresh(6000000)
  assert.match(europe.trackQuote(s, [1412, 130, 1412]).error, /land on both sides/)
})

test('a train turns back at a station or signal tower, never at a switch', () => {
  const s = sim.fresh(60000000)
  const [west, east, south] = [cell(4, 5), cell(14, 5), cell(11, 8)]
  assert.ok(sim.layTrack(s, [west, east]))
  // The spur leaves toward the southeast, so only trains from the west can take it.
  assert.ok(sim.layTrack(s, [cell(8, 5), south]))
  const way = (from, to) => sim.route(s, from, to)
  assert.deepEqual(way(west, south).length, 8)
  assert.deepEqual(way(east, south), [])
  // A tower beyond the switch lets it turn, and it passes the switch twice.
  assert.ok(sim.buildTower(s, cell(6, 5)))
  const path = way(east, south)
  assert.equal(path.filter((p) => p === cell(8, 5)).length, 2)
  assert.equal(path.filter((p) => p === cell(6, 5)).length, 1)
  assert.equal(path.at(-1), south)
})
