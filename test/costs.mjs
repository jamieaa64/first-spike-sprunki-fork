import test from 'node:test'
import assert from 'node:assert/strict'
import { settle } from './support/settle.mjs'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { rate } from '../src/rules/pay.ts'
import { scenarios, valley } from '../src/maps/scenarios.ts'
import { catalog, engines, engineModel, stocks, travelSeconds } from '../src/engines/engines.ts'
import { accounts, closing } from '../src/rules/books.ts'

function railway(options = {}, cash) {
  const sim = createSimulation({ ...valley, ...options })
  const s = sim.fresh(cash)
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  settle(s, { engineShops: false })
  return { sim, s }
}
const month = valley.secondsPerMonth

test('the express wins with two cars and the freight engine wins with six', () => {
  const times = (cars) =>
    ['atlantic', 'mikado'].map((id) => travelSeconds(20, engineModel(id), cars))
  assert.deepEqual(times(2), [32, 37])
  assert.deepEqual(times(6), [43, 41])
})

test('a month bills trains, stations and track, with nothing before it ends', () => {
  // Close before the first arrival so the train still owes full upkeep.
  const { sim, s } = railway({ secondsPerMonth: 5 })
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Passengers', 2), 'american'))
  sim.tick(s, s.calendar.secondsPerMonth - 1)
  assert.equal(s.books[0].trainUpkeep, 0)
  sim.tick(s, 1)
  // An engine and two cars. Two depots and six squares of track, each of which
  // stands for four.
  assert.equal(sim.yearlyUpkeep(s, s.trains[0]), 2000)
  assert.equal(s.books[0].trainUpkeep, -167)
  assert.equal(s.books[0].lineUpkeep, -1133)
  assert.equal(closing(s.books[0]), s.books[1].opening)
})

test('upkeep climbs with age and a new engine resets it', () => {
  const { sim, s } = railway({}, 5000000)
  // Riders, so that the train passes the shop in every period.
  sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'american')
  const t = s.trains[0]
  const costs = [0, 1, 10, 20].map((years) => {
    // Late enough in the month to have passed the shop.
    sim.tick(s, years * 12 * month + (years && 19) - s.time)
    assert.equal(sim.age(s, t), years)
    // The free engine shop at Pine Ridge services the train as it passes.
    assert.equal(sim.serviced(s, t), years > 0)
    const due = sim.yearlyUpkeep(s, t)
    const full = sim.yearlyUpkeep(s, { ...t, serviced: -1 })
    assert.equal(due, full - 250 * years)
    return full
  })
  assert.deepEqual(costs, [1500, 2000, 6500, 11500])
  const cash = s.cash
  assert.ok(sim.replaceEngine(s, t.id, 'consolidation'))
  assert.equal(s.cash, cash - engineModel('consolidation').price)
  assert.equal(sim.age(s, t), 0)
  assert.equal(sim.yearlyUpkeep(s, { ...t, serviced: -1 }), 1500)
  assert.ok(sim.restore(JSON.stringify(s)))
})

test('cash can fall below zero, costs 12 percent a year, and still reloads', () => {
  const { sim, s: start } = railway()
  let s = start
  s.cash = s.books[0].opening = 10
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
  assert.equal(sim.dispatch(s, shuttle(0, 1, 'Mail'), 'american'), false)
  assert.ok(sim.restore(JSON.stringify(s)))
})

test('engines enter and leave the shop by year, and there is always a choice', () => {
  for (const [year, ids] of [
    [1830, ['best-friend']],
    [1840, ['best-friend', 'grasshopper', 'norris']],
    [1851, ['norris', 'american', 'camel']],
    [1872, ['american', 'camel', 'mogul', 'consolidation', 'ten-wheeler']],
  ])
    assert.deepEqual(
      catalog(year).map((e) => e.id),
      ids,
    )
  for (let year = 1830; year <= 1972; year++) assert.ok(catalog(year).length)
  for (let year = 1872; year <= 1972; year++)
    assert.ok(catalog(year).length > 1)
  const { sim, s } = railway({ year: 1897 }, 5000000)
  sim.dispatch(s, shuttle(0, 1, 'Timber'), 'american')
  sim.tick(s, 12 * month)
  assert.equal(
    sim.service(s, shuttle(1, 0, 'Mail'), 'american').error,
    'Choose an engine that is for sale.',
  )
  assert.equal(sim.replaceEngine(s, 1, 'american'), false)
  assert.equal(sim.replaceEngine(s, 1, 'mikado'), false)
  const trips = s.trains[0].trips
  sim.tick(s, 12 * month)
  assert.ok(s.trains[0].trips > trips)
  assert.equal(new Set(engines.map((e) => e.id)).size, engines.length)
})

