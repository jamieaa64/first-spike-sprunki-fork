import test from 'node:test'
import assert from 'node:assert/strict'
import { settle } from './support/settle.mjs'
import { createSimulation, depot, shuttle } from '../src/sim/sim.ts'
import { bend, valley } from '../src/maps/scenarios.ts'
import { closing, receipts } from '../src/rules/books.ts'
import {
  bondRate,
  bondValue,
  buyingPrice,
  judge,
  lot,
  nextClimate,
  pace,
  saleValue,
  sellingPrice,
  sharePrice,
} from '../src/rules/finance.ts'
import { companies, rivalTrains, rivalTrainUpkeep } from '../src/rules/rivals.ts'
import { engineShopPrice, stationSize } from '../src/rules/stations.ts'
import { upkeep } from '../src/engines/engines.ts'
import { towerPrice } from '../src/rules/signals.ts'

// One month a second: Decembers close on second 12, 24 and so on, and the
// stockholders meet every 24 seconds.
const sim = createSimulation({ ...valley, secondsPerMonth: 1 })
const [pine, mill, fairfield, kingsport, ironHill] = sim.towns.map((_, i) => i)
const { towns } = sim
const reloads = (s, world = sim) =>
  assert.deepEqual(world.restore(JSON.stringify(s)), s)
const balanced = (s) => assert.equal(closing(s.books.at(-1)), s.cash)
const total = (s, account) => s.books.reduce((n, b) => n + b[account], 0)
function fund(s, cash) {
  s.books.at(-1).construction += cash - s.cash
  s.cash = cash
}
function build(s, a, b, world = sim) {
  const points = [world.towns[a].p, world.towns[b].p]
  assert.equal(world.survey(s, points).error, '')
  assert.ok(world.build(s, points))
}
// No rivals, and stockholders who cannot replace the president.
function game(cash = 10000000) {
  const s = sim.fresh(cash)
  s.competition = 'off'
  s.shares.treasury = 50000
  return s
}
function lineOf(a, b) {
  const s = game()
  build(s, a, b)
  return s.track.map(([u, v]) => [u, v])
}
// A rival from Fairfield to Kingsport that does nothing by chance.
function rival(s, { cash = 0, bonds = [], held = 0, treasury = 0 } = {}) {
  s.competition = 'friendly'
  const stations = towns.map((t, i) =>
    i === fairfield || i === kingsport ? t.p : -1,
  )
  s.rivals.push({
    ...companies[0],
    cash,
    stations,
    routes: [
      { a: fairfield, b: kingsport, edges: lineOf(fairfield, kingsport) },
    ],
    revenue: 0,
    bonds,
    founded: 0,
    holders: { average: 10, anger: 0 },
    held,
    given: 0,
    moved: false,
    stake: 0,
    shares: { total: 100000, treasury, price: 10 },
  })
  return s.rivals.at(-1)
}
const id = companies[0].id
function refused(s, action) {
  const before = structuredClone(s)
  assert.equal(action(), false)
  assert.deepEqual(s, before)
}

test('a new railway has one bond, an issue of shares and no treasury', () => {
  const s = sim.fresh()
  assert.deepEqual(
    [s.bonds, s.shares, s.holders, s.offer, s.climate],
    [
      [4],
      { total: 100000, treasury: 0, price: 5 },
      { average: 5, anger: 0 },
      null,
      2,
    ],
  )
  assert.deepEqual([s.bankruptcies, s.receivership, s.ending], [0, false, null])
  assert.equal(s.cash, valley.cash)
  assert.equal(sim.yearlyInterest(s), 20000)
  reloads(s)
})

test('the bond rate follows debt, the economy and past bankruptcies', () => {
  assert.equal(bondRate(0, 2, 0), 4)
  assert.equal(bondRate(3, 2, 0), 7)
  assert.equal(bondRate(1, 4, 0), 3)
  assert.equal(bondRate(1, 0, 0), 7)
  assert.equal(bondRate(1, 2, 2), 7)
  const s = game()
  for (const rate of [5, 6, 7, 8]) {
    const cash = s.cash
    assert.equal(sim.nextRate(s), rate)
    assert.ok(sim.sellBond(s))
    assert.equal(s.cash, cash + bondValue)
  }
  assert.deepEqual(s.bonds, [4, 5, 6, 7, 8])
  assert.equal(total(s, 'bonds'), 4 * bondValue)
  assert.equal(sim.nextRate(s), 9)
  refused(s, () => sim.sellBond(s))
  assert.match(sim.bondError(s), /9%/)
  s.climate = 3
  assert.ok(sim.sellBond(s))
  assert.equal(s.bonds.at(-1), 8)
  balanced(s)
  reloads(s)
})

test('refinancing swaps the dearest bond when that lowers its rate', () => {
  const s = game()
  s.bonds = [4, 5, 6]
  fund(s, bondValue)
  // In the times they were sold in, there is nothing to gain.
  assert.equal(sim.refinanceRate(s), null)
  refused(s, () => sim.refinance(s))
  s.climate = 4
  assert.equal(sim.refinanceRate(s), 4)
  assert.ok(sim.refinance(s))
  assert.deepEqual(s.bonds, [4, 5, 4])
  assert.ok(sim.refinance(s))
  assert.deepEqual(s.bonds, [4, 4, 4])
  assert.equal(s.cash, bondValue)
  // The three are now as cheap as they get.
  refused(s, () => sim.refinance(s))
  balanced(s)
  reloads(s)
  // It takes the price of a bond in hand, and lenders who still lend.
  s.bonds = [4, 5, 6]
  fund(s, bondValue - 1)
  refused(s, () => sim.refinance(s))
  fund(s, bondValue)
  s.receivership = true
  refused(s, () => sim.refinance(s))
  // A panic offers no help.
  s.receivership = false
  s.climate = 0
  assert.equal(sim.refinanceRate(s), null)
})

