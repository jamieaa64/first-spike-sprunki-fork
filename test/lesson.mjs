// The lessons, played through the simulation with the money the map gives.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'
import { operating } from '../src/rules/books.ts'
import { readFile } from '../src/saving/files.ts'
import { advance, lessonOf, lessons, stepDone } from '../src/screens/lesson.ts'

// What running the railway made or lost in each year of the books.
const result = (state, y) =>
  state.books
    .slice(12 * y, 12 * y + 12)
    .reduce((n, b) => n + operating.reduce((m, a) => m + b[a], 0), 0)

function begin(id) {
  const lesson = lessonOf(id)
  const sim = createSimulation(valley)
  // As the game opens it, with the checks a save gets.
  const state = sim.restore(readFile(JSON.stringify(lesson.prepare())).data)
  const game = { sim, state, tab: 'build', market: null, read: [] }
  let at = 0
  // The step at hand is not done until its action, and then it is.
  function step(name, act) {
    assert.equal(lesson.steps[at].id, name)
    assert.equal(stepDone(lesson.steps[at], game), false, name + ' done early')
    act()
    const next = advance(lesson, at, game)
    assert.ok(next > at, name + ' not done')
    at = next
  }
  // The player presses the button on the card, which waits for the thing.
  const read = (name, look) =>
    step(name, () => {
      look?.()
      assert.ok(lesson.steps[at].ready(game), name + ' cannot be read')
      game.read.push(name)
    })
  const run = (until) => {
    for (let i = 0; i < 2000 && !until(); i++) sim.tick(state, 1)
    assert.ok(until())
  }
  const over = () => assert.equal(at, lesson.steps.length)
  return { lesson, sim, state, game, step, read, run, over }
}

test('every lesson starts from a railway the game can open', () => {
  for (const { prepare, steps } of lessons) {
    const sim = createSimulation(valley)
    sim.restore(JSON.stringify(prepare()))
    assert.equal(new Set(steps.map((s) => s.id)).size, steps.length)
  }
})

// The mistake: a passenger train nobody asked for, before going on.
test('the first railroad, with room for one mistake', () => {
  const { sim, state, game, step, read, run, over } = begin('first')
  const P = sim.towns.map((t) => t.p)
  step('look', () => Object.assign(game, { tab: 'inspect', market: 0 }))
  step('track', () => assert.ok(sim.layTrack(state, [P[0], P[1]])))
  step('stations', () => {
    assert.ok(sim.placeStation(state, P[1], 1))
    assert.ok(sim.placeStation(state, P[0], 1))
  })
  step('train', () =>
    assert.ok(sim.dispatch(state, shuttle(0, 1, 'Timber'), 'american')),
  )
  step('clock', () => sim.tick(state, 1))
  step('delivery', () => run(() => state.markets[1].delivered.Timber))
  assert.ok(sim.dispatch(state, shuttle(0, 1, 'Passengers'), 'american'))
  read('earns', () => Object.assign(game, { tab: 'trains', train: 1 }))
  step('extend', () => {
    assert.equal(sim.layTrack(state, [P[1], P[2]]), false)
    assert.ok(sim.layTrack(state, [P[1], sim.cell(10, 8), sim.cell(10, 9), sim.cell(8, 11), P[2]]))
    assert.ok(sim.placeStation(state, P[2], 1))
  })
  step('paper', () => {
    assert.ok(state.markets[1].stock.Paper > 0, 'no paper to carry')
    assert.ok(sim.dispatch(state, shuttle(1, 2, 'Paper'), 'american'))
  })
  step('second', () =>
    assert.ok(sim.dispatch(state, shuttle(0, 1, 'Timber'), 'american')),
  )
  run(() => state.markets[2].delivered.Paper)
  read('meet')
  read('books', () => (game.tab = 'books'))
  read('onward')
  over()
  run(() => state.time > 4 * 12 * valley.secondsPerMonth)
  assert.equal(state.ending, null)
  assert.ok(state.cash > 0)
})

test('Kingsport can be reached instead, after waiting for the money', () => {
  const { sim, state, run } = begin('first')
  const P = sim.towns.map((t) => t.p)
  sim.layTrack(state, [P[0], P[1]])
  sim.placeStation(state, P[1], 1)
  sim.placeStation(state, P[0], 1)
  sim.dispatch(state, shuttle(0, 1, 'Timber'), 'american')
  run(() => state.markets[1].delivered.Timber)
  assert.ok(sim.layTrack(state, [P[1], sim.cell(10, 8), sim.cell(14, 8), P[3]]))
  assert.ok(sim.placeStation(state, P[3], 1))
  assert.ok(sim.dispatch(state, shuttle(1, 3, 'Paper'), 'american'))
})