test('replacing an engine anywhere on the line delivers each load once', () => {
  for (const cargo of ['Passengers', 'Timber'])
    for (let at = 0; at < 48; at += 3) {
      const { sim, s } = railway({}, 5000000)
      sim.dispatch(s, shuttle(0, 1, cargo), 'american')
      sim.tick(s, at)
      const t = s.trains[0]
      const cars = structuredClone(t.cars)
      const { moving, trips, revenue } = t
      const stop = t.at
      assert.ok(sim.replaceEngine(s, t.id, 'ten-wheeler'))
      assert.equal(t.duration, 15)
      assert.deepEqual([t.moving, t.at, t.cars], [moving, stop, cars])
      assert.deepEqual(sim.restore(JSON.stringify(s)), s)
      const load = cars[0]?.load
      if (!load) continue
      while (t.trips === trips) sim.tick(s, 1)
      // Pay follows the time the load actually took.
      const pay = rate(cargo, Math.hypot(6, 4), s.time - load.since, 1872, 1872, 4)
      assert.equal(t.revenue - revenue, Math.round(load.amount * pay))
    }
})

test('retiring a train loses its load, frees its order and keeps the town served', () => {
  const { sim, s } = railway({}, 5000000)
  // Room for both, so that the timber does not pull over for the mail.
  for (const line of s.track) line[3] = true
  s.markets[0].stock.Timber = 6
  sim.dispatch(s, shuttle(0, 1, 'Timber', 3), 'american')
  sim.dispatch(s, shuttle(0, 1, 'Mail'), 'american')
  sim.tick(s, 26)
  assert.equal(sim.objective(s).served, 2)
  while (!s.trains[0].cars.some((car) => car.load)) sim.tick(s, 1)
  const { cash } = s
  const orders = s.markets[1].orders.Timber
  const loaded = s.trains[0].cars.filter((car) => car.load).length
  assert.ok(loaded > 0)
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
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Timber'), 'american'))
  assert.equal(s.trains[0].id, 3)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('last year’s receipts roll over in January', () => {
  const { sim, s } = railway()
  sim.dispatch(s, shuttle(0, 1, 'Mail'), 'american')
  sim.tick(s, 12 * month - 1)
  const [earned] = s.trains[0].receipts
  assert.ok(earned > 0)
  assert.equal(earned, s.trains[0].revenue)
  sim.tick(s, 1)
  assert.equal(s.trains[0].receipts[1], earned)
})

test('a new century of clock time matches however it is stepped', () => {
  const { sim, s } = railway()
  sim.dispatch(s, shuttle(0, 1, 'Mail', 2), 'ten-wheeler')
  const steps = structuredClone(s)
  sim.tick(s, 1200)
  for (let i = 0; i < 4800; i++) sim.tick(steps, 0.25)
  assert.deepEqual(steps, s)
  assert.ok(engineModel(s.trains[0].engine))
})

test('individual train upkeep reconciles with the books across January and reload', () => {
  const { sim, s } = railway()
  sim.dispatch(s, shuttle(0, 1, 'Timber'), 'american')
  sim.dispatch(s, shuttle(0, 1, 'Mail', 2), 'ten-wheeler')
  sim.tick(s, 13 * month)
  const fresh = sim.restore(JSON.stringify(s))
  for (const [slot, books] of [
    [0, s.books.slice(12)],
    [1, s.books.slice(0, 12)],
  ]) {
    assert.equal(
      fresh.trains.reduce((sum, t) => sum + t.upkeep[slot], 0),
      -books.reduce((sum, b) => sum + b.trainUpkeep, 0),
    )
  }
  fresh.trains[0].upkeep[0] = -1
  assert.throws(() => sim.restore(JSON.stringify(fresh)))
})

test('the British shops always have an engine, from 1828 past 1970', () => {
  const british = (year) => catalog(year, stocks.britain).map((e) => e.id)
  assert.deepEqual(british(1828), ['royal-george'])
  assert.deepEqual(british(1830), ['royal-george', 'rocket', 'planet'])
  assert.deepEqual(british(1872), ['iron-duke', 'dx-goods', 'stirling'])
  for (let year = 1828; year <= 1975; year++) assert.ok(british(year).length)
  for (let year = 1830; year <= 1965; year++)
    assert.ok(british(year).length > 1, String(year))
  assert.ok(british(1950).every((id) => !catalog(1950).some((e) => e.id === id)))
})

test('land in a town costs more than open country, on the large maps', () => {
  const west = createSimulation(scenarios.find(({ id }) => id === 'western-usa'))
  const s = west.fresh()
  // A farm at the door would take the place of a town square.
  s.sites = []
  const p = west.towns.findIndex(({ name }) => name === 'Chicago')
  const { p: center } = west.towns[p]
  const beside = center - 1
  const into = () => west.edgeCost(s, beside, center) - west.plainCost(beside, center)
  const large = into()
  assert.ok(large > 20000)
  // Open country has no such cost, and a village less than a city.
  assert.equal(west.landCost(s, center - 8, center - 7), 0)
  s.people[p] = 2
  assert.ok(into() < large && into() > 0)
  s.people[p] = 0
  assert.equal(into(), 0)
  // The quote says what of its price is land.
  s.people[p] = 9
  const quote = west.trackQuote(s, [center - 4, center])
  assert.equal(quote.cost - quote.land, 4 * west.plainCost(0, 1))
  const small = createSimulation(scenarios.find(({ id }) => id === 'iron-valley'))
  assert.equal(small.landCost(small.fresh(), small.towns[0].p, small.towns[0].p + 1), 0)
})
