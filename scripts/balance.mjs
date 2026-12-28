// Measures the figures in docs/balance.md. Run with Node 24 from the repository
// root. Give a map's id to measure only that one.
import { createSimulation, shuttle } from '../src/sim/sim.ts'
import { scenarios } from '../src/maps/scenarios.ts'
import { normalClimate, bondValue } from '../src/rules/finance.ts'
import { engines, forSale } from '../src/engines/engines.ts'

const year = 240
const only = process.argv[2]
const maps = scenarios.filter(({ id }) => !only || id === only)
const share = (n, of) => (of ? Math.round((100 * n) / of) + '%' : '–')
const middle = (list) => list.toSorted((a, b) => a - b)[list.length >> 1]

// A railway without rivals, in normal times and with no stockholders to please.
function railway(sim, seed = 1, cash = undefined) {
  const s = sim.fresh(cash, seed)
  s.competition = 'off'
  s.shares.treasury = s.shares.total / 2
  Object.defineProperty(s, 'climate', {
    enumerable: true,
    get: () => normalClimate,
    set: () => {},
  })
  return s
}
// Priority offers are chance income, so each one is dropped as it appears.
function run(sim, s, seconds) {
  for (let i = 0; i < seconds; i++) {
    sim.tick(s, 1)
    s.priority = null
    for (const t of s.trains) t.priority = false
  }
}
// The quickest engine on sale here that the money can buy.
function engineFor(sim, s, stops) {
  let best
  for (const engine of engines) {
    if (!forSale(engine, sim.year(s)) || sim.service(s, stops, engine.id).error)
      continue
    const { legs } = sim.forecast(s, stops, engine.id)
    const time = legs[0] + legs[1]
    if (!best || time < best.time) best = { id: engine.id, time }
  }
  return best?.id
}
function buy(sim, s, a, b, cargo, cars = 1) {
  const stops = shuttle(a, b, cargo, cars)
  const engine = engineFor(sim, s, stops)
  return !!engine && sim.dispatch(s, stops, engine)
}
const join = (sim, s, a, b) => sim.build(s, [sim.towns[a].p, sim.towns[b].p])
const apart = (sim, a, b) => sim.distance(sim.towns[a].p, sim.towns[b].p)
const settledTowns = (sim, s) =>
  sim.towns.flatMap((t, i) => (!t.rural && sim.settled(s, i) ? [i] : []))

// Lines picked without thought: how many lose money in their third year?
function careless(sim, freight, nth) {
  const start = railway(sim)
  const towns = settledTowns(sim, start)
  let tried = 0
  let lost = 0
  for (const a of towns) {
    const near = towns
      .filter((b) => b !== a)
      .sort((b, c) => apart(sim, a, b) - apart(sim, a, c))
    const goods = (b) =>
      sim
        .options(a, b, [], [], start.sites, start.people, start.complex)
        .filter((c) => c !== 'Passengers' && c !== 'Mail')
    const b = freight ? near.filter((b) => goods(b).length)[nth] : near[nth]
    if (b === undefined) continue
    const s = railway(sim, 1, 1e8)
    s.bonds = []
    if (!join(sim, s, a, b)) continue
    tried++
    if (!buy(sim, s, a, b, freight ? goods(b)[0] : 'Passengers')) {
      lost++
      continue
    }
    run(sim, s, 2 * year)
    const { cash } = s
    run(sim, s, year)
    if (s.cash <= cash) lost++
  }
  return { tried, lost }
}

// First lines a player might choose, with the opening money: every pair of the
// fourteen largest towns within 45 squares, a coach on one train, mail on another.
function chosen(sim) {
  const big = settledTowns(sim, railway(sim))
    .sort((a, b) => railway(sim).people[b] - railway(sim).people[a])
    .slice(0, 14)
  const lines = []
  let pairs = 0
  for (const a of big)
    for (const b of big) {
      if (a >= b || apart(sim, a, b) > 45) continue
      pairs++
      const s = railway(sim)
      const { cash } = s
      if (!join(sim, s, a, b)) continue
      const cost = cash - s.cash
      if (!buy(sim, s, a, b, 'Passengers')) continue
      buy(sim, s, a, b, 'Mail')
      run(sim, s, 2 * year)
      const then = s.cash
      run(sim, s, 2 * year)
      lines.push({
        name: sim.towns[a].name + ' to ' + sim.towns[b].name,
        cost,
        gain: (s.cash - then) / 2,
      })
    }
  return { pairs, lines: lines.sort((a, b) => b.gain - a.gain) }
}

// First freight lines, with the opening money: from each farm, mine or works to
// the nearest place within 30 squares that buys what it sends, on one train of
// one car, with something to bring back if there is any.
function producers(sim) {
  const start = railway(sim)
  const places = [
    ...settledTowns(sim, start).map((i) => sim.towns[i].p),
    ...start.sites.filter(({ input }) => input).map(({ p }) => p),
  ]
  const lines = []
  for (const { p } of start.sites) {
    const near = [...new Set(places)]
      .map((q) => [q, sim.distance(p, q)])
      .filter(([, d]) => d > 3 && d <= 30)
      .sort((a, b) => a[1] - b[1])
      .slice(0, 8)
    for (const [q] of near) {
      const s = railway(sim)
      const { cash } = s
      if (!sim.build(s, [p, q])) continue
      const [a, b] = [s.stations.indexOf(p), s.stations.indexOf(q)]
      if (a < 0 || b < 0) continue
      const goods = (from, to) =>
        sim
          .options(from, to, s.stations, s.reach, s.sites, s.people, s.complex)
          .filter((c) => c !== 'Passengers' && c !== 'Mail')
          .slice(0, 1)
      const out = goods(a, b)
      if (!out.length) continue
      const cost = cash - s.cash
      const stops = [
        { town: a, cars: out, wait: 'any' },
        { town: b, cars: goods(b, a), wait: 'none' },
      ]
      const engine = engineFor(sim, s, stops)
      if (!engine || !sim.dispatch(s, stops, engine)) continue
      run(sim, s, 2 * year)
      const then = s.cash
      run(sim, s, 2 * year)
      lines.push({ cargo: out[0], cost, gain: (s.cash - then) / 2 })
      break
    }
  }
  return lines.sort((a, b) => b.gain - a.gain)
}