test('repaying removes the dearest bond and needs its price', () => {
  const s = game()
  s.bonds = [4, 7, 5]
  fund(s, bondValue - 1)
  refused(s, () => sim.repayBond(s))
  fund(s, 2 * bondValue)
  assert.ok(sim.repayBond(s))
  assert.deepEqual(s.bonds, [4, 5])
  assert.equal(s.cash, bondValue)
  assert.ok(sim.repayBond(s))
  assert.deepEqual(s.bonds, [4])
  fund(s, 2 * bondValue)
  assert.ok(sim.repayBond(s))
  refused(s, () => sim.repayBond(s))
  balanced(s)
  reloads(s)
})

test('interest falls due in December, before the overdraft charge', () => {
  const s = game()
  s.bonds = [4, 8]
  sim.tick(s, 11)
  assert.equal(total(s, 'interest'), 0)
  fund(s, 100)
  sim.tick(s, 1)
  // $60,000 of interest leaves $59,900 owing, which costs 12 percent more.
  assert.equal(s.books[11].interest, -60000 - 7188)
  assert.equal(s.cash, 100 - 60000 - 7188)
  sim.tick(s, 1)
  assert.equal(total(s, 'interest'), -67188)
})

test('a trade settles at the price it moves to', () => {
  const s = game()
  s.shares = { total: 100000, treasury: 0, price: 10 }
  assert.deepEqual(sim.stockQuote(s, 'player', true), {
    price: 11,
    amount: 110000,
    error: '',
  })
  assert.ok(sim.tradeStock(s, 'player', true))
  assert.deepEqual(s.shares, { total: 100000, treasury: 10000, price: 11 })
  assert.equal(s.cash, 10000000 - 110000)
  assert.ok(sim.tradeStock(s, 'player', false))
  assert.deepEqual(s.shares, { total: 100000, treasury: 0, price: 10 })
  // The sale fetches less than the purchase cost.
  assert.equal(s.cash, 10000000 - 10000)
  assert.equal(total(s, 'shares'), -10000)
  refused(s, () => sim.tradeStock(s, 'player', false))
  refused(s, () => sim.tradeStock(s, 'acme', true))
  fund(s, 109900)
  refused(s, () => sim.tradeStock(s, 'player', true))
  s.shares.treasury = 100000
  refused(s, () => sim.tradeStock(s, 'player', true))
  rival(s, { treasury: 60000, held: 40000 })
  fund(s, 10000000)
  refused(s, () => sim.tradeStock(s, id, true))
  assert.ok(sim.tradeStock(s, id, false))
  assert.equal(s.rivals[0].held, 30000)
  balanced(s)
  reloads(s)
})

test('a holding is valued at what selling it would bring', () => {
  let price = 30,
    open = 40000,
    sum = 0
  for (let i = 0; i < 3; i++, open += lot) {
    price = sellingPrice(price, open)
    sum += Math.round(price * lot)
  }
  assert.equal(saleValue(30, 40000, 30000), sum)
  assert.equal(saleValue(30, 40000, 0), 0)
  assert.equal(sellingPrice(0.01, 0), 0.01)
  assert.ok(buyingPrice(10, 100000) > 10)
})

test('no round trip in shares makes money', () => {
  let random = 1
  const draw = () => {
    random = (Math.imul(random, 1664525) + 1013904223) >>> 0
    return random / 2 ** 32
  }
  for (let round = 0; round < 3000; round++) {
    const s = game(1e9)
    const own = draw() < 0.5
    const price =
      Math.round((0.01 + draw() * (round % 3 ? 150 : 2)) * 100) / 100
    if (!own) rival(s)
    const stock = own ? s.shares : s.rivals[0].shares
    stock.price = price
    const who = own ? 'player' : id
    const held = () => (own ? s.shares.treasury : s.rivals[0].held)
    const start = held()
    const cash = s.cash
    for (let i = 1 + Math.floor(draw() * 20); i > 0; i--)
      sim.tradeStock(s, who, draw() < 0.5)
    // Sometimes buy out the rest before selling back.
    if (!own && draw() < 0.2) {
      while (sim.tradeStock(s, who, true));
      sim.tender(s, who)
    }
    while (held() < start) assert.ok(sim.tradeStock(s, who, true))
    while (held() > start) assert.ok(sim.tradeStock(s, who, false))
    assert.ok(s.cash <= cash, 'round ' + round)
    balanced(s)
  }
})

test('the economy moves once a year, by the saved seed', () => {
  assert.equal(nextClimate(2, 0.5, 0), 2)
  assert.equal(nextClimate(2, 0, 0.9), 3)
  assert.equal(nextClimate(2, 0, 0.1), 1)
  assert.equal(nextClimate(4, 0, 0.1), 0)
  assert.equal(nextClimate(0, 0, 0.01), 0)
  assert.equal(nextClimate(4, 0, 0.9), 4)
  const s = game()
  s.years = 100
  const seen = new Set()
  for (let year = 1; year <= 60; year++) {
    const before = s.climate
    sim.tick(s, 11)
    assert.equal(s.climate, before)
    sim.tick(s, 1)
    if (s.climate !== before) assert.match(s.news.text, /Trade is /)
    seen.add(s.climate)
  }
  assert.deepEqual([...seen].sort(), [0, 1, 2, 3, 4])
})

