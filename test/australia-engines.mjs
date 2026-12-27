import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  catalog,
  engineModel,
  levelSpeed,
  stocks,
  strain,
  travelSeconds,
  upkeep,
} from '../src/engines.ts'
import { climb } from '../src/grades.ts'
import { isSteam, profile } from '../src/locomotives.ts'
import { rate } from '../src/pay.ts'
import { dollar } from '../src/prices.ts'
import { mph } from '../src/units.ts'

const { australia } = stocks
const sold = (year) => catalog(year, australia)
const best = (year, cars, grade = 0) =>
  sold(year).reduce((a, b) =>
    mph(b, cars, grade) > mph(a, cars, grade) ? b : a,
  ).id
// A year's income of one train on a line of forty squares, in money of 1872. On a
// steep line half of the way climbs. Coal comes back empty.
const income = (model, cargo, cars, grade, year) => {
  const climbing = 20 * (1 + strain(model, cars) * (climb(grade) - 1))
  const seconds = travelSeconds(20 + climbing, model, cars) + 8
  const loads = cargo === 'Coal' ? cars / 2 : cars * 20
  return (
    ((240 / seconds) * loads * rate(cargo, 40, seconds, year)) / dollar(year) -
    upkeep.train(model.price, cars, 5) / 2 -
    model.price / 20
  )
}
const jobs = [
  ['Passengers', 2, 0],
  ['Passengers', 4, 4],
  ['Coal', 8, 0],
  ['Coal', 8, 4],
]
const top = (list, job, year) =>
  list.reduce((a, b) =>
    income(b, ...job, year) > income(a, ...job, year) ? b : a,
  )

test('Australia always has an engine to sell, and a choice from 1856 on', () => {
  assert.deepEqual(
    sold(1855).map(({ id }) => id),
    ['nsw-no1'],
  )
  for (let y = 1856; y <= 2080; y++) assert.ok(sold(y).length > 1, String(y))
  assert.equal(australia.length, 23)
  const years = australia.map(({ year }) => year)
  assert.deepEqual(
    years,
    years.toSorted((a, b) => a - b),
  )
  const ids = Object.values(stocks).flatMap((s) => s.map(({ id }) => id))
  assert.equal(new Set(ids).size, ids.length)
})

test('from each start there is an express and a hauler', () => {
  for (const [year, express, hauler, climber] of [
    [1855, 'nsw-no1', 'nsw-no1', 'nsw-no1'],
    [1885, 'nsw-z12', 'sar-y', 'sar-y'],
    [1925, 'vr-a2', 'vr-a2', 'tgr-k'],
    [1955, 'cr-gm', 'cr-gm', 'nsw-ad60'],
    [1975, 'cr-cl', 'cr-cl', 'cr-cl'],
    [1990, 'xpt', 'cr-cl', 'qr-3100'],
    [2020, 'ett', 'nr', 'pilbara-sd70'],
  ]) {
    assert.equal(best(year, 1), express, String(year))
    assert.equal(best(year, 8), hauler, String(year))
    assert.equal(best(year, 8, 4), climber, String(year))
  }
})

test('no engine is beaten on speed, hills and price at once when it is new', () => {
  const worth = (m) => [
    levelSpeed(m, 1),
    levelSpeed(m, 4),
    levelSpeed(m, 8),
    levelSpeed(m, 8) / (1 + strain(m, 8) * (climb(4) - 1)),
    -m.price,
  ]
  for (const m of australia)
    for (const other of sold(m.year)) {
      if (other === m) continue
      const [mine, theirs] = [worth(m), worth(other)]
      assert.ok(
        mine.some((v, i) => v > theirs[i]),
        `${m.id} and ${other.id}`,
      )
    }
})

test('no engine earns the most at every job, but for the CL in the 1970s', () => {
  const others = Object.entries(stocks)
    .filter(([name]) => name !== 'australia')
    .flatMap(([, stock]) => stock)
  for (const year of [
    1856, 1862, 1886, 1900, 1930, 1945, 1955, 1960, 1975, 1990, 2006,
  ]) {
    const winners = jobs.map((job) => top(sold(year), job, year))
    // A known weak spot, written down in the research. The 46 is the cheaper buy.
    if (year === 1975) {
      assert.ok(winners.every(({ id }) => id === 'cr-cl'))
      assert.ok(engineModel('nsw-46').price < 0.8 * engineModel('cr-cl').price)
    } else assert.ok(new Set(winners).size > 1, String(year))
    for (const [i, job] of jobs.entries()) {
      const mine = income(winners[i], ...job, year)
      const theirs = income(top(catalog(year, others), job, year), ...job, year)
      assert.ok(mine > 0.4 * theirs, `${year} ${job}`)
      assert.ok(mine < 1.2 * theirs, `${year} ${job}`)
    }
  }
})

test('Australian engines cost about as much as others of their day', () => {
  const others = [...stocks.america, ...stocks.britain, ...stocks.europe]
  for (const m of australia) {
    const prices = catalog(m.year, others).map(({ price }) => price)
    assert.ok(m.price >= 0.6 * Math.min(...prices), m.id)
    assert.ok(m.price <= 1.3 * Math.max(...prices), m.id)
  }
})

test('each Australian engine has a drawing of its own, with the right wheels', () => {
  const modern = readFileSync('src/AustralianModern.vue', 'utf8')
  const looks = new Set()
  for (const { id, name } of australia) {
    const p = profile(id)
    assert.equal(
      [p.british, p.african, p.garratt, p.cased, p.modern].filter(Boolean)
        .length,
      1,
      id,
    )
    looks.add(p.look)
    if (!isSteam(id)) {
      assert.equal(p.modern, 'australia')
      assert.ok(modern.includes(`id === '${id}'`), id)
      continue
    }
    assert.ok(p.stack, id)
    const { wheels, lead = [], trail = [] } = p.british ?? p
    if (p.garratt) {
      // The wheels of both engines together.
      assert.equal(p.sets, 2)
      const each = name
        .match(/(\d+)-(\d+)-(\d+)\+/)
        .slice(1)
        .map(Number)
      assert.deepEqual([lead.length, wheels.length, trail.length], each, id)
      continue
    }
    const drawn = [lead, wheels, trail].map((x) => 2 * x.length).join('-')
    assert.equal(name.match(/\d+-\d+-\d+/)?.[0] ?? drawn, drawn, id)
  }
  assert.equal(looks.size, australia.length)
})

test('the guide keeps names that stay off the engines', () => {
  const words = australia
    .map(({ id, name }) => [name, profile(id).look, profile(id).use].join(' '))
    .join(' ')
  assert.doesNotMatch(words, /Brown Bomber|Joh\b|Bjelke|Mirning/)
})
