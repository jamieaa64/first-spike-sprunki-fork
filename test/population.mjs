import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation } from '../src/sim/sim.ts'
import { scenarios, eastern, startingIn, southAmerica, valley } from '../src/maps/scenarios.ts'
import {
  about,
  censusYears,
  historicPeople,
  milestone,
  nextPeople,
} from '../src/rules/population.ts'

const near = (a, b) => assert.ok(Math.abs(a - b) <= 0.01 * b + 2, `${a} is not ${b}`)
const dayton = eastern.towns.find(({ id }) => id === 'dayton').history

test('every city has people from the year it is founded', () => {
  for (const map of scenarios)
    for (const year of map.starts ?? [map.year]) {
      const s = createSimulation(startingIn(map, year)).fresh()
      s.people.forEach((size, i) =>
        assert.equal(s.population.now[i] > 0, size > 0, `${map.id} ${year} ${s.towns[i]}`),
      )
    }
})

test('a city is as large as its counts, and between them grows evenly', () => {
  near(historicPeople(dayton, 1850), 11000)
  near(historicPeople(dayton, 1930), 201000)
  const middle = historicPeople(dayton, 1855)
  assert.ok(middle > 11000 && middle < 20100)
  // The last count is of 2010.
  assert.ok(historicPeople(dayton, 2030) > historicPeople(dayton, 2010))
  // A city first counted soon after the map begins was no village before.
  const rio = southAmerica.towns.find(({ id }) => id === 'rio-de-janeiro')
  assert.ok(rio.history.people[0] > 200000 && rio.demand >= 6)
})

test('a city follows its history, and one well served passes it', () => {
  const town = { history: dayton }
  let [alone, served] = [1830, 1830].map((year) => Math.round(historicPeople(dayton, year)))
  for (let year = 1831; year <= 1880; year++) {
    alone = nextPeople(town, 0, alone, 4, 0, year)
    served = nextPeople(town, 0, served, 6, year < 1850 ? 0 : 2, year)
  }
  near(alone, historicPeople(dayton, 1880))
  near(served, 1.5 * alone)
})

test('the news tells of round numbers, small ones only where the player is', () => {
  assert.equal(milestone(9999, 10000, true), '10,000')
  assert.equal(milestone(9999, 10000, false), '')
  assert.equal(milestone(10000, 24000, true), '')
  assert.equal(milestone(999999, 1000001, false), 'a million')
  assert.equal(milestone(9000, 60000, true), '50,000')
  assert.equal(about(24831), '24,800')
})

test('the people are counted each January and kept in a save', () => {
  const sim = createSimulation(eastern)
  const s = sim.fresh(1e9)
  s.competition = 'off'
  const [a, b] = ['cincinnati', 'dayton'].map((id) => s.towns.indexOf(id))
  assert.ok(sim.build(s, [sim.towns[a].p, sim.towns[b].p]))
  const told = new Set()
  const listen = () => {
    for (const news of [s.news, ...s.papers])
      for (const { text } of news?.stories ?? []) told.add(text)
  }
  for (let year = 0; year < 12; year++) {
    // The stockholders are not tested here.
    s.holders.anger = 0
    sim.tick(s, 12 * eastern.secondsPerMonth)
    listen()
  }
  assert.equal(s.population.census.length, 1 + Math.floor(12 / censusYears))
  assert.ok(told.has('Cincinnati passes 25,000 people.'))
  assert.ok(![...told].some((text) => /^(Pittsburgh|Louisville) passes/.test(text)))
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  for (const change of [
    (x) => delete x.population,
    (x) => x.population.now.pop(),
    (x) => x.population.census.pop(),
    (x) => (x.population.now[0] = -1),
    (x) => (x.population.largest = -1),
  ]) {
    const bad = structuredClone(s)
    change(bad)
    assert.throws(() => sim.restore(JSON.stringify(bad)), /Invalid save/)
  }
})

test('the made up towns of a small map have people by their size', () => {
  const s = createSimulation(valley).fresh()
  const sizes = s.people.filter(Boolean)
  const large = s.people.indexOf(Math.max(...sizes))
  assert.ok(s.population.now[large] >= Math.max(...s.population.now) / 1.4)
  assert.ok(s.population.now.every((n) => n < 100000))
})
