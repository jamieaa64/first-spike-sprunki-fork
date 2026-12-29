// The other railroads: where they build, rate wars and raids on shares.
import { cityBlocks } from '../rules/supply.ts'
import { noTally } from '../rules/supply.ts'
import { amenityKinds } from '../rules/stations.ts'
import {
  type Feud,
  type Rival,
  routeIncome,
  rivalTrains,
  rivalTrainUpkeep,
  rivalService,
  rivalBonds,
  expansionChance,
  quietMonths,
  foundingChance,
  companies,
  rivalReserve,
  rivalCash,
  raidChance,
  rivalSurplus,
  attackChance,
  playerShare,
  votingPeriods,
  majority,
  lossRadius,
  warTrains,
  warTrainService,
  warTrainCost,
  regionAttack,
  feudChance,
  feudPeriods,
  mergerChance,
  mergerMonths,
  raidMonths,
  settleMonths,
} from '../rules/rivals.ts'
import type { Edge, State, StatePart } from './state.ts'
import { depot, stationSize } from '../rules/stations.ts'
import { months, periodMonths } from '../rules/books.ts'
import { achieve } from './achievements.ts'
import {
  pace,
  bondValue,
  openingRate,
  bondRate,
  rateLimit,
  sharesIssued,
  sharePrice,
  lot,
  patience,
  buyingPrice,
  sellingPrice,
} from '../rules/finance.ts'
import { rivalShare } from '../rules/career.ts'
import { markets as makeMarkets } from '../rules/market.ts'
import type { Train } from '../rules/trains.ts'
import { engineModel, overdraftRate, upkeep } from '../engines/engines.ts'
import type { Scenario } from '../maps/scenarios.ts'
import type { FinancePart } from './finance.ts'
import type { PlacesPart } from './places.ts'
import type { LandPart } from './land.ts'
import type { TrackPart } from './track.ts'
import type { StationsPart } from './stations.ts'
import type { PriorityPart } from './priority.ts'
import type { RoutesPart } from './routes.ts'
import type { TrainsPart } from './trains.ts'
import type { CoveragePart } from './coverage.ts'
import type { SignalsPart } from './signals.ts'
import type { SchedulesPart } from './schedules.ts'

// On a region: how many towns a rival looks at, from how many places and how far
// around them.
const surveyTowns = 8
const surveyHomes = 4
const surveyMargin = 12
// Squares to search, cheapest first. Equal ones keep the order they were first
// added in.
function queue() {
  const heap: [cost: number, order: number, p: number][] = []
  const order = new Map<number, number>()
  const before = (i: number, j: number) =>
    heap[i][0] - heap[j][0] || heap[i][1] - heap[j][1]
  const swap = (i: number, j: number) => {
    ;[heap[i], heap[j]] = [heap[j], heap[i]]
  }
  return {
    push(p: number, cost: number) {
      if (!order.has(p)) order.set(p, order.size)
      let i = heap.push([cost, order.get(p)!, p]) - 1
      for (; i > 0; i = (i - 1) >> 1) {
        const up = (i - 1) >> 1
        if (before(i, up) >= 0) break
        swap(i, up)
      }
    },
    // The next square, or -1 when none is left.
    pop() {
      if (!heap.length) return -1
      swap(0, heap.length - 1)
      const [, , p] = heap.pop()!
      for (let i = 0; ;) {
        let least = i
        for (const child of [2 * i + 1, 2 * i + 2])
          if (child < heap.length && before(child, least) < 0) least = child
        if (least === i) return p
        swap(i, least)
        i = least
      }
    },
  }
}

