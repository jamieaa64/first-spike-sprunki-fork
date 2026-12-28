import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { longestTunnel, tunnelPrice } from '../src/rules/tunnels.ts'
import { territory } from '../src/maps/scenarios.ts'

const sim = createSimulation(territory)
const { cell, x, y, height, towns } = sim
// Straight across the western mountains, where they are three squares deep.
const row = 4
const [west, east] = [cell(13, row), cell(23, row)]
const rich = () => sim.fresh(20000000)
const reload = (s) => sim.restore(JSON.stringify(s))
const lay = (s, tunnel = true) =>
  assert.ok(sim.layTrack(s, [west, east], 'trestle', tunnel))

test('a tunnel replaces the climb with level track at its own price', () => {
  const s = rich()
  const over = sim.trackQuote(s, [west, east])
  const under = sim.trackQuote(s, [west, east], 'trestle', true)
  assert.deepEqual(over.tunnels, [])
  assert.equal(under.tunnels.length, 1)
  const [bore] = under.tunnels
  const mouth = Math.max(height(bore[0]), height(bore.at(-1)))
  assert.ok(bore.slice(1, -1).every((p) => height(p) > mouth))
  assert.ok(bore.length - 1 <= longestTunnel)
  assert.ok(under.steepest < over.steepest)
  assert.ok(under.cost > over.cost)
  assert.equal(under.edges.length, over.edges.length)
  const cash = s.cash
  lay(s)
  assert.equal(cash - s.cash, under.cost)
  const dug = s.track.filter((line) => line[4] === 'tunnel')
  assert.equal(dug.length, bore.length - 1)
  assert.equal(
    sim.holdings(s).track,
    s.track.reduce(
      (n, [a, b, , , works]) =>
        n +
        (works ? 4 * tunnelPrice : 0) + 40000,
      0,
    ),
  )
  assert.deepEqual(reload(s), s)
})

test('a train is quicker through the tunnel than over the top', () => {
  const [over, under] = [false, true].map((tunnel) => {
    const s = rich()
    lay(s, tunnel)
    for (const p of [west, east]) assert.ok(sim.placeStation(s, p, 1))
    const [a, b] = [west, east].map((p) => s.stations.indexOf(p))
    s.engineShops[a] = true
    return sim.forecast(
      s,
      shuttle(a, b, 'Mail'),
      'american',
    ).legs
  })
  assert.ok(under[0] < over[0], `${under} against ${over}`)
  assert.ok(under[1] < over[1])
})

test('nothing joins, crosses or stands in a tunnel', () => {
  const s = rich()
  lay(s)
  const [bore] = sim.trackQuote(rich(), [west, east], 'trestle', true).tunnels
  const inside = bore[2]
  assert.ok(sim.inTunnel(s, inside))
  assert.match(sim.towerError(s, inside), /tunnel/)
  assert.match(sim.stationQuote(s, inside, 1).error, /tunnel/)
  const across = [cell(x(inside), y(inside) - 2), cell(x(inside), y(inside) + 2)]
  assert.match(sim.trackQuote(s, across).error, /tunnel/)
  // Its mouths are open to other track, but not to a second tunnel.
  const mouth = bore[0]
  assert.ok(!sim.inTunnel(s, mouth))
  assert.equal(
    sim.trackQuote(s, [mouth, cell(x(mouth) - 1, y(mouth) + 1)]).error,
    '',
  )
})

test('a tunnel does not pass under track that is already there', () => {
  const s = rich()
  const [bore] = sim.trackQuote(s, [west, east], 'trestle', true).tunnels
  const p = bore[2]
  assert.ok(sim.layTrack(s, [cell(x(p), y(p) - 2), cell(x(p), y(p) + 2)]))
  const again = sim.trackQuote(s, [west, east], 'trestle', true)
  assert.ok(again.tunnels.every((b) => !b.slice(1, -1).includes(p)))
})

test('a tunnel carries one track and is removed whole', () => {
  const s = rich()
  lay(s)
  const [line] = s.track.filter((line) => line[4] === 'tunnel')
  const [block] = sim.blocksAt(s, line[0])
  assert.equal(block.error, '')
  assert.ok(block.room.length && !block.room.some((l) => l[4] === 'tunnel'))
  assert.ok(sim.doubleTrack(s, line[0], line[1]))
  assert.ok(s.track.every((l) => l[3] === (l[4] !== 'tunnel')))
  assert.ok(sim.blocksAt(s, line[0]).some(({ error }) => /one track/.test(error)))
  assert.ok(!sim.doubleTrack(s, line[0], line[1]))
  const once = structuredClone(s)
  assert.ok(sim.removeTrack(once, line[0], line[1], false))
  assert.ok(!once.track.some((line) => line[4] === 'tunnel'))
  assert.ok(sim.removeTrack(s, line[0], line[1]))
  assert.ok(!s.track.some((line) => line[4] === 'tunnel'))
})

test('level land and bends have no tunnel', () => {
  const s = rich()
  const flat = [towns[0].p, towns[1].p]
  assert.deepEqual(sim.trackQuote(s, flat, 'trestle', true).tunnels, [])
  const [bore] = sim.trackQuote(s, [west, east], 'trestle', true).tunnels
  const bent = bore.map((p, i) => (i % 2 ? cell(x(p), y(p) + 1) : p))
  assert.deepEqual(
    sim.trackQuote(s, bent, 'trestle', true).tunnels.filter(
      (b) => b.length === bore.length,
    ),
    [],
  )
})

test('saves with a broken tunnel are refused', () => {
  const s = rich()
  lay(s)
  const twice = structuredClone(s)
  twice.track.find((line) => line[4] === 'tunnel')[3] = true
  assert.throws(() => reload(twice))
  const [bore] = sim.trackQuote(rich(), [west, east], 'trestle', true).tunnels
  const branch = structuredClone(s)
  const p = bore[2]
  branch.track.push([p, cell(x(p), y(p) + 1), 'player', false, null])
  assert.throws(() => reload(branch))
  const tower = structuredClone(s)
  tower.towers.push(p)
  assert.throws(() => reload(tower))
})

test('a town that throws the railway out takes the whole tunnel', () => {
  const s = rich()
  lay(s)
  const [bore] = sim.trackQuote(rich(), [west, east], 'trestle', true).tunnels
  // Three squares from the station lies the second square of the tunnel.
  const p = cell(x(bore[1]) - 3, row)
  assert.ok(sim.placeStation(s, p, 1))
  assert.equal(sim.townsWithin(p, 1).length, 0)
  const i = s.stations.indexOf(p)
  sim.evict(s, i)
  assert.ok(!s.track.some((line) => line[4] === 'tunnel'))
  assert.ok(s.track.length)
  assert.doesNotThrow(() => reload(s))
})
