import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation } from '../src/sim/sim.ts'
import { valley, western } from '../src/maps/scenarios.ts'
import { bridgeType } from '../src/rules/bridges.ts'

const sim = createSimulation(valley)
const year = 12 * valley.secondsPerMonth
// Mill Creek and Kingsport face each other across the river.
function railway(kind = 'trestle') {
  const s = sim.fresh(10000000)
  s.competition = 'off'
  s.priority = null
  const ends = [sim.towns[1].p, sim.towns[3].p]
  assert.ok(sim.build(s, ends, kind))
  return s
}
const run = (s) => {
  assert.ok(
    sim.dispatch(
      s,
      [
        { town: 1, cars: ['Passengers'], wait: 'none' },
        { town: 3, cars: ['Passengers'], wait: 'none' },
      ],
      'american',
    ),
  )
  return s.trains.at(-1)
}
const reloads = (s) =>
  assert.deepEqual(
    sim.restore(JSON.stringify(s)),
    JSON.parse(JSON.stringify(s)),
  )
const wash = (s) => {
  s.washout = sim.bridges(s)[0].map(([a, b]) => [a, b])
}

test('bridges cost what their kind costs, and only track over the river has one', () => {
  const wood = railway(),
    stone = railway('masonry')
  const spans = wood.track.filter(([a, b]) => sim.isBridge(a, b))
  assert.ok(spans.length > 0)
  assert.equal(
    wood.cash - stone.cash,
    spans.length * (bridgeType('masonry').price - bridgeType('trestle').price),
  )
  for (const [a, b, , , kind] of stone.track)
    assert.equal(kind, sim.isBridge(a, b) ? 'masonry' : null)
  assert.equal(sim.bridges(stone).length, 1)
  reloads(stone)
})
test('girders wait for their year', () => {
  const s = sim.fresh(10000000)
  const ends = [sim.towns[1].p, sim.towns[3].p]
  assert.equal(sim.build(s, ends, 'girder'), false)
  s.calendar.year = 1880
  assert.ok(sim.build(s, ends, 'girder'))
})
test('a trestle stops a second track until a better bridge replaces it', () => {
  const s = railway()
  const [a, b] = sim.bridges(s)[0][0]
  // Everything but the bridge gets one, with signals at both ends of it.
  assert.ok(sim.doubleTrack(s, a, b))
  assert.ok(s.track.every((line) => line[3] === (line[4] !== 'trestle')))
  assert.equal(sim.doubleTrack(s, a, b), false)
  const bridge = sim.bridges(s)[0].flatMap(([a, b]) => [a, b])
  assert.equal(bridge.filter((p) => sim.signal(s, p)).length, 2)
  reloads(s)
  const { price, error } = sim.upgradeQuote(s, a, b, 'masonry')
  assert.equal(error, '')
  const { cash } = s
  assert.ok(sim.upgradeBridge(s, a, b, 'masonry'))
  assert.equal(s.cash, cash - price)
  assert.ok(sim.upgradeQuote(s, a, b, 'trestle').error)
  assert.ok(sim.doubleTrack(s, a, b))
  reloads(s)
  s.track = s.track.map((t) => [...t.slice(0, 4), t[4] && 'trestle'])
  assert.throws(() => sim.restore(JSON.stringify(s)))
})
test('trains wait at the station for a washed out bridge', () => {
  const s = railway()
  wash(s)
  const t = run(s)
  sim.tick(s, 20)
  assert.notEqual(t.held, null)
  assert.equal(s.trains.length, 1)
  assert.match(sim.upgradeQuote(s, ...s.washout[0], 'masonry').error, /rebuilt/)
  reloads(s)
  s.washout = null
  sim.tick(s, 1)
  assert.equal(t.held, null)
})
test('a train on its way to the gap is lost with all cargo of its kind', () => {
  const s = railway()
  run(s)
  for (
    let i = 0;
    i < 200 &&
    !(
      s.trains[0].moving &&
      s.trains[0].held === null &&
      s.trains[0].cars[0].load
    );
    i++
  )
    sim.tick(s, 1)
  s.trains[0].elapsed = 0
  wash(s)
  s.stations.forEach(
    (p, i) => p >= 0 && (s.passengers.waiting[i] = 9),
  )
  const twin = JSON.parse(JSON.stringify(s))
  sim.tick(s, 30)
  assert.equal(s.trains.length, 0)
  assert.match(s.news.text, /lost at the washed out bridge/)
  const small = sim.restore(JSON.stringify(twin))
  for (let i = 0; i < 60; i++) sim.tick(small, 0.5)
  assert.deepEqual(
    JSON.parse(JSON.stringify(small)),
    JSON.parse(JSON.stringify(s)),
  )
  reloads(s)
})
test('floods spare the first five years, then take trestles most often', () => {
  const count = (kind) => {
    let floods = 0
    for (let seed = 1; seed <= 60; seed++) {
      const s = railway(kind)
      // Floods spare the easiest level.
      sim.setLevel(s, 'main')
      s.seed = seed
      s.cash = 1000000000
      s.shares.treasury = 60000
      for (let y = 1; y <= 25; y++) {
        const before = s.washout
        sim.tick(s, year)
        if (y < 5) assert.equal(s.washout, null)
        if (s.washout && !before) floods++
        if (before) assert.equal(s.washout, null)
      }
    }
    return floods
  }
  const wood = count('trestle'),
    stone = count('masonry')
  assert.ok(wood > 80 && wood < 220, String(wood))
  assert.ok(stone > 3 && stone < 45, String(stone))
})