// Towns that rivals serve together while the player only owns one line.
function rivals(sim, seed) {
  const s = railway(sim, seed, 1e7)
  s.competition = 'friendly'
  const towns = settledTowns(sim, s)
  const pair = towns
    .flatMap((a) => towns.map((b) => [a, b]))
    .find(([a, b]) => a < b && apart(sim, a, b) < 15 && join(sim, s, a, b))
  if (!pair) return []
  return [5, 5, 10].map((years) => {
    sim.tick(s, years * year)
    return s.rivals.reduce(
      (n, r) => n + r.stations.filter((p) => p >= 0).length,
      0,
    )
  })
}

const large = maps.filter(({ terrain }) => terrain)
const rows = { careless: [], chosen: [], freight: [], rivals: [] }
for (const map of large) {
  const sim = createSimulation(map)
  const row = { map: map.title, year: map.year }
  const tests = [
    ['riders, nearest', false, 0],
    ['riders, fifth', false, 4],
    ['freight, nearest', true, 0],
    ['freight, fifth', true, 4],
  ].map(([name, freight, nth]) => {
    const { tried, lost } = careless(sim, freight, nth)
    return [name, share(lost, tried) + ' of ' + tried]
  })
  rows.careless.push({ ...row, ...Object.fromEntries(tests) })
  const { pairs, lines } = chosen(sim)
  const best = lines[0]
  rows.chosen.push({
    ...row,
    pairs,
    affordable: lines.length,
    gained: lines.filter(({ gain }) => gain > 0).length,
    best: best?.name,
    cost: best?.cost,
    gain: best && Math.round(best.gain),
    middle: lines.length && Math.round(middle(lines.map((l) => l.gain))),
  })
  const freight = producers(sim)
  rows.freight.push({
    ...row,
    tried: freight.length,
    gained: freight.filter(({ gain }) => gain > 0).length,
    best: freight[0]?.cargo,
    cost: freight[0]?.cost,
    gain: freight.length && Math.round(freight[0].gain),
  })
  const games = [1, 2, 3].map((seed) => rivals(sim, seed))
  rows.rivals.push({
    ...row,
    towns: settledTowns(sim, railway(sim)).length,
    ...Object.fromEntries(
      [5, 10, 20].map((y, i) => [
        y + ' years',
        games.map((g) => g[i]).join(', '),
      ]),
    ),
  })
  console.error('measured ' + map.title)
}
if (large.length) {
  console.log('Lines picked without thought that lose money in the third year')
  console.table(rows.careless)
  console.log('First lines between large towns, with the opening money')
  console.table(rows.chosen)
  console.log('First freight lines from a producer, with the opening money')
  console.table(rows.freight)
  console.log('Towns served by rivals, three games')
  console.table(rows.rivals)
}

// One line on Iron Valley, Pine Ridge to Mill Creek, for ten years.
const valley = maps.find(({ id }) => id === 'iron-valley')
if (valley) {
  const sim = createSimulation(valley)
  const services = []
  for (const cargo of ['Passengers', 'Timber', 'Mail'])
    for (const engine of ['american', 'ten-wheeler'])
      for (const cars of [1, 2, 4]) {
        const s = railway(sim)
        join(sim, s, 0, 1)
        sim.dispatch(s, shuttle(0, 1, cargo, cars), engine)
        const { cash } = s
        run(sim, s, 10 * year)
        const [t] = s.trains
        services.push({
          cargo,
          engine,
          cars,
          carried:
            cargo === 'Passengers'
              ? s.passengers.riders
              : s.markets[0].delivered[cargo] + s.markets[1].delivered[cargo],
          receipts: t.revenue,
          gained: s.cash - cash,
        })
      }
  console.log('One line, one train, ten years')
  console.table(services)

  const chain = [
    [0, 1, 'Timber'],
    [1, 3, 'Lumber'],
    [3, 0, 'Furniture'],
  ]
  const stages = chain.map((_, i) => {
    const s = railway(sim, 1, 5 * bondValue)
    for (const [a, b, cargo] of chain.slice(0, i + 1)) {
      if (!sim.pathBetween(s, a, b).length && !join(sim, s, a, b))
        throw Error('Cannot build for ' + cargo)
      if (!sim.dispatch(s, shuttle(a, b, cargo, 2), 'american'))
        throw Error('Cannot dispatch ' + cargo)
    }
    const { cash } = s
    run(sim, s, 10 * year)
    return {
      services: i + 1,
      timber: s.markets[1].delivered.Timber,
      lumber: s.markets[3].delivered.Lumber,
      furniture: s.markets[0].delivered.Furniture,
      gained: s.cash - cash,
    }
  })
  console.log('A chain, ten years')
  console.table(stages)
}
