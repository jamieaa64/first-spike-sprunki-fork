import test from 'node:test'
import assert from 'node:assert/strict'
import { createSimulation } from '../src/sim/sim.ts'
import { eastern, valley } from '../src/maps/scenarios.ts'
import { embezzled, financing } from '../src/rules/books.ts'
import { moments } from '../src/screens/moments.ts'
import {
  circus,
  dropAboard,
  excuse,
  oddNews,
  solemn,
  quip,
  serpent,
  visitor,
} from '../src/rules/surprises.ts'

test('embezzled money is cash, but never earnings, and stays in the books', () => {
  const sim = createSimulation(valley)
  const s = sim.fresh()
  const worth = sim.worth(s)
  const half = valley.cash / 2
  assert.equal(sim.embezzle(s), half)
  assert.equal(sim.embezzle(s), half)
  assert.equal(s.cash, 2 * valley.cash)
  assert.equal(sim.worth(s), worth + 2 * half)
  assert.equal(embezzled(s.books), 2 * half)
  assert.ok(financing.includes('embezzled'))
  assert.match(s.news.text, /auditor/)
  // With no receipts the score stays at nothing.
  assert.equal(sim.retirement(s).score, 0)
  assert.ok(sim.restore(JSON.stringify(s)))
  sim.endCareer(s)
  assert.equal(sim.embezzle(s), 0)
})

test('news from elsewhere comes once, on the map it belongs to', () => {
  assert.match(oddNews('western-usa', 1869, 5, []), /golden spike/)
  assert.equal(oddNews('western-usa', 1869, 6, []), '')
  assert.equal(oddNews('england', 1869, 5, []), '')
  assert.match(oddNews('england', 1829, 10, []), /Rainhill/)
  assert.match(oddNews('europe', 1981, 9, []), /TGV/)
  // Tall tales need a station and an April.
  assert.equal(oddNews('europe', 1902, 3, []), '')
  assert.match(oddNews('europe', 1902, 3, ['Paris']), /Paris/)
  assert.equal(oddNews('europe', 1903, 3, ['Paris']), '')
})

test('the news reaches a running game', () => {
  const sim = createSimulation(eastern)
  const s = sim.fresh()
  s.competition = 'off'
  s.calendar.year = 1869
  sim.tick(s, 5 * s.calendar.secondsPerMonth + 1)
  const all = [s.news, ...s.papers].map((n) => n?.text).join(' ')
  assert.match(all, /golden spike/)
})

test('the serpent is seldom seen', () => {
  const trips = Array.from({ length: 130 }, (_, i) => i)
  assert.equal(trips.filter((n) => serpent(3, n)).length, 10)
})

test('visitors keep to their months', () => {
  assert.equal(visitor('england', 1880, 11), 'sleigh')
  assert.equal(visitor('england', 1881, 11), null)
  assert.equal(visitor('western-usa', 1947, 6), 'saucer')
  assert.equal(visitor('eastern-usa', 1947, 6), null)
  const seen = new Set()
  for (let year = 1830; year < 1870; year++)
    for (let month = 0; month < 12; month++)
      seen.add(visitor('europe', year, month))
  assert.deepEqual(seen, new Set([null, 'sleigh', 'ghost', 'balloon']))
})

test('the circus fills the largest served town with riders', () => {
  assert.equal(circus(1872, 5, [3, 9, 4], [1, -1, 2]), 2)
  assert.equal(circus(1872, 6, [3, 9, 4], [1, -1, 2]), -1)
  assert.equal(circus(1872, 5, [3, 9], [-1, -1]), -1)
  const sim = createSimulation(valley)
  const waiting = (year) => {
    const s = sim.fresh(10000000)
    s.competition = 'off'
    s.calendar.year = year
    sim.build(s, [sim.towns[0].p, sim.towns[1].p])
    sim.tick(s, 5 * s.calendar.secondsPerMonth + 1)
    // Empty the platforms, then wait for the crowd.
    s.passengers.waiting.fill(0)
    sim.tick(s, 12)
    return [s, s.passengers.waiting.reduce((n, m) => n + m, 0)]
  }
  const [s, crowd] = waiting(1872)
  assert.match([s.news, ...s.papers].map((n) => n.text).join(' '), /circus/)
  assert.ok(crowd > waiting(1873)[1])
})

