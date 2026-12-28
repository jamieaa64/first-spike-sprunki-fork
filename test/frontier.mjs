import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { eastern, valley, western } from '../src/maps/scenarios.ts'
import { bondRate, normalClimate } from '../src/rules/finance.ts'
import { heading } from '../src/rules/pay.ts'

const sim = createSimulation(western)
const town = (name) => sim.towns.findIndex((t) => t.name === name)
const { frontier } = western
const plain = (s) => JSON.parse(JSON.stringify(s))

function company() {
  const s = sim.fresh(1000000000, 1)
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  return s
}
// A line over land by the fewest squares, given to the company as it stands.
function line(s, from, to) {
  const [start, end] = [from, to].map((name) => sim.towns[town(name)].p)
  const before = new Map([[start, -1]])
  for (const p of before.keys())
    for (const dx of [-1, 0, 1])
      for (const dy of [-1, 0, 1]) {
        const [col, row] = [sim.x(p) + dx, sim.y(p) + dy]
        if (col < 0 || row < 0 || col >= sim.cols || row >= sim.rows) continue
        const q = sim.cell(col, row)
        if (!sim.sea(q) && !before.has(q)) before.set(q, p)
      }
  const edges = []
  for (let p = end; p !== start; p = before.get(p)) edges.push([before.get(p), p])
  for (const [a, b] of edges)
    s.track.push([Math.min(a, b), Math.max(a, b), 'player', false, null])
}
function station(s, name) {
  const i = town(name)
  s.stations[i] = sim.towns[i].p
  s.reach[i] = 1
}

test('every town of the frontier is on the map, on its own side', () => {
  const at = (id) => sim.towns.find((t) => t.id === id)
  for (const id of [...frontier.east, ...frontier.west]) assert.ok(at(id), id)
  assert.ok(frontier.east.every((id) => sim.x(at(id).p) > 210))
  assert.ok(frontier.west.every((id) => sim.x(at(id).p) < 50))
})
test('pay doubles east and west and halves north and south', () => {
  assert.equal(heading(10, 0), 2)
  assert.equal(heading(-10, 0), 2)
  assert.equal(heading(0, 10), 0.5)
  assert.equal(heading(5, 5), 1.25)
  assert.equal(heading(0, 0), 1)
  const p = sim.cell(100, 100)
  assert.equal(sim.favor(p, p + 5), 2)
  const east = createSimulation(eastern)
  assert.equal(east.favor(p, p + 5), 1)
})
test('a delivery earns what the plan promises for its direction', () => {
  const pays = [western, { ...western, frontier: undefined }].map((scenario) => {
    const sim = createSimulation(scenario)
    const s = sim.fresh(100000000, 1)
    const [a, b] = [town('Fort Worth'), town('Dallas')]
    assert.ok(sim.build(s, [sim.towns[a].p, sim.towns[b].p]))
    // Large enough to buy passengers.
    s.people[a] = s.people[b] = 4
    assert.ok(sim.dispatch(s, shuttle(a, b, 'Passengers'), 'american'))
    // Enough riders for a full coach each way.
    s.passengers.waiting[a] = s.passengers.waiting[b] = 100
    sim.tick(s, 60)
    return s.passengers.fares / s.passengers.riders
  })
  const [a, b] = ['Fort Worth', 'Dallas'].map((name) => sim.towns[town(name)].p)
  assert.ok(sim.favor(a, b) > 1)
  assert.ok(Math.abs(pays[0] / pays[1] - sim.favor(a, b)) < 0.05, String(pays))
})
test('bond rates rise with every second bond on a frontier', () => {
  const rates = [0, 1, 2, 3, 4].map((n) => bondRate(n, normalClimate, 0, true))
  assert.deepEqual(rates, [4, 4, 5, 5, 6])
  assert.equal(bondRate(3, normalClimate, 0), 7)
  assert.equal(sim.nextRate(sim.fresh()), 4)
  assert.equal(createSimulation(eastern).nextRate(sim.fresh()), 5)
})
test('one line from coast to river earns the bonus once', () => {
  const s = company()
  station(s, 'Chicago')
  station(s, 'San Francisco')
  sim.joinSides(s, 1)
  assert.equal(s.joined, false)
  line(s, 'Chicago', 'San Francisco')
  const { cash } = s
  sim.joinSides(s, 1)
  sim.joinSides(s, 2)
  assert.equal(s.joined, true)
  assert.equal(s.cash - cash, frontier.bonus)
  assert.equal(s.books.at(-1).bonus, frontier.bonus)
  assert.match(s.news.text, /joins Chicago and San Francisco/)
})
test('a line that stops on the near bank earns nothing', () => {
  const s = company()
  station(s, 'St. Louis')
  station(s, 'San Francisco')
  line(s, 'St. Louis', 'San Francisco')
  sim.joinSides(s, 1)
  assert.equal(s.joined, false)
})
test('the bonus is kept in a save and unknown to other maps', () => {
  const s = sim.fresh()
  s.joined = true
  assert.deepEqual(plain(sim.restore(JSON.stringify(s))), plain(s))
  const small = createSimulation(valley)
  const other = small.fresh()
  other.joined = true
  assert.throws(() => small.restore(JSON.stringify(other)))
})
