import test from 'node:test'
import assert from 'node:assert/strict'
import { rate, payClass } from '../src/pay.ts'
import { createSimulation } from '../src/sim.ts'
import { valley } from '../src/scenarios.ts'

// One traffic from each class, most sensitive first.
const order = ['Mail', 'Passengers', 'Furniture', 'Lumber', 'Timber']
const falls = (values) => values.every((v, i) => i === 0 || v < values[i - 1])

test('distance, speed and the years matter most to mail and least to bulk', () => {
  assert.equal(new Set(order.map(payClass)).size, 5)
  // Same speed over a longer line, then the same line at twice the speed.
  assert.ok(
    falls(order.map((c) => rate(c, 20, 20, 1872) / rate(c, 5, 5, 1872))),
  )
  assert.ok(
    falls(order.map((c) => rate(c, 10, 5, 1872) / rate(c, 10, 10, 1872))),
  )
  assert.ok(
    falls(order.map((c) => rate(c, 10, 10, 1872) / rate(c, 10, 10, 1950))),
  )
  for (const c of order)
    for (let year = 1872; year < 1972; year++)
      assert.ok(rate(c, 10, 10, year + 1) <= rate(c, 10, 10, year))
})

test('bulk leads on a short line and mail leads on a long one', () => {
  assert.ok(rate('Timber', 7, 8, 1872) > rate('Mail', 7, 8, 1872))
  assert.ok(rate('Mail', 20, 22, 1872) > rate('Timber', 20, 22, 1872))
})

test('a load keeps the rate it was picked up at when the year turns', () => {
  const sim = createSimulation({ ...valley, secondsPerMonth: 1 })
  const s = sim.fresh()
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  assert.ok(sim.dispatch(s, 0, 1, 'sparrow', 'Passengers'))
  const t = s.trains[0]
  const jump = structuredClone(s)
  sim.tick(s, 8)
  const leaving1872 = t.pay
  sim.tick(s, 7)
  assert.equal(t.pay, leaving1872)
  const fares = s.passengers.fares
  const riders = t.loaded
  sim.tick(s, 1)
  assert.equal(s.passengers.fares - fares, riders * leaving1872)
  assert.ok(t.pay < leaving1872)
  // Rates follow the second of each departure, not the end of the jump.
  sim.tick(s, 44)
  sim.tick(jump, 60)
  assert.deepEqual(jump, s)
})