test('the stockholders judge the price against its average', () => {
  assert.equal(sharePrice(800000, 100000, 100000), 10.5)
  assert.equal(sharePrice(-800000, 0, 100000), 1)
  const at = (price, last = 10, anger = 2) =>
    judge({ average: 10, anger }, price, last)
  // Standing still angers them.
  assert.deepEqual(at(10), { average: 10, anger: 3, mood: 'angry' })
  assert.deepEqual(at(10.7), { average: 10.35, anger: 2, mood: 'worried' })
  assert.deepEqual([at(11).anger, at(11).mood], [2, 'uneasy'])
  assert.deepEqual([at(12).anger, at(12).mood], [1, 'pleased'])
  assert.deepEqual([at(14).anger, at(14).mood], [1, 'delighted'])
  // A fall never pleases, and good years buy no patience for later.
  assert.equal(at(14, 15).mood, 'uneasy')
  assert.equal(at(14, 10, 0).anger, 0)
  // One jump and then nothing ends in dismissal.
  let holders = { average: 5, anger: 0 }
  let meetings = 0
  while (holders.anger < 5 && meetings < 30) {
    holders = judge(holders, 12, 12)
    meetings++
  }
  assert.ok(meetings > 5 && meetings < 12, String(meetings))
})

test('each period the shares are priced on worth and receipts', () => {
  const s = game(2000000)
  s.shares.treasury = 0
  build(s, pine, mill)
  assert.ok(sim.dispatch(s, shuttle(pine, mill, 'Timber'), 'american'))
  sim.tick(s, 23)
  assert.equal(s.shares.price, 15)
  sim.tick(s, 1)
  const received = s.books.slice(0, 24).reduce((n, b) => n + receipts(b), 0)
  assert.ok(received > 0)
  const worth = sim.worth(s) - receipts(s.books[24])
  assert.equal(s.shares.price, sharePrice(worth, received, 100000))
  assert.equal(
    s.holders.average,
    Math.round(((15 + s.shares.price) / 2) * 100) / 100,
  )
  assert.match(s.news.text, /Shares went from \$15\.00 to \$/)
})

test('worth counts what was built and owed', () => {
  const s = game(2000000)
  s.shares.treasury = 0
  const before = sim.worth(s)
  assert.equal(before, 1500000)
  build(s, pine, mill)
  // The free engine shop at the first station counts at its price.
  const built = before + engineShopPrice
  assert.equal(sim.worth(s), built)
  assert.ok(sim.buildShop(s, mill))
  assert.ok(sim.buildEngineShop(s, mill))
  assert.ok(sim.dispatch(s, shuttle(pine, mill, 'Mail', 3), 'american'))
  assert.equal(sim.worth(s), built)
  assert.ok(sim.sellBond(s))
  assert.equal(sim.worth(s), built)
  s.shares.treasury = 20000
  assert.equal(sim.worth(s), built + saleValue(s.shares.price, 80000, 20000))
  const it = rival(s, { held: 30000 })
  assert.equal(
    sim.worth(s),
    built +
      saleValue(s.shares.price, 80000, 20000) +
      saleValue(it.shares.price, 70000, 30000),
  )
})

test('a rival is priced on its assets, debt and receipts', () => {
  const s = game()
  // The player controls it, so it spends nothing by itself.
  const it = rival(s, { cash: 500000, bonds: [4], held: 60000 })
  const quote = game()
  const cost = sim.survey(quote, [towns[fairfield].p, towns[kingsport].p]).cost
  sim.tick(s, 23)
  const revenue = it.revenue
  assert.ok(revenue > 0)
  // A year's interest on one bond, and 23 months of upkeep at the player's rates.
  const bill = Math.round(
    (it.routes[0].edges.length * 4 * upkeep.segment +
      2 * stationSize(1).upkeep +
      rivalTrainUpkeep) /
      12,
  )
  assert.equal(it.cash, 500000 + revenue - 20000 - 23 * bill)
  sim.tick(s, 1)
  const income = revenue / 23
  const worth = it.cash + cost + rivalTrains - bondValue
  assert.equal(
    it.shares.price,
    sharePrice(worth, revenue + income, it.shares.total),
  )
  assert.equal(it.revenue, 0)
  assert.equal(it.held, 60000)
})

test('shares split in two at 100', () => {
  const modest = game(15400000)
  modest.shares.treasury = 0
  sim.tick(modest, 24)
  assert.equal(modest.shares.total, 200000)
  const s = game(20400000)
  const it = rival(s, { cash: 20000000, held: 60000, treasury: 30000 })
  sim.tick(s, 24)
  assert.equal(s.shares.total, 200000)
  assert.equal(s.shares.treasury, 100000)
  assert.ok(s.shares.price >= 50 && s.shares.price < 200)
  assert.ok(s.holders.average < 150)
  assert.match(s.news.text, /Every share was split in two\./)
  assert.deepEqual(
    [it.shares.total, it.shares.treasury, it.held],
    [200000, 60000, 120000],
  )
  reloads(s)
})

// A railway whose shares have fallen, one meeting short of dismissal.
function failing(anger = 4, treasury = 40000) {
  const s = game()
  s.shares.treasury = treasury
  s.holders = { average: 1000, anger }
  return s
}

test('at five the president is dismissed and time stops', () => {
  const s = failing()
  const copy = structuredClone(s)
  sim.tick(s, 100.5)
  assert.equal(s.ending, 'dismissed')
  assert.equal(s.time, 24)
  assert.match(s.news.text, /They have chosen another president\./)
  for (let i = 0; i < 400; i++) sim.tick(copy, 0.25)
  assert.deepEqual(copy, s)
  const after = structuredClone(s)
  sim.tick(s, 100)
  assert.deepEqual(s, after)
  reloads(s)
})

