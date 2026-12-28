import test from 'node:test'
import assert from 'node:assert/strict'
import { settle } from './support/settle.mjs'
import { createSimulation, shuttle } from '../src/sim.ts'
import { valley } from '../src/scenarios.ts'
import { rate } from '../src/pay.ts'
import { changeTime, stopTime } from '../src/trains.ts'

const sim = createSimulation(valley)
const [pine, mill, fairfield, kingsport, ironHill] = sim.towns.map((_, i) => i)
const stop = (town, cars = [], wait = 'none') => ({ town, cars, wait })
// Pine Ridge, Mill Creek, Kingsport and Fairfield in a chain, plus Iron Hill.
function network(cash = 10000000, world = sim) {
  const s = world.fresh(cash)
  for (const [a, b] of [
    [pine, mill],
    [mill, kingsport],
    [kingsport, fairfield],
    [pine, ironHill],
  ])
    assert.ok(world.build(s, [world.towns[a].p, world.towns[b].p]))
  // More than a new town has, so that no car leaves empty.
  s.passengers.waiting = s.passengers.waiting.map((n) => 6 * n)
  return settle(s)
}
// No new riders, so passenger counts are exactly what a test puts in.
function quiet() {
  const world = createSimulation({
    ...valley,
    towns: valley.towns.map((t) => ({ ...t, demand: 0 })),
  })
  const s = network(10000000, world)
  s.passengers.waiting.fill(0)
  return { world, s }
}
function start(s, stops, engine = 'american', world = sim) {
  assert.equal(world.service(s, stops, engine).error, '')
  assert.ok(world.dispatch(s, stops, engine))
  return s.trains.at(-1)
}
const cargoes = (t) => t.cars.map((car) => car.cargo)
const loads = (t) =>
  t.cars.flatMap((car) =>
    car.load ? [[car.cargo, car.load.from, car.load.to, car.load.amount]] : [],
  )
const stationOf = (s, p) => s.stations.indexOf(p)
function until(s, done, world = sim, limit = 2000) {
  for (let i = 0; !done(); i++) {
    assert.ok(i < limit, 'condition never met')
    world.tick(s, 1)
  }
}
// Ticks until the train has called at a town and left or is waiting there.
function arrive(s, t, town, world = sim) {
  for (let i = 0; i < 2000; i++) {
    world.tick(s, 1)
    if (
      t.moving
        ? t.elapsed === 0 && stationOf(s, t.path[0]) === town
        : t.elapsed && !t.changing && stationOf(s, t.path.at(-1)) === town
    )
      return
  }
  assert.fail('never arrived')
}

for (const towns of [
  [pine, mill, kingsport],
  [pine, mill, kingsport, fairfield],
])
  test(towns.length + ' stops are visited in order, round and round', () => {
    const s = network()
    const t = start(
      s,
      towns.map((town, i) => stop(town, i ? [] : ['Mail'])),
    )
    const visited = []
    let leg = t.path.join()
    for (let i = 0; i < 700; i++) {
      sim.tick(s, 1)
      if (t.path.join() === leg) continue
      leg = t.path.join()
      visited.push(stationOf(s, t.path[0]))
    }
    assert.ok(visited.length > 2 * towns.length)
    visited.forEach((town, i) =>
      assert.equal(town, towns[(i + 1) % towns.length]),
    )
    assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  })

