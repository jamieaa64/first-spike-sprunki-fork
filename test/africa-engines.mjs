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
import { mph, unbroken } from '../src/units.ts'

const { africa } = stocks
const sold = (year) => catalog(year, africa)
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

test('South Africa always has a choice of engines, to the end of a career from 1975', () => {
  assert.deepEqual(
    sold(1870).map(({ id }) => id),
    ['cape-no9', 'cape-town'],
  )
  for (let y = 1870; y <= 2075; y++) assert.ok(sold(y).length > 1, String(y))
  const years = africa.map(({ year }) => year)
  assert.deepEqual(
    years,
    years.toSorted((a, b) => a - b),
  )
  const ids = Object.values(stocks).flatMap((s) => s.map(({ id }) => id))
  assert.equal(new Set(ids).size, ids.length)
})

test('every start has an express for a short train and a hauler for a long one', () => {
  for (const [year, express, hauler, climber] of [
    [1870, 'cape-town', 'cape-no9', 'cape-no9'],
    [1886, 'cape-express', 'cape-goods', 'cape-goods'],
    [1900, 'cape-6th', 'nzasm-46', 'natal-d'],
    [1925, 'sar-16', 'sar-1e', 'sar-1e'],
    [1940, 'sar-16e', 'sar-15f', 'sar-gl'],
    [1975, 'sar-6e1', 'sar-34', 'sar-gma'],
    [1980, 'sar-6e1', 'sar-9e', 'sar-9e'],
    [2020, 'gautrain', 'sar-19e', 'sar-19e'],
  ]) {
    assert.equal(best(year, 1), express, String(year))
    assert.equal(best(year, 8), hauler, String(year))
    assert.equal(best(year, 8, 4), climber, String(year))
  }
})

test('the Garratts are for the hills, and the 16E for speed', () => {
  const [gl, gma, fast] = ['sar-gl', 'sar-gma', 'sar-16e'].map(engineModel)
  for (const m of africa.filter(
    (m) => isSteam(m.id) && m !== gl && m !== gma,
  )) {
    assert.ok(mph(gl, 8, 4) > mph(m, 8, 4), m.id)
    if (m !== fast) assert.ok(fast.speed > m.speed, m.id)
  }
  assert.ok(mph(gma, 8, 4) > mph(gl, 8, 4))
  // On the level with a short train they are the wrong choice.
  assert.ok(mph(gl, 2) < mph(engineModel('sar-1e'), 2))
  assert.ok(mph(gma, 2) < mph(engineModel('sar-25nc'), 2))
})

test('no engine is beaten on speed, hills and price at once when it is new', () => {
  const worth = (m) => [
    levelSpeed(m, 1),
    levelSpeed(m, 4),
    levelSpeed(m, 8),
    levelSpeed(m, 8) / (1 + strain(m, 8) * (climb(4) - 1)),
    -m.price,
  ]
  for (const m of africa)
    for (const other of sold(m.year)) {
      if (other === m) continue
      const [mine, theirs] = [worth(m), worth(other)]
      assert.ok(
        mine.some((v, i) => v > theirs[i]),
        `${m.id} and ${other.id}`,
      )
    }
})

test('no engine earns the most at every job, and foreign ones are not left behind', () => {
  const others = Object.entries(stocks)
    .filter(([name]) => name !== 'africa')
    .flatMap(([, stock]) => stock)
  const top = (list, job, year) =>
    list.reduce((a, b) =>
      income(b, ...job, year) > income(a, ...job, year) ? b : a,
    )
  for (const year of [1870, 1886, 1900, 1925, 1937, 1955, 1975, 1980, 2015]) {
    const winners = jobs.map((job) => top(sold(year), job, year))
    assert.ok(new Set(winners).size > 1, String(year))
    for (const [i, job] of jobs.entries()) {
      const mine = income(winners[i], ...job, year)
      const theirs = income(top(catalog(year, others), job, year), ...job, year)
      assert.ok(mine > 0.4 * theirs, `${year} ${job}`)
      assert.ok(mine < 1.2 * theirs, `${year} ${job}`)
    }
  }
})

test('South African engines cost about as much as others of their day', () => {
  const others = [...stocks.america, ...stocks.britain, ...stocks.europe]
  for (const m of africa) {
    const day = catalog(m.year, others)
    const prices = day.map(({ price }) => price)
    assert.ok(m.price >= 0.6 * Math.min(...prices), m.id)
    assert.ok(m.price <= 1.3 * Math.max(...prices), m.id)
  }
})

test('each South African engine has a drawing of its own, with the right wheels', () => {
  const modern = readFileSync('src/AfricanModern.vue', 'utf8')
  const looks = new Set()
  for (const { id, name } of africa) {
    const p = profile(id)
    assert.equal(
      [p.british, p.african, p.garratt, p.modern].filter(Boolean).length,
      1,
      id,
    )
    looks.add(p.look)
    if (!isSteam(id)) {
      assert.equal(p.modern, 'africa')
      // The Gautrain is drawn when it is none of the others.
      if (id !== 'gautrain') assert.ok(modern.includes(`id === '${id}'`), id)
      continue
    }
    assert.ok(p.stack, id)
    const { wheels, lead = [], trail = [] } = p.british ?? p
    if (p.garratt) {
      assert.equal(p.sets, 2)
      assert.match(name, /4-8-2\+2-8-4$/)
      assert.deepEqual([wheels.length, lead.length, trail.length], [8, 3, 3])
      continue
    }
    const drawn = [lead, wheels, trail].map((x) => 2 * x.length).join('-')
    assert.equal(name.match(/\d+-\d+-\d+/)[0], drawn, id)
  }
  assert.equal(looks.size, africa.length)
})

test('wheel numbers stay on one line', () => {
  assert.equal(unbroken('GL Garratt 4-8-2+2-8-4').includes('-'), false)
})
