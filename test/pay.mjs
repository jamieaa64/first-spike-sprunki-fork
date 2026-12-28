import test from 'node:test'
import assert from 'node:assert/strict'
import { stopTime } from '../src/rules/trains.ts'
import { settle } from './support/settle.mjs'
import { rate, payClass } from '../src/rules/pay.ts'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'

// One traffic from each class, most sensitive first.
const order = ['Mail', 'Passengers', 'Food', 'Paper', 'Timber']
const falls = (values) => values.every((v, i) => i === 0 || v < values[i - 1])

const real = (c, year) => rate(c, 10, 30, year, 1872, 4)

test('distance, speed and the years matter most to mail and least to bulk', () => {
  assert.equal(new Set(order.map(payClass)).size, 5)
  // Same speed over a longer line, then the same line at twice the speed.
  assert.ok(
    falls(order.map((c) => rate(c, 20, 60, 1872, 1872, 4) / rate(c, 5, 15, 1872, 1872, 4))),
  )
  assert.ok(
    falls(order.map((c) => rate(c, 10, 15, 1872, 1872, 4) / rate(c, 10, 30, 1872, 1872, 4))),
  )
  assert.ok(
    falls(order.map((c) => rate(c, 10, 30, 1872, 1872, 4) / rate(c, 10, 30, 1950, 1872, 4))),
  )
  for (const c of order)
    for (let year = 1872; year < 1972; year++)
      assert.ok(
        // Leaving out prices, and what rounding can add.
        real(c, year + 1) <= real(c, year) + 1,
      )
})

test('bulk leads on a short line and mail leads on a long one', () => {
  assert.ok(rate('Timber', 7, 23, 1872, 1872, 4) > rate('Mail', 7, 23, 1872, 1872, 4))
  assert.ok(rate('Mail', 20, 66, 1872, 1872, 4) > rate('Timber', 20, 66, 1872, 1872, 4))
})

test('a load is paid at its pickup year even when it arrives in the next', () => {
  const sim = createSimulation({
    ...valley,
    year: 1865,
    secondsPerMonth: 4,
  })
  const s = sim.fresh()
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  settle(s)
  assert.ok(sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'american'))
  const t = s.trains[0]
  const jump = structuredClone(s)
  // The second load boards on second 38 (1865) and arrives on 61 (1866).
  sim.tick(s, 60)
  const [{ load }] = t.cars
  assert.equal(load.since, 23 + stopTime)
  const fares = s.passengers.fares
  const fare = (year) =>
    Math.round(load.amount * rate('Passengers', Math.hypot(6, 4), 23, year, 1865, 4))
  sim.tick(s, 1)
  assert.equal(s.passengers.fares - fares, fare(1865))
  assert.ok(fare(1866) < fare(1865))
  // Rates follow the second of each pickup, not the end of the jump.
  sim.tick(s, 119)
  sim.tick(jump, 180)
  assert.deepEqual(jump, s)
})
