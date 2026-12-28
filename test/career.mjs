import test from 'node:test'
import assert from 'node:assert/strict'
import {
  difficultyFactor,
  levels,
  postFor,
  posts,
  retirementScore,
  yearPoints,
} from '../src/rules/career.ts'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'

const sim = createSimulation(valley)
// A month a second keeps whole careers short.
const fast = createSimulation({ ...valley, secondsPerMonth: 1 })
const plain = (s) => JSON.parse(JSON.stringify(s))
const reloads = (s, world = fast) =>
  assert.deepEqual(plain(world.restore(JSON.stringify(s))), plain(s))
// A game that cannot be lost to stockholders.
function game(level = 'branch', world = fast) {
  const s = world.fresh(10000000)
  world.setLevel(s, level)
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  return s
}

test('a new game is on the easiest level, with 40 years', () => {
  const s = sim.fresh()
  assert.equal(s.level, 'branch')
  assert.equal(s.years, 40)
  assert.deepEqual(
    levels.map(({ years }) => years),
    [40, 60, 80, 100],
  )
})

test('a career ends exactly on time, however the clock is stepped', () => {
  for (const { id, years } of levels) {
    const end = 12 * years
    const s = game(id)
    fast.tick(s, end - 1)
    assert.equal(s.ending, null)
    reloads(s)
    fast.tick(s, 1)
    assert.equal(s.ending, 'retired')
    assert.equal(s.time, end)
    assert.match(s.news.text, /You have retired/)
    reloads(s)
    const big = game(id)
    fast.tick(big, end + 500)
    assert.deepEqual(plain(big), plain(s))
    const small = game(id)
    while (!small.ending) fast.tick(small, 0.5)
    assert.deepEqual(plain(small), plain(s))
    const after = plain(s)
    fast.tick(s, 100)
    assert.deepEqual(plain(s), after)
  }
})

test('the president can retire early, once', () => {
  const s = game()
  fast.tick(s, 30)
  assert.ok(fast.endCareer(s))
  assert.equal(s.ending, 'retired')
  assert.equal(fast.endCareer(s), false)
  fast.tick(s, 100)
  assert.equal(s.time, 30)
  assert.equal(fast.retirement(s).years, 2)
  assert.equal(fast.retirement(s).ousted, false)
  reloads(s)
})

test('the score follows the sum, a step at a time', () => {
  // $123,456 after 30 years with two other railroads, forced out, at 70%.
  // 12,345 × 100 ÷ 50 = 24,690. Half again is 37,035. Three quarters of
  // that is 27,776, and 70% of that is 19,443.
  const r = retirementScore(123456, 30, 2, true, 70, 100000)
  assert.deepEqual(
    [r.service, r.controlled, r.retained, r.score],
    [24690, 37035, 27776, 19443],
  )
  assert.equal(r.servicePercent, 20)
  assert.equal(r.bonusPercent, 150)
  assert.deepEqual(
    [0, 1, 2, 3].map(
      (n) => retirementScore(100000, 30, n, false, 100, 100000).controlled,
    ),
    [20000, 25000, 30000, 40000],
  )
  assert.ok(retirementScore(100000, 60, 0, false, 100, 100000).score < 20000)
  assert.equal(retirementScore(-5000, 10, 0, false, 100, 100000).score, 0)
  // The first year counts as one.
  assert.equal(
    retirementScore(21000, 0, 0, false, 100, 100000).service,
    retirementScore(21000, 1, 0, false, 100, 100000).service,
  )
})

test('every post can be reached', () => {
  assert.equal(posts.length, 10)
  assert.equal(new Set(posts.map(({ name }) => name)).size, posts.length)
  posts.forEach((post, i) => {
    assert.equal(postFor(post.from), post)
    if (i) assert.equal(postFor(post.from - 1), posts[i - 1])
    // A net worth that brings exactly this score after twenty years.
    assert.equal(
      retirementScore(post.from * 4, 20, 0, false, 100, 1e8).post,
      post,
      post.name,
    )
  })
})

