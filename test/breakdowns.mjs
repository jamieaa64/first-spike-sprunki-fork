import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'
import { breakdownChance, repairTime } from '../src/engines/engines.ts'

const sim = createSimulation(valley)
const month = valley.secondsPerMonth
const plain = (s) => JSON.parse(JSON.stringify(s))
// One train on single track, already running, with an engine this many years old.
function railway(age = 0) {
  const s = sim.fresh(100000000)
  sim.setDispatcher(s, true)
  s.competition = 'off'
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  const stops = [0, 1].map((town) => ({
    town,
    cars: ['Passengers'],
    wait: 'none',
  }))
  assert.ok(sim.dispatch(s, stops, 'american'))
  s.trains[0].bought = -12 * age
  while (!(s.trains[0].moving && s.trains[0].held === null)) sim.tick(s, 1)
  return s
}

test('the chance grows with age, has a limit and falls with service', () => {
  assert.equal(breakdownChance(0, false), 0)
  assert.equal(breakdownChance(10, false), 0)
  assert.ok(breakdownChance(11, false) > 0)
  assert.ok(breakdownChance(20, false) > breakdownChance(15, false))
  assert.equal(breakdownChance(80, false), breakdownChance(30, false))
  assert.equal(breakdownChance(20, true), breakdownChance(20, false) / 4)
})
test('old engines break down, serviced ones less, new ones never', () => {
  const count = (age, serviced) => {
    let broken = 0
    const s = base[age]
    const t = s.trains[0]
    s.seed = 1
    for (let i = 0; i < 4000; i++) {
      t.broken = 0
      t.serviced = serviced ? 0 : -1
      sim.breakDown(s, month)
      if (t.broken) broken++
    }
    return broken
  }
  const base = { 5: railway(5), 40: railway(40) }
  assert.equal(count(5, false), 0)
  const neglected = count(40, false)
  const kept = count(40, true)
  assert.ok(neglected > 140 && neglected < 260, String(neglected))
  assert.ok(kept > 20 && kept < 90, String(kept))
})
test('a broken train stands, keeps its block and then goes on', () => {
  const s = railway()
  const t = s.trains[0]
  const { elapsed } = t
  t.broken = repairTime
  assert.deepEqual(sim.position(s, t, 0.9), sim.position(s, t))
  assert.equal(sim.clear(s, sim.blockAhead(s, t)), false)
  const cars = plain(t.cars)
  sim.tick(s, repairTime)
  assert.equal(t.elapsed, elapsed)
  assert.equal(t.broken, 0)
  assert.deepEqual(plain(t.cars), cars)
  sim.tick(s, 1)
  assert.equal(t.elapsed, elapsed + 1)
})
test('a new engine ends the breakdown', () => {
  const s = railway()
  s.trains[0].broken = repairTime
  assert.ok(sim.replaceEngine(s, 1, 'american'))
  assert.equal(s.trains[0].broken, 0)
})
test('a train broken down short of a lost bridge falls only when it moves', () => {
  const s = sim.fresh(100000000)
  sim.setDispatcher(s, true)
  s.competition = 'off'
  assert.ok(sim.build(s, [sim.towns[1].p, sim.towns[3].p], 'trestle'))
  const stops = [1, 3].map((town) => ({ town, cars: ['Mail'], wait: 'none' }))
  assert.ok(sim.dispatch(s, stops, 'american'))
  const t = s.trains[0]
  while (!(t.moving && t.held === null)) sim.tick(s, 1)
  t.elapsed = 0
  t.broken = repairTime
  s.washout = sim.bridges(s)[0].map(([a, b]) => [a, b])
  sim.tick(s, repairTime)
  assert.equal(s.trains.length, 1)
  sim.tick(s, 30)
  assert.equal(s.trains.length, 0)
})
test('a breakdown is saved, and impossible ones are refused', () => {
  const s = railway()
  s.trains[0].broken = 4
  assert.deepEqual(sim.restore(JSON.stringify(s)), plain(s))
  for (const broken of [-1, 1.5, repairTime + 1, undefined]) {
    const bad = plain(s)
    bad.trains[0].broken = broken
    assert.throws(() => sim.restore(JSON.stringify(bad)), /Invalid save/)
  }
  const waiting = plain(s)
  waiting.trains[0].held = 0
  assert.throws(() => sim.restore(JSON.stringify(waiting)), /Invalid save/)
})
test('split time advances give the same breakdowns', () => {
  const s = railway(40)
  // Without a shop its engine is never serviced, so it breaks down more.
  s.engineShops.fill(false)
  const whole = plain(s)
  const split = plain(s)
  let told = false
  sim.tick(whole, 240 * month)
  for (let i = 0; i < 480 * month; i++) {
    sim.tick(split, 0.5)
    told ||= [split.news, ...split.papers].some((n) => /broken down/.test(n?.text))
  }
  assert.deepEqual(plain(split), plain(whole))
  assert.ok(told)
})