test('they warn first, and half the shares keep the president', () => {
  const warned = failing(2)
  sim.tick(warned, 24)
  assert.ok(!warned.ending)
  assert.equal(warned.holders.anger, 3)
  assert.match(warned.news.text, /They may replace you/)
  const calm = failing(1)
  sim.tick(calm, 24)
  assert.doesNotMatch(calm.news.text, /replace/)
  const secure = failing(4, 50000)
  sim.tick(secure, 30)
  assert.ok(!secure.ending)
  assert.equal(secure.time, 30)
  assert.doesNotMatch(secure.news.text, /replace|another president/)
})

test('a new town invests when the stockholders are content', () => {
  const s = game()
  build(s, pine, mill)
  assert.equal(s.offer, null)
  build(s, mill, kingsport)
  assert.deepEqual(s.offer, { town: kingsport, price: s.shares.price })
  reloads(s)
  const { cash } = s
  const price = s.offer.price
  assert.ok(sim.acceptOffer(s))
  assert.deepEqual([s.shares.total, s.offer], [110000, null])
  assert.equal(s.cash, cash + Math.round(price * lot))
  assert.equal(total(s, 'shares'), Math.round(price * lot))
  refused(s, () => sim.acceptOffer(s))
  balanced(s)
  reloads(s)
})

test('no offer to angry owners, and one lapses at the meeting', () => {
  const angry = game()
  build(angry, pine, mill)
  angry.holders.anger = 1
  build(angry, mill, kingsport)
  assert.equal(angry.offer, null)
  const s = game()
  build(s, pine, mill)
  s.holders.anger = -1
  build(s, mill, kingsport)
  assert.ok(s.offer)
  sim.tick(s, 23)
  assert.ok(s.offer)
  sim.tick(s, 1)
  assert.equal(s.offer, null)
})

test('bankruptcy repays what it can and writes off half the rest', () => {
  const after = (bonds, cash) => {
    const s = game()
    build(s, pine, mill)
    build(s, mill, kingsport)
    s.bonds = bonds
    s.shares.treasury = 30000
    fund(s, cash)
    assert.ok(sim.declareBankruptcy(s))
    balanced(s)
    reloads(s)
    return s
  }
  const broke = after([4, 8, 5, 7, 6], 0)
  assert.deepEqual(broke.bonds, [4, 5, 6])
  assert.deepEqual(
    [broke.bankruptcies, broke.receivership, broke.offer],
    [1, true, null],
  )
  assert.deepEqual([broke.shares.total, broke.shares.treasury], [100000, 0])
  assert.equal(broke.shares.price, sharePrice(sim.worth(broke), 0, 100000))
  const some = after([4, 8, 5, 7, 6], 625000)
  assert.deepEqual(some.bonds, [4, 5])
  assert.equal(some.cash, 125000)
  const rich = after([4, 5], 1125000)
  assert.deepEqual(
    [rich.bonds, rich.receivership, rich.cash],
    [[], false, 125000],
  )
  assert.equal(rich.bankruptcies, 1)
  refused(rich, () => sim.declareBankruptcy(rich))
  assert.match(sim.bankruptError(rich), /no bonds/)
})

test('in receivership there is no lending and no new track', () => {
  const s = game()
  build(s, pine, mill)
  s.bonds = [4, 5]
  fund(s, 0)
  assert.ok(sim.declareBankruptcy(s))
  fund(s, 5000000)
  const points = [towns[mill].p, towns[kingsport].p]
  assert.match(sim.survey(s, points).error, /Repay every bond/)
  refused(s, () => sim.build(s, points))
  refused(s, () => sim.doubleTrack(s, s.track[0][0], s.track[0][1]))
  refused(s, () => sim.sellBond(s))
  assert.match(sim.bondError(s), /every bond/)
  // The past bankruptcy raises the rate once lending resumes.
  assert.ok(sim.repayBond(s))
  assert.equal(s.receivership, false)
  assert.equal(sim.nextRate(s), 5)
  build(s, mill, kingsport)
  assert.ok(sim.doubleTrack(s, s.track[0][0], s.track[0][1]))
})

test('more than half the shares gives control', () => {
  const s = game()
  const it = rival(s, { cash: 900000, bonds: [4], held: 50000 })
  assert.ok(!sim.controls(it))
  refused(s, () => sim.takeCash(s, id))
  refused(s, () => sim.repayRivalBond(s, id))
  refused(s, () => sim.orderTrack(s, id, kingsport, ironHill))
  assert.match(sim.orderQuote(s, id, kingsport, ironHill).error, /control/)
  it.held = 60000
  assert.ok(sim.controls(it))
  const cash = s.cash
  const { price, total } = it.shares
  assert.ok(sim.takeCash(s, id))
  // Its shares lose what the money was worth.
  assert.equal(it.shares.price, Math.round((price - 100000 / total) * 100) / 100)
  assert.deepEqual([s.cash, it.cash], [cash + 100000, 800000])
  assert.ok(sim.takeCash(s, id, -50000))
  assert.deepEqual([s.cash, it.cash], [cash + 50000, 850000])
  refused(s, () => sim.takeCash(s, id, 850001))
  refused(s, () => sim.takeCash(s, id, -(s.cash + 1)))
  refused(s, () => sim.takeCash(s, id, 0.5))
  refused(s, () => sim.takeCash(s, 'acme'))
  assert.ok(sim.repayRivalBond(s, id))
  assert.deepEqual([it.bonds.length, it.cash, s.cash], [0, 350000, cash + 50000])
  refused(s, () => sim.repayRivalBond(s, id))
  it.bonds = [4]
  it.cash = 399900
  refused(s, () => sim.repayRivalBond(s, id))
  balanced(s)
  reloads(s)
})

