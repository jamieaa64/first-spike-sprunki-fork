import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { chapters, factsOf, ground, search, tabHelp } from '../src/handbook.ts'
import { createSimulation } from '../src/sim.ts'
import { scenarios, startingIn } from '../src/scenarios.ts'
import { stationSizes } from '../src/stations.ts'
import { bridgeTypes } from '../src/bridges.ts'
import { levels } from '../src/career.ts'
import { bondValue } from '../src/finance.ts'
import { maxCars, maxStops, trainTypes } from '../src/trains.ts'
import { periodMonths } from '../src/books.ts'
import { upkeep } from '../src/engines.ts'
import { pages } from '../scripts/handbook.mjs'

const source = (name) =>
  readFileSync(new URL('../src/' + name, import.meta.url), 'utf8')
// The Handbook of every map, in every starting year.
const games = scenarios.flatMap((map) =>
  (map.starts ?? [map.year]).map((year) => {
    const sim = createSimulation(startingIn(map, year))
    const state = sim.fresh()
    return { sim, state, book: chapters(factsOf(sim, state)) }
  }),
)
const valley = games.find((g) => g.sim.scenario.id === 'iron-valley')
const words = (book) =>
  book
    .flatMap((c) => [
      c.title,
      ...c.sections.flatMap((s) => [
        s.heading,
        ...s.text,
        ...(s.table ? [...s.table.head, ...s.table.rows.flat()] : []),
      ]),
    ])
    .join('\n')
const chapter = (id, book = valley.book) => words([book.find((c) => c.id === id)])

test('chapter ids and headings are unique and nothing is empty', () => {
  for (const { book } of games) {
    const ids = book.map((c) => c.id)
    assert.equal(new Set(ids).size, ids.length)
    for (const c of book) {
      const headings = c.sections.map((s) => s.heading)
      assert.equal(new Set(headings).size, headings.length, c.id)
      for (const s of c.sections) {
        assert.ok(s.text.length && s.text.every(Boolean), s.heading)
        if (s.table) assert.ok(s.table.rows.length, s.heading)
      }
    }
  }
})

test('every side panel has a help chapter', () => {
  const app = source('App.vue')
  const union = app.slice(app.indexOf('tab = ref<'), app.indexOf('>(state.trains'))
  const tabs = [...union.matchAll(/'(\w+)'/g)].map(([, name]) => name)
  assert.ok(tabs.length >= 7)
  assert.deepEqual(Object.keys(tabHelp).sort(), [...tabs].sort())
  for (const { chapter } of Object.values(tabHelp))
    assert.ok(valley.book.some((c) => c.id === chapter), chapter)
})

test('search finds sensible sections', () => {
  const first = (q) => search(valley.book, q)[0]
  const all = (q) => search(valley.book, q).map((r) => r.chapter)
  assert.equal(first('tunnel').heading, 'Tunnels')
  assert.equal(first('bridge').chapter, 'track')
  assert.equal(first('broke').heading, 'Going broke')
  assert.equal(first('loses money').heading, 'When a train loses money')
  assert.equal(first('rate war').chapter, 'rivals')
  assert.ok(all('depot').includes('stations'))
  assert.ok(all('phone').includes('controls'))
  assert.equal(first('BOND').chapter, 'money')
  assert.deepEqual(search(valley.book, '   '), [])
  assert.deepEqual(search(valley.book, 'zeppelin'), [])
})

test('no other games, no real durations, no shouting', () => {
  const banned =
    /tycoon|sid meier|\botto\b|transport fever|openttd|ticket to ride|\bseconds\b|\bminutes?\b|\bhours?\b|\boriginal\b|\bsimply\b|!|embezzl/i
  for (const { sim, book } of games)
    assert.doesNotMatch(words(book), banned, sim.scenario.id)
})