export function createRivals(
  scenario: Scenario,
  {
    towns,
    key,
    terrain,
    x,
    y,
    cols,
    rows,
    cell,
    sea,
    water,
    distance,
    span,
    favor,
    buyingSize,
    gap,
    nowhere,
    random,
    report,
    settled,
    rivalAt,
    blocksWithin,
    taken,
    clearQueues,
    tileOf,
    here,
    inTunnel,
    pathBetween,
    tripTime,
    signal,
    settle,
    trespass,
    priceOfTrack,
    plainCost,
    startWar,
    post,
    rivalWorth,
    rivalInterest,
    destination,
    supplies,
    planError,
    callsOn,
    closePriority,
    unload,
    controls,
    secure,
    publicShares,
    raided,
  }: LandPart &
    CoveragePart &
    StatePart &
    PlacesPart &
    RoutesPart &
    SignalsPart &
    TrackPart &
    StationsPart &
    SchedulesPart &
    PriorityPart &
    TrainsPart &
    FinancePart,
) {
  // Orders a railroad the player controls to build between two towns.
  function orderQuote(s: State, id: string, from: number, to: number) {
    const none = { plan: null, price: 0 }
    const rival = s.rivals.find((r) => r.id === id)
    if (!rival || !controls(rival))
      return { ...none, error: 'You do not control this railroad.' }
    if (!(rival.stations[from] >= 0))
      return { ...none, error: 'It must build from one of its stations.' }
    if (
      !settled(s, to) ||
      towns[to].rural ||
      rivalAt(s, to) ||
      s.stations[to] >= 0 ||
      taken(s, to)
    )
      return { ...none, error: 'Choose a town without a railroad.' }
    const [plan] = prospects(s, rival, from, [to])
    if (!plan) return { ...none, error: 'There is no way through.' }
    const error = plan.price > rival.cash ? 'It does not have the cash.' : ''
    return { plan, price: plan.price, error }
  }

  function orderTrack(s: State, id: string, from: number, to: number) {
    const { plan, error } = orderQuote(s, id, from, to)
    if (!plan || error) return false
    const rival = s.rivals.find((r) => r.id === id)!
    extend(s, rival, plan, Math.floor(s.time))
    return true
  }

  // The cheapest line from a tile to each of the others that no other railroad
  // blocks. One search finds them all, which matters on a large map.
  function rivalLinesTo(
    s: State,
    rival: Rival | null,
    from: number,
    to: number[],
  ) {
    const own = rival?.routes.flatMap(({ edges }) => edges) ?? []
    const laid = new Set(own.map(([a, b]) => key(a, b)))
    // Its own bridges, which nothing may join halfway.
    const wet = new Set(own.flat().filter(water))
    const others = [
      ...s.track.map(([a, b]): Edge => [a, b]),
      ...s.rivals
        .filter((r) => r !== rival)
        .flatMap((r) => r.routes.flatMap(({ edges }) => edges)),
    ]
    const blocked = trespass(others)
    // It may enter or leave a station shared with another railroad, but not touch
    // other track in a town.
    const shared = (p: number) =>
      s.stations.includes(p) ||
      s.rivals.some((r) => r !== rival && r.stations.includes(p))
    const ends = [from, ...to].filter(shared)
    // On a region only the country around the places in question is searched.
    const margin = terrain ? surveyMargin : Infinity
    const [west, north] = [x, y].map(
      (at) => Math.min(...[from, ...to].map(at)) - margin,
    )
    const [east, south] = [x, y].map(
      (at) => Math.max(...[from, ...to].map(at)) + margin,
    )
    const wanted = new Set(to)
    const cost = new Map([[from, 0]]),
      // The square before each one, and the river square bridged between them.
      previous = new Map<number, { from: number; over?: number }>(),
      done = new Set<number>(),
      open = queue()
    open.push(from, 0)
    while (wanted.size) {
      const u = open.pop()
      if (u < 0) break
      if (done.has(u)) continue
      done.add(u)
      if (wanted.delete(u) && !wanted.size) break
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const col = x(u) + dx,
            row = y(u) + dy
          if (col < 0 || row < 0 || col >= cols || row >= rows) continue
          if (col < west || row < north || col > east || row > south) continue
          const next = cell(col, row)
          if (sea(next) || blocked(u, next, ends)) continue
          let v = next
          let over: number | undefined
          if (water(next)) {
            // A bridge goes straight on to land on the far side.
            const [farCol, farRow] = [col + dx, row + dy]
            if (farCol < 0 || farRow < 0 || farCol >= cols || farRow >= rows)
              continue
            over = next
            v = cell(farCol, farRow)
            if (water(v) || blocked(over, v, ends)) continue
          }
          if (done.has(v)) continue
          const pieces: Edge[] =
            over === undefined
              ? [[u, v]]
              : [
                  [u, over],
                  [over, v],
                ]
          const fresh = pieces.filter(([a, b]) => !laid.has(key(a, b)))
          if (over !== undefined && wet.has(over) && fresh.length) continue
          const sum = fresh.reduce(
            (n, [a, b]) => n + priceOfTrack(s, a, b),
            cost.get(u)!,
          )
          if (sum < (cost.get(v) ?? Infinity)) {
            cost.set(v, sum)
            previous.set(v, { from: u, over })
            open.push(v, sum)
          }
        }
    }
    return to.map((end) => {
      if (!previous.has(end)) return null
      const edges: Edge[] = []
      for (let p = end; p !== from; ) {
        const { from: u, over } = previous.get(p)!
        if (over === undefined) edges.unshift([u, p])
        else edges.unshift([u, over], [over, p])
        p = u
      }
      return { edges, cost: cost.get(end)! }
    })
  }

  const rivalLine = (s: State, rival: Rival | null, from: number, to: number) =>
    rivalLinesTo(s, rival, from, [to])[0]

  // A region has too many towns to survey a line to each.
  const closest = (from: number, to: number[]) =>
    terrain
      ? [...to]
          .sort(
            (a, b) =>
              distance(towns[from].p, towns[a].p) -
              distance(towns[from].p, towns[b].p),
          )
          .slice(0, surveyTowns)
      : to

  // What two towns send each other, counted in city blocks. As for the player,
  // a town sends nothing to one that is too small to buy, and a depot takes in
  // only the squares around the middle.
  const demand = (s: State, a: number, b: number) => {
    const sends = (from: number, to: number) =>
      s.people[to] >= buyingSize.riders
        ? cityBlocks(blocksWithin(towns[from].p, 1, s.sites, s.people).blocks)
        : 0
    return sends(a, b) + sends(b, a)
  }

  // What track, depots and trains cost a rival in a year, at the player's rates.
  const keep = (segments: number, depots: number, trains: number) =>
    segments * upkeep.segment * span +
    depots * stationSize(1).upkeep +
    trains * rivalTrainUpkeep
  const laidBy = ({ routes }: Rival) =>
    new Set(routes.flatMap(({ edges }) => edges.map(([a, b]) => key(a, b))))
  const yearlyBill = (rival: Rival) =>
    keep(
      laidBy(rival).size,
      rival.stations.filter((p) => p >= 0).length,
      rival.routes.length,
    )

  // The distance between two towns as pay counts it.
  const worth = (a: number, b: number) =>
    span *
    distance(towns[a].p, towns[b].p) * favor(towns[a].p, towns[b].p)

  // Places to build from, by what a straight line over plain land to the best of
  // the closest towns would earn for its price.
  function promising(s: State, from: number[], to: number[]) {
    const value = (home: number) =>
      Math.max(
        0,
        ...closest(
          home,
          to.filter((town) => town !== home),
        ).map((town) => {
          const [a, b] = [towns[home].p, towns[town].p]
          const far = distance(a, b)
          return (
            (12 *
              routeIncome(span * far * favor(a, b), demand(s, home, town), !!terrain) -
              keep(Math.round(far), 1, 1)) /
            (far * plainCost(0, 1) + depot + rivalTrains)
          )
        }),
      )
    return from
      .map((home) => ({ home, value: value(home) }))
      .sort((a, b) => b.value - a.value)
      .map(({ home }) => home)
  }

  // Candidate routes for a rival, best value first.
  function prospects(
    s: State,
    rival: Rival | null,
    from: number,
    all: number[],
  ) {
    const to = closest(from, all)
    const start = rival?.stations[from] ?? towns[from].p
    const laid = rival ? laidBy(rival) : new Set()
    const tiles = to.map((town) =>
      s.stations[town] >= 0
        ? s.stations[town]
        : (rivalAt(s, town)?.stations[town] ?? towns[town].p),
    )
    // A line may enter only the other railroad's station that it is bound for, so
    // those need a search each.
    const open = tiles.filter((p, i) => !s.stations.includes(p) && !rivalAt(s, to[i]))
    const shared = rivalLinesTo(s, rival, start, open)
    return to
      .flatMap((town, i) => {
        const tile = tiles[i]
        const line = open.includes(tile)
          ? shared[open.indexOf(tile)]
          : rivalLine(s, rival, start, tile)
        if (!line) return []
        const price = line.cost + depot + rivalTrains
        const added = line.edges.filter(([a, b]) => !laid.has(key(a, b))).length
        // What it should bring in a year, after its upkeep.
        const net =
          12 * routeIncome(worth(from, town), demand(s, from, town), !!terrain) -
          keep(added, 1, 1)
        return [{ from, town, tile, edges: line.edges, price, net }]
      })
      .sort((a, b) => b.net / b.price - a.net / a.price)
  }

  const feudIn = (s: State, town: number) =>
    s.feuds.find((feud) => feud.town === town)

  // What a rival's lines bring in this month.
  const monthly = (s: State, rival: Rival) =>
    rival.routes.reduce(
      (sum, { a, b }) =>
        sum +
        Math.round(
          (routeIncome(worth(a, b), demand(s, a, b), !!terrain) *
            pace(s.climate) *
            (controls(rival) ? 1 : rivalShare(s.level))) /
            (s.wars[a] || s.wars[b] || feudIn(s, a) || feudIn(s, b) ? 2 : 1),
        ),
      0,
    )

  // A cutthroat rival puts its trains into one fight at a time: the one it is
  // in already, or else the town the player serves least. It adds one a month
  // while the player still has more than a third of the vote and it can afford a
  // year of them.
  function fight(s: State, rival: Rival, second: number) {
    const wars = s.wars.flatMap((war, town) =>
      war?.rival === rival.id ? [{ war, town }] : [],
    )
    if (!wars.length) return
    const cost = warTrainCost
    const { war, town } =
      wars.find(({ war }) => war.extra) ??
      wars.sort((a, b) => a.war.service[0] - b.war.service[0])[0]
    const winning = playerShare(war) < 1 - majority
    const spare = rival.cash - rivalReserve
    if (spare < cost * war.extra) war.extra = Math.floor(Math.max(0, spare) / cost)
    else if (
      !winning &&
      war.service[0] &&
      war.extra < warTrains &&
      spare >= 12 * cost * (war.extra + 1)
    ) {
      war.extra++
      if (war.extra === 1)
        report(
          s,
          rival.name + ' is running extra trains to ' + towns[town].name + '.',
          second, 'rivals',
        )
    }
    rival.cash -= cost * war.extra
    war.service[1] += warTrainService * war.extra
  }

  // What the player leaves to waste in a contested town, the rival carries.
  function concede(s: State, town: number, carloads: number) {
    const war = s.wars[town]
    const rival = war && s.rivals.find(({ id }) => id === war.rival)
    if (rival && !controls(rival)) war.service[1] += carloads
  }

  function runRivals(s: State, second: number) {
    if (s.competition === 'off') return
    const month = months(s.calendar, second)
    if (month && month % periodMonths === 0) {
      councils(s, second)
      settleFeuds(s, second)
    }
    for (const rival of [...s.rivals]) {
      // Another has bought it this month.
      if (!s.rivals.includes(rival)) continue
      const income = monthly(s, rival)
      rival.cash += income - Math.round(yearlyBill(rival) / 12)
      rival.revenue += income
      if (month % 12 === 0) {
        rival.cash -= rivalInterest(rival)
        if (rival.cash < 0) rival.cash += Math.round(rival.cash * overdraftRate)
      }
      s.wars.forEach((war, town) => {
        // One the player controls does not compete for the town.
        if (war?.rival === rival.id && !controls(rival))
          war.service[1] += rivalService(
            rival.routes.filter(({ a, b }) => a === town || b === town).length,
          )
      })
      compete(s, rival)
      if (rival.stake && (controls(rival) || secure(s)))
        sellStake(s, rival, second)
      // One the player controls waits for orders.
      if (controls(rival)) continue
      if (s.competition === 'cutthroat') fight(s, rival, second)
      if (random(s) < expansionChance(!!terrain, s.competition === 'cutthroat'))
        expand(s, rival, second)
      else if (
        terrain &&
        s.competition === 'cutthroat' &&
        random(s) < regionAttack
      )
        expand(s, rival, second, true)
      manage(s, rival)
      merge(s, rival, second)
      if (s.competition === 'cutthroat') raid(s, rival, second)
      if (s.ending) return
    }
    if (
      month >= quietMonths &&
      s.rivals.length < (s.mostRivals ?? scenario.rivals) &&
      s.stations.some((p) => p >= 0) &&
      random(s) < foundingChance
    )
      found(s, second)
  }

  // Service a rival gives in its fights with others. With money to spare it also
  // runs an extra train in each, at the usual cost.
  function compete(s: State, rival: Rival) {
    for (const { town, sides, service } of s.feuds) {
      const side = sides.indexOf(rival.id)
      if (side < 0) continue
      service[side] += rivalService(
        rival.routes.filter(({ a, b }) => a === town || b === town).length,
      )
      if (rival.cash - rivalReserve < 12 * warTrainCost) continue
      rival.cash -= warTrainCost
      service[side] += warTrainService
    }
  }

  // The councils of towns that two rivals fight over.
  function settleFeuds(s: State, second: number) {
    for (const feud of [...s.feuds]) {
      // One settled before it may have closed a company.
      if (!s.feuds.includes(feud)) continue
      const { town, sides, service } = feud
      feud.periods++
      const total = service[0] + service[1]
      const share = total ? service[0] / total : 0.5
      const clear = share >= majority || share <= 1 - majority
      if (
        feud.periods < votingPeriods ||
        (!clear && feud.periods < feudPeriods)
      ) {
        feud.service = [0, 0]
        continue
      }
      const [winner, loser] = (share > 0.5 ? sides : [sides[1], sides[0]]).map(
        (id) => s.rivals.find((r) => r.id === id)!,
      )
      withdraw(s, loser, town)
      report(
        s,
        `${towns[town].name} chose ${winner.name} over ${loser.name}.` +
          (s.rivals.includes(loser) ? '' : ` ${loser.name} has closed.`),
        second, 'rivals',
      )
    }
  }

  // Fights in which one side has left the town are over.
  const endFeuds = (s: State) => {
    s.feuds = s.feuds.filter(({ town, sides }) =>
      sides.every((id) =>
        s.rivals.some((r) => r.id === id && r.stations[town] >= 0),
      ),
    )
  }

  // What control of a company costs, or Infinity if there is no way to get more
  // than half. Orders move the price as they do for the player, whose own shares
  // are paid for at the last price. The rest of the public is left with its own.
  function priceOfCompany({ shares, held }: Rival) {
    let price = shares.price
    let cost = 0
    let bought = 0
    let open = publicShares({ shares, held })
    while (bought <= shares.total / 2) {
      if (open <= 0) return { cost: Infinity, price, rest: 0 }
      price = buyingPrice(price, open)
      cost += Math.round(price * lot)
      bought += lot
      open -= lot
    }
    return { cost: cost + Math.round(price * held), price, rest: Math.max(0, open) }
  }

  // Buys control of a weaker rival that is worth its price. Its towns, track,
  // money and debts go to the buyer, and holders of the rest get new shares in it.
  function merge(s: State, rival: Rival, second: number) {
    const month = months(s.calendar, second)
    const [target] = s.rivals
      .filter(
        (r) =>
          r !== rival && !controls(r) && month - r.founded >= mergerMonths,
      )
      .map((r) => ({ company: r, ...priceOfCompany(r) }))
      .filter(
        ({ company, cost }) =>
          cost <= rival.cash &&
          cost + rivalReserve <= rival.cash + company.cash &&
          cost <=
            rivalWorth(s, company) +
              20 * (12 * monthly(s, company) - yearlyBill(company)),
      )
      .sort((a, b) => a.cost - b.cost)
    if (!target || random(s) >= mergerChance) return
    const { company, cost, price, rest } = target
    rival.shares.total +=
      Math.round((rest * price) / rival.shares.price / lot) * lot
    rival.cash += company.cash - cost
    rival.revenue += company.revenue
    rival.bonds.push(...company.bonds)
    rival.routes.push(...company.routes)
    rival.stake += company.stake
    rival.stations = rival.stations.map((p, i) =>
      p >= 0 ? p : company.stations[i],
    )
    if (company.held) post(s, 'shares', Math.round(price * company.held))
    for (const war of s.wars) if (war?.rival === company.id) war.rival = rival.id
    s.feuds = s.feuds
      .filter(
        ({ sides }) => !(sides.includes(rival.id) && sides.includes(company.id)),
      )
      .map((feud) => ({
        ...feud,
        sides: feud.sides.map((id) =>
          id === company.id ? rival.id : id,
        ) as Feud['sides'],
      }))
    s.rivals = s.rivals.filter((r) => r !== company)
    report(
      s,
      `${rival.name} has bought ${company.name}, with its track and stations.`,
      second, 'rivals',
    )
  }

  const unserved = (s: State) =>
    towns.flatMap(({ rural }, i) =>
      !rural &&
      settled(s, i) &&
      s.stations[i] < 0 &&
      !taken(s, i) &&
      !rivalAt(s, i)
        ? [i]
        : [],
    )

  function found(s: State, second: number) {
    const company = (scenario.companies ?? companies).find(
      ({ id }) => !s.rivals.some((r) => r.id === id),
    )
    if (!company) return
    const free = unserved(s)
    // On a region each railroad starts from one of the better places, by chance.
    const ranked = promising(s, free, free)
    const homes = terrain
      ? Array.from(
          { length: Math.min(surveyHomes, ranked.length) },
          () =>
            ranked.splice(
              Math.floor(random(s) * Math.ceil(ranked.length / 4)),
              1,
            )[0],
        )
      : free
    const [best] = homes
      .flatMap((home) =>
        prospects(
          s,
          null,
          home,
          free.filter((town) => town !== home),
        )
          .filter(
            ({ price, net }) =>
              net > 0 && price + depot + rivalReserve <= rivalCash,
          )
          .slice(0, 1),
      )
      .sort((a, b) => b.net / b.price - a.net / a.price)
    if (!best) return
    const { from, town, tile, edges } = best
    const price = sharePrice(rivalCash - bondValue, 0, sharesIssued)
    s.rivals.push({
      ...company,
      cash: rivalCash - best.price - depot,
      stations: towns.map((t, i) =>
        i === from ? t.p : i === town ? tile : -1,
      ),
      routes: [{ a: from, b: town, edges }],
      revenue: 0,
      bonds: [openingRate],
      held: 0,
      given: 0,
      moved: false,
      stake: 0,
      shares: { total: sharesIssued, treasury: 0, price },
      founded: months(s.calendar, second),
      holders: { average: price, anger: 0 },
    })
    report(
      s,
      company.name +
        ' has opened a line from ' +
        towns[from].name +
        ' to ' +
        towns[town].name +
        '.',
      second, 'rivals',
    )
  }

  // Buys the player's shares, one order at a time, if it could go on to win
  // control. As in the original, only one rival tries at a time, and never while
  // the player's treasury holds half.
  function raid(s: State, rival: Rival, second: number) {
    const { shares } = s
    const open = publicShares({ shares, held: raided(s) })
    if (secure(s) || s.rivals.some((r) => r !== rival && r.stake)) return
    let price = shares.price
    let cost = 0
    // The fewest shares, in whole orders, that make more than half.
    const target = (Math.floor(shares.total / 2 / lot) + 1) * lot
    for (let n = rival.stake, left = open; n < target; n += lot, left -= lot) {
      if (left <= 0) return
      price = buyingPrice(price, left)
      cost += Math.round(price * lot)
    }
    const reserve = rivalReserve
    const next = buyingPrice(shares.price, open)
    if (
      cost + reserve > rival.cash + raidMonths * monthly(s, rival) ||
      Math.round(next * lot) + reserve > rival.cash ||
      random(s) >= raidChance
    )
      return
    shares.price = next
    rival.cash -= Math.round(shares.price * lot)
    rival.stake += lot
    if (rival.stake > shares.total / 2) s.ending = 'takeover'
    report(
      s,
      s.ending
        ? rival.name + ' has taken over your railway.'
        : rival.name +
            ' now holds ' +
            rival.stake +
            ' of your ' +
            shares.total +
            ' shares.',
      second, 'notes',
    )
  }

  // Without a chance of control, it lets its holding go.
  function sellStake(s: State, rival: Rival, second: number) {
    const { shares } = s
    const open = publicShares({ shares, held: raided(s) })
    shares.price = sellingPrice(shares.price, open)
    rival.cash += Math.round(shares.price * lot)
    rival.stake -= lot
    if (!rival.stake)
      report(s, rival.name + ' has sold its shares in your railway.', second, 'notes')
  }

  // Repays its bond when it can, then buys its own shares with a large surplus
  // or to keep ahead of the player's holding.
  function manage(s: State, rival: Rival) {
    const { shares } = rival
    if (rival.bonds.length && rival.cash >= rivalSurplus[0]) {
      // The dearest first.
      rival.bonds.sort((a, b) => a - b).pop()
      rival.cash -= bondValue
    }
    const open = publicShares(rival)
    if (
      !open ||
      // A cutthroat one has better uses for a surplus.
      (rival.held <= shares.treasury &&
        (s.competition === 'cutthroat' ||
          rival.cash < rivalSurplus[1]))
    )
      return
    const price = buyingPrice(shares.price, open)
    const cost = Math.round(price * lot)
    if (cost + rivalReserve > rival.cash) return
    rival.cash -= cost
    shares.price = price
    shares.treasury += lot
  }

  function expand(s: State, rival: Rival, second: number, fighting = false) {
    const own = towns.flatMap((_, i) => (rival.stations[i] >= 0 ? [i] : []))
    const search = (to: number[]) =>
      (terrain ? promising(s, own, to).slice(0, surveyHomes) : own)
        .flatMap((from) => prospects(s, rival, from, to).slice(0, 1))
        .sort((a, b) => b.net / b.price - a.net / a.price)[0]
    // It picks its fights where few of the player's trains call.
    const calls = (town: number) =>
      s.trains.filter((t) =>
        callsOn(s, t.stops, t.type).some((stop) => stop.town === town),
      ).length
    const open = towns
      .flatMap(({ rural }, i) =>
        !rural &&
        s.stations[i] >= 0 &&
        !rivalAt(s, i) &&
        months(s.calendar, second) - s.opened[i]! >= settleMonths
          ? [i]
          : [],
      )
      .sort((a, b) => calls(a) - calls(b))
    const targets = open.slice(0, Math.ceil(open.length / 2))
    const attack =
      fighting || (s.competition === 'cutthroat' && random(s) < attackChance)
    // Towns of another rival, once that has had time to settle.
    const others = () =>
      towns.flatMap((_, i) => {
        const other = rivalAt(s, i)
        return other &&
          other !== rival &&
          s.stations[i] < 0 &&
          !feudIn(s, i) &&
          rival.stations[i] < 0 &&
          months(s.calendar, second) - other.founded >= settleMonths
          ? [i]
          : []
      })
    const plan =
      (attack && search(targets)) ||
      (!fighting &&
        s.rivals.length > 1 &&
        random(s) < feudChance &&
        search(others())) ||
      (!fighting && search(unserved(s))) ||
      (s.competition === 'cutthroat' && search(targets))
    if (!plan) return
    // A fight may cost more than it brings, but no other line is worth a loss.
    if (plan.net <= 0 && s.stations[plan.town] < 0) return
    const short = plan.price + rivalReserve - rival.cash
    if (short > 0) {
      // Bonds cost it what they cost the player. One is worth it only if the
      // line earns more than the interest.
      const rate = bondRate(rival.bonds.length, s.climate, 0, !!scenario.frontier)
      if (
        !terrain ||
        short > bondValue ||
        rival.bonds.length >= rivalBonds ||
        rate >= rateLimit ||
        plan.net <= (bondValue * rate) / 100
      )
        return
      rival.bonds.push(rate)
      rival.cash += bondValue
    }
    extend(s, rival, plan, second)
  }

  function extend(
    s: State,
    rival: Rival,
    { from, town, tile, edges, price }: ReturnType<typeof prospects>[number],
    second: number,
  ) {
    rival.cash -= price
    rival.stations[town] = tile
    rival.routes.push({ a: from, b: town, edges })
    const other = s.rivals.find((r) => r !== rival && r.stations[town] >= 0)
    if (s.stations[town] >= 0) startWar(s, town, second)
    else if (other) {
      s.feuds.push({
        town,
        sides: [rival.id, other.id],
        periods: 0,
        service: [0, 0],
      })
      report(
        s,
        `${rival.name} has built into ${towns[town].name} to fight ${other.name} for it.`,
        second, 'rivals',
      )
    } else
      report(s, rival.name + ' has built to ' + towns[town].name + '.', second, 'rivals')
  }

  // At the end of a fiscal period each contested town looks at the service it
  // had. From the second period on, two thirds of the vote settles it.
  function councils(s: State, second: number) {
    s.wars.forEach((war, town) => {
      if (!war) return
      war.periods++
      const share = playerShare(war)
      const name = towns[town].name
      const rival = s.rivals.find(({ id }) => id === war.rival)!
      if (war.periods >= votingPeriods && share >= majority) {
        s.wars[town] = null
        withdraw(s, rival, town)
        s.opened[town] = months(s.calendar, second)
        report(s, name + ' chose your railway over ' + rival.name + '.', second, 'rivals')
        achieve(s, second, `Won the rate war with ${rival.name} in ${name}.`, {
          town,
        })
      } else if (war.periods >= votingPeriods && share <= 1 - majority) {
        s.wars[town] = null
        evict(s, town)
        report(
          s,
          name + ' chose ' + rival.name + '. Your line there is gone.',
          second, 'rivals',
        )
      } else {
        war.service = [0, 0]
        report(
          s,
          'The council of ' +
            name +
            ' gives you ' +
            Math.round(share * 100) +
            '% of its vote. The rate war goes on.',
          second, 'rivals',
        )
      }
    })
  }

  // The rival loses its track out of the town, and any station that leaves
  // without a line. A company with no stations closes.
  function withdraw(s: State, rival: Rival, town: number) {
    const station = rival.stations[town]
    // Lines that only pass through the station go as well.
    rival.routes = rival.routes.filter(
      ({ edges }) => !edges.some((edge) => edge.includes(station)),
    )
    rival.stations = rival.stations.map((p, i) =>
      i !== town && rival.routes.some(({ a, b }) => a === i || b === i)
        ? p
        : -1,
    )
    s.wars.forEach((war, i) => {
      if (war?.rival === rival.id && rival.stations[i] < 0) s.wars[i] = null
    })
    if (!rival.routes.length) s.rivals = s.rivals.filter((r) => r !== rival)
    endFeuds(s)
  }

  // Stockholders who have lost patience wind the company up. Its towns are free
  // again, and the player is paid for any shares of what is left.
  function windUp(s: State, second: number) {
    for (const rival of s.rivals.filter(
      ({ holders, shares, held }) =>
        holders.anger >= patience &&
        shares.treasury < shares.total / 2 &&
        held <= shares.total / 2,
    )) {
      const left = Math.max(0, rivalWorth(s, rival)) / rival.shares.total
      if (rival.held) post(s, 'shares', Math.round(left * rival.held))
      s.wars.forEach((war, i) => {
        if (war?.rival === rival.id) s.wars[i] = null
      })
      s.rivals = s.rivals.filter((r) => r !== rival)
      endFeuds(s)
      report(
        s,
        `The stockholders of ${rival.name} have closed the company. Its towns are without a railroad.`,
        second, 'rivals',
      )
    }
  }

  // The player loses everything within three tiles of the station, including
  // trains there and trains whose route can no longer be run.
  function evict(s: State, town: number) {
    const center = s.stations[town]
    const lost = (p: number) => gap(p, center) <= lossRadius
    const gone = s.stations.map((p) => p >= 0 && lost(p))
    if (s.priority && (gone[s.priority.from] || gone[s.priority.to]))
      closePriority(s, 0)
    s.priority?.stocked.forEach((_, i, stocked) => {
      if (gone[i]) stocked[i] = false
    })
    // Loads are handed back while their stations still exist.
    const doomed = new Set(
      s.trains.filter(
        (t) =>
          lost(t.moving ? tileOf(s, t) : here(t)) ||
          (t.moving && t.path.some(lost)),
      ),
    )
    for (const t of s.trains)
      for (const car of t.cars)
        if (
          doomed.has(t) ||
          (car.load && (gone[car.load.to] || gone[car.load.from]))
        )
          unload(s, t, car)
    s.queues = []
    // A tunnel is lost whole.
    const caved = new Set(s.track.filter(([a, b]) => lost(a) || lost(b)))
    for (let n = -1; n !== caved.size;) {
      n = caved.size
      for (const line of s.track)
        if (
          line[4] === 'tunnel' &&
          [...caved].some((other) =>
            line
              .slice(0, 2)
              .some((p) => inTunnel(s, p as number) && other.includes(p)),
          )
        )
          caved.add(line)
    }
    s.track = s.track.filter((line) => !caved.has(line))
    if (s.washout) {
      const left = new Set(s.track.map(([a, b]) => key(a, b)))
      s.washout = s.washout.filter(([a, b]) => left.has(key(a, b)))
      if (!s.washout.length) s.washout = null
    }
    s.towers = s.towers.filter((p) =>
      s.track.some(([a, b]) => a === p || b === p),
    )
    gone.forEach((dead, i) => {
      if (!dead) return
      s.stations[i] = -1
      s.stationOwners[i] = null
      s.opened[i] = null
      s.reach[i] = 0
      s.shops[i] = s.engineShops[i] = false
      for (const kind of amenityKinds) s[kind][i] = false
      s.tally[i] = noTally()
      s.wars[i] = null
      if (!towns[i]) [s.markets[i]] = makeMarkets([nowhere])
      if (s.offer?.town === i) s.offer = null
    })
    s.claims = s.claims.filter(([i]) => s.stations[i] >= 0)
    clearQueues(s)
    const left = new Set(s.track.map(([a, b]) => key(a, b)))
    s.overrides = s.overrides.filter(
      ([p, q]) => signal(s, p) && left.has(key(p, q)),
    )
    s.trains = s.trains.filter((t) => !doomed.has(t) && shorten(s, t))
    for (const t of s.trains) settle(s, t)
  }

  // Drops lost stops from a route. False if no route is left to run.
  function shorten(s: State, t: Train) {
    let stops = t.stops.filter(({ town }) => s.stations[town] >= 0)
    stops = stops.filter(
      (stop, i) => stop.town !== stops[(i + 1) % stops.length].town,
    )
    stops = stops.map((stop, i) => ({
      ...stop,
      cars: stop.cars.filter(
        (cargo) =>
          destination(s, stops, i, cargo) >= 0 &&
          supplies(s, stop.town).includes(cargo),
      ),
    }))
    if (planError(s, stops, t.type)) return false
    const town = s.stations.indexOf(t.moving ? t.path.at(-1)! : here(t))
    if (!pathBetween(s, town, stops[0].town).length && town !== stops[0].town)
      return false
    const at = stops.findIndex((stop) => stop.town === town)
    const n = stops.length
    t.stops = stops
    t.via = -1
    t.sent = -1
    t.at = t.moving ? (at < 0 ? -2 : (at + n - 1) % n) : at
    if (!t.moving) {
      // The line that brought it here may be gone.
      t.path = pathBetween(s, town, stops[(t.at + 1) % n].town)
      t.elapsed = 0
      t.duration = tripTime(s, t.path, engineModel(t.engine)!, t.cars.length)
    }
    const calls = callsOn(s, stops, t.type)
    for (const car of t.cars)
      if (
        car.load &&
        car.load.to !== town &&
        !calls.some((stop) => stop.town === car.load!.to)
      )
        unload(s, t, car)
    return true
  }

  return { orderQuote, orderTrack, runRivals, windUp, concede, evict }
}
export type RivalsPart = ReturnType<typeof createRivals>
