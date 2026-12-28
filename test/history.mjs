import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation, shuttle, player } from '../src/sim/sim.ts'
import { scenarios, valley } from '../src/maps/scenarios.ts'
import { maxAchievements, achieve } from '../src/sim/achievements.ts'

const fast = createSimulation({ ...valley, secondsPerMonth: 1 })
const reload = (sim, s) => sim.restore(JSON.stringify(s))

function network(sim, s, year) {
  const found = new Map()
  for (const change of s.history.log)
    if (change[0] <= year) sim.applyChange(found, change)
  return found
}
const pieces = (items = new Map()) =>
  [...items.keys()].filter((k) => k.includes(':')).sort()
const track = (lines) =>
  lines.map(([a, b]) => Math.min(a, b) + ':' + Math.max(a, b)).sort()

test('the log follows track that is laid and taken up, year by year', () => {
  const s = fast.fresh(10000000)
  s.competition = 'off'
  const [a, b, c] = fast.towns.map((t) => t.p)
  assert.ok(fast.build(s, [a, b]))
  const early = track(s.track)
  fast.tick(s, 12)
  assert.ok(fast.build(s, [b, c]))
  const both = track(s.track)
  fast.tick(s, 12)
  assert.ok(fast.removeTrack(s, ...s.track.at(-1).slice(0, 2)))
  fast.tick(s, 12)
  const year = valley.year
  assert.deepEqual(pieces(network(fast, s, year).get(player)), early)
  assert.deepEqual(pieces(network(fast, s, year + 1).get(player)), both)
  assert.deepEqual(pieces(network(fast, s, year + 2).get(player)), track(s.track))
  // Stations are squares without a direction.
  assert.equal(
    network(fast, s, year).get(player).size - early.length,
    2,
  )
  assert.deepEqual(reload(fast, s), s)
  assert.equal(s.achievements.list[0].text.startsWith('The first track'), true)
})

test('a railway saved without them starts from what stands', () => {
  const s = fast.fresh(10000000)
  s.competition = 'off'
  assert.ok(fast.build(s, [fast.towns[0].p, fast.towns[1].p]))
  fast.tick(s, 30)
  const old = JSON.parse(JSON.stringify(s))
  delete old.achievements
  delete old.history
  const loaded = reload(fast, old)
  assert.deepEqual(loaded.achievements, { since: 30, list: [] })
  assert.equal(loaded.history.since, valley.year + 2)
  assert.deepEqual(
    pieces(network(fast, loaded, valley.year + 2).get(player)),
    track(s.track),
  )
  assert.deepEqual(reload(fast, loaded), loaded)
})

test('bad entries are refused', () => {
  const s = fast.fresh(10000000)
  for (const break_ of [
    (t) => (t.achievements.list = [{ at: 5, text: 'Later than now.' }]),
    (t) => (t.achievements.list = [{ at: 0, text: 'x'.repeat(201) }]),
    (t) =>
      (t.achievements.list = Array(maxAchievements + 1).fill({
        at: 0,
        text: 'x',
      })),
    (t) => (t.history.log = [[1870, player, '999999', '']]),
    (t) => (t.history.log = [[1870, player, '0:0', '']]),
  ]) {
    const bad = JSON.parse(JSON.stringify(s))
    break_(bad)
    assert.throws(() => fast.restore(JSON.stringify(bad)), /Invalid save/)
  }
})

test('each achievement is written once and the founding is kept', () => {
  const s = fast.fresh()
  achieve(s, 0, 'Founded.')
  achieve(s, 0, 'Founded.')
  assert.equal(s.achievements.list.length, 1)
  for (let i = 0; i < maxAchievements + 5; i++) achieve(s, 0, 'Entry ' + i)
  assert.equal(s.achievements.list.length, maxAchievements)
  assert.equal(s.achievements.list[0].text, 'Founded.')
})

test('deliveries, a named train and rivals are remembered and stay small', () => {
  const m = scenarios.find((m) => m.id === 'eastern-usa')
  const sim = createSimulation(m)
  const s = sim.fresh(9e7, 5)
  sim.shuffleIndustries(s)
  s.competition = 'friendly'
  const towns = ['Baltimore', 'Philadelphia', 'New York', 'Hartford', 'Boston'].map(
    (n) => sim.towns.findIndex((t) => t.name === n),
  )
  const [baltimore, philadelphia, ...north] = towns.map((i) => sim.towns[i].p)
  // Out of Philadelphia straight over the river.
  assert.ok(sim.build(s, [baltimore, philadelphia]))
  assert.ok(sim.build(s, [philadelphia, philadelphia + 2, north[0]]))
  for (let i = 1; i < north.length; i++)
    assert.ok(sim.build(s, [north[i - 1], north[i]]))
  sim.buildEngineShop(s, towns[0])
  for (let i = 1; i < towns.length; i++)
    sim.dispatch(s, shuttle(towns[0], towns[i], i % 2 ? 'Passengers' : 'Mail'), 'best-friend')
  sim.tick(s, 12 * 12 * s.calendar.secondsPerMonth)
  const texts = s.achievements.list.map((a) => a.text)
  assert.ok(texts.some((t) => t.startsWith('First passengers delivered')))
  assert.ok(texts.includes('First paid service to Philadelphia.'))
  assert.equal(new Set(texts).size, texts.length)
  const named = s.trains.find((t) => t.nameable)
  assert.ok(named && sim.nameTrain(s, named.id, 'Arrow'))
  assert.ok(s.achievements.list.some((a) => a.train === named.id))
  assert.ok(s.rivals.length)
  const last = sim.year(s)
  const all = network(sim, s, last)
  for (const change of sim.historyChanges(s, last)) sim.applyChange(all, change)
  for (const rival of s.rivals)
    assert.deepEqual(
      pieces(all.get(rival.id)),
      [...new Set(track(rival.routes.flatMap((r) => r.edges)))],
    )
  const whole = JSON.stringify(s).length
  const extra = JSON.stringify([s.achievements, s.history]).length
  console.log('save', whole, 'of which history and achievements', extra)
  assert.ok(extra < whole * 0.2)
  assert.deepEqual(reload(sim, s), s)
})