test('some names have an answer', () => {
  const sim = createSimulation(valley)
  const s = sim.fresh()
  sim.nameRailroad(s, 'Iron Valley Railway')
  assert.match(s.news.text, /hats/)
  assert.equal(quip('Night Mail'), '')
  assert.notEqual(excuse(1), excuse(2))
  assert.equal(excuse(50), excuse(5))
})

test('some trains in the West die of dysentery, and run again', () => {
  const said = (id, year) => {
    const sim = createSimulation({ ...valley, id, year: 1870 })
    const s = sim.fresh(100000000)
    s.competition = 'off'
    assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
    const stops = [0, 1].map((town) => ({ town, cars: ['Passengers'], wait: 'none' }))
    assert.ok(sim.dispatch(s, stops, 'american'))
    const t = s.trains[0]
    t.bought = -12 * 40
    while (!(t.moving && t.held === null)) sim.tick(s, 1)
    s.calendar.year = year
    const told = []
    for (let i = 0; i < 6000; i++) {
      t.broken = 0
      s.news = null
      sim.breakDown(s, (1 + (i % 12)) * valley.secondsPerMonth)
      if (t.broken) told.push(s.news.text)
    }
    assert.ok(told.length > 50)
    return told.filter((text) => /has died of dysentery on the way to .* Its engine is old/.test(text)).length / told.length
  }
  const share = said('western-usa', 1870)
  assert.ok(share > 0.05 && share < 0.35, String(share))
  assert.equal(said('valley', 1870), 0)
  // Not in a year of war.
  assert.equal(said('western-usa', 1942), 0)
  assert.match(quip('Oregon Trail Express'), /ford/)
})

test('the sad engine is shown once a year at most', () => {
  const sim = createSimulation({ ...valley, id: 'western-usa', year: 1870 })
  const s = sim.fresh(100000000)
  assert.ok(sim.build(s, [sim.towns[0].p, sim.towns[1].p]))
  const stops = [0, 1].map((town) => ({ town, cars: ['Passengers'], wait: 'none' }))
  assert.ok(sim.dispatch(s, stops, 'american'))
  const reel = moments(sim, s)
  const t = s.trains[0]
  const showing = (month) => {
    s.time = month * s.calendar.secondsPerMonth
    t.broken = 0
    reel.advance(0)
    t.broken = 5
    const kind = reel.advance(0)?.scene.kind
    reel.skip()
    return kind === 'dysentery'
  }
  const shown = Array.from({ length: 24 }, (_, i) => showing(i + 1))
  assert.equal(shown.filter(Boolean).length, 2)
})

test('each map is quiet in its own wars, with a line at each end', () => {
  const wars = [
    ['eastern-usa', [1861, 4], [1865, 4]],
    ['western-usa', [1917, 4], [1918, 11]],
    ['western-usa', [1941, 12], [1945, 8]],
    ['england', [1914, 8], [1918, 11]],
    ['england', [1939, 9], [1945, 5]],
    ['europe', [1914, 8], [1918, 11]],
    ['europe', [1939, 9], [1945, 5]],
    ['japan', [1937, 7], [1945, 8]],
  ]
  // Printed the month after, with months counted from 0.
  const wire = (map, year, month) =>
    oddNews(map, year + (month === 12 ? 1 : 0), month % 12, [])
  for (const [map, from, to] of wars) {
    assert.match(wire(map, ...from), /war/i)
    assert.match(wire(map, ...to), /war/i)
    for (let year = from[0]; year <= to[0]; year++)
      for (let month = 0; month < 12; month++) {
        assert.equal(visitor(map, year, month), null)
        assert.ok(!/Anytown/.test(oddNews(map, year, month, ['Anytown'])))
      }
  }
  // Another country's war is not this one's.
  assert.ok(!solemn('england', 1863) && !solemn('western-usa', 1915))
  assert.match(wire('eastern-usa', 1865, 12), /Slavery/)
})

test('a drop rides on trains named for Drupal', () => {
  assert.match(quip('The Drupal Limited'), /community/)
  assert.ok(dropAboard('Drupal Express', '', false))
  assert.ok(dropAboard('', 'Drupal Railroad', true))
  assert.ok(!dropAboard('', 'Drupal Railroad', false))
  assert.ok(!dropAboard('Night Mail', 'Iron Valley Railway', true))
  assert.match(oddNews('europe', 2001, 1, []), /Antwerp/)
})