test('a bridge goes straight over one river square, from land to land', () => {
  const { cols, rows, terrain } = western
  const dry = (col, row) => !'=~'.includes(terrain[row][col])
  const wet = (col, row) => terrain[row][col] === '='
  const find = (fits) => {
    for (let row = 2; row < rows - 2; row++)
      for (let col = 2; col < cols - 6; col++) if (fits(col, row)) return [col, row]
  }
  const west = createSimulation(western)
  const quote = (...squares) =>
    west.trackQuote(west.fresh(), squares.map(([col, row]) => row * cols + col)).error
  const refusal = /straight over one river square/
  const [a, b] = find((c, r) => wet(c, r) && dry(c - 1, r) && dry(c + 1, r) && dry(c + 1, r + 1))
  assert.equal(quote([a - 1, b], [a, b], [a + 1, b]), '')
  assert.match(quote([a - 1, b], [a, b], [a + 1, b + 1]), refusal)
  // At 45 degrees it is as straight as any other.
  const [c, d] = find((c, r) => wet(c, r) && dry(c - 1, r - 1) && dry(c + 1, r + 1))
  assert.equal(quote([c - 1, d - 1], [c, d], [c + 1, d + 1]), '')
  const [e, f] = find((c, r) => dry(c - 1, r) && wet(c, r) && wet(c + 1, r) && dry(c + 2, r))
  assert.match(quote([e - 1, f], [e + 2, f]), refusal)
})

test('rivals keep to the same bridges', () => {
  const west = createSimulation(western)
  const s = west.fresh(1000000, 3)
  west.shuffleIndustries(s)
  s.competition = 'friendly'
  s.shares.treasury = s.shares.total / 2
  const at = (name) => west.towns.find((t) => t.name === name).p
  assert.ok(west.build(s, [at('Chicago'), at('Milwaukee')]))
  let crossings = 0
  for (let year = 0; year < 25; year++) {
    west.tick(s, 12 * s.calendar.secondsPerMonth)
    for (const { routes } of s.rivals)
      for (const { edges } of routes)
        for (let i = 0; i < edges.length; i++) {
          const over = edges[i][1]
          if (!west.water(over)) continue
          crossings++
          assert.equal(edges[i][0] + edges[i + 1][1], 2 * over)
          assert.ok(!west.water(edges[i][0]) && !west.water(edges[i + 1][1]))
        }
  }
  assert.ok(crossings > 0)
})
