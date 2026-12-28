import test from 'node:test'
import assert from 'node:assert/strict'
import { stocks, engineModel } from '../src/engines/engines.ts'
import { averageMph, miles, mph, speeds } from '../src/rules/units.ts'

test('speeds read in miles per hour', () => {
  assert.deepEqual(
    stocks.america.map((m) => mph(m)),
    [
      24, 20, 32, 40, 32, 44, 46, 64, 20, 84, 88, 68, 80, 100, 104, 80, 108, 88,
      76, 96, 104, 128,
    ],
  )
  assert.deepEqual(
    stocks.britain.map((m) => mph(m)),
    [18, 26, 28, 34, 56, 40, 70, 82, 48, 80, 96, 72, 110, 120, 104],
  )
  assert.deepEqual(
    stocks.europe.map((m) => mph(m)),
    [44, 84, 72, 92, 60, 100, 112, 76, 104, 120, 104, 128, 180, 186],
  )
  assert.deepEqual(
    stocks.japan.map((m) => mph(m)),
    [
      46, 38, 42, 46, 62, 60, 72, 40, 84, 82, 76, 92, 100, 80, 112, 92, 152,
      108, 180, 190, 200,
    ],
  )
  assert.deepEqual(
    stocks.africa.map((m) => mph(m)),
    [
      32, 48, 42, 54, 40, 62, 52, 66, 74, 68, 64, 100, 72, 84, 92, 80, 108, 98,
      94, 120, 152,
    ],
  )
  assert.deepEqual(
    stocks.australia.map((m) => mph(m)),
    [
      42, 48, 40, 60, 48, 66, 52, 78, 36, 60, 74, 88, 96, 92, 106, 76, 96, 112,
      140, 88, 120, 150, 108,
    ],
  )
  assert.deepEqual(
    stocks.southamerica.map((m) => mph(m)),
    [
      32, 44, 26, 39, 60, 40, 56, 48, 62, 36, 76, 90, 50, 64, 98, 74, 104, 88,
      94, 90, 108, 102, 128, 106, 116, 160,
    ],
  )
  assert.deepEqual(
    stocks.india.map((m) => mph(m)),
    [
      40, 34, 36, 36, 30, 64, 56, 72, 58, 88, 70, 94, 74, 64, 96, 74, 82, 102,
      90, 104, 108, 140, 110, 134, 160, 132,
    ],
  )
  assert.equal(speeds(engineModel('american')), '40 mph · 22 mph with 8 cars')
})

test('a long train favors the Mikado over the Atlantic', () => {
  const [atlantic, mikado] = ['atlantic', 'mikado'].map(engineModel)
  assert.ok(mph(atlantic, 2) > mph(mikado, 2))
  assert.ok(mph(atlantic, 6) < mph(mikado, 6))
})

test('a Shay beats its rivals on the steepest track, and the Big Boy any steam engine', () => {
  const at = (id, grade) => mph(engineModel(id), 8, grade)
  assert.ok(at('shay', 0) < at('consolidation', 0))
  assert.ok(at('shay', 4) > at('consolidation', 4))
  for (const id of ['mikado', 'berkshire', 'hudson', 'mallet'])
    assert.ok(at('big-boy', 2) > at(id, 2))
})

test('distances read in miles', () => {
  assert.equal(miles(20), '40 miles')
  assert.equal(miles(0.5), '1 mile')
})

test('a slow leg lowers the average speed', () => {
  assert.equal(averageMph(20, 60), 40)
  assert.equal(averageMph(20, 120), 20)
})
