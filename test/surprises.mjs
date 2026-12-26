import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation } from '../src/sim.ts'
import { eastern, valley } from '../src/scenarios.ts'
import { embezzled, financing } from '../src/books.ts'
import { oddNews, serpent } from '../src/surprises.ts'

test('embezzled money is cash, but never earnings, and stays in the books', () => {
  const sim = createSimulation(valley)
  const s = sim.fresh()
  const worth = sim.worth(s)
  const half = valley.cash / 2
  assert.equal(sim.embezzle(s), half)
  assert.equal(sim.embezzle(s), half)
  assert.equal(s.cash, 2 * valley.cash)
  assert.equal(sim.worth(s), worth + 2 * half)
  assert.equal(embezzled(s.books), 2 * half)
  assert.ok(financing.includes('embezzled'))
  assert.match(s.news.text, /auditor/)
  // With no receipts the score stays at nothing.
  assert.equal(sim.retirement(s).score, 0)
  assert.ok(sim.restore(JSON.stringify(s)))
  sim.endCareer(s)
  assert.equal(sim.embezzle(s), 0)
})

test('news from elsewhere comes once, on the map it belongs to', () => {
  assert.match(oddNews('western-usa', 1869, 5, []), /golden spike/)
  assert.equal(oddNews('western-usa', 1869, 6, []), '')
  assert.equal(oddNews('england', 1869, 5, []), '')
  assert.match(oddNews('england', 1829, 10, []), /Rainhill/)
  assert.match(oddNews('europe', 1981, 9, []), /TGV/)
  // Tall tales need a station and an April.
  assert.equal(oddNews('europe', 1902, 3, []), '')
  assert.match(oddNews('europe', 1902, 3, ['Paris']), /Paris/)
  assert.equal(oddNews('europe', 1903, 3, ['Paris']), '')
})

test('the news reaches a running game', () => {
  const sim = createSimulation(eastern)
  const s = sim.fresh()
  s.competition = 'off'
  s.calendar.year = 1869
  sim.tick(s, 5 * s.calendar.secondsPerMonth + 1)
  const all = [s.news, ...s.papers].map((n) => n?.text).join(' ')
  assert.match(all, /golden spike/)
})

test('the serpent is seldom seen', () => {
  const trips = Array.from({ length: 130 }, (_, i) => i)
  assert.equal(trips.filter((n) => serpent(3, n)).length, 10)
})