test('a controlled railroad builds where it is ordered to', () => {
  const s = game()
  build(s, pine, mill)
  const it = rival(s, { cash: 10000, held: 60000 })
  const error = (from, to) => sim.orderQuote(s, id, from, to).error
  assert.match(error(mill, ironHill), /its stations/)
  assert.match(error(kingsport, mill), /without a railroad/)
  assert.match(error(kingsport, fairfield), /without a railroad/)
  assert.match(error(kingsport, 99), /without a railroad/)
  assert.match(error(kingsport, ironHill), /cash/)
  refused(s, () => sim.orderTrack(s, id, kingsport, ironHill))
  it.cash = 2000000
  const { price } = sim.orderQuote(s, id, kingsport, ironHill)
  const { cash } = s
  assert.ok(sim.orderTrack(s, id, kingsport, ironHill))
  assert.deepEqual([it.cash, s.cash], [2000000 - price, cash])
  assert.equal(it.routes.length, 2)
  assert.equal(it.stations[ironHill], towns[ironHill].p)
  assert.match(s.news.text, /has built to Iron Hill/)
  reloads(s)
})

test('a controlled railroad does nothing by itself', () => {
  const s = game()
  const it = rival(s, { cash: 10000000, bonds: [4], held: 60000 })
  sim.tick(s, 200)
  assert.deepEqual([it.routes.length, it.bonds.length, it.shares.treasury], [1, 1, 0])
})

test('a free rival repays its bond and buys its own shares', () => {
  const month = (options) => {
    const s = game()
    // Nothing is left for it to build to.
    build(s, pine, mill)
    build(s, pine, ironHill)
    const it = rival(s, options)
    sim.tick(s, 1)
    return [it.bonds.length, it.shares.treasury]
  }
  assert.deepEqual(month({ cash: 1390000, bonds: [4] }), [1, 0])
  assert.deepEqual(month({ cash: 1400000, bonds: [4] }), [0, 0])
  // With a large surplus, or to keep ahead of the player.
  assert.deepEqual(month({ cash: 4000000 }), [0, lot])
  assert.deepEqual(month({ cash: 3900000 }), [0, 0])
  assert.deepEqual(month({ cash: 900000, held: 10000 }), [0, lot])
  assert.deepEqual(month({ cash: 900000, held: 10000, treasury: 10000 }), [0, lot])
  assert.deepEqual(month({ cash: 150000, held: 10000 }), [0, 0])
})

test('the rest can be had at twice the price once none are public', () => {
  const s = game()
  const it = rival(s, { held: 60000, treasury: 30000 })
  assert.equal(sim.tenderCost(it), 0)
  refused(s, () => sim.tender(s, id))
  it.shares.treasury = 40000
  assert.equal(sim.tenderCost(it), 800000)
  fund(s, 799900)
  refused(s, () => sim.tender(s, id))
  fund(s, 800000)
  assert.ok(sim.tender(s, id))
  assert.deepEqual([it.held, it.shares.treasury, s.cash], [100000, 0, 0])
  assert.equal(sim.tenderCost(it), 0)
  refused(s, () => sim.tender(s, id))
  refused(s, () => sim.tender(s, 'acme'))
  balanced(s)
  reloads(s)
})

test('cargo taken back at the departure signal leaves the war count', () => {
  for (const act of ['retire', 'reroute']) {
    const s = game()
    sim.setDispatcher(s, true)
    s.competition = 'friendly'
    build(s, pine, ironHill)
    rival(s)
    build(s, ironHill, kingsport)
    build(s, mill, ironHill)
    s.engineShops[kingsport] = true
    // Timber for Mill Creek, with a call at Iron Hill first.
    s.sites = s.sites.map((site) =>
      site.p === sim.towns[kingsport].p ? { ...site, kind: 'camp' } : site,
    )
    s.markets[kingsport].stock.Timber = 8
    const stops = [
      { town: kingsport, cars: ['Timber'], wait: 'none' },
      { town: ironHill, cars: [], wait: 'none' },
      { town: mill, cars: [], wait: 'none' },
    ]
    assert.ok(sim.dispatch(s, stops, 'american'))
    const first = s.wars[kingsport].service[0]
    assert.ok(first > 0)
    assert.ok(sim.dispatch(s, stops, 'american'))
    const t = s.trains[1]
    assert.ok(t.moving && t.held !== null)
    assert.ok(s.wars[kingsport].service[0] > first)
    if (act === 'retire') sim.retire(s, t.id)
    else assert.ok(sim.reroute(s, t.id, shuttle(ironHill, kingsport, 'Mail')))
    assert.ok(Math.abs(s.wars[kingsport].service[0] - first) < 1e-9, act)
    reloads(s)
  }
})

