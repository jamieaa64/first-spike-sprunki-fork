import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createSimulation } from '../src/sim.ts'
import { valley } from '../src/scenarios.ts'
import { catalog, engines, engineModel } from '../src/engines.ts'
import { accounts, closing } from '../src/books.ts'

const fixture = (name) =>
  readFileSync(new URL('./fixtures/' + name + '.json', import.meta.url), 'utf8')
function railway(options = {}, cash) {
  const sim = createSimulation({ ...valley, ...options })
  const s = sim.fresh(cash)
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  return { sim, s }
}
const month = valley.secondsPerMonth

test('a month bills trains, stations and track, with nothing before it ends', () => {
  const { sim, s } = railway()
  assert.ok(sim.dispatch(s, 0, 1, 'sparrow', 'Passengers', 2))
  sim.tick(s, month - 1)
  assert.equal(s.books[0].trainUpkeep, 0)
  sim.tick(s, 1)
  // 16,000 × 4% + 2 cars × 150 = 940. Two stations and six segments = 1,040.
  assert.equal(sim.yearlyUpkeep(s, s.trains[0]), 940)
  assert.equal(s.books[0].trainUpkeep, -78)
  assert.equal(s.books[0].lineUpkeep, -87)
  assert.equal(closing(s.books[0]), s.books[1].opening)
})

test('upkeep climbs with age and a new engine resets it', () => {
  const { sim, s } = railway({}, 500000)
  sim.dispatch(s, 0, 1, 'sparrow', 'Mail')
  const t = s.trains[0]
  const costs = [0, 1, 10, 20].map((years) => {
    sim.tick(s, years * 12 * month - s.time)
    assert.equal(sim.age(s, t), years)
    return sim.yearlyUpkeep(s, t)
  })
  assert.deepEqual(costs, [790, 910, 1990, 3190])
  const cash = s.cash
  assert.ok(sim.replaceEngine(s, t.id, 'drover'))
  assert.equal(s.cash, cash - 24000)
  assert.equal(sim.age(s, t), 0)
  assert.equal(sim.yearlyUpkeep(s, t), 1110)
  assert.ok(sim.restore(JSON.stringify(s)))
})

test('cash can fall below zero, costs 12 percent a year, and still reloads', () => {
  const { sim, s: start } = railway()
  let s = start
  s.cash = s.books[0].opening = 100
  s.books[0].construction = 0
  sim.tick(s, 12 * month - 1)
  const before = s.cash
  assert.ok(before < 0)
  s = sim.restore(JSON.stringify(s))
  sim.tick(s, 1)
  const last = s.books[11]
  assert.equal(last.interest, Math.round((before + last.lineUpkeep) * 0.12))
  assert.ok(last.interest < 0)
  assert.ok(s.books.slice(0, 11).every((b) => b.interest === 0))
  // Nothing can be bought on credit, but a debt never blocks a reload.
  assert.equal(sim.dispatch(s, 0, 1, 'sparrow', 'Mail'), false)
  assert.ok(sim.restore(JSON.stringify(s)))
})

test('engines enter and leave the shop by year, and there is always a choice', () => {
  assert.deepEqual(
    catalog(1872).map((e) => e.id),
    ['sparrow', 'red-swift'],
  )
  for (let year = 1872; year <= 1972; year++)
    assert.ok(catalog(year).length > 1)
  const { sim, s } = railway({ year: 1897 }, 500000)
  sim.dispatch(s, 0, 1, 'sparrow', 'Mail')
  sim.tick(s, 12 * month)
  assert.equal(sim.service(s, 1, 0, 'sparrow', 'Mail').error.length > 0, true)
  assert.equal(sim.replaceEngine(s, 1, 'sparrow'), false)
  assert.equal(sim.replaceEngine(s, 1, 'ox'), false)
  const trips = s.trains[0].trips
  sim.tick(s, 12 * month)
  assert.ok(s.trains[0].trips > trips)
  assert.equal(new Set(engines.map((e) => e.id)).size, engines.length)
})

test('replacing an engine anywhere on the line delivers each load once', () => {
  for (const cargo of ['Passengers', 'Timber'])
    for (let at = 0; at < 16; at++) {
      const { sim, s } = railway({}, 500000)
      sim.dispatch(s, 0, 1, 'sparrow', cargo)
      sim.tick(s, at)
      const t = s.trains[0]
      const { loaded, pay, trips, revenue } = t
      const outbound = t.elapsed < t.duration
      assert.ok(sim.replaceEngine(s, t.id, 'red-swift'))
      assert.equal(t.duration, 5)
      assert.equal(t.elapsed < t.duration, outbound)
      assert.deepEqual([t.loaded, t.pay], [loaded, pay])
      sim.restore(JSON.stringify(s))
      while (loaded && t.trips === trips) sim.tick(s, 1)
      if (loaded) assert.equal(t.revenue - revenue, loaded * pay)
    }
})

test('retiring a train loses its load, frees its order and keeps the town served', () => {
  const { sim, s } = railway({}, 500000)
  sim.dispatch(s, 0, 1, 'sparrow', 'Timber', 3)
  sim.dispatch(s, 0, 1, 'sparrow', 'Mail')
  sim.tick(s, 8)
  assert.equal(sim.objective(s).served, 2)
  sim.tick(s, 13)
  const { cash } = s
  const orders = s.markets[1].orders.Timber
  assert.ok(s.trains[0].loaded > 0)
  const { loaded } = s.trains[0]
  assert.ok(sim.retire(s, 1))
  assert.equal(sim.retire(s, 1), false)
  assert.equal(s.cash, cash)
  assert.equal(s.markets[1].orders.Timber, Math.min(6, orders + loaded))
  assert.deepEqual(
    s.trains.map((t) => t.id),
    [2],
  )
  sim.retire(s, 2)
  assert.equal(sim.objective(s).served, 2)
  assert.ok(sim.dispatch(s, 0, 1, 'sparrow', 'Timber'))
  assert.equal(s.trains[0].id, 3)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('last year’s receipts roll over in January', () => {
  const { sim, s } = railway()
  sim.dispatch(s, 0, 1, 'sparrow', 'Mail')
  sim.tick(s, 12 * month - 1)
  const [earned] = s.trains[0].receipts
  assert.ok(earned > 0)
  assert.equal(earned, s.trains[0].revenue)
  sim.tick(s, 1)
  assert.equal(s.trains[0].receipts[1], earned)
})

test('a version 5 save gains costs without a bill for the past', () => {
  const sim = createSimulation(valley)
  const old = JSON.parse(fixture('iron-valley-v5'))
  const s = sim.restore(fixture('iron-valley-v5'))
  assert.equal(s.version, 6)
  assert.deepEqual([s.cash, s.time], [old.cash, old.time])
  assert.deepEqual(s.served, [true, true, false, false, false])
  assert.ok(s.trains.every((t) => sim.age(s, t) === 0))
  for (const b of s.books) for (const a of accounts) assert.ok(a in b)
  sim.tick(s, 20)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('a new century of clock time matches however it is stepped', () => {
  const { sim, s } = railway()
  sim.dispatch(s, 0, 1, 'red-swift', 'Mail', 2)
  const steps = structuredClone(s)
  sim.tick(s, 1200)
  for (let i = 0; i < 4800; i++) sim.tick(steps, 0.25)
  assert.deepEqual(steps, s)
  assert.ok(engineModel(s.trains[0].engine))
})
