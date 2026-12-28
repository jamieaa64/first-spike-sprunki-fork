import test from 'node:test'
import assert from 'node:assert/strict'
import { settle } from './support/settle.mjs'
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { valley } from '../src/maps/scenarios.ts'
import {
  accounts,
  assets,
  netWorth,
  periodMonths,
  periods,
} from '../src/rules/books.ts'
import { bondValue, saleValue } from '../src/rules/finance.ts'

const sim = createSimulation(valley)
const [pine, mill] = [0, 1]
const month = valley.secondsPerMonth
const twoYears = periodMonths * month
const plain = (s) => JSON.parse(JSON.stringify(s))
function railway(cash = 10000000) {
  const s = settle(sim.fresh(cash))
  assert.ok(sim.build(s, [sim.towns[pine].p, sim.towns[mill].p]))
  for (const cargo of ['Timber', 'Passengers', 'Mail'])
    assert.ok(sim.dispatch(s, shuttle(pine, mill, cargo), 'american'))
  return s
}

test('a period is the sum of its 24 monthly books', () => {
  const s = railway()
  sim.tick(s, twoYears * 2 + 7 * month)
  const all = periods(s.calendar, s.books)
  assert.deepEqual(
    all.map(({ year }) => year),
    [1872, 1874, 1876],
  )
  all.forEach((p, i) => {
    const books = s.books.slice(i * periodMonths, (i + 1) * periodMonths)
    assert.equal(books.length, i < 2 ? periodMonths : 8)
    for (const a of accounts)
      assert.equal(
        p[a],
        books.reduce((n, book) => n + book[a], 0),
        a,
      )
    assert.equal(p.opening, books[0].opening)
    assert.equal(p.closing, all[i + 1]?.opening ?? s.cash)
  })
  // The change from one period to the next is what the report shows.
  assert.equal(
    all[1].closing - all[0].closing,
    accounts.reduce((n, a) => n + all[1][a], 0),
  )
})

test('a sheet is kept at the end of each period, before the new price', () => {
  const s = railway()
  sim.tick(s, twoYears - 1)
  assert.deepEqual(s.sheets, [])
  assert.equal(s.shares.treasury, 50000)
  const price = s.shares.price
  const held = sim.holdings(s)
  sim.tick(s, 1)
  assert.equal(s.sheets.length, 1)
  assert.deepEqual(s.sheets[0], held)
  assert.equal(held.sharePrice, price)
  assert.equal(held.treasury, saleValue(price, 50000, 50000))
  assert.notEqual(s.shares.price, price)
  const first = plain(s.sheets[0])
  assert.ok(sim.sellBond(s))
  sim.tick(s, twoYears)
  assert.equal(s.sheets.length, 2)
  assert.deepEqual(s.sheets[0], first)
  assert.equal(s.sheets[1].bonds - first.bonds, bondValue)
})

test('the parts add up to worth in a busy game', () => {
  const s = sim.fresh(20000000, 3)
  s.competition = 'cutthroat'
  s.shares.treasury = 60000
  assert.ok(sim.build(s, [sim.towns[pine].p, sim.towns[mill].p]))
  for (const cargo of ['Timber', 'Passengers'])
    assert.ok(sim.dispatch(s, shuttle(pine, mill, cargo, 3), 'american'))
  assert.ok(sim.doubleTrack(s, s.track[0][0], s.track[0][1]))
  assert.ok(sim.buildShop(s, mill))
  assert.ok(sim.sellBond(s))
  const site = sim.towns[mill].p + 1
  s.sites = [...s.sites, { p: site, kind: 'papermill', paid: 1234 }]
  sim.tick(s, 4 * twoYears)
  const [rival] = s.rivals
  assert.ok(rival)
  while (!rival.held) assert.ok(sim.tradeStock(s, rival.id, true))
  assert.equal(s.ending, null)
  const held = sim.holdings(s)
  for (const a of [...assets, 'bonds'])
    if (a !== 'industries')
      assert.ok(Number.isSafeInteger(held[a]) && held[a] > 0, a)
  assert.equal(
    sim.worth(s),
    assets.reduce((n, a) => n + held[a], s.cash) - held.bonds,
  )
  assert.equal(netWorth(s.cash, held), sim.worth(s))
  s.sites = [...s.sites, { p: site + 1, kind: 'papermill', paid: 500 }]
  assert.equal(sim.holdings(s).industries, held.industries + 500)
})

test('one long tick keeps the same sheets as many short ones', () => {
  const jump = railway()
  let steps = structuredClone(jump)
  const length = 2 * twoYears + 3
  sim.tick(jump, length)
  for (let i = 0; i < length * 2; i++) {
    sim.tick(steps, 0.5)
    // Reload on both sides of the first close.
    if (i === twoYears * 2 - 2 || i === twoYears * 2)
      steps = sim.restore(JSON.stringify(steps))
  }
  assert.equal(jump.sheets.length, 2)
  assert.deepEqual(plain(steps), plain(jump))
  assert.deepEqual(plain(sim.restore(JSON.stringify(jump))), plain(jump))
})

test('restore rejects sheets that do not fit the books', () => {
  const s = railway()
  sim.tick(s, twoYears)
  assert.ok(sim.restore(JSON.stringify(s)))
  for (const change of [
    (b) => delete b.sheets,
    (b) => b.sheets.pop(),
    (b) => b.sheets.push(b.sheets[0]),
    (b) => (b.sheets[0] = null),
    (b) => delete b.sheets[0].track,
    (b) => (b.sheets[0].trains = 1.5),
    (b) => (b.sheets[0].bonds = -1),
    (b) => (b.sheets[0].sharePrice = -1),
    (b) => (b.sheets[0].stock = '0'),
  ]) {
    const bad = plain(s)
    change(bad)
    assert.throws(() => sim.restore(JSON.stringify(bad)), String(change))
  }
})
