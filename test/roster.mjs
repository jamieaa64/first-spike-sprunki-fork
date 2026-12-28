import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { eastern, valley } from '../src/maps/scenarios.ts'
import { maxTrains } from '../src/rules/trains.ts'
import { depots, findDepots, fullCars, oldAge, roster, services } from '../src/screens/roster.ts'

const [pine, mill] = [0, 1]
function railway(scenario = valley, cash = 1e6) {
  const sim = createSimulation(scenario)
  const s = sim.fresh(cash)
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  return { sim, s }
}
function line() {
  const { sim, s } = railway()
  assert.ok(sim.build(s, [sim.towns[pine].p, sim.towns[mill].p]))
  const buy = (cargo, engine = 'american') => {
    assert.ok(sim.dispatch(s, shuttle(pine, mill, cargo), engine))
    return s.trains.at(-1)
  }
  return { sim, s, buy }
}
const numbers = (groups) => groups.map(({ trains }) => trains.map((t) => t.id))

test('a region has no limit on trains or stations', () => {
  const { sim, s } = railway(eastern, 1e8)
  sim.shuffleIndustries(s)
  const first = sim.opening(s)
  assert.ok(sim.build(s, [sim.towns[first.from].p, sim.towns[first.to].p]))
  const engine = sim.service(
    s,
    shuttle(first.from, first.to, first.cargo),
    'best-friend',
  )
  assert.equal(engine.error, '')
  for (let i = 0; i < maxTrains + 8; i++)
    assert.ok(
      sim.dispatch(
        s,
        shuttle(first.from, first.to, first.cargo),
        'best-friend',
      ),
    )
  assert.equal(s.trains.length, maxTrains + 8)
  sim.tick(s, 30)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('trains with the same service share a group', () => {
  const { sim, s, buy } = line()
  buy('Mail')
  buy('Timber')
  buy('Mail', 'consolidation')
  assert.deepEqual(numbers(services(sim, s)), [[1, 3], [2]])
})

test('trains are found by number, town, cargo and engine', () => {
  const { sim, s, buy } = line()
  buy('Mail')
  buy('Timber')
  buy('Mail', 'consolidation')
  const find = (search) =>
    numbers(roster(sim, s, services(sim, s), { search })).flat()
  assert.deepEqual(find('2'), [2])
  assert.deepEqual(find('№ 3'), [3])
  assert.deepEqual(find('timber'), [2])
  assert.deepEqual(find('pine mail'), [1, 3])
  assert.deepEqual(find('consol'), [3])
  assert.deepEqual(find('nowhere'), [])
})

test('the list sorts by earnings and age', () => {
  const { sim, s, buy } = line()
  const [a, b, c] = [buy('Mail'), buy('Timber'), buy('Mail')]
  a.receipts = [100, 0]
  b.receipts = [900, 0]
  c.receipts = [500, 0]
  c.bought = -1
  const by = (sorting) => numbers(roster(sim, s, services(sim, s), { sorting }))
  assert.deepEqual(by('best'), [[2], [3, 1]])
  assert.deepEqual(by('worst'), [[1, 3], [2]])
  assert.deepEqual(by('oldest'), [[3, 1], [2]])
})

test('only trains with a problem need attention', () => {
  const { sim, s, buy } = line()
  const [good, paused, old, poor, stuck] = Array.from({ length: 5 }, () =>
    buy('Mail'),
  )
  const year = 12 * s.calendar.secondsPerMonth
  s.time = 2 * year
  for (const t of s.trains) {
    t.receipts = [500, 500]
    t.held = null
  }
  sim.pause(s, paused.id, true)
  old.bought = -12 * oldAge
  poor.receipts = [0, 0]
  poor.upkeep = [80, 80]
  stuck.waits = [0, year / 2]
  const [{ troubles }] = services(sim, s)
  assert.equal(troubles.has(good.id), false)
  assert.deepEqual(
    [paused, old, poor, stuck].map((t) => troubles.get(t.id)),
    [
      ['Paused'],
      ['Old engine'],
      ['Losing money'],
      ['Stuck behind other trains'],
    ],
  )
  assert.deepEqual(
    numbers(roster(sim, s, services(sim, s), { attention: true })),
    [[paused.id, old.id, poor.id, stuck.id]],
  )
})

test('the station list tells what waits, who calls and what needs attention', () => {
  const { sim, s, buy } = line()
  sim.setDispatcher(s, true)
  const look = () => depots(sim, s, sim.areasOf(s))
  assert.deepEqual(
    look().map(({ trains, troubles }) => [trains, troubles]),
    [
      [0, ['No trains stop here']],
      [0, ['No trains stop here']],
    ],
  )
  buy('Mail')
  buy('Mail')
  s.markets[pine].stock.Timber = 12
  const [first, second] = look()
  assert.deepEqual([first.trains, first.troubles], [2, ['Freight is piling up']])
  assert.deepEqual([second.trains, second.troubles], [2, []])
  // The worse of two years counts. One lost load, or lost mail, is no trouble.
  s.tally[mill].lost = [{ Timber: 1, Mail: 5 }, { Timber: 0.2 }]
  assert.deepEqual(look()[1].wasted, [
    { cargo: 'Timber', loads: 1 },
    { cargo: 'Mail', loads: 5 },
  ])
  assert.deepEqual(look()[1].troubles, [])
  s.tally[mill].lost = [{}, { Timber: 2 }]
  assert.deepEqual(look()[1].troubles, ['Freight is wasting'])
  s.tally[mill].lost = [{}, {}]
  s.queues = [[s.stations[mill], s.trains[0].path.at(-2), 240, 0]]
  assert.deepEqual(look()[1].troubles, ['Trains are stuck here'])
  s.wars[mill] = {}
  assert.deepEqual(look()[1].troubles.at(-1), 'Rate war')
})

test('stations are found by name and cargo, and sorted', () => {
  const depot = (i, name, trains, loads, troubles = []) => ({
    i,
    name,
    trains,
    goods: loads ? [{ cargo: 'Coal', loads }] : [],
    mail: 0,
    riders: 0,
    buys: ['Mail'],
    wasted: i === 2 ? [{ cargo: 'Coal', loads: 3 }] : [],
    troubles,
  })
  const all = [
    depot(0, 'Boston', 3, 0),
    depot(1, 'Albany', 1, 5),
    depot(2, 'Concord', 9, 2, ['Rate war']),
  ]
  const names = (how) => findDepots(all, how).map(({ name }) => name[0]).join('')
  assert.equal(names(), 'ABC')
  assert.equal(names({ search: 'coal' }), 'AC')
  assert.equal(names({ search: 'bos' }), 'B')
  assert.equal(names({ sorting: 'waiting' }), 'ACB')
  assert.equal(names({ sorting: 'busy' }), 'CBA')
  assert.equal(names({ sorting: 'quiet' }), 'ABC')
  assert.equal(names({ sorting: 'Coal' }), 'ACB')
  assert.equal(names({ sorting: 'wasted' }), 'CAB')
  assert.equal(names({ attention: true }), 'C')
})

test('full cars are told in whole cars, not as a share', () => {
  assert.equal(fullCars(30, 40, 4), '3 of 4')
  assert.equal(fullCars(0, 40, 2), '0 of 2')
  assert.equal(fullCars(0, 0, 2), '–')
  assert.equal(fullCars(5, 10, 0), '–')
})
