import test from 'node:test'
import assert from 'node:assert/strict'
import { settle } from './support/settle.mjs'
import { rate, payClass } from '../src/pay.ts'
import { createSimulation, shuttle } from '../src/sim.ts'
import { valley } from '../src/scenarios.ts'

// One traffic from each class, most sensitive first.
const order = ['Mail', 'Passengers', 'Furniture', 'Lumber', 'Timber']
const falls = (values) => values.every((v, i) => i === 0 || v < values[i - 1])

const real = (c, year) => rate(c, 10, 10, year, 1872, 4)

test('distance, speed and the years matter most to mail and least to bulk', () => {
  assert.equal(new Set(order.map(payClass)).size, 5)
  // Same speed over a longer line, then the same line at twice the speed.
  assert.ok(
    falls(order.map((c) => rate(c, 20, 20, 1872, 1872, 4) / rate(c, 5, 5, 1872, 1872, 4))),
  )
  assert.ok(
    falls(order.map((c) => rate(c, 10, 5, 1872, 1872, 4) / rate(c, 10, 10, 1872, 1872, 4))),
  )
  assert.ok(
    falls(order.map((c) => rate(c, 10, 10, 1872, 1872, 4) / rate(c, 10, 10, 1950, 1872, 4))),
  )
  for (const c of order)
    for (let year = 1872; year < 1972; year++)
      assert.ok(
        // Leaving out prices, and what rounding can add.
        real(c, year + 1) <= real(c, year) + 1,
      )
})

test('bulk leads on a short line and mail leads on a long one', () => {
  assert.ok(rate('Timber', 7, 8, 1872, 1872, 4) > rate('Mail', 7, 8, 1872, 1872, 4))
  assert.ok(rate('Mail', 20, 22, 1872, 1872, 4) > rate('Timber', 20, 22, 1872, 1872, 4))
})

test('a load is paid at its pickup year even when it arrives in the next', () => {
  const sim = createSimulation({
    ...valley,
    year: 1865,
    secondsPerMonth: 1,
  })
  const s = sim.fresh()
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  settle(s)
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'american'))
  const t = s.trains[0]
  const jump = structuredClone(s)
  // The second load boards on second 8 (1865) and arrives on 16 (1866).
  sim.tick(s, 15)
  const [{ load }] = t.cars
  assert.equal(load.since, 8)
  const fares = s.passengers.fares
  const fare = (year) =>
    Math.round(load.amount * rate('Passengers', Math.hypot(6, 4), 8, year, 1865, 4))
  sim.tick(s, 1)
  assert.equal(s.passengers.fares - fares, fare(1865))
  assert.ok(fare(1866) < fare(1865))
  // Rates follow the second of each pickup, not the end of the jump.
  sim.tick(s, 44)
  sim.tick(jump, 60)
  assert.deepEqual(jump, s)
})