test('one train carries mixed cars to different buyers', () => {
  const s = network()
  s.passengers.waiting[pine] = 30
  const t = start(s, [
    stop(pine, ['Timber', 'Mail', 'Passengers']),
    stop(mill),
    stop(kingsport),
  ])
  assert.deepEqual(loads(t), [
    ['Timber', pine, mill, 1],
    ['Mail', pine, mill, 1],
    ['Passengers', pine, mill, 20],
  ])
  const cash = s.cash
  sim.tick(s, t.duration)
  const seconds = s.time
  const value = (c) => rate(c, Math.hypot(6, 4), seconds, 1872, 1872, 4)
  sim.tick(s, stopTime)
  // Mill Creek lists no cars, so all three stay on and load what it has.
  assert.deepEqual(
    t.cars.map((car) => car.cargo),
    ['Timber', 'Mail', 'Passengers'],
  )
  assert.deepEqual(loads(t), [
    ['Mail', mill, kingsport, 1],
    ['Passengers', mill, kingsport, 20],
  ])
  assert.equal(s.markets[mill].delivered.Timber, 1)
  assert.equal(s.markets[mill].delivered.Mail, 1)
  assert.equal(s.passengers.riders, 20)
  const receipts =
    value('Timber') + value('Mail') + Math.round(20 * value('Passengers'))
  assert.equal(t.revenue, receipts)
  assert.equal(t.trips, 1)
  const bills = s.books.reduce((n, b) => n + b.trainUpkeep + b.lineUpkeep, 0)
  assert.equal(s.cash, cash + receipts + bills)
})

test('each stop sets the consist that leaves it', () => {
  const s = network()
  const stops = [
    stop(pine, ['Timber', 'Timber']),
    stop(mill, ['Lumber', 'Mail', 'Mail']),
    stop(kingsport, ['Mail']),
  ]
  const t = start(s, stops)
  assert.deepEqual(cargoes(t), ['Timber', 'Timber'])
  arrive(s, t, mill)
  assert.deepEqual(cargoes(t), ['Lumber', 'Mail', 'Mail'])
  arrive(s, t, kingsport)
  assert.deepEqual(cargoes(t), ['Mail'])
  arrive(s, t, pine)
  assert.deepEqual(cargoes(t), ['Timber', 'Timber'])
  assert.equal(sim.longest(s, stops), 3)
  // The leg time follows the number of cars on it.
  const [out, , home] = sim.forecast(s, stops, 'american').legs
  const path = sim.pathBetween(s, pine, mill)
  assert.equal(path.length - 1, 6)
  assert.equal(t.duration, sim.forecast(s, stops, 'american').legs[0])
  assert.ok(
    out > sim.forecast(s, shuttle(pine, mill, 'Mail'), 'american').legs[0],
  )
  assert.ok(home > 0)
})

test('loaded cars for later stops stay coupled, listed or not', () => {
  const s = network()
  // Fairfield does not buy timber, so the car for Mill Creek rides through.
  const t = start(s, [
    stop(pine, ['Timber']),
    stop(fairfield, ['Grain']),
    stop(mill),
  ])
  arrive(s, t, fairfield)
  assert.deepEqual(cargoes(t), ['Timber', 'Grain'])
  assert.deepEqual(loads(t)[0], ['Timber', pine, mill, 1])
  assert.equal(s.markets[mill].delivered.Timber, 0)
  arrive(s, t, mill)
  assert.equal(s.markets[mill].delivered.Timber, 1)
  assert.equal(s.markets[mill].delivered.Grain, 1)
})

test('wait none leaves empty, any waits for a load, full for every car', () => {
  const run = (wait) => {
    const s = network()
    s.markets[pine].stock.Timber = 0
    const t = start(s, [stop(pine, ['Timber', 'Timber'], wait), stop(mill)])
    return { s, t }
  }
  const none = run('none')
  assert.ok(none.t.moving)
  assert.deepEqual(loads(none.t), [])
  for (const wait of ['any', 'full']) {
    const { s, t } = run(wait)
    assert.ok(!t.moving)
    sim.tick(s, 1)
    assert.ok(!t.moving)
    s.markets[pine].stock.Timber = 1
    sim.tick(s, 1)
    assert.equal(loads(t).length, 1)
    assert.equal(t.moving, wait === 'any')
    if (wait === 'any') continue
    s.markets[pine].stock.Timber = 1
    sim.tick(s, 1)
    assert.equal(loads(t).length, 2)
    assert.ok(t.moving)
  }
})