test('trains in each other’s way wait less with each thing built', () => {
  const { sim, state, game, step, read, run, over } = begin('traffic')
  // The share of the trains' time at red signals over a year from here.
  const held = () => {
    const copy = sim.restore(JSON.stringify(state))
    let seconds = 0
    for (let i = 0; i < 12 * valley.secondsPerMonth; i++) {
      sim.tick(copy, 1)
      seconds += copy.trains.filter((t) => t.held !== null).length
    }
    return seconds / (12 * valley.secondsPerMonth * copy.trains.length)
  }
  assert.ok(sim.jams(state).length, 'no notice of stuck trains')
  const before = held()
  assert.ok(before > 0.4, "held " + before)
  read('held', () => Object.assign(game, { tab: 'inspect', train: 3 }))
  read('where', () => (game.tab = 'signals'))
  step('tower', () => assert.ok(sim.buildTower(state, sim.cell(6, 5))))
  const towered = held()
  assert.ok(towered < before * 0.75, 'with a tower ' + towered)
  step('double', () => {
    for (const block of sim.blocks(state).around(sim.cell(6, 5)))
      assert.ok(sim.doubleTrack(state, block.edges[0][0], block.edges[0][1]))
  })
  const doubled = held()
  assert.ok(doubled < towered / 2, 'with two tracks ' + doubled)
  run(() => state.time % 100 === 0)
  read('waits', () => Object.assign(game, { tab: 'trains', train: 3 }))
  step('off', () => sim.setDispatcher(state, false))
  assert.equal(held(), 0)
  read('choose')
  over()
})

test('money trouble is real, and less after the lesson', () => {
  const { sim, state, game, step, read, run, over } = begin('money')
  const before = result(state, 1)
  assert.ok(before < -40000, 'result ' + before)
  assert.equal(state.trains.every((t) => !t.receipts[0] && !t.receipts[1]), true)
  assert.equal(state.ending, null)
  read('loss', () => (game.tab = 'books'))
  read('find', () => Object.assign(game, { tab: 'trains', train: 1 }))
  step('car', () =>
    assert.ok(sim.reroute(state, 1, shuttle(0, 1, 'Timber'))),
  )
  step('paid', () => run(() => state.markets[1].delivered.Timber))
  step('retire', () => assert.ok(sim.retire(state, 2)))
  step('spur', () => {
    const end = sim.cell(15, 9)
    const [a, b] = state.track.find((line) => line.slice(0, 2).includes(end))
    assert.ok(sim.removeTrack(state, a, b))
  })
  step('bond', () => assert.ok(sim.repayBond(state)))
  read('shares', () => (game.tab = 'shares'))
  read('report', () => (game.tab = 'books'))
  over()
  // The first whole year after.
  const next = Math.ceil(state.time / (12 * valley.secondsPerMonth))
  run(() => state.books.length > 12 * (next + 1))
  assert.ok(result(state, next) > 0, 'after ' + result(state, next))
  assert.ok(state.cash > 0)
  assert.equal(state.ending, null)
})

test('finding freight: the better station, the way back and the spare train', () => {
  const { sim, state, game, step, read, run, over } = begin('freight')
  const P = sim.towns.map((t) => t.p)
  // What there is to pick up in a year at a depot on a square.
  const offers = (p) => {
    const area = sim.coverage(p, 1, state.sites, state.people, state.complex)
    const made = sim.madeAt(area, sim.squaresWithin(state, p, 1))
    return (made.Timber ?? 0) + (made.Grain ?? 0)
  }
  const beside = sim.cell(4, 4)
  read('resources')
  read('compare', () => (game.tab = 'build'))
  step('station', () => {
    assert.ok(sim.layTrack(state, [P[0], beside, P[1]]))
    assert.ok(offers(beside) > offers(P[0]) + 3, 'no more freight')
    assert.ok(sim.placeStation(state, beside, 1))
    assert.ok(sim.placeStation(state, P[1], 1))
  })
  const stops = shuttle(0, 1, 'Mail')
  stops[0].cars.push('Timber', 'Grain')
  step('both', () => assert.ok(sim.dispatch(state, stops, 'american')))
  step('waiting', () => run(() => state.markets[1].delivered.Timber))
  // What a year of each way brings, from here.
  const year = 12 * valley.secondsPerMonth
  const after = (extra) => {
    const copy = sim.restore(JSON.stringify(state))
    if (extra) assert.ok(sim.dispatch(copy, stops, 'american'))
    const before = copy.earned
    for (let i = 0; i < 2 * year; i++) sim.tick(copy, 1)
    return { earned: copy.earned - before, trains: copy.trains }
  }
  const one = after(false),
    two = after(true)
  assert.ok(two.earned - one.earned < one.earned / 2, 'the spare pays too well')
  const filled = (t) => (t.loaded[0] + t.loaded[1]) / (t.run[0] + t.run[1])
  assert.ok(two.earned - one.earned < one.earned / 2, 'the spare pays too well')
  const took = (t) => t.receipts[0] + t.receipts[1]
  assert.ok(two.trains.every((t) => took(t) <= took(one.trains[0])))
  step('spare', () => assert.ok(sim.dispatch(state, stops, 'american')))
  run(() => state.time > 3 * year)
  read('filled', () => Object.assign(game, { tab: 'trains', train: 2 }))
  read('change')
  over()
  assert.ok(state.cash > 0)
})

test('a station in the wrong place can be upgraded to reach the farm', () => {
  const { lesson, sim, state, game } = begin('freight')
  const P = sim.towns.map((t) => t.p)
  sim.layTrack(state, [P[0], P[1]])
  sim.placeStation(state, P[0], 1)
  sim.placeStation(state, P[1], 1)
  const station = lesson.steps.find((s) => s.id === 'station')
  assert.equal(stepDone(station, game), false)
  assert.ok(sim.enlarge(state, 0))
  assert.equal(stepDone(station, game), true)
})

test('a step done early is passed over', () => {
  const { lesson, sim, state, game } = begin('first')
  sim.layTrack(state, [sim.towns[0].p, sim.towns[1].p])
  assert.equal(lesson.steps[advance(lesson, 0, game)].id, 'stations')
})
