import test from 'node:test'
import assert from 'node:assert/strict'
import { stocks, engineModel } from '../src/engines.ts'
import { averageMph, miles, mph, speeds } from '../src/units.ts'

test('speeds read in miles per hour', () => {
  assert.deepEqual(
    stocks.america.map((m) => mph(m)),
    [
      24, 20, 32, 40, 32, 44, 46, 64, 84, 88, 68, 80, 100, 108, 88, 96, 104, 128,
    ],
  )
  assert.deepEqual(
    stocks.britain.map((m) => mph(m)),
    [18, 28, 34, 56, 40, 70, 82, 48, 80, 96, 72, 110, 104],
  )
  assert.deepEqual(
    stocks.europe.map((m) => mph(m)),
    [44, 84, 72, 92, 60, 100, 112, 76, 104, 120, 104, 128, 180],
  )
  assert.equal(speeds(engineModel('american')), '40 mph · 22 mph with 8 cars')
})

test('a long train favors the Mikado over the Atlantic', () => {
  const [atlantic, mikado] = ['atlantic', 'mikado'].map(engineModel)
  assert.ok(mph(atlantic, 2) > mph(mikado, 2))
  assert.ok(mph(atlantic, 6) < mph(mikado, 6))
})

test('distances read in miles', () => {
  assert.equal(miles(20), '40 miles')
  assert.equal(miles(0.5), '1 mile')
})

test('a slow leg lowers the average speed', () => {
  assert.equal(averageMph(20, 20), 40)
  assert.equal(averageMph(20, 40), 20)
})
