import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, landShare, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'

const sim = createSimulation(valley)
const [pine, mill, fairfield] = [0, 1, 2]
const plain = (s) => JSON.parse(JSON.stringify(s))
const reloads = (s) =>
  assert.deepEqual(plain(sim.restore(JSON.stringify(s))), plain(s))
function line(...towns) {
  const s = sim.fresh(10000000)
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  for (let i = 1; i < towns.length; i++)
    assert.ok(
      sim.build(
        s,
        [towns[i - 1], towns[i]].map((t) => sim.towns[t].p),
      ),
    )
  s.engineShops = s.stations.map((p) => p >= 0)
  return s
}
// The first segment on the way from one town to another.
const first = (s, a, b) => sim.pathBetween(s, a, b).slice(0, 2)

test('a stretch ends at signals and switches, and its land is sold', () => {
  const s = line(pine, mill, fairfield)
  const { lines, price, error } = sim.removalQuote(s, ...first(s, pine, mill))
  assert.equal(error, '')
  assert.equal(lines.length, 6)
  const cost = lines.reduce(
    (n, [a, b]) =>
      n +
      Math.round(
        (sim.x(a) === sim.x(b) || sim.y(a) === sim.y(b) ? 40000 : 60000) *
          landShare,
      ),
    0,
  )
  assert.equal(price, cost)
  const { cash } = s
  const count = s.track.length
  assert.ok(sim.removeTrack(s, ...first(s, pine, mill)))
  assert.equal(s.cash, cash + price)
  assert.equal(s.track.length, count - 6)
  assert.equal(sim.pathBetween(s, pine, mill).length, 0)
  assert.ok(sim.pathBetween(s, mill, fairfield).length)
  // The station stays, and the line can be built again.
  assert.ok(s.stations[pine] >= 0)
  reloads(s)
  assert.ok(sim.build(s, [s.stations[pine], s.stations[mill]]))
})

test('a tower goes with the last of its track, and its orders too', () => {
  const s = line(pine, mill)
  const tower = sim.cell(5, 4)
  assert.ok(sim.buildTower(s, tower))
  const [[a, b]] = s.track.filter((l) => l[0] === tower || l[1] === tower)
  assert.ok(sim.setSignal(s, tower, a === tower ? b : a, 'hold'))
  assert.ok(sim.removeTrack(s, a, b))
  assert.deepEqual(s.towers, [tower])
  assert.deepEqual(s.overrides, [])
  reloads(s)
  const [[c, d]] = s.track.filter((l) => l[0] === tower || l[1] === tower)
  assert.ok(sim.removeTrack(s, c, d))
  assert.deepEqual([s.towers, s.track], [[], []])
  reloads(s)
})

test('track that a train needs stays', () => {
  const s = line(pine, mill)
  assert.ok(sim.dispatch(s, shuttle(pine, mill, 'Passengers'), 'american'))
  const edge = first(s, pine, mill)
  assert.match(sim.removalQuote(s, ...edge).error, /on its way/)
  s.trains[0].paused = true
  while (s.trains[0].moving) sim.tick(s, 1)
  assert.match(sim.removalQuote(s, ...edge).error, /needs this track/)
  const before = plain(s)
  assert.equal(sim.removeTrack(s, ...edge), false)
  assert.deepEqual(plain(s), before)
  assert.ok(sim.retire(s, s.trains[0].id))
  assert.ok(sim.removeTrack(s, ...edge))
})

test('with another way round, a standing train carries on', () => {
  const s = line(pine, mill)
  assert.ok(sim.build(s, [s.stations[pine], sim.cell(6, 7), s.stations[mill]]))
  assert.ok(sim.dispatch(s, shuttle(pine, mill, 'Passengers'), 'american'))
  const [t] = s.trains
  t.paused = true
  while (t.moving) sim.tick(s, 1)
  // The two ways share their first segment, so look further along.
  const k = t.path.findIndex(
    (p, i) => i && !sim.removalQuote(s, t.path[i - 1], p).error,
  )
  assert.ok(k > 0)
  const [a, b] = t.path.slice(k - 1, k + 1)
  assert.ok(sim.removeTrack(s, a, b))
  reloads(s)
  t.paused = false
  const trips = t.trips
  sim.tick(s, 100)
  assert.ok(t.trips > trips)
  reloads(s)
})

test('a washed out bridge cannot be taken up', () => {
  const s = line(mill, 3)
  s.washout = sim.bridges(s)[0].map(([a, b]) => [a, b])
  const edge = first(s, mill, 3)
  assert.match(sim.removalQuote(s, ...edge).error, /rebuilt/)
  s.washout = null
  assert.ok(sim.removeTrack(s, ...edge))
})

test('one square of track can be taken up alone', () => {
  const s = line(pine, mill)
  const path = sim.pathBetween(s, pine, mill)
  const count = s.track.length
  // In the middle of a line both halves on the square go, and nothing else.
  const p = path[3]
  assert.equal(sim.stretches(s, p, false).length, 1)
  assert.ok(sim.removeTrack(s, p, path[4], false))
  assert.equal(s.track.length, count - 2)
  assert.ok(!s.track.some(([a, b]) => a === p || b === p))
  // The end that is left goes one piece at a time, and so does a station's track.
  assert.ok(sim.removeTrack(s, path[2], path[1], false))
  assert.equal(s.track.length, count - 3)
  assert.ok(sim.removeTrack(s, path[0], path[1], false))
  assert.equal(s.track.length, count - 4)
  reloads(s)
})

test('at a switch one square goes one way at a time', () => {
  const s = sim.fresh(6000000)
  const p = sim.cell(8, 5)
  assert.ok(sim.layTrack(s, [sim.cell(5, 5), sim.cell(11, 5)]))
  assert.ok(sim.layTrack(s, [p, sim.cell(9, 6), sim.cell(10, 7)]))
  assert.deepEqual(sim.stretches(s, p, false).map((lines) => lines.length), [1, 1, 1])
  const count = s.track.length
  assert.ok(sim.removeTrack(s, p, sim.cell(9, 6), false))
  assert.equal(s.track.length, count - 1)
  reloads(s)
})

test('a bridge goes whole even from one square', () => {
  const s = line(mill, 3)
  const [bridge] = sim.bridges(s)
  const count = s.track.length
  const river = bridge[0].slice(0, 2).find((p) => sim.water(p))
  const bank = bridge[0].slice(0, 2).find((p) => !sim.water(p))
  assert.ok(sim.removeTrack(s, river, bank, false))
  assert.equal(s.track.length, count - bridge.length)
  reloads(s)
})