test('restore refuses finances that do not add up', () => {
  const s = game()
  build(s, pine, mill)
  s.competition = 'friendly'
  rival(s, { held: 20000, treasury: 10000 })
  build(s, mill, ironHill)
  assert.ok(s.offer)
  reloads(s)
  const bad = [
    (b) => (b.climate = 5),
    (b) => (b.climate = -1),
    (b) => (b.climate = 1.5),
    (b) => (b.bonds = [0]),
    (b) => (b.bonds = [4.5]),
    (b) => (b.bonds = ['4']),
    (b) => delete b.bonds,
    (b) => (b.bankruptcies = -1),
    (b) => (b.receivership = 1),
    (b) => delete b.ending,
    (b) => delete b.shares,
    (b) => (b.shares.total = 0),
    (b) => (b.shares.total = 105000),
    (b) => (b.shares.treasury = -10000),
    (b) => (b.shares.treasury = 110000),
    (b) => (b.shares.price = 0),
    (b) => (b.shares.price = null),
    (b) => delete b.holders,
    (b) => (b.holders.average = 0),
    (b) => (b.holders.anger = 0.5),
    (b) => delete b.offer,
    (b) => (b.offer.town = kingsport + 90),
    (b) => (b.offer.town = fairfield),
    (b) => (b.offer.price = 0),
    (b) => (b.rivals[0].held = 5000),
    (b) => (b.rivals[0].held = -10000),
    (b) => (b.rivals[0].held = 100000),
    (b) => delete b.rivals[0].shares,
    (b) => (b.rivals[0].shares.price = -1),
    (b) => (b.rivals[0].bonds = [-1]),
    (b) => (b.rivals[0].bonds = [0.5]),
    (b) => (b.rivals[0].revenue = -1),
    (b) => delete b.rivals[0].revenue,
    (b) => (b.books[0].bonds = bondValue + 1),
    (b) => (b.books[0].shares = 1),
    (b) => delete b.books[0].shares,
  ]
  for (const spoil of bad) {
    const copy = structuredClone(s)
    spoil(copy)
    assert.throws(() => sim.restore(JSON.stringify(copy)), spoil.toString())
  }
})

test('the pace runs from two thirds in a panic to four thirds in a boom', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(pace), [4 / 6, 5 / 6, 1, 7 / 6, 8 / 6])
})

test('new and doubled track cost what the economy makes them', () => {
  const at = (climate) => {
    const s = game()
    s.climate = climate
    const { cost, edges } = sim.survey(s, [towns[pine].p, towns[mill].p])
    return { s, track: cost - 2 * depot, edges }
  }
  assert.equal(at(2).edges.length, 6)
  assert.deepEqual(
    [0, 1, 2, 3, 4].map((c) => at(c).track),
    [213334, 266666, 320000, 373334, 426666],
  )
  for (const climate of [0, 4]) {
    const { s, track } = at(climate)
    build(s, pine, mill)
    assert.equal(total(s, 'construction'), -(track + 2 * depot))
    const [{ cost }] = sim.blocksAt(s, s.stations[pine])
    assert.equal(cost, Math.round(track * 0.5))
    assert.ok(sim.doubleTrack(s, s.track[0][0], s.track[0][1]))
    assert.equal(total(s, 'construction'), -(track + 2 * depot + cost))
  }
})

test('the economy leaves stations, engines, towers and worth alone', () => {
  const made = (climate) => {
    const s = game()
    build(s, pine, mill)
    s.climate = climate
    const cash = s.cash
    assert.ok(sim.buildShop(s, mill))
    assert.ok(sim.buildEngineShop(s, mill))
    assert.ok(sim.buildTower(s, s.track[2][0]))
    assert.ok(sim.dispatch(s, shuttle(pine, mill, 'Mail'), 'american'))
    assert.equal(cash - s.cash > towerPrice, true)
    return [cash - s.cash, sim.worth(s)]
  }
  assert.deepEqual(made(0), made(2))
  assert.deepEqual(made(4), made(2))
})

// A rival without routes, so its money moves only when it trades.
function raider(s, { cash = 3000000, stake = 0, held = 0, company = 0 } = {}) {
  s.competition = 'cutthroat'
  s.rivals.push({
    ...companies[company],
    cash,
    stations: towns.map(() => -1),
    routes: [],
    revenue: 0,
    bonds: [],
    founded: 0,
    holders: { average: 10, anger: 0 },
    held,
    given: 0,
    moved: false,
    stake,
    shares: { total: 100000, treasury: 0, price: 10 },
  })
  return s.rivals.at(-1)
}
// A railway whose stockholders are content, and whose treasury is empty.
function prey(total = 100000, treasury = 0) {
  const s = game()
  s.shares = { total, treasury, price: 10 }
  return s
}
function months(s, n, each = () => {}) {
  for (let i = 0; i < n && !s.ending; i++) {
    sim.tick(s, 1)
    each()
  }
}
// What a majority costs from the start.
function majorityCost(price, open, shares) {
  let cost = 0
  for (let i = 0; i < shares / lot; i++, open -= lot) {
    price = buyingPrice(price, open)
    cost += Math.round(price * lot)
  }
  return cost
}

const raidSeed = Array.from({ length: 200 }, (_, i) => i * 7919 + 1).find(
  (seed) => {
    const s = prey()
    s.seed = seed
    raider(s)
    months(s, 23)
    return !!s.ending
  },
)

test('a cutthroat rival buys a lot at a time until it takes over', () => {
  const s = prey()
  // A seed with six good months before the first meeting.
  s.seed = raidSeed
  const it = raider(s)
  const copy = structuredClone(s)
  let bought = 0
  months(s, 23, () => {
    if (it.stake === bought) return
    assert.equal(it.stake, (bought += lot))
    reloads(s)
  })
  assert.equal(s.ending, 'takeover')
  assert.equal(it.stake, 60000)
  assert.equal(it.cash, 3000000 - majorityCost(10, 100000, 60000))
  assert.equal(s.news.text.includes('has taken over your railway.'), true)
  const time = s.time
  assert.ok(time < 23)
  sim.tick(copy, 100)
  assert.deepEqual(copy, s)
  const after = structuredClone(s)
  sim.tick(s, 100)
  assert.deepEqual(s, after)
  reloads(s)
})

test('a raid happens about one month in four', () => {
  let bought = 0
  for (let seed = 1; seed <= 2000; seed++) {
    const s = prey()
    s.seed = seed * 7919
    const it = raider(s)
    sim.tick(s, 1)
    bought += it.stake / lot
  }
  assert.ok(bought > 420 && bought < 580, String(bought))
})

