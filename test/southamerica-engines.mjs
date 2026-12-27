import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  catalog,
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

const { southamerica } = stocks
const sold = (year) => catalog(year, southamerica)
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


test('South America has an engine to sell from 1851, and a choice from 1856', () => {
  assert.deepEqual(
    sold(1851).map(({ id }) => id),
    ['copiapo'],
  )
  for (let y = 1856; y <= 2080; y++) assert.ok(sold(y).length > 1, String(y))
  assert.equal(southamerica.length, 26)
  const years = southamerica.map(({ year }) => year)
  assert.deepEqual(
    years,
    years.toSorted((a, b) => a - b),
  )
  const ids = Object.values(stocks).flatMap((s) => s.map(({ id }) => id))
  assert.equal(new Set(ids).size, ids.length)
})

test('each start has an express, a freight engine and a cheap engine', () => {
  for (const [year, express, hauler, cheap] of [
    [1870, 'santiago-express', 'southern-goods', 'la-portena'],
    [1890, 'sud-6', 'southern-goods', 'efcb-9'],
    [1910, 'efcb-380', 'efcb-240', 'uruguay-n'],
    [1950, 'ps11', 'texas', 'trochita'],
  ]) {
    const ids = sold(year).map(({ id }) => id)
    for (const id of [express, hauler, cheap])
      assert.ok(ids.includes(id), `${year} ${id}`)
  }
})

test('no engine is matched on price, speed and drag by another on sale', () => {
  for (let y = 1851; y <= 2080; y++)
    for (const m of sold(y))
      for (const other of sold(y))
        if (other !== m)
          assert.ok(
            m.price < other.price ||
              m.speed > other.speed ||
              m.drag < other.drag,
            `${y} ${m.id} and ${other.id}`,
          )
})

test('the best earner changes with the job and with the years', () => {
  const others = Object.entries(stocks)
    .filter(([name]) => name !== 'southamerica')
    .flatMap(([, stock]) => stock)
  // Before 1862 one express does everything, since nothing else pulls.
  for (const year of [
    1862, 1890, 1900, 1915, 1930, 1950, 1965, 1975, 1990, 2010, 2030,
  ]) {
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

test('the SD40-2 takes the heavy work over from the U23C', () => {
  for (const job of jobs.slice(2)) {
    assert.equal(top(sold(1979), job, 1979).id, 'u23c')
    assert.equal(top(sold(1980), job, 1980).id, 'br-sd40-2')
  }
})

test('South American engines cost about as much as others of their day', () => {
  const others = [...stocks.america, ...stocks.britain, ...stocks.europe]
  for (const m of southamerica) {
    const prices = catalog(m.year, others).map(({ price }) => price)
    assert.ok(m.price >= 0.6 * Math.min(...prices), m.id)
    assert.ok(m.price <= 1.3 * Math.max(...prices), m.id)
  }
})

test('each South American engine has a drawing of its own, with the right wheels', () => {
  const modern = readFileSync('src/SouthAmericanModern.vue', 'utf8')
  const looks = new Set()
  for (const { id, name } of southamerica) {
    const p = profile(id)
    assert.equal(
      [p.british, p.african, p.garratt, p.kitson, p.modern].filter(Boolean)
        .length,
      1,
      id,
    )
    looks.add(p.look)
    if (!isSteam(id)) {
      assert.equal(p.modern, 'southamerica')
      // The bi-mode set is drawn when it is none of the others.
      if (id !== 'bimode') assert.ok(modern.includes(`'${id}'`), id)
      assert.equal(!!p.coaches, p.shape === 'highspeed', id)
      continue
    }
    assert.ok(p.stack, id)
    const { wheels, lead = [], trail = [] } = p.british ?? p
    if (p.garratt) {
      // The wheels of both engines together.
      assert.equal(p.sets, 2)
      assert.deepEqual([lead.length, wheels.length, trail.length], [4, 8, 2])
      continue
    }
    if (p.kitson) {
      assert.equal(p.sets, 2)
      assert.deepEqual([lead.length, wheels.length, trail.length], [1, 6, 1])
      continue
    }
    const drawn = [lead, wheels, trail].map((x) => 2 * x.length).join('-')
    assert.equal(name.match(/\d+-\d+-\d+/)?.[0] ?? drawn, drawn, id)
  }
  assert.equal(looks.size, southamerica.length)
})
