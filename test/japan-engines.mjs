import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  catalog,
  engineModel,
  levelSpeed,
  stocks,
  strain,
  upkeep,
} from '../src/engines/engines.ts'
import { climb } from '../src/rules/grades.ts'
import { isSteam, profile } from '../src/engines/locomotives.ts'
import { rate } from '../src/rules/pay.ts'
import { mph } from '../src/rules/units.ts'

const { japan } = stocks
const sold = (year) => catalog(year, japan)
const best = (year, cars, grade = 0) =>
  sold(year).reduce((a, b) =>
    mph(b, cars, grade) > mph(a, cars, grade) ? b : a,
  ).id

test('Japan always has an engine to sell, to the end of the longest career', () => {
  assert.deepEqual(
    sold(1872).map(({ id }) => id),
    ['no1'],
  )
  for (let y = 1872; y <= 2055; y++) assert.ok(sold(y).length, String(y))
  for (let y = 1874; y <= 2055; y++) assert.ok(sold(y).length > 1, String(y))
  const years = japan.map(({ year }) => year)
  assert.deepEqual(
    years,
    years.toSorted((a, b) => a - b),
  )
})

test('every start has an express for a short train and a hauler for a long one', () => {
  for (const [year, express, hauler] of [
    [1880, 'no1', 'jgr-7010'],
    [1910, 'jgr-5500', 'b6'],
    [1930, 'c51', 'ef52'],
    [1955, 'c62', 'ef58'],
  ]) {
    assert.equal(best(year, 1), express)
    assert.equal(best(year, 8), hauler)
  }
  // On a steep pass the mountain engines lead in their own time.
  assert.equal(best(1880, 8, 4), 'jgr-7010')
  assert.equal(best(1930, 8, 3), 'jgr-4110')
  assert.equal(best(1955, 8, 3), 'd51')
  assert.equal(best(1960, 8, 3), 'df50')
  assert.equal(best(1965, 8, 3), 'dd51')
  assert.equal(best(2020, 8, 4), 'ef66')
})

test('no engine is beaten on speed, hills and price at once when it is new', () => {
  const worth = (m) => [
    levelSpeed(m, 1),
    levelSpeed(m, 4),
    levelSpeed(m, 8),
    levelSpeed(m, 8) / (1 + strain(m, 8) * (climb(4) - 1)),
    -m.price,
  ]
  for (const m of japan)
    for (const other of sold(m.year)) {
      if (other === m) continue
      const [mine, theirs] = [worth(m), worth(other)]
      assert.ok(
        mine.some((v, i) => v > theirs[i]),
        `${m.id} and ${other.id}`,
      )
    }
})

test('the bullet trains are the reward, and leave the heavy work to the EF66', () => {
  const sets = japan.filter((m) => m.speed > 3)
  assert.deepEqual(
    sets.map(({ id }) => id),
    ['series-0', 'series-300', 'series-500', 'e5'],
  )
  const [first] = sets
  for (const m of japan.filter((m) => !sets.includes(m))) {
    assert.ok(first.speed >= 1.3 * m.speed, m.id)
    assert.ok(first.price >= 1.4 * m.price, m.id)
  }
  for (const [i, m] of sets.entries())
    if (i) assert.ok(m.speed > sets[i - 1].speed && m.price > sets[i - 1].price)
  // Between the engines of Europe that they stand beside.
  assert.ok(first.speed < engineModel('tgv').speed)
  assert.ok(engineModel('e5').speed < 1.1 * engineModel('eurostar').speed)
  const ef66 = engineModel('ef66')
  for (const m of sets) assert.ok(mph(ef66, 8, 4) > mph(m, 8, 4), m.id)
  assert.ok(mph(ef66, 8) > mph(first, 8))
  // A full train of riders earns more behind a bullet train, upkeep and all.
  const year = (m, y) => {
    const seconds = 40 / levelSpeed(m, 4)
    return (
      (240 / (seconds + 8)) * 80 * rate('Passengers', 40, seconds, y, y) -
      upkeep.train(4, 5, true)
    )
  }
  assert.ok(year(first, 1968) > 1.1 * year(ef66, 1968))
})

test('Japanese engines cost and pull about as much as others of their day', () => {
  const others = [...stocks.america, ...stocks.britain, ...stocks.europe]
  for (const m of japan) {
    const day = others.filter((e) => Math.abs(e.year - m.year) <= 20)
    const prices = day.map(({ price }) => price)
    assert.ok(m.price >= 0.6 * Math.min(...prices), m.id)
    assert.ok(m.price <= 1.3 * Math.max(...prices), m.id)
    if (m.year < 1964)
      assert.ok(m.speed <= Math.max(...day.map(({ speed }) => speed)), m.id)
  }
})

test('each Japanese engine has a drawing of its own', () => {
  const modern = readFileSync('src/engines/JapaneseModern.vue', 'utf8')
  const looks = new Set()
  for (const { id } of japan) {
    const p = profile(id)
    assert.equal([p.british, p.wheels, p.modern].filter(Boolean).length, 1, id)
    // The E5 is drawn when it is none of the others.
    if (p.modern && id !== 'e5')
      assert.ok(modern.includes(`id === '${id}'`), id)
    if (p.wheels) assert.ok(p.japanese || id === 'benkei', id)
    if (isSteam(id)) assert.ok(p.stack, id)
    looks.add(p.look)
  }
  assert.equal(looks.size, japan.length)
})

test('the coaches of a trainset wear its paint', () => {
  for (const stock of Object.values(stocks))
    for (const { id } of stock) {
      const { shape, coaches, paint, electric } = profile(id)
      assert.equal(!!coaches, shape === 'highspeed', id)
      if (!coaches) continue
      assert.ok(electric)
      for (const color of coaches) assert.match(color, /^#[0-9a-f]{6}$/)
      if (stock === japan) assert.ok(coaches.includes(paint), id)
    }
})