test('a full passenger car fills up over several seconds', () => {
  const { world, s } = quiet()
  s.passengers.waiting[pine] = 12
  const t = start(
    s,
    [stop(pine, ['Passengers'], 'full'), stop(mill)],
    'american',
    world,
  )
  assert.ok(!t.moving)
  assert.deepEqual(loads(t), [['Passengers', pine, mill, 12]])
  s.passengers.waiting[pine] = 30
  world.tick(s, 1)
  assert.deepEqual(loads(t), [['Passengers', pine, mill, 20]])
  assert.equal(s.passengers.waiting[pine], 22)
  assert.ok(t.moving)
})

test('freight can be carried both ways', () => {
  const s = network()
  s.markets[kingsport].stock.Furniture = 3
  const t = start(s, [
    stop(fairfield, ['Grain'], 'any'),
    stop(kingsport, ['Furniture'], 'any'),
  ])
  arrive(s, t, kingsport)
  assert.equal(s.markets[kingsport].delivered.Grain, 1)
  assert.deepEqual(loads(t), [['Furniture', kingsport, fairfield, 1]])
  arrive(s, t, fairfield)
  assert.equal(s.markets[fairfield].delivered.Furniture, 1)
})

test('pay drops while a load waits for the rest of the train', () => {
  const trip = (delay) => {
    const s = network()
    s.markets[pine].stock.Timber = 1
    const t = start(s, [stop(pine, ['Timber', 'Timber'], 'full'), stop(mill)])
    for (let i = 0; i < delay; i++) {
      s.markets[pine].stock.Timber = 0
      sim.tick(s, 1)
      assert.ok(!t.moving)
    }
    s.markets[pine].stock.Timber = 1
    sim.tick(s, 1)
    assert.ok(t.moving)
    until(s, () => t.trips === 1)
    return { revenue: t.revenue, seconds: s.time }
  }
  const prompt = trip(0),
    late = trip(3)
  assert.ok(late.revenue < prompt.revenue)
  const pay = (seconds) => rate('Timber', Math.hypot(6, 4), seconds, 1872, 1872, 4)
  // The first car waited from second 0, the second only from its own pickup.
  assert.equal(late.revenue, pay(late.seconds) + pay(late.seconds - 4))
})

// Timber bound for Mill Creek rides there by way of Fairfield, so it is still
// aboard at the first arrival after a change of route.
const viaFairfield = (cars = 1) => [
  stop(pine, Array(cars).fill('Timber')),
  stop(fairfield),
  stop(mill),
]

test('a moving train keeps loads the new route serves and drops the rest', () => {
  const { world, s } = quiet()
  s.passengers.waiting[pine] = 20
  s.markets[pine].stock.Timber = 4
  s.markets[mill].orders.Timber = 4
  const t = start(
    s,
    [stop(pine, ['Timber', 'Passengers']), stop(fairfield), stop(mill)],
    'american',
    world,
  )
  // Passengers leave at the next stop, the timber rides through.
  assert.deepEqual(
    loads(t).map((l) => l[2]),
    [mill, fairfield],
  )
  world.tick(s, 3)
  const { path, elapsed, duration } = structuredClone(t)
  const stock = s.markets[pine].stock.Timber,
    orders = s.markets[mill].orders.Timber
  // Fairfield stays, Mill Creek goes.
  assert.deepEqual(
    world.losses(s, t, shuttle(fairfield, pine, 'Mail')).map((c) => c.cargo),
    ['Timber'],
  )
  assert.ok(world.reroute(s, t.id, shuttle(fairfield, pine, 'Mail')))
  assert.deepEqual([t.path, t.elapsed, t.duration], [path, elapsed, duration])
  assert.deepEqual(loads(t), [['Passengers', pine, fairfield, 20]])
  // The order opens again. The goods have left and are lost.
  assert.equal(s.markets[mill].orders.Timber, orders + 1)
  assert.equal(s.markets[pine].stock.Timber, stock)
  assert.deepEqual(world.restore(JSON.stringify(s)), s)
  world.tick(s, duration - elapsed)
  assert.equal(s.passengers.riders, 20)
  // Two cars come off and a mail car goes on.
  assert.equal(t.changing, stopTime + 2)
  world.tick(s, stopTime + 2)
  assert.ok(t.moving)
  assert.equal(stationOf(s, t.path.at(-1)), pine)
})

