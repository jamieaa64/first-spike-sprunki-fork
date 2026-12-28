import assert from 'node:assert/strict'
import test from 'node:test'
import { fileName, readFile } from '../src/saving/files.ts'
import { scenarios, startingIn } from '../src/maps/scenarios.ts'
import { createSimulation } from '../src/sim/sim.ts'

test('a railway on any map and year survives a file', () => {
  for (const map of scenarios)
    for (const year of map.starts ?? [map.year]) {
      const s = createSimulation(startingIn(map, year)).fresh()
      const read = readFile(JSON.stringify(s))
      assert.equal(read.id, map.id)
      assert.deepEqual(JSON.parse(read.data), JSON.parse(JSON.stringify(s)))
    }
})

test('other files are refused', () => {
  const s = createSimulation(scenarios[0]).fresh()
  for (const text of [
    '',
    'null',
    '{}',
    'not a railway',
    JSON.stringify({ ...s, version: 1 }),
    JSON.stringify({ ...s, scenarioId: 'atlantis' }),
    JSON.stringify({ ...s, start: 1700 }),
    JSON.stringify({ ...s, cash: null }),
  ])
    assert.throws(() => readFile(text), text.slice(0, 20))
})

test('a file is named after its railroad, map and date', () => {
  const s = createSimulation(scenarios[0]).fresh()
  assert.match(fileName(s), /^first-spike-[a-z-]+-\d{4}-01\.json$/)
  s.name = '../A & B: Railway/'
  assert.match(fileName(s), /^A-B-Railway-/)
})