test('figures match the rules', () => {
  const stations = valley.book.find((c) => c.id === 'stations').sections[0].table
  assert.deepEqual(
    stations.rows.map(([name, reach, price]) => [name, reach, price]),
    stationSizes.map((s, i) => [
      s.name,
      ['one square', 'two squares', 'three squares'][i] + ' each way',
      valley.sim.money(s.price),
    ]),
  )
  for (const s of stationSizes)
    assert.ok(words(valley.book).includes(valley.sim.money(s.upkeep)))
  for (const l of levels)
    assert.ok(chapter('records').includes(`${l.years} years on ${l.name}`))
  assert.ok(chapter('money').includes(valley.sim.money(bondValue) + ' bond'))
  // Every map opens with one bond and as much again.
  for (const { sim } of games) assert.equal(sim.scenario.cash, 2 * bondValue)
  assert.equal(maxStops, 4)
  assert.equal(maxCars, 8)
  assert.ok(chapter('trains').includes('two to four stops'))
  assert.ok(chapter('trains').includes('up to eight cars'))
  for (const t of Object.values(trainTypes))
    assert.ok(chapter('trains').includes(t.name))
  assert.equal(periodMonths, 24)
  assert.ok(chapter('money').includes('Every two years'))
  for (const b of bridgeTypes) assert.ok(chapter('track').includes(b.name))
  // What a train costs, added up from the words, is what the rules charge.
  const { money } = valley.sim
  const [base, car, age] = [upkeep.train(0, 0, false), upkeep.train(1, 0, false), upkeep.train(0, 1, false)]
  assert.ok(
    chapter('trains').includes(
      `${money(base)} a year, plus ${money(car - base)} for each car and ${money(age - base)} for each year of age`,
    ),
  )
})

test('the pages on GitHub match the game', () => {
  const folder = new URL('../docs/handbook/', import.meta.url)
  const made = pages()
  assert.deepEqual(readdirSync(folder).sort(), Object.keys(made).sort())
  for (const [name, text] of Object.entries(made))
    assert.equal(
      readFileSync(new URL(name, folder), 'utf8'),
      text,
      `${name} is old. Run node scripts/handbook.mjs`,
    )
})

test('each map gets its own freight, money and rules', () => {
  const of = (id) => games.find((g) => g.sim.scenario.id === id)
  assert.match(chapter('pay', of('western-usa').book), /due east or west/)
  assert.doesNotMatch(chapter('pay', of('eastern-usa').book), /due east or west/)
  assert.match(chapter('money', of('england').book), /£500,000 bond/)
  assert.match(chapter('industries', of('japan').book), /Sake brewery/)
  assert.doesNotMatch(chapter('industries', valley.book), /Sake/)
  assert.match(chapter('stations', valley.book), /allows 32/)
  assert.match(chapter('stations', of('india').book), /no limit/)
})

test('the pictures and the words use what the game draws and says', () => {
  const map = source('map.ts')
  for (const [name, color] of ground)
    assert.ok(map.includes(`'${name}': '${color}'`) || map.includes(`${name}: '${color}'`), name)
  // Buttons and labels the text names.
  const screens = readdirSync(new URL('../src/screens/', import.meta.url))
    .filter((name) => name.endsWith('.vue'))
    .map((name) => 'screens/' + name)
  const screen = ['App.vue', 'TrainList.vue', 'Carry.vue', 'Intro.vue', 'ShipList.vue', 'RouteEditor.vue', ...screens]
    .map(source)
    .join(' ')
    .replace(/\s+/g, ' ')
  for (const name of [
    'Build track',
    'Buy & dispatch',
    'What to ship',
    'Buy another like this',
    'Retire train',
    'Needs attention',
    'Pay for a new industry',
    'Declare bankruptcy',
    'Refinance',
    'Retire now',
    'Replay your history',
    'Send this railway',
    'Continue on another device',
    'Earlier copies',
    'Save to file',
    'Load from file',
    'Inspect',
    'Whole map',
    'At once, even if empty',
    'With at least one load',
    'When every car is full',
  ])
    assert.ok(screen.includes(name), name)
})

test('every link on the wiki reaches a page', () => {
  const made = pages(true)
  assert.ok(made['Home.md'] && made['_Sidebar.md'])
  for (const text of Object.values(made))
    for (const [, to] of text.matchAll(/\]\(([^)]+)\)/g))
      assert.ok(/^https:/.test(to) || made[to + '.md'], to)
})