test('a moving train keeps a load whose town is still on the route', () => {
  const s = network()
  const t = start(s, viaFairfield())
  sim.tick(s, 2)
  assert.ok(sim.reroute(s, t.id, shuttle(mill, pine, 'Mail')))
  assert.deepEqual(loads(t), [['Timber', pine, mill, 1]])
  // Fairfield is off the route now: it heads for stop 0 after calling there.
  assert.equal(t.at, -2)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  until(s, () => s.markets[mill].delivered.Timber === 1)
})

test('a waiting train gives goods and riders back only at their origin', () => {
  const { world, s } = quiet()
  s.passengers.waiting[pine] = 7
  s.markets[pine].stock.Timber = 1
  const t = start(
    s,
    [stop(pine, ['Timber', 'Passengers', 'Passengers'], 'full'), stop(mill)],
    'american',
    world,
  )
  assert.ok(!t.moving)
  const orders = s.markets[mill].orders.Timber
  // Nothing is lost, since it all goes back.
  assert.deepEqual(world.losses(s, t, shuttle(pine, ironHill, 'Passengers')), [])
  assert.ok(world.reroute(s, t.id, shuttle(pine, ironHill, 'Passengers')))
  assert.deepEqual(loads(t), [])
  assert.equal(s.passengers.waiting[pine], 7)
  assert.equal(s.markets[pine].stock.Timber, 1)
  assert.equal(s.markets[mill].orders.Timber, orders + 1)
  assert.deepEqual(world.restore(JSON.stringify(s)), s)
})

test('a train waiting away from the origin cannot give goods back', () => {
  const s = network()
  s.markets[pine].stock.Timber = 1
  s.markets[fairfield].stock.Grain = 0
  const t = start(s, [
    stop(pine, ['Timber']),
    stop(fairfield, ['Grain'], 'full'),
    stop(mill),
  ])
  until(s, () => {
    s.markets[fairfield].stock.Grain = 0
    return !t.moving
  })
  s.markets[mill].orders.Timber = 2
  const orders = s.markets[mill].orders.Timber
  const stock = s.markets[pine].stock.Timber
  assert.ok(sim.reroute(s, t.id, shuttle(fairfield, kingsport, 'Mail')))
  assert.deepEqual(loads(t), [])
  assert.equal(s.markets[mill].orders.Timber, orders + 1)
  assert.equal(s.markets[pine].stock.Timber, stock)
  sim.tick(s, 1)
  sim.tick(s, t.changing)
  assert.ok(t.moving)
})

test('a waiting train off its new route heads for the first stop', () => {
  const s = network()
  s.markets[pine].stock.Timber = 0
  const t = start(s, shuttle(pine, mill, 'Timber'))
  assert.ok(sim.reroute(s, t.id, shuttle(kingsport, fairfield, 'Mail')))
  assert.equal(t.at, -1)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  sim.tick(s, 1)
  assert.ok(t.moving)
  assert.equal(stationOf(s, t.path.at(-1)), kingsport)
})

test('cars are free, and changing them takes a second each', () => {
  const s = network()
  const t = start(s, shuttle(pine, mill, 'Mail', 2))
  const cash = s.cash
  for (const n of [5, 1, 8])
    assert.ok(sim.reroute(s, t.id, shuttle(pine, mill, 'Mail', n)))
  assert.equal(s.cash, cash)
  assert.equal(sim.reroute(s, 99, shuttle(pine, mill, 'Mail')), false)
  assert.equal(
    sim.service(s, shuttle(pine, mill, 'Mail', 8), 'american').price,
    sim.service(s, shuttle(pine, mill, 'Mail'), 'american').price,
  )
  const cars = (...list) => list.map((cargo) => ({ cargo }))
  assert.equal(changeTime(cars('Mail'), cars('Mail')), 0)
  assert.equal(changeTime(cars('Mail'), cars('Coal')), 1)
  assert.equal(changeTime(cars('Mail', 'Coal'), cars('Coal')), 1)
  assert.equal(changeTime([], cars('Coal', 'Coal', 'Mail')), 3)
})