test('the difficulty factor runs from 10% to 100%', () => {
  const factor = (level, ...options) =>
    difficultyFactor(0, 0, yearPoints(level, ...options))
  assert.deepEqual(
    levels.map(({ id }) => [
      factor(id, false, false, false),
      factor(id, false, true, false),
      factor(id, true, true, false),
      factor(id, true, true, true),
    ]),
    [
      [10, 15, 20, 25],
      [30, 35, 40, 45],
      [50, 60, 70, 80],
      [70, 80, 90, 100],
    ],
  )
})

test('a year counts signals only if they were on all of it', () => {
  const s = game('trunk')
  s.complex = false
  const factor = () => fast.retirement(s).factor
  // They start off. Turned on before the first train, the year counts.
  assert.equal(factor(), 50)
  fast.setDispatcher(s, true)
  assert.equal(factor(), 60)
  assert.ok(fast.build(s, [fast.towns[0].p, fast.towns[1].p]))
  assert.ok(fast.dispatch(s, shuttle(0, 1, 'Passengers'), 'american'))
  fast.setDispatcher(s, false)
  fast.setDispatcher(s, true)
  assert.equal(factor(), 50)
  fast.tick(s, 12)
  assert.equal(factor(), 50)
  fast.tick(s, 12)
  assert.equal(factor(), 55)
  // Off for a whole year, then on: that year and the one after.
  fast.setDispatcher(s, false)
  fast.tick(s, 12)
  reloads(s)
  fast.setDispatcher(s, true)
  fast.tick(s, 12)
  // Two full years with signals in four: 10, 12, 10 and 10 points.
  assert.equal(factor(), 52)
  reloads(s)
})

test('harder levels pay less for the same delivery', () => {
  const run = (level) => {
    const s = game(level, sim)
    assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
    assert.ok(sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'american'))
    const quoted = sim.forecast(s, s.trains[0].stops, 'american').loads[0][0].pay
    while (!s.passengers.fares) sim.tick(s, 1)
    return [quoted, s.passengers.fares]
  }
  const [easy, hard] = [run('branch'), run('continental')]
  for (let i = 0; i < 2; i++)
    assert.ok(Math.abs(hard[i] - (easy[i] * 4) / 7) <= 1, `${hard} ${easy}`)
})

test('restore refuses a career that does not add up', () => {
  const s = game('main')
  fast.tick(s, 30)
  reloads(s)
  for (const change of [
    (b) => (b.version = 20),
    (b) => delete b.level,
    (b) => (b.level = 'tycoon'),
    (b) => (b.years = 59),
    (b) => (b.years = 60.5),
    (b) => delete b.points,
    (b) => (b.points = -1),
    (b) => (b.points = 41),
    (b) => (b.unsignalled = 1),
    (b) => (b.ending = 'resigned'),
    (b) => (b.time = 720),
  ]) {
    const bad = plain(s)
    change(bad)
    assert.throws(() => fast.restore(JSON.stringify(bad)), String(change))
  }
})

test('a new company earns retirement credit only as it carries traffic', () => {
  const s = game('continental', sim)
  assert.equal(sim.retirement(s).score, 0)
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'american'))
  assert.equal(sim.retirement(s).score, 0)
  sim.tick(s, s.trains[0].duration)
  assert.ok(s.passengers.fares > 0)
  assert.equal(sim.retirement(s).score, s.passengers.fares)
})

test('in a basic economy a moderate city buys everything', () => {
  const s = sim.fresh()
  const kingsport = sim.towns.findIndex(({ name }) => name === 'Kingsport')
  const wants = () => sim.areasOf(s)[kingsport].buys
  const needs = wants()
  assert.ok(!needs.includes('Timber'))
  s.complex = false
  for (const cargo of ['Timber', 'Paper', 'Food', 'Mail'])
    assert.ok(wants().includes(cargo), cargo)
  s.people[kingsport] = 2
  assert.deepEqual(wants(), needs)
  assert.deepEqual(plain(sim.restore(JSON.stringify(s))), plain(s))
})
