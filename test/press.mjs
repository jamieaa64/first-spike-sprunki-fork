import assert from 'node:assert/strict'
import test from 'node:test'
import { createSimulation } from '../src/sim/sim.ts'
import { scenarios } from '../src/maps/scenarios.ts'
import { climates } from '../src/rules/finance.ts'
import { frontPage, setInType } from '../src/rules/press.ts'

const all = () => true

test('each state of the economy has a headline, up and down', () => {
  for (const climate of climates)
    for (const way of ['better', 'worse']) {
      const text = `Trade is ${way}: ${climate.toLowerCase()}.`
      const { headline, body } = setInType({ desk: 'trade', text })
      assert.ok(headline && body && !headline.includes('Trade is'), text)
    }
})

test('the first sentence is the headline, and a saint ends none', () => {
  assert.deepEqual(
    setInType({ desk: 'rivals', text: 'Gulf & Lakes has built to St. Louis.' }),
    { headline: 'Gulf & Lakes has built to St. Louis', body: '' },
  )
  assert.deepEqual(
    setInType({ desk: 'local', text: 'Speed record! Train № 1 was quick.' }),
    { headline: 'Speed record!', body: 'Train № 1 was quick.' },
  )
})

test('the economy leads, and share prices are never printed', () => {
  const stories = [
    { desk: 'rivals', text: 'A.' },
    { desk: 'notes', text: 'Shares went from $4 to $5.' },
    { desk: 'local', text: 'B.' },
    { desk: 'trade', text: 'Trade is worse: recession.' },
  ]
  assert.deepEqual(
    frontPage(stories, all).map(({ desk }) => desk),
    ['trade', 'local', 'rivals'],
  )
  assert.deepEqual(frontPage(stories, (desk) => desk === 'rivals').length, 1)
})

test('a running game sorts its news, and a save keeps it', () => {
  const sim = createSimulation(scenarios[0])
  const s = sim.fresh(undefined, 3)
  const seen = []
  for (let i = 0; i < 240 * 12; i++) {
    sim.tick(s, 1)
    if (s.news?.second === Math.floor(s.time)) seen.push(...s.news.stories)
  }
  assert.ok(seen.some(({ desk, text }) => desk === 'trade' && /^Trade/.test(text)))
  assert.ok(
    seen.every(({ desk, text }) => !/^Shares went/.test(text) || desk === 'notes'),
  )
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  const older = structuredClone(s)
  for (const item of [older.news, ...older.papers]) delete item.stories
  assert.deepEqual(sim.restore(JSON.stringify(older)), older)
  s.news.stories[0].desk = 'gossip'
  assert.throws(() => sim.restore(JSON.stringify(s)))
})
