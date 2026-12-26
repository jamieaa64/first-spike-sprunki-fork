import test from 'node:test'
import assert from 'node:assert/strict'
import { engines, engineModel } from '../src/engines.ts'
import { averageMph, miles, mph, speeds } from '../src/units.ts'

test('speeds read in miles per hour', () => {
  assert.deepEqual(
    engines.map((m) => mph(m)),
    [24, 32, 40, 64, 48, 84, 68, 108, 96, 140],
  )
  assert.equal(speeds(engineModel('sparrow')), '40 mph · 22 mph with 8 cars')
})

test('a long train favors the Ox over the Meteor', () => {
  const [meteor, ox] = ['meteor', 'ox'].map(engineModel)
  assert.ok(mph(meteor, 2) > mph(ox, 2))
  assert.ok(mph(meteor, 6) < mph(ox, 6))
})

test('distances read in miles', () => {
  assert.equal(miles(20), '40 miles')
  assert.equal(miles(0.5), '1 mile')
})

test('a slow leg lowers the average speed', () => {
  assert.equal(averageMph(20, 20), 40)
  assert.equal(averageMph(20, 40), 20)
})
