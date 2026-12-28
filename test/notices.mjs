// Arrival notices and the card at the end of a fiscal period.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'
import { better, cargoText, noticeSpeed } from '../src/rules/arrivals.ts'
import { periodNews } from '../src/rules/periodcard.ts'
import { settle } from './support/settle.mjs'
import { operating, periods } from '../src/rules/books.ts'

const year = 12 * valley.secondsPerMonth
function line() {
  const sim = createSimulation(valley)
  const s = settle(sim.fresh(10000000, 1))
  s.years = 1000
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  sim.build(s, [sim.towns[0].p, sim.towns[1].p])
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'american'))
  return { sim, s }
}

test('the words of a notice', () => {
  assert.equal(cargoText({ Mail: 2, Passengers: 20 }), '2 Mail, 20 riders')
  assert.equal(cargoText({ Passengers: 1 }), '1 rider')
  assert.equal(cargoText({}), 'priority shipment')
  assert.equal(noticeSpeed('slow'), 'slow')
  assert.equal(noticeSpeed('nonsense'), 'fast')
  const a = { paid: 5 },
    b = { paid: 9 }
  assert.equal(better(null, a), a)
  assert.equal(better(a, b), b)
  assert.equal(better(b, a), b)
})

test('each paid arrival is told, with all it was paid', () => {
  const { sim, s } = line()
  const heard = []
  sim.tick(s, 3 * year, { arrived: (a) => heard.push(a), closed: () => {} })
  assert.ok(heard.length)
  const [t] = s.trains
  assert.equal(heard.reduce((n, a) => n + a.paid, 0), t.revenue)
  assert.equal(heard.length, t.trips)
  assert.ok(heard.every((a) => a.train === t.id && a.delivered.Passengers > 0))
  // Listening changes nothing in the railway.
  const quiet = line()
  quiet.sim.tick(quiet.s, 3 * year)
  assert.deepEqual(quiet.s, s)
})

test('the card tells the closed period', () => {
  const { sim, s } = line()
  const cards = []
  const closed = (c) => cards.push(periodNews(s, c, sim.age))
  const heard = []
  sim.tick(s, 2 * year - 1, { arrived: (a) => heard.push(a), closed })
  assert.equal(cards.length, 0)
  sim.tick(s, 1, { closed })
  assert.equal(cards.length, 1)
  const [card] = cards
  assert.equal(
    card.period,
    valley.year + '–' + String((valley.year + 1) % 100).padStart(2, '0'),
  )
  assert.equal(card.before, s.sheets[0].sharePrice)
  // A split rounds the price to the cent.
  assert.ok(Math.abs(card.price - s.shares.price * (card.split ? 2 : 1)) < 0.02)
  const book = periods(s.calendar, s.books)[0]
  assert.equal(card.result, operating.reduce((n, a) => n + book[a], 0))
  assert.equal(card.last, null)
  // Both years of the period, not only the last.
  const [t] = s.trains
  const upkeep = -s.books.slice(0, 24).reduce((n, b) => n + b.trainUpkeep, 0)
  assert.equal(card.best.id, t.id)
  assert.equal(card.best.net, heard.reduce((n, a) => n + a.paid, 0) - upkeep)
  assert.deepEqual(card.idle, [])
  assert.deepEqual(card.old, [])

  // A stopped train earns nothing, and after ten years its engine is old.
  sim.pause(s, t.id, true)
  sim.tick(s, 10 * year, { closed })
  assert.equal(cards.length, 6)
  const last = cards.at(-1)
  assert.equal(last.best, null)
  assert.deepEqual(last.idle.map(({ id }) => id), [t.id])
  assert.deepEqual(last.old.map(({ id }) => id), [t.id])
  assert.equal(typeof last.last, 'number')
})