test('no raid without the means, on a safe treasury or a rival’s', () => {
  const stake = (s, options) => {
    const it = raider(s, options)
    months(s, 23)
    return it.stake
  }
  // It keeps $100,000 back.
  const cost = majorityCost(10, 100000, 60000)
  assert.equal(stake(prey(), { cash: cost + 99999 }), 0)
  assert.ok(stake(prey(), { cash: cost + 100000 }) > 0)
  assert.equal(stake(prey(100000, 50000), {}), 0)
  const friendly = prey()
  const it = raider(friendly)
  friendly.competition = 'friendly'
  months(friendly, 200)
  assert.equal(it.stake, 0)
  // The second rival stays out while the first holds any.
  const two = prey()
  const first = raider(two, { cash: 0, stake: 10000 })
  const second = raider(two, { company: 1 })
  months(two, 23)
  assert.deepEqual([first.stake, second.stake, two.ending], [10000, 0, null])
})

test('a majority the public can supply is enough to try', () => {
  // 110,000 shares with 50,000 in the treasury: the 60,000 public ones are a majority.
  const s = prey(110000, 50000)
  const it = raider(s)
  months(s, 23)
  assert.ok(it.stake > 0)
})

test('a controlled rival or a safe treasury makes a holder sell', () => {
  for (const [treasury, held] of [
    [0, 60000],
    [50000, 0],
  ]) {
    const s = prey(100000, treasury)
    const it = raider(s, { cash: 0, stake: 20000, held })
    const price = sellingPrice(10, 80000 - treasury)
    sim.tick(s, 1)
    assert.deepEqual(
      [it.stake, it.cash, s.shares.price],
      [lot, Math.round(price * lot), price],
    )
    sim.tick(s, 1)
    assert.equal(it.stake, 0)
    assert.match(s.news.text, /has sold its shares in your railway\./)
    reloads(s)
  }
  const s = prey()
  const it = raider(s, { cash: 0, stake: 20000 })
  months(s, 23)
  assert.equal(it.stake, 20000)
})

test('shares held by rivals are not for sale', () => {
  const s = prey(100000, 20000)
  raider(s, { stake: 80000 })
  assert.equal(sim.raided(s), 80000)
  assert.match(sim.stockQuote(s, 'player', true).error, /no shares left/)
  refused(s, () => sim.tradeStock(s, 'player', true))
  assert.equal(sim.stockQuote(s, 'player', false).price, sellingPrice(10, 0))
  s.rivals[0].stake = 30000
  assert.equal(sim.stockQuote(s, 'player', true).price, buyingPrice(10, 50000))
  s.competition = 'off'
  s.rivals[0].held = 0
  assert.equal(sim.worth(s), 10000000 - bondValue + saleValue(10, 50000, 20000))
})

test('a holder is priced on its stake, which splits and is lost', () => {
  const s = game(20400000)
  s.shares = { total: 100000, treasury: 0, price: 10 }
  const it = raider(s, { cash: 500000, stake: 30000 })
  s.competition = 'friendly'
  sim.tick(s, 24)
  assert.equal(
    it.shares.price,
    sharePrice(500000 + saleValue(10, 70000, 30000), 0, 100000),
  )
  assert.equal(s.shares.total, 200000)
  assert.equal(it.stake, 60000)
  reloads(s)
  assert.ok(sim.declareBankruptcy(s))
  assert.equal(it.stake, 0)
  reloads(s)
})

test('restore refuses a stake or an ending that cannot be', () => {
  const s = prey(100000, 30000)
  raider(s, { stake: 40000 })
  raider(s, { stake: 30000, company: 1 })
  reloads(s)
  const bad = [
    (b) => (b.rivals[0].stake = 5000),
    (b) => (b.rivals[0].stake = -10000),
    (b) => (b.rivals[0].stake = '40000'),
    (b) => delete b.rivals[0].stake,
    (b) => (b.rivals[0].stake = 50000),
    (b) => (b.shares.treasury = 40000),
    (b) => (b.ending = 'merger'),
    (b) => (b.ending = false),
    (b) => delete b.ending,
  ]
  for (const spoil of bad) {
    const copy = structuredClone(s)
    spoil(copy)
    assert.throws(() => sim.restore(JSON.stringify(copy)), spoil.toString())
  }
  for (const ending of ['dismissed', 'takeover']) {
    s.ending = ending
    reloads(s)
    const after = structuredClone(s)
    sim.tick(s, 10)
    assert.deepEqual(s, after)
  }
})

test('random cutthroat raids reload, and never oversell the shares', () => {
  const seen = { raid: 0, takeover: 0, dismissed: 0 }
  for (let round = 0; round < 60; round++) {
    const world = createSimulation({
      ...(round % 2 ? bend : valley),
      secondsPerMonth: 1,
    })
    let random = round + 1
    const draw = (n) => {
      random = (Math.imul(random, 1664525) + 1013904223) >>> 0
      return Math.floor((random / 2 ** 32) * n)
    }
    const s = world.fresh(2000000, round + 1)
    s.competition = 'cutthroat'
    s.years = 1000
    build(s, 0, 1, world)
    world.dispatch(s, shuttle(0, 1, 'Mail'), 'american')
    for (let turn = 0; turn < 400 && !s.ending; turn++) {
      if (!draw(10)) world.tradeStock(s, 'player', draw(2) === 0)
      if (!draw(30)) world.acceptOffer(s)
      if (!draw(10))
        world.build(s, [
          world.towns[draw(2)].p,
          world.towns[draw(world.towns.length)].p,
        ])
      // Keep the stockholders patient for longer.
      s.holders.anger = 0
      const before = world.raided(s)
      world.tick(s, 1 + draw(4))
      if (world.raided(s) > before) seen.raid++
      assert.ok(s.shares.treasury + world.raided(s) <= s.shares.total)
      assert.doesNotThrow(
        () => world.restore(JSON.stringify(s)),
        'round ' + round + ' turn ' + turn,
      )
    }
    if (s.ending) seen[s.ending]++
  }
  assert.ok(seen.raid > 20 && seen.takeover > 3, JSON.stringify(seen))
})

