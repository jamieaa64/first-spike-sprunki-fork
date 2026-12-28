import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { bend, valley } from '../src/maps/scenarios.ts'
import { blocksOf } from '../src/rules/signals.ts'

function line() {
  const sim = createSimulation(valley)
  const s = sim.fresh(10000000)
  const towns = sim.towns.flatMap((t, i) => (t.rural ? [] : [i]))
  const [a, b, c] = towns
  assert.ok(sim.build(s, [sim.towns[a].p, sim.towns[b].p]))
  assert.ok(sim.build(s, [sim.towns[b].p, sim.towns[c].p]))
  assert.ok(sim.dispatch(s, shuttle(a, b, 'Passengers'), 'american'))
  return { sim, s, t: s.trains[0], a, b, c }
}
const until = (sim, s, done) => {
  for (let i = 0; i < 400 && !done(); i++) sim.tick(s, 1)
  assert.ok(done())
}
const out = (t) => t.moving && t.held === null && t.elapsed > 1

test('a train on the line runs on to a station to turn, without jumping', () => {
  const { sim, s, t, a, b } = line()
  until(sim, s, () => out(t) && t.path.at(-1) === s.stations[b])
  const was = sim.position(s, t)
  assert.ok(sim.send(s, t.id, a))
  const now = sim.position(s, t)
  assert.ok(Math.hypot(now.x - was.x, now.y - was.y) < 1.5)
  assert.equal(t.path.at(-1), s.stations[a])
  assert.ok(t.path.includes(s.stations[b]))
  assert.doesNotThrow(() => sim.restore(JSON.stringify(s)))
  until(sim, s, () => !t.moving)
  assert.equal(t.path.at(-1), s.stations[a])
  assert.equal(t.sent, -1)
  // Then it sets out on its route again.
  until(sim, s, () => t.moving)
  assert.equal(t.path.at(-1), s.stations[b])
})

test('a train sent off its route sells there and takes the route up again', () => {
  const { sim, s, t, a, b, c } = line()
  until(sim, s, () => out(t) && t.cars.some(({ load }) => load))
  const from = t.cars.find(({ load }) => load).load.from
  const before = t.revenue
  const at = t.at
  assert.ok(sim.send(s, t.id, c))
  until(sim, s, () => !t.moving)
  assert.equal(s.stations.indexOf(t.path.at(-1)), c)
  assert.notEqual(from, c)
  assert.ok(t.revenue > before)
  assert.equal(t.at, at)
  assert.equal(t.via, c)
  assert.doesNotThrow(() => sim.restore(JSON.stringify(s)))
  until(sim, s, () => t.moving)
  assert.equal(t.path.at(-1), s.stations[t.stops[(at + 1) % 2].town])
  assert.deepEqual(t.stops.map(({ town }) => town), [a, b])
})

test('a waiting train leaves for where it is sent', () => {
  const { sim, s, a, b, c } = line()
  const stops = shuttle(a, b, 'Mail').map((stop) => ({ ...stop, wait: 'full' }))
  s.markets[a].stock.Mail = 0
  assert.ok(sim.dispatch(s, stops, 'american'))
  const t = s.trains[1]
  sim.tick(s, 1)
  assert.ok(!t.moving)
  assert.match(sim.sendError(s, t, a), /there now/)
  assert.ok(sim.send(s, t.id, c))
  assert.doesNotThrow(() => sim.restore(JSON.stringify(s)))
  until(sim, s, () => t.moving)
  assert.equal(t.path.at(-1), s.stations[c])
})

test('a train cannot be sent where it cannot go', () => {
  const { sim, s, t, b } = line()
  const none = s.stations.findIndex((p) => p < 0)
  assert.match(sim.sendError(s, t, none), /no station/)
  until(sim, s, () => out(t))
  assert.match(sim.sendError(s, t, b), /on its way/)
  t.broken = 3
  assert.match(sim.sendError(s, t, s.stations.indexOf(t.path[0])), /broken/)
})

test('trains sent about at random stay on the track, apart and loadable', () => {
  let sent = 0
  for (let game = 0; game < 24; game++) {
    const world = createSimulation({ ...(game % 2 ? bend : valley), secondsPerMonth: 4 })
    let random = game + 7
    const draw = (n) => {
      random = (Math.imul(random, 1664525) + 1013904223) >>> 0
      return Math.floor((random / 2 ** 32) * n)
    }
    const s = world.fresh(100000000, game + 1)
    s.dispatcher = game % 3 > 0
    const list = world.towns.flatMap((t, i) => (t.rural ? [] : [i]))
    for (let i = 1; i < list.length; i++)
      world.build(s, [world.towns[list[draw(i)]].p, world.towns[list[i]].p])
    const open = s.stations.flatMap((p, i) => (p >= 0 ? [i] : []))
    for (let i = 0; i < 6; i++)
      world.dispatch(
        s,
        shuttle(open[draw(open.length)], open[draw(open.length)], ['Passengers', 'Mail'][draw(2)]),
        'american',
        ['limited', 'local'][draw(2)],
      )
    assert.ok(s.trains.length)
    for (let second = 0; second < 300; second++) {
      world.tick(s, 1)
      if (draw(4) === 0 && s.trains.length)
        if (world.send(s, s.trains[draw(s.trains.length)].id, open[draw(open.length)])) sent++
      assert.doesNotThrow(() => world.restore(JSON.stringify(s)), `game ${game} second ${second}`)
      if (!s.dispatcher) continue
      // One train to a block of single track.
      const signals = new Set([...s.stations, ...s.towers])
      const blocks = blocksOf(s.track, (p) => signals.has(p))
      const seen = new Set()
      for (const t of s.trains) {
        if (!t.moving || t.held !== null || t.forced) continue
        const block = blocks.at(t.last, t.path[t.step + 1])
        assert.ok(block && (block.double || !seen.has(block)), `game ${game} second ${second}`)
        seen.add(block)
      }
    }
  }
  assert.ok(sent > 500, String(sent))
})

test('sending a train back and forth does not move it', () => {
  const { sim, s, t, a, b } = line()
  until(sim, s, () => out(t) && t.path.at(-1) === s.stations[b])
  assert.ok(sim.send(s, t.id, a))
  const { path, duration } = structuredClone(t)
  for (let i = 0; i < 20; i++) {
    assert.ok(sim.send(s, t.id, b))
    assert.ok(sim.send(s, t.id, a))
  }
  assert.equal(t.path.length, path.length)
  assert.ok(t.duration >= duration)
})

test('a train rerouted and sent elsewhere under way can still be saved', () => {
  const { sim, s, t, a, b, c } = line()
  assert.ok(sim.reroute(s, t.id, shuttle(a, c, 'Passengers')))
  until(sim, s, () => out(t) && t.cars.some(({ load }) => load?.to === c))
  assert.ok(sim.reroute(s, t.id, shuttle(a, b, 'Passengers')))
  assert.equal(t.at, -2)
  // Track can still be asked about.
  assert.doesNotThrow(() => sim.removalQuote(s, ...s.track[0].slice(0, 2)))
  assert.ok(sim.send(s, t.id, a))
  assert.doesNotThrow(() => sim.restore(JSON.stringify(s)))
  until(sim, s, () => !t.moving)
  assert.doesNotThrow(() => sim.restore(JSON.stringify(s)))
})
