import test from 'node:test'
import assert from 'node:assert/strict'
import { settle } from './support/settle.mjs'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'
import { closing, receipts } from '../src/rules/books.ts'
import { amenities } from '../src/rules/stations.ts'

function railway(...kinds) {
  const sim = createSimulation(valley)
  const s = sim.fresh(5000000)
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  settle(s, { engineShops: false })
  for (const kind of kinds) assert.ok(sim.buildAmenity(s, 1, kind))
  return { sim, s }
}
const lodging = (s) => s.books.reduce((n, book) => n + book.lodging, 0)

test('arriving riders pay at a restaurant, and twice that at a hotel', () => {
  for (const [kinds, each] of [
    [[], 0],
    [['restaurants'], 250],
    [['hotels'], 500],
    [['restaurants', 'hotels'], 750],
  ]) {
    const { sim, s } = railway(...kinds)
    sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'american')
    const [t] = s.trains
    while (!t.trips) sim.tick(s, 1)
    // The first riders all get off where the restaurant is.
    assert.ok(s.passengers.riders > 0)
    assert.equal(lodging(s), s.passengers.riders * each)
    // It is the company's income, not the train's.
    assert.equal(t.revenue, s.passengers.fares)
    const book = s.books.at(-1)
    assert.equal(closing(book), s.cash)
    assert.equal(receipts(book), book.fares + book.lodging)
    assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  }
})

test('mail and other stations bring a restaurant nothing', () => {
  const { sim, s } = railway('restaurants')
  sim.dispatch(s, shuttle(0, 1, 'Mail'), 'american')
  sim.tick(s, 200)
  assert.ok(s.earned > 0)
  assert.equal(lodging(s), 0)
})

test('one of each to a station, paid in full and counted as property', () => {
  const { sim, s } = railway()
  const { cash } = s
  const worth = sim.worth(s)
  assert.ok(sim.buildAmenity(s, 0, 'hotels'))
  assert.equal(s.cash, cash - amenities.hotels.price)
  assert.equal(sim.worth(s), worth)
  assert.equal(sim.buildAmenity(s, 0, 'hotels'), false)
  // No station, no hotel.
  assert.equal(sim.buildAmenity(s, 2, 'hotels'), false)
  s.cash = amenities.restaurants.price - 1
  assert.equal(sim.buildAmenity(s, 0, 'restaurants'), false)
})