test('a train stands to unload, load and change cars, as the plan says', () => {
  const s = network()
  const stops = [
    stop(pine, ['Timber']),
    stop(mill, ['Mail', 'Mail', 'Mail']),
  ]
  const { legs, changes } = sim.forecast(s, stops, 'american')
  assert.deepEqual(changes, [stopTime + 3, stopTime + 3])
  const t = start(s, stops)
  sim.tick(s, legs[0])
  assert.deepEqual([t.at, t.moving, t.changing], [1, false, stopTime + 3])
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  sim.tick(s, stopTime + 2)
  assert.ok(!t.moving && t.changing === 1)
  sim.tick(s, 1)
  assert.ok(t.moving && !t.changing)
})

test('route, car and train limits', () => {
  const s = network(100000000)
  const error = (stops) => sim.service(s, stops, 'american').error
  const mail = (town) => stop(town, ['Mail'])
  assert.match(error([mail(pine)]), /two to 4 stops/)
  assert.match(
    error([pine, mill, kingsport, fairfield, mill].map(mail)),
    /two to 4 stops/,
  )
  assert.match(error([mail(pine), mail(pine)]), /different town/)
  assert.match(error([mail(pine), mail(mill), mail(pine)]), /different town/)
  assert.match(error([stop(pine), stop(mill)]), /at least one car/)
  // Any car can go on any train. One without work runs empty.
  const idle = (stops) => sim.idleCars(s, stops).flat().join()
  const grain = [stop(pine, ['Grain']), stop(mill)]
  const timber = [stop(pine, ['Timber'], 'full'), stop(kingsport)]
  assert.match(idle(grain), /does not supply Grain/)
  assert.match(idle(timber), /No other stop buys Timber/)
  assert.deepEqual([error(grain), error(timber)], ['', ''])
  assert.deepEqual(sim.forecast(s, timber, 'american').loads, [[], []])
  assert.match(
    error([stop(pine, ['Mail'], 'soon'), stop(mill)]),
    /when to leave/,
  )
  const unbuilt = sim.fresh()
  assert.match(
    sim.service(unbuilt, shuttle(pine, mill, 'Mail'), 'american').error,
    /Connect two stations/,
  )
  assert.match(error(shuttle(pine, mill, 'Mail', 9)), /8 cars at most/)
  assert.equal(error(shuttle(pine, mill, 'Mail', 8)), '')
  // Loaded cars count too: eight at most across the whole round.
  assert.match(
    error([
      stop(pine, Array(5).fill('Timber')),
      stop(fairfield, Array(4).fill('Grain')),
      stop(mill),
    ]),
    /8 cars at most/,
  )
  for (let i = 0; i < 32; i++) start(s, shuttle(pine, mill, 'Mail'))
  const before = structuredClone(s)
  assert.match(error(shuttle(pine, mill, 'Mail')), /32 trains at most/)
  assert.equal(sim.dispatch(s, shuttle(pine, mill, 'Mail'), 'american'), false)
  assert.deepEqual(s, before)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('a new engine takes over a moving or waiting train where it is', () => {
  const s = network()
  const t = start(s, viaFairfield(2))
  sim.tick(s, 5)
  const { path, cars, elapsed, duration } = structuredClone(t)
  assert.ok(sim.replaceEngine(s, t.id, 'ten-wheeler'))
  assert.ok(t.moving && t.duration < duration)
  assert.deepEqual([t.path, t.cars], [path, cars])
  assert.ok(Math.abs(t.elapsed / t.duration - elapsed / duration) < 0.1)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  s.markets[pine].stock.Timber = 0
  const w = start(s, shuttle(pine, mill, 'Timber'))
  const place = sim.position(s, w)
  assert.ok(sim.replaceEngine(s, w.id, 'ten-wheeler'))
  assert.ok(!w.moving)
  assert.deepEqual(sim.position(s, w), place)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  // Waiting at the far end of a leg.
  // Nothing brings timber to Mill Creek, so it never has lumber to load.
  const m = start(s, [
    stop(pine, ['Mail']),
    stop(mill, ['Lumber'], 'full'),
    stop(kingsport),
  ])
  until(s, () => !m.moving && m.elapsed > 0)
  assert.ok(sim.replaceEngine(s, m.id, 'ten-wheeler'))
  assert.equal(m.elapsed, m.duration)
  assert.equal(stationOf(s, m.path.at(-1)), mill)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('retiring a waiting train at the origin returns its goods', () => {
  const s = network()
  s.markets[pine].stock.Timber = 1
  const orders = s.markets[mill].orders.Timber
  const t = start(s, [stop(pine, ['Timber', 'Timber'], 'full'), stop(mill)])
  const { cash } = s
  assert.ok(sim.retire(s, t.id))
  assert.equal(s.cash, cash)
  assert.equal(s.markets[pine].stock.Timber, 1)
  assert.equal(s.markets[mill].orders.Timber, orders)
  assert.deepEqual(s.trains, [])
})

function busy() {
  const s = network()
  s.passengers.waiting[pine] = 33
  start(s, [
    stop(pine, ['Timber', 'Mail', 'Passengers'], 'any'),
    stop(mill, ['Lumber', 'Passengers', 'Mail'], 'any'),
    stop(kingsport, ['Furniture', 'Passengers'], 'none'),
    stop(fairfield, ['Grain', 'Mail'], 'full'),
  ])
  start(s, shuttle(pine, mill, 'Passengers', 2), 'ten-wheeler')
  start(s, shuttle(mill, kingsport, 'Lumber', 3))
  start(s, [stop(pine, ['Timber', 'Timber'], 'full'), stop(ironHill)])
  return s
}
// Player actions on fixed seconds, the same for every way of stepping.
const actions = {
  97: (s) =>
    assert.ok(sim.reroute(s, 2, shuttle(kingsport, fairfield, 'Passengers'))),
  180: (s) => assert.ok(sim.replaceEngine(s, 1, 'ten-wheeler')),
  260: (s) => assert.ok(sim.retire(s, 3)),
}
const end = 420

test('a long mixed run saves and restores unchanged every second', () => {
  const reference = busy()
  let s = structuredClone(reference)
  for (let i = 1; i <= end; i++) {
    sim.tick(reference, 1)
    sim.tick(s, 1)
    actions[i]?.(reference)
    actions[i]?.(s)
    s = sim.restore(JSON.stringify(s))
    assert.deepEqual(s, reference, 'second ' + i)
  }
  assert.ok(s.trains.every((t) => t.trips > 0))
})

test('one big tick gives the same state as many small ones', () => {
  const big = busy()
  let done = 0
  for (const second of [...Object.keys(actions).map(Number), end]) {
    sim.tick(big, second - done)
    done = second
    actions[second]?.(big)
  }
  // Each pattern adds up to a whole second.
  for (const steps of [
    [1],
    [0.25, 0.25, 0.25, 0.25],
    Array(10).fill(0.1),
    [0.7, 0.016, 0.284],
  ]) {
    const s = busy()
    for (let i = 1; i <= end; i++) {
      for (const step of steps) sim.tick(s, step)
      actions[i]?.(s)
    }
    assert.deepEqual(s, big, 'steps ' + steps[0])
  }
})

test('a change of route cannot send a train to unconnected track', () => {
  const s = sim.fresh(10000000)
  for (const [a, b] of [
    [pine, mill],
    [kingsport, ironHill],
  ])
    assert.ok(sim.build(s, [sim.towns[a].p, sim.towns[b].p]))
  const t = start(s, shuttle(pine, mill, 'Mail'))
  sim.reroute(s, t.id, shuttle(kingsport, ironHill, 'Mail'))
  sim.tick(s, 20)
  assert.ok(t.path.length > 1)
  assert.ok(sim.restore(JSON.stringify(s)))
})

test('loads kept through a change of route stay within eight cars', () => {
  const s = network()
  s.markets[pine].stock.Timber = 6
  const t = start(s, viaFairfield(6))
  sim.tick(s, 1)
  sim.reroute(s, t.id, [stop(fairfield, Array(8).fill('Mail')), stop(mill)])
  let most = 0
  for (let i = 0; i < 60; i++) {
    sim.tick(s, 1)
    most = Math.max(most, t.cars.length)
  }
  assert.ok(most <= 8, most + ' cars')
})

test('riders bound for a town leaving the route are still delivered there', () => {
  const sim = createSimulation(valley)
  const s = sim.fresh(10000000)
  const { towns } = sim
  sim.build(s, [towns[0].p, towns[1].p])
  sim.build(s, [towns[1].p, towns[2].p])
  s.passengers.waiting[0] = 60
  sim.dispatch(s, shuttle(0, 1, 'Passengers'), 'american')
  sim.tick(s, 2)
  assert.ok(sim.reroute(s, 1, shuttle(0, 2, 'Passengers')))
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  sim.tick(s, 21)
  assert.equal(s.passengers.riders, 20)
})

test('a train can be ordered to leave every stop with no cars', () => {
  const s = network()
  s.markets[pine].stock.Timber = 4
  const none = (town) => ({ town, cars: [], wait: 'none', drop: true })
  const empty = (town) => ({ town, cars: [], wait: 'none' })
  assert.match(
    sim.service(s, [empty(pine), empty(mill)], 'american').error,
    /at least one car/,
  )
  assert.equal(sim.service(s, [none(pine), none(mill)], 'american').error, '')
  const t = start(s, [stop(pine, ['Timber', 'Timber']), stop(mill, [])])
  assert.equal(t.cars.length, 2)
  // Loaded cars still go to Mill Creek, then the train runs engine only.
  assert.ok(sim.reroute(s, t.id, [none(pine), none(mill)]))
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
  until(s, () => t.trips > 0)
  assert.ok(t.revenue > 0)
  until(s, () => t.cars.length === 0)
  assert.equal(t.cars.length, 0)
})

test('a train with a car that has no work runs on, empty', () => {
  const s = network(100000000)
  const plan = [stop(pine, ['Timber'], 'full'), stop(kingsport, ['Coal'], 'any')]
  assert.ok(sim.dispatch(s, plan, 'american'))
  s.markets[pine].stock.Timber = 4
  sim.tick(s, 1000)
  assert.ok(s.trains[0].trips === 0 && s.trains[0].run[0] + s.trains[0].run[1] > 0)
  assert.equal(s.trains[0].revenue, 0)
  assert.deepEqual(sim.restore(JSON.stringify(s)), s)
})

test('a train takes the cars listed at a later stop from the start', () => {
  const sim = createSimulation(valley)
  const homes = sim.towns.flatMap((t, i) => (t.rural ? [] : [i]))
  const [a, b] = homes
  const cars = ['Passengers', 'Mail']
  const names = (t) => t.cars.map(({ cargo }) => cargo)
  const start = () => {
    const s = sim.fresh(10000000)
    assert.ok(sim.build(s, [sim.towns[a].p, sim.towns[b].p]))
    return s
  }
  for (const [first, second] of [[[], cars], [cars, []]]) {
    const s = start()
    const stops = [
      { town: a, cars: first, wait: 'none' },
      { town: b, cars: second, wait: 'none' },
    ]
    assert.ok(sim.dispatch(s, stops, 'american'))
    for (let n = 0; n < 300; n++) {
      assert.deepEqual(names(s.trains[0]).sort(), [...cars].sort())
      sim.tick(s, 1)
    }
  }
  // A stop that says no cars still means it.
  const s = start()
  assert.ok(
    sim.dispatch(
      s,
      [
        { town: a, cars: [], wait: 'none', drop: true },
        { town: b, cars, wait: 'none' },
      ],
      'american',
    ),
  )
  assert.deepEqual(names(s.trains[0]), [])
})
