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
} from '../src/engines/engines.ts'
import { climb } from '../src/rules/grades.ts'
import { isSteam, profile } from '../src/engines/locomotives.ts'
import { rate } from '../src/rules/pay.ts'
import { mph } from '../src/rules/units.ts'

const { india } = stocks
const sold = (year) => catalog(year, india)
const best = (year, cars, grade = 0) =>
  sold(year).reduce((a, b) =>
    mph(b, cars, grade) > mph(a, cars, grade) ? b : a,
  ).id
// A year's income of one train on a line of forty squares, in dollars. On a
// steep line half of the way climbs. Coal comes back empty.
const income = (model, cargo, cars, grade, year) => {
  const climbing = 20 * (1 + strain(model, cars) * (climb(grade) - 1))
  const seconds = travelSeconds(20 + climbing, model, cars) + 8
  const loads = cargo === 'Coal' ? cars / 2 : cars * 20
  return (
    ((240 / seconds) * loads * rate(cargo, 40, seconds, year, year)) -
    upkeep.train(cars, 5, true) -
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


test('India has two engines to sell in 1856, and something in every year', () => {
  assert.deepEqual(
    sold(1856).map(({ id }) => id),
    ['in-vulcan', 'in-fairy-queen'],
  )
  for (let y = 1856; y <= 2080; y++) assert.ok(sold(y).length > 1, String(y))
  assert.equal(india.length, 26)
  const years = india.map(({ year }) => year)
  assert.deepEqual(
    years,
    years.toSorted((a, b) => a - b),
  )
  const ids = Object.values(stocks).flatMap((s) => s.map(({ id }) => id))
  assert.equal(new Set(ids).size, ids.length)
})

test('each period has a quick, a strong and a cheap engine', () => {
  // From the research's table. No strong engine came before 1862.
  for (const [year, quick, strong, cheap] of [
    [1856, ['in-vulcan'], [], ['in-fairy-queen']],
    [1870, ['in-vulcan'], ['in-goods'], ['in-fairy-queen']],
    [1895, ['in-eir'], ['in-goods', 'in-b'], ['in-f']],
    [1912, ['in-hps'], ['in-hg'], ['in-f', 'in-b']],
    [1930, ['in-ea1', 'in-xb'], ['in-xd', 'in-ef1', 'in-n'], ['in-b']],
    [1955, ['in-wp', 'in-wcm1'], ['in-wg', 'in-wcm1'], ['in-yp']],
    [1975, ['in-wam4'], ['in-wam4', 'in-wg'], ['in-ydm4']],
    [2000, ['in-wap5', 'in-wap7'], ['in-wag9'], ['in-ydm4']],
    [2025, ['in-vande-bharat'], ['in-wag12'], ['in-ydm4']],
  ]) {
    const ids = sold(year).map(({ id }) => id)
    for (const id of [...quick, ...strong, ...cheap])
      assert.ok(ids.includes(id), `${year} ${id}`)
  }
})

test('no engine is matched on price, speed and drag by another on sale', () => {
  for (let y = 1853; y <= 2080; y++)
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

const elsewhere = Object.entries(stocks)
  .filter(([name]) => name !== 'india')
  .flatMap(([, stock]) => stock)

test('Indian engines cost about as much as others of their day', () => {
  const others = [...stocks.america, ...stocks.britain, ...stocks.europe]
  for (const m of india) {
    const prices = catalog(m.year, others).map(({ price }) => price)
    assert.ok(m.price >= 0.6 * Math.min(...prices), m.id)
    assert.ok(m.price <= 1.3 * Math.max(...prices), m.id)
    // Near the price of the engines elsewhere that are most like it in speed
    // and pull, and appeared within twenty years of it.
    const near = elsewhere
      .filter((o) => Math.abs(o.year - m.year) <= 20)
      .toSorted(
        (a, b) =>
          Math.abs(Math.log(a.speed / m.speed)) -
          Math.abs(Math.log(b.speed / m.speed)),
      )
      .slice(0, 6)
      .map((o) => o.price)
    assert.ok(m.price >= 0.6 * Math.min(...near), `${m.id} ${near}`)
    assert.ok(m.price <= 1.4 * Math.max(...near), `${m.id} ${near}`)
  }
})

test('the best earner changes with the job and with the years', () => {
  // Before 1862 one engine does everything, since nothing else pulls.
  for (const year of [
    1862, 1895, 1912, 1930, 1955, 1975, 2000, 2025,
  ]) {
    const winners = jobs.map((job) => top(sold(year), job, year))
    assert.ok(new Set(winners).size > 1, String(year))
    for (const [i, job] of jobs.entries()) {
      const mine = income(winners[i], ...job, year)
      const theirs = income(
        top(catalog(year, elsewhere), job, year),
        ...job,
        year,
      )
      assert.ok(mine > 0.4 * theirs, `${year} ${job}`)
      // The WAG-12 earns a fifth more than the best elsewhere in 2025.
      assert.ok(mine < 1.25 * theirs, `${year} ${job}`)
    }
  }
})

test('each Indian engine has a drawing of its own, with the right wheels', () => {
  const modern = readFileSync('src/engines/IndianModern.vue', 'utf8')
  const looks = new Set()
  for (const { id, name } of india) {
    const p = profile(id)
    looks.add(p.look)
    assert.ok(p.role && p.use && p.paint, id)
    if (!isSteam(id)) {
      // Either a shape other maps share, or a drawing in IndianModern.vue.
      if (p.modern) {
        assert.equal(p.modern, 'india', id)
        // The Vande Bharat is drawn when it is none of the others.
        if (id !== 'in-vande-bharat') assert.ok(modern.includes(`'${id}'`), id)
      } else
        assert.ok(['crocodile', 'rounded', 'box', 'hood'].includes(p.shape), id)
      assert.equal(!!p.coaches, p.shape === 'highspeed', id)
      continue
    }
    assert.equal(
      [p.british, p.african, p.garratt].filter(Boolean).length,
      1,
      id,
    )
    assert.ok(p.stack, id)
    const { wheels, lead = [], trail = [] } = p.british ?? p
    if (p.garratt) {
      // The wheels of both engines together.
      assert.equal(p.sets, 2)
      assert.deepEqual([lead.length, wheels.length, trail.length], [4, 8, 0])
      continue
    }
    const drawn = [lead, wheels, trail].map((x) => 2 * x.length).join('-')
    const arrangement = name.match(/\d+-\d+-\d+/)?.[0]
    const classes = {
      'in-xb': '4-6-2',
      'in-wp': '4-6-2',
      'in-yp': '4-6-2',
      'in-wg': '2-8-2',
    }
    assert.equal(drawn, arrangement ?? classes[id], id)
  }
  assert.equal(looks.size, india.length)
})
