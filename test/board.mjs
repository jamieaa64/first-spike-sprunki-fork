import test from 'node:test'
import assert from 'node:assert/strict'
import { board, squareInfo, lay, waiting } from '../src/map/board.ts'
import { moments } from '../src/screens/moments.ts'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { bend, valley } from '../src/maps/scenarios.ts'

test('every map square agrees with terrain, sites and station reach', () => {
  for (const map of [valley, bend]) {
    const sim = createSimulation(map)
    const s = sim.fresh()
    const tiles = board(sim, s)
    assert.equal(tiles.length, map.rows * map.cols)
    assert.deepEqual(board(sim, s), tiles)
    tiles.forEach(({ ground, level, site, town, block }, p) => {
      assert.ok(ground)
      assert.equal(ground === 'River', sim.water(p))
      assert.equal(level, sim.height(p))
      assert.equal(site?.id, s.sites.find((a) => a.p === p)?.kind)
      // A works can stand in the middle of its town.
      if (block) assert.ok((!site || town) && !sim.water(p))
    })
    const a = sim.towns[0].p
    assert.ok(sim.build(s, [a, sim.towns[1].p]))
    assert.match(squareInfo(sim, s, tiles, a), /Station at/)
    assert.match(squareInfo(sim, s, tiles, a + 1), /In reach/)
    const plot = s.sites[0].p
    s.sites = s.sites.slice(1)
    assert.equal(board(sim, s)[plot].site, undefined)
  }
})

test('a city shows a square for each step of its size', () => {
  const sim = createSimulation(valley)
  const s = sim.fresh()
  const town = 0
  const count = (size) => {
    for (const i of s.people.keys()) s.people[i] = i === town ? size : 0
    const seen = board(sim, s).filter((t) => t.block)
    return ['village', 'city'].map((k) => seen.filter((t) => t.block === k).length)
  }
  assert.deepEqual(count(2), [2, 0])
  assert.deepEqual(count(3), [3, 0])
  assert.deepEqual(count(9), [3, 6])
})

test('a station lists what is waiting to be picked up', () => {
  const sim = createSimulation(valley)
  const s = sim.fresh()
  const list = (i) =>
    waiting(
      s,
      i,
      sim.profiles(s.stations, s.reach, s.sites)[i],
    )
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  assert.equal(list(0).riders, s.passengers.waiting[0])
  assert.equal(list(0).mail, s.markets[0].stock.Mail)
  s.markets[0].stock.Timber = 0
  assert.deepEqual(
    list(0).goods.find(({ cargo }) => cargo === 'Timber'),
    { cargo: 'Timber', loads: 0 },
  )
  // Leftovers of a closed industry can still be hauled away.
  s.markets[0].stock.Coal = 2
  assert.ok(list(0).goods.some(({ cargo }) => cargo === 'Coal'))
  const camp = sim.towns.findIndex((t) => t.rural)
  if (camp >= 0) assert.equal(list(camp).riders, null)
})

test('the departure waits for movement and the delivery plays after it', () => {
  const sim = createSimulation(valley)
  const s = sim.fresh()
  const reel = moments(sim, s)
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  s.markets[0].stock.Timber = 0
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Timber'), 'american'))
  assert.equal(reel.advance(1), null)
  // A load has to come in from the camp first.
  while (!s.trains[0].moving) sim.tick(s, 1)
  const first = reel.advance(0.1)
  assert.equal(first.scene.kind, 'departure')
  assert.match(first.scene.caption, /Pine Ridge → Mill Creek/)
  sim.tick(s, s.trains[0].duration)
  const during = reel.advance(1.6)
  assert.equal(during.scene, first.scene)
  assert.ok(during.scene.cars[0].load)
  reel.skip()
  assert.equal(reel.advance(0.1).scene.heading, 'First paid delivery')
  assert.equal(reel.advance(4.6), null)
  assert.equal(reel.advance(0.1), null)
})

test('the crossing uses the bridge beneath the engine and plays once per design', () => {
  for (const kind of ['trestle', 'masonry', 'girder']) {
    const sim = createSimulation(valley)
    const s = sim.fresh(10000000)
    s.calendar.year = 1880
    assert.ok(sim.build(s, [sim.towns[1].p, sim.towns[3].p], kind))
    assert.ok(sim.dispatch(s, shuttle(1, 3, 'Passengers'), 'american'))
    const reel = moments(sim, s)
    const train = s.trains[0]
    const run = () => {
      const { from, to } = sim.position(s, train, s.time % 1)
      if (sim.isBridge(from, to)) reel.crossing(train, from, to)
    }
    for (let i = 0; i < train.duration * 4; i++) {
      run()
      sim.tick(s, 0.25)
    }
    const frame = reel.advance(0.1)
    assert.equal(frame.scene.bridge, kind)
    reel.skip()
    assert.equal(reel.advance(0.1).scene.kind, 'milestone')
    reel.skip()
    assert.equal(reel.advance(0.1), null)
  }
})

test('a model debut follows the calendar and only fires once', () => {
  const sim = createSimulation({ ...valley, year: 1893 })
  const s = sim.fresh()
  const reel = moments(sim, s)
  sim.tick(s, 239)
  assert.equal(reel.advance(0.1), null)
  sim.tick(s, 1)
  assert.equal(reel.advance(0.1).scene.engine, 'atlantic')
  reel.skip()
  assert.equal(reel.advance(0.1), null)
})

test('track is laid one square at a time', () => {
  const sim = createSimulation(valley)
  const at = (col, row) => sim.cell(col, row)
  const line = [at(3, 3), at(4, 3)]
  assert.deepEqual(lay(sim, line, at(5, 4)), [...line, at(5, 4)])
  assert.equal(lay(sim, line, at(6, 3)), null)
  // Going back takes track up.
  assert.deepEqual(lay(sim, [...line, at(5, 4)], at(3, 3)), [at(3, 3)])
  // A click can make a square corner. A drag that clips one runs diagonally.
  assert.deepEqual(lay(sim, line, at(4, 4)), [...line, at(4, 4)])
  assert.deepEqual(lay(sim, line, at(4, 4), true), [at(3, 3), at(4, 4)])
})