test('random games with every financial action keep the books', () => {
  const seen = {}
  const did = (name, result) => {
    if (result) seen[name] = (seen[name] ?? 0) + 1
  }
  for (let round = 0; round < 100; round++) {
    const world = createSimulation({
      ...(round % 2 ? bend : valley),
      secondsPerMonth: 1,
    })
    let random = round + 1
    const draw = (n) => {
      random = (Math.imul(random, 1664525) + 1013904223) >>> 0
      return Math.floor((random / 2 ** 32) * n)
    }
    const s = world.fresh(round % 3 ? 6000000 : 1500000, round + 1)
    s.competition = round % 4 < 2 ? 'friendly' : 'cutthroat'
    s.years = 1000
    if (round % 5) s.shares.treasury = 50000
    for (let turn = 0; turn < 200 && !s.ending; turn++) {
      // Most games keep a treasury that protects the president.
      if (round % 5) s.shares.treasury = Math.ceil(s.shares.total / 2 / lot) * lot
      const built = s.stations.flatMap((p, i) => (p >= 0 ? [i] : []))
      const who = draw(3) ? (s.rivals[draw(2)]?.id ?? 'player') : 'player'
      const to = draw(world.towns.length)
      const action = draw(14)
      if (action === 0) {
        const from = built.length ? built[draw(built.length)] : draw(5)
        if (from !== to)
          did('build', world.build(s, [world.towns[from].p, world.towns[to].p]))
      } else if (action === 1 && built.length > 1) {
        const [a, b] = [built[draw(built.length)], built[draw(built.length)]]
        did('train', world.dispatch(s, shuttle(a, b, 'Mail'), 'american'))
      } else if (action === 2) did('sell bond', world.sellBond(s))
      else if (action === 3) did('repay', world.repayBond(s))
      else if (action === 4 && !draw(12))
        did('bankrupt', world.declareBankruptcy(s))
      else if (action === 5 || action === 6) {
        for (let i = draw(7); i >= 0; i--)
          did('buy', world.tradeStock(s, who, true))
      } else if (action === 7) did('sell', world.tradeStock(s, who, false))
      else if (action === 8) {
        // With money enough, sometimes buy up everything the public has.
        if (!draw(3) && who !== 'player') {
          fund(s, s.cash + 50000000)
          while (world.tradeStock(s, who, true));
        }
        did('tender', world.tender(s, who))
      } else if (action === 9) did('offer', world.acceptOffer(s))
      else if (action === 10) {
        did('cash', world.takeCash(s, who, draw(2) ? 100000 : -100000))
        did('rival bond', world.repayRivalBond(s, who))
      } else if (action >= 11) {
        const own = s.rivals.find((r) => r.id === who)
        for (const [from, p] of own?.stations.entries() ?? [])
          if (p >= 0) did('order', world.orderTrack(s, who, from, to))
      }
      if (draw(2)) did('offer', world.acceptOffer(s))
      // Give a controlled railroad money and somewhere to go.
      for (const r of s.rivals.filter((r) => world.controls(r)))
        if (draw(2)) {
          fund(s, s.cash + 3000000)
          world.takeCash(s, r.id, -3000000)
          for (const [from, p] of r.stations.entries())
            if (p >= 0)
              did(
                'order',
                world.orderTrack(s, r.id, from, draw(world.towns.length)),
              )
        }
      world.tick(s, 1 + draw(8))
      balanced(s)
      assert.doesNotThrow(
        () => world.restore(JSON.stringify(s)),
        'round ' + round + ' turn ' + turn,
      )
    }
    if (s.ending) did(s.ending, true)
  }
  for (const name of [
    'build',
    'train',
    'sell bond',
    'repay',
    'bankrupt',
    'buy',
    'sell',
    'tender',
    'offer',
    'cash',
    'rival bond',
    'order',
    'dismissed',
  ])
    assert.ok(seen[name] > 2, name + ' ' + JSON.stringify(seen))
})

test('moving a rival’s money stops trade in its shares until the next meeting', () => {
  const s = game()
  build(s, pine, mill)
  const it = rival(s, { cash: 900000, held: 60000, treasury: 40000 })
  assert.ok(sim.takeCash(s, id, -100000))
  assert.deepEqual([it.given, it.moved], [100000, true])
  assert.match(sim.stockQuote(s, id, false).error, /next stockholders/)
  refused(s, () => sim.tradeStock(s, id, false))
  refused(s, () => sim.tradeStock(s, id, true))
  refused(s, () => sim.tender(s, id))
  reloads(s)
  sim.tick(s, 24)
  assert.equal(it.moved, false)
  assert.ok(sim.tradeStock(s, id, false))
})

test('bankruptcy counts money given to a rival, and cannot be repeated', () => {
  const s = game()
  build(s, pine, mill)
  rival(s, { cash: 0, held: 60000 })
  s.bonds = [4, 5, 6, 7]
  fund(s, 1000000)
  assert.ok(sim.takeCash(s, id, -1000000))
  assert.ok(sim.declareBankruptcy(s))
  assert.deepEqual([s.cash, s.rivals[0].cash, s.rivals[0].given], [0, 0, 0])
  assert.equal(s.bonds.length, 1)
  assert.match(sim.bankruptError(s), /not over/)
  refused(s, () => sim.declareBankruptcy(s))
  balanced(s)
  reloads(s)
})
