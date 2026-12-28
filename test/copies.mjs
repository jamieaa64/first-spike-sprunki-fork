import assert from 'node:assert/strict'
import test from 'node:test'
import { kept, surplus } from '../src/saving/copies.ts'

test('the newest copies of each map and kind stay', () => {
  const copy = (key, map, why) => ({ key, map, why })
  const years = Array.from({ length: kept.year + 2 }, (_, i) => copy(i + 1, 'east', 'year'))
  assert.deepEqual(surplus(years), [2, 1])
  // Another map, or one kept before a new game, takes no room from them.
  assert.deepEqual(surplus([...years, copy(50, 'west', 'year'), copy(51, 'east', 'replaced')]), [2, 1])
  const old = Array.from({ length: kept.replaced + 1 }, (_, i) => copy(i, 'east', 'replaced'))
  assert.deepEqual(surplus([...old, ...years.slice(0, kept.year).map((c) => ({ ...c, key: c.key + 100 }))]), [0])
})
