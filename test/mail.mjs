import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim.ts'
import { valley } from '../src/scenarios.ts'
import { maxOrders } from '../src/market.ts'
import { settle } from './support/settle.mjs'

// No month closes, so towns, industries and the economy stay as set.
const sim = createSimulation({ ...valley, secondsPerMonth: 1e6 })
const [pine, mill] = [0, 1]
const birchCamp = valley.towns.length
const plain = (s) => JSON.parse(JSON.stringify(s))
function line(...ends) {
  const s = sim.fresh(100000)
  const [a, b] = ends.length ? ends : [pine, mill]
  assert.ok(sim.build(s, [sim.towns[a].p, sim.towns[b].p]))
  return settle(s)
}
// Mail that appears at a town in each normal interval, emptied as it arrives.
function made(s, town, seconds) {
  const loads = []
  s.markets[town].stock.Mail = 0
  for (let second = 1; second <= seconds; second++) {
    sim.tick(s, 1)
    const n = s.markets[town].stock.Mail
    if (s.time % 8 === 0) loads.push(n)
    else assert.equal(n, 0)
    s.markets[town].stock.Mail = 0
  }
  return loads
}

test('a larger town or station sends more mail', () => {
  // Seven intervals of eight seconds fall in the first minute. A town of size
  // n sends n/5 loads in each, so floor(7n/5) in all.
  for (const [size, reach, expected] of [
    [3, 1, [0, 1, 0, 1, 1, 0, 1]],
    [5, 1, [1, 1, 1, 1, 1, 1, 1]],
    [10, 1, [2, 2, 2, 2, 2, 2, 2]],
    [20, 1, [4, 4, 4, 4, 4, 4, 4]],
    [5, 2, [1, 2, 1, 2, 1, 2, 1]],
    [20, 3, [8, 8, 8, 8, 8, 8, 8]],
  ]) {
    const s = line()
    s.people[pine] = size
    s.reach[pine] = reach
    assert.deepEqual(made(s, pine, 60), expected, size + ' at ' + reach)
  }
})

test('mail follows the economy', () => {
  // Size 10 sends 2 loads in normal times, 4/3 in the worst and 8/3 in the best.
  for (const [climate, total] of [
    [0, 9],
    [2, 14],
    [4, 18],
  ]) {
    const s = line()
    s.people[pine] = 10
    s.climate = climate
    assert.equal(
      made(s, pine, 60).reduce((a, b) => a + b),
      total,
    )
  }
})

test('a change of size brings no burst or gap', () => {
  const s = line()
  s.people[pine] = 3
  made(s, pine, 403)
  s.people[pine] = 20
  assert.deepEqual(made(s, pine, 24), [4, 4, 4])
  s.people[pine] = 5
  assert.deepEqual(made(s, pine, 24), [1, 1, 1])
})

test('farms, camps and mines send no mail', () => {
  const s = line(birchCamp, mill)
  assert.equal(sim.mail(s)[birchCamp], 0)
  assert.ok(made(s, birchCamp, 600).every((n) => n === 0))
})

test('a town that takes mail never runs short of orders', () => {
  const s = line()
  s.markets[mill].orders.Mail = 0
  sim.tick(s, 8)
  assert.equal(s.markets[mill].orders.Mail, maxOrders)
})

test('mail is the same in one tick or many, and after a reload', () => {
  const start = () => {
    const s = line()
    s.people[pine] = 17
    s.people[mill] = 3
    s.climate = 3
    assert.ok(sim.dispatch(s, shuttle(pine, mill, 'Mail', 3), 'american'))
    return s
  }
  const once = start()
  sim.tick(once, 300)
  let split = start()
  for (let i = 0; i < 600; i++) {
    sim.tick(split, 0.5)
    if (i === 251) split = sim.restore(JSON.stringify(split))
  }
  assert.deepEqual(plain(split), plain(once))
})
