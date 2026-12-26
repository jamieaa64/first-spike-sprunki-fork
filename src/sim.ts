import { climb, relief } from './grades.ts'
import {
  industryChance,
  industryType,
  boom,
  catchUp,
  historicSize,
  largestTown,
  lead,
  settledYears,
  siteRadius,
  worksGap,
  type Site,
  firstRun,
} from './growth.ts'
import {
  queueLimit,
  passengerOffice,
  validOffice,
  replenish,
} from './passengers.ts'
import {
  openBook,
  validBooks,
  type Account,
  date,
  months,
  period,
  noWork,
  receipts,
  validWork,
  type Work,
  periodMonths,
  netWorth,
  validSheets,
  type Holdings,
  type Book,
  type Calendar,
} from './books.ts'
import {
  catalog,
  engineModel,
  engines,
  travelSeconds,
  type Engine,
  forSale,
  overdraftRate,
  upkeep,
} from './engines.ts'
import {
  engineShopPrice,
  shopPrice,
  shopRate,
  stationSize,
  stationSizes,
  maxStations,
} from './stations.ts'
import { longestTunnel, tunnelDepth, tunnelPrice } from './tunnels.ts'
import {
  blocksOf,
  doublingRate,
  rightOfWay,
  towerPrice,
  type Block,
  crashGap,
  crashSteps,
  orders,
  type Order,
  type Override,
  jamShare,
  type Queue,
} from './signals.ts'
import {
  bondRate,
  bondValue,
  buyingPrice,
  cents,
  climates,
  judge,
  lot,
  nextClimate,
  normalClimate,
  pace,
  openingRate,
  patience,
  rateLimit,
  saleValue,
  sellingPrice,
  sharePrice,
  sharesIssued,
  splitPrice,
  warning,
  type Shares,
} from './finance.ts'
import {
  attackChance,
  companies,
  competitions,
  expansionChance,
  regionExpansion,
  foundingChance,
  lossRadius,
  majority,
  playerShare,
  quietMonths,
  raidChance,
  rivalCash,
  rivalReserve,
  rivalSurplus,
  rivalService,
  rivalTrains,
  routeIncome,
  votingPeriods,
  transfer as transferSize,
  type Competition,
  type Rival,
  type War,
} from './rivals.ts'
import { classes, payClass, rate, type Traffic } from './pay.ts'
import {
  carries,
  nextRandom,
  priorityChance,
  priorityFee,
  smallestFee,
  type Priority,
} from './priority.ts'
import {
  carSize,
  copyStops,
  couple,
  maxCars,
  maxStops,
  maxTrains,
  readyToLeave,
  shuttle,
  type Car,
  type Load,
  type Stop,
  type Train,
} from './trains.ts'
import { dealResources } from './resources.ts'
import { industries, valley, type Scenario } from './scenarios.ts'
import {
  catchment,
  type Catchment,
  options as marketOptions,
  markets as makeMarkets,
  validMarket,
  production,
  capacity,
  cargoNames,
  maxOrders,
  mailTown,
  extraCar,
} from './market.ts'
// Share of plain track's price that its land brings when it is taken up.
export const landShare = 1 / 3
export const depot = stationSize(1).price
export const version = 26
// The only company so far. Rivals will bring their own IDs.
export const player = 'player'
export { engines, shuttle }
import {
  bridgeType,
  bridgeTypes,
  floodGrace,
  type BridgeKind,
} from './bridges.ts'
import {
  career,
  difficultyFactor,
  floodsStrike,
  levels,
  mostPoints,
  retirementScore,
  revenueShare,
  rivalShare,
  stakeLimit,
  yearPoints,
  type Level,
} from './career.ts'
export type News = { second: number; text: string }
// How much old news a railway keeps.
const maxPapers = 11
export type Edge = [number, number]
type Track = [
  ...Edge,
  owner: string,
  double: boolean,
  // The bridge or tunnel that carries it, if any.
  works: BridgeKind | 'tunnel' | null,
]
// On a region: the height at which hills become mountains, how many towns a
// rival looks at, from how many places and how far around them, and how many connected towns bring
// the most priority shipments.
const mountainHeight = 5
const surveyTowns = 8
const surveyHomes = 4
const surveyMargin = 12
const fullNetwork = 20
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
      for (let i = 0; ; ) {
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
export function createSimulation(scenario: Scenario) {
  const { cols, rows, river } = scenario
  const size = 40
  // Towns come first in every list, then the farms, camps and mines.
  const settlements = [
    ...scenario.towns.map((t) => ({ ...t, rural: false })),
    ...scenario.places.map(({ id, name, col, row }) => ({
      id,
      name,
      col,
      row,
      demand: 0,
      history: undefined,
      rural: true,
    })),
  ]
  const x = (p: number) => p % cols
  const y = (p: number) => Math.floor(p / cols)
  const cell = (a: number, b: number) => a + b * cols

  const towns = settlements.map((town) => ({
    ...town,
    p: cell(town.col, town.row),
    x: town.col * size + 20,
    y: town.row * size + 20,
  }))
  // Where the river crosses the middle of each row.
  const stream = Array.from({ length: rows }, (_, row) =>
    river(row * size + 20),
  )
  // A region's terrain has a character for each square instead: a height, = for
  // a river and ~ for the sea or a lake.
  const { terrain } = scenario
  const ground = (p: number) => terrain?.[y(p)]?.[x(p)]
  // Nothing can be built on open water.
  const sea = (p: number) => ground(p) === '~'
  const water = (p: number) =>
    terrain
      ? sea(p) || ground(p) === '='
      : Math.floor(stream[y(p)] / size) === x(p)
  const bank = (p: number) => x(p) * size + 20 - stream[y(p)]
  const isBridge = (u: number, v: number) =>
    water(u) || water(v) || (!terrain && bank(u) * bank(v) < 0)

  const heights = terrain
    ? terrain.flatMap((row, j) =>
        [...row].map((char, i) =>
          char === '='
            ? // A river lies as low as the land beside it.
              [-1, 0, 1]
                .flatMap((b) =>
                  [-1, 0, 1].map((a) => Number(terrain[j + b]?.[i + a])),
                )
                .filter((n) => !Number.isNaN(n))
                .sort((a, b) => a - b)[0] ?? 0
            : Number(char) || 0,
        ),
      )
    : relief(cols, rows, scenario.knolls, scenario.hills, water)
  const hills = (p: number) =>
    terrain
      ? !water(p) && heights[p] >= mountainHeight
      : scenario.hills(x(p), y(p))
  const height = (p: number) => heights[p]
  const beside = new Map<number, number>()
  towns.forEach(({ col, row }, i) => {
    for (let b = -1; b <= 1; b++)
      for (let a = -1; a <= 1; a++) {
        const p = cell(col + a, row + b)
        if (x(p) === col + a && !beside.has(p)) beside.set(p, i)
      }
  })
  const near = (p: number) => beside.get(p) ?? -1
  // A works stands in the middle of its city. Nothing else goes there.
  const land = { cols, rows, height, water }
  const centers = towns.map(({ p }) => p)
  // The industries of a region, and the seed that follows.
  function deal(seed: number) {
    const sites = dealResources(
      towns.filter(({ demand }) => demand),
      land,
      () => {
        const next = nextRandom(seed)
        seed = next.seed
        return next.value
      },
      [],
      towns.filter(({ demand }) => !demand).map(({ p }) => p),
    )
    return { sites, seed }
  }
  // A station collects from the tiles within its reach. No two stations may
  // claim the same tile. Unbuilt towns preview a depot on the center tile.
  const startingSites: Site[] = terrain ? deal(scenario.seed).sites : [...scenario.sites, ...scenario.places].map(
    ({ col, row, industry }) => ({
      p: cell(col, row),
      kind: industry.id,
      paid: 0,
    }),
  )
  const distance = (a: number, b: number) =>
    Math.hypot(x(a) - x(b), y(a) - y(b))
  const gap = (p: number, q: number) =>
    Math.max(Math.abs(x(p) - x(q)), Math.abs(y(p) - y(q)))
  const inReach = (s: State, i: number, p: number) =>
    s.stations[i] >= 0 && gap(s.stations[i], p) <= s.reach[i]
  // The towns whose center a station here would reach, nearest first. It serves
  // all of their people.
  const within = new Map<number, number[]>()
  function townsWithin(p: number, reach = 1) {
    const id = p * (stationSizes.length + 1) + reach
    if (!within.has(id))
      within.set(
        id,
        towns
          .flatMap((t, i) => (!t.rural && gap(p, t.p) <= reach ? [i] : []))
          .sort((a, b) => distance(p, towns[a].p) - distance(p, towns[b].p)),
      )
    return within.get(id)!
  }
  // A city of a region that is not founded yet has nobody.
  const inhabited = (people: number[], i: number) =>
    !towns[i].history || people[i] > 0
  const settled = (s: State, i: number) =>
    !!towns[i] && inhabited(s.people, i)
  const settledWithin = (s: State, p: number, reach: number) =>
    townsWithin(p, reach).filter((i) => settled(s, i))
  // One set of areas for each list of industries. The list is replaced, never
  // changed, when an industry opens or closes.
  const caches = new WeakMap<Site[], Map<number, Catchment>>()
  function coverage(
    p: number,
    reach = 1,
    sites = startingSites,
    people = scenario.towns.map(({ demand }) => demand),
  ) {
    const rural = !townsWithin(p, reach).some((i) => inhabited(people, i))
    if (!caches.has(sites)) caches.set(sites, new Map())
    const cache = caches.get(sites)!
    const id = 2 * (p * (stationSizes.length + 1) + reach) + (rural ? 1 : 0)
    if (!cache.has(id))
      cache.set(
        id,
        catchment(
          sites
            .filter((site) => gap(p, site.p) <= reach)
            .map((site) => industryType(site.kind)),
          rural,
        ),
      )
    return cache.get(id)!
  }
  const profile = (
    i: number,
    stations: number[],
    reach: number[],
    sites: Site[],
    people?: number[],
  ) =>
    stations[i] >= 0
      ? coverage(stations[i], reach[i], sites, people)
      : towns[i]
        ? coverage(towns[i].p, 1, sites, people)
        : nowhere
  const profiles = (
    stations: number[],
    reach: number[] = [],
    sites = startingSites,
    people?: number[],
  ) =>
    Array.from({ length: Math.max(towns.length, stations.length) }, (_, i) =>
      profile(i, stations, reach, sites, people),
    )
  const nowhere = catchment([], true)
  // Whether people travel to and from here. A station in the country has none
  // unless its area takes in the middle of a town.
  const populated = (stations: number[], reach: number[], i: number) =>
    stations[i] >= 0
      ? townsWithin(stations[i], reach[i]).length > 0
      : !!towns[i] && !towns[i].rural
  const isTown = (s: State, i: number) =>
    s.stations[i] >= 0
      ? settledWithin(s, s.stations[i], s.reach[i]).length > 0
      : settled(s, i) && !towns[i].rural
  // A town that a station with another name serves.
  const taken = (s: State, i: number) =>
    !!towns[i] &&
    s.stations[i] < 0 &&
    s.stations.some((_, j) => inReach(s, j, towns[i].p))
  const nameOf = (s: State, i: number) =>
    towns[i]?.name ?? s.outposts[i - towns.length]
  // Where cargo to and from here is measured from.
  const spot = (s: State, i: number) =>
    s.stations[i] >= 0 ? s.stations[i] : towns[i].p
  // New passengers for each destination before station size and the economy.
  const peopleAt = (s: State, i: number) =>
    s.stations[i] >= 0
      ? townsWithin(s.stations[i], s.reach[i]).reduce(
          (sum, town) => sum + s.people[town],
          0,
        )
      : towns[i] && !taken(s, i)
        ? s.people[i]
        : 0
  // Everything a train can stop at or a station could serve, for display. The
  // towns and places come first, then the stations away from all of them.
  const places = (s: State) =>
    s.stations.map((p, i) => {
      const at = towns[i]?.p ?? p
      return {
        name: nameOf(s, i),
        p: at,
        x: x(at) * size + 20,
        y: y(at) * size + 20,
        rural: !isTown(s, i),
        // Served by another station, or a station that is gone.
        hidden: taken(s, i) || (towns[i] ? !settled(s, i) : p < 0),
        // A station that is gone, a city that is not founded yet, or one whose
        // name a station beside it bears.
        absent: towns[i]
          ? !settled(s, i) || (taken(s, i) && s.outposts.includes(towns[i].name))
          : p < 0,
      }
    })
  // Much quicker than all of them on a large map.
  const areaOf = (s: State, i: number) =>
    profile(i, s.stations, s.reach, s.sites, s.people)
  const areasOf = (s: State) =>
    profiles(s.stations, s.reach, s.sites, s.people)
  const industry = profiles([])
  function options(
    a: number,
    b: number,
    stations: number[] = [],
    reach: number[] = [],
    sites = startingSites,
  ): Traffic[] {
    const areas = profiles(stations, reach, sites)
    if (!areas[a] || !areas[b] || a === b) return []
    const goods = marketOptions(areas[a], areas[b])
    return [a, b].every((i) => populated(stations, reach, i))
      ? [...goods, 'Passengers']
      : goods
  }
  const townIds = towns.map((t) => t.id)
  // The seed decides which priority shipments a new game offers.
  const fresh = (cash = scenario.cash, seed = 1) => ({
    version,
    // Stations, markets and queues follow this order.
    towns: [...townIds],
    // The names of stations away from every town, farm, camp and mine. They
    // follow the towns in every list below.
    outposts: [] as string[],
    calendar: {
      year: scenario.year,
      secondsPerMonth: scenario.secondsPerMonth,
      epoch: 0,
    } as Calendar,
    books: [openBook(cash)] as Book[],
    // The balance sheet at the end of each fiscal period, apart from cash.
    sheets: [] as Holdings[],
    // This fiscal period and the one before it.
    work: [noWork(), noWork()] as [Work, Work],
    nextTrain: 1,
    seed,
    priority: null as Priority | null,
    // What the last priority shipment paid, or 0 if it was withdrawn.
    lastFee: 0,
    // Month each station opened, counted like the books, or -1 if it is older
    // than the books. Null without a station.
    opened: towns.map((): number | null => null),
    // How many tiles each station reaches: 1, 2 or 3. Zero without a station.
    reach: towns.map(() => 0),
    engineShops: towns.map(() => false),
    // Maintenance shops.
    shops: towns.map(() => false),
    // Towns with a paid delivery. This outlives the trains that made it.
    served: towns.map(() => false),
    // Passengers from each town to every other in six normal seconds.
    people: settlements.map((t) => t.demand),
    // The industries now on the map.
    sites: startingSites.map((site) => ({ ...site })),
    // The last town to receive a load this year. It is the likeliest to grow.
    active: null as number | null,
    // The towns with a paid delivery this year.
    lively: settlements.map(() => false),
    passengers: passengerOffice(settlements.map((t) => t.demand)),
    scenarioId: scenario.id,
    cash,
    markets: makeMarkets(industry),
    earned: 0,
    loads: 0,
    time: 0,
    stations: towns.map(() => -1),
    stationOwners: towns.map(() => null) as (string | null)[],
    track: [] as Track[],
    // The bridge a flood has taken, until it is rebuilt.
    washout: null as Edge[] | null,
    // Tiles with a signal tower. Every station has signals of its own.
    towers: [] as number[],
    // Signals the player has set by hand.
    // Where trains waited for each other. New track or signals start it afresh.
    queues: [] as Queue[],
    overrides: [] as Override[],
    // Whether signals hold trains. Off, they pass through each other.
    dispatcher: true,
    competition: 'friendly' as Competition,
    // Both are fixed for the game. The level sets what pays and, through
    // `setLevel`, how many years the career lasts.
    level: 'branch' as Level,
    years: career('branch').years as number,
    // Difficulty points for each year served, and whether signals have been
    // off at any time in this one.
    points: 0,
    unsignalled: false,
    rivals: [] as Rival[],
    // A rate war in each town, or null.
    wars: towns.map((): War | null => null),
    climate: normalClimate,
    // The yearly rate of each bond outstanding.
    bonds: [openingRate],
    bankruptcies: 0,
    // After a bankruptcy no track is laid until every bond is repaid.
    receivership: false,
    shares: {
      total: sharesIssued,
      treasury: 0,
      price: sharePrice(cash - bondValue, 0, sharesIssued),
    } as Shares,
    holders: {
      average: sharePrice(cash - bondValue, 0, sharesIssued),
      anger: 0,
    },
    // A newly served town's offer to buy a fresh issue of shares.
    offer: null as { town: number; price: number } | null,
    // How the game ended: the stockholders replaced the president, a rival
    // took the railway over, or the president retired.
    ending: null as 'dismissed' | 'takeover' | 'retired' | null,
    // The last thing a rival, a council or the stockholders did.
    news: null as News | null,
    // The news before that, newest first.
    papers: [] as News[],
    trains: [] as Train[],
  })
  type State = ReturnType<typeof fresh>
  const key = (a: number, b: number) =>
    Math.min(a, b) * cols * rows + Math.max(a, b)
  // Every change to the treasury goes through the open month.
  function post(s: State, account: Account, amount: number) {
    s.cash += amount
    s.books.at(-1)![account] += amount
  }
  const year = (s: State) => date(s.calendar, s.time).year
  const valid = (p: number) => Number.isInteger(p) && p >= 0 && p < cols * rows
  function restore(data: string): State {
    const s: State = JSON.parse(data)
    if (s.version !== version) throw Error('Save is from a different version')
    if (s.scenarioId !== scenario.id)
      throw Error('Save is from a different scenario')
    const count = towns.length + (s.outposts?.length ?? NaN)
    const built = new Set(s.track.map(([a, b]) => key(a, b)))
    if (
      !validOffice(s.passengers, count) ||
      !Number.isFinite(s.cash) ||
      ![s.earned, s.loads, s.time].every((v) => Number.isFinite(v) && v >= 0) ||
      !validBooks(s.calendar, s.books, s.time, s.cash) ||
      !validSheets(s.sheets, s.books) ||
      !validWork(s.work) ||
      !s.outposts.every((name) => typeof name === 'string') ||
      s.towns.length !== towns.length ||
      !s.towns.every((id, i) => id === townIds[i]) ||
      s.stationOwners.length !== count ||
      !s.stationOwners.every(
        (o, i) => o === (s.stations[i] >= 0 ? player : null),
      ) ||
      s.opened.length !== count ||
      !s.opened.every((month, i) =>
        s.stations[i] < 0
          ? month === null
          : Number.isSafeInteger(month) &&
            month! >= -1 &&
            month! < s.books.length,
      ) ||
      s.reach.length !== count ||
      !s.reach.every((reach, i) =>
        s.stations[i] < 0
          ? reach === 0
          : Number.isInteger(reach) && !!stationSize(reach),
      ) ||
      s.engineShops.length !== count ||
      !s.engineShops.every(
        (shop, i) => typeof shop === 'boolean' && (!shop || s.stations[i] >= 0),
      ) ||
      s.shops.length !== count ||
      !s.shops.every(
        (shop, i) => typeof shop === 'boolean' && (!shop || s.stations[i] >= 0),
      ) ||
      !Number.isSafeInteger(s.seed) ||
      s.seed < 0 ||
      !Number.isSafeInteger(s.lastFee) ||
      s.lastFee < 0 ||
      !validPriority(s) ||
      !validGrowth(s) ||
      !validRivals(s) ||
      !validFinance(s) ||
      !validCareer(s) ||
      typeof s.dispatcher !== 'boolean' ||
      new Set(s.towers).size !== s.towers.length ||
      !s.towers.every(
        (p) =>
          valid(p) &&
          !s.stations.includes(p) &&
          s.track.some(([a, b]) => a === p || b === p),
      ) ||
      new Set(s.overrides.map(([p, q]) => p + ',' + q)).size !==
        s.overrides.length ||
      !s.overrides.every(
        ([p, q, order]) =>
          orders.includes(order) && signal(s, p) && built.has(key(p, q)),
      ) ||
      !s.queues.every(
        ([p, q, ...waited]) =>
          valid(p) &&
          valid(q) &&
          waited.length === 2 &&
          waited.every((n) => Number.isSafeInteger(n) && n >= 0),
      ) ||
      s.served.length !== count ||
      !s.served.every((v) => typeof v === 'boolean') ||
      !Number.isSafeInteger(s.nextTrain) ||
      new Set(s.trains.map((t) => t.id)).size !== s.trains.length ||
      s.markets.length !== count ||
      !s.markets.every(validMarket) ||
      s.stations.length !== count ||
      !s.stations.every(
        (p, i) =>
          p === -1 ||
          (valid(p) &&
            !water(p) &&
            (!towns[i] || gap(p, towns[i].p) <= s.reach[i])),
      ) ||
      !s.track.every(
        ([a, b, owner, double, bridge]) =>
          owner === player &&
          typeof double === 'boolean' &&
          valid(a) &&
          valid(b) &&
          (isBridge(a, b)
            ? bridgeTypes.some(({ id }) => id === bridge) &&
              (!double || bridgeType(bridge as BridgeKind).double)
            : bridge === null || (bridge === 'tunnel' && !double)) &&
          distance(a, b) > 0 &&
          distance(a, b) < 1.5,
      ) ||
      // Nothing joins a tunnel between its mouths.
      s.track.some(
        ([a, b, , , works]) =>
          works !== 'tunnel' && [a, b].some((p) => inTunnel(s, p)),
      ) ||
      [...s.stations, ...s.towers].some((p) => inTunnel(s, p)) ||
      !(
        s.washout === null ||
        (s.washout.length > 0 &&
          s.washout.every(([a, b]) => built.has(key(a, b)) && isBridge(a, b)))
      ) ||
      !s.trains.every(
        (t) =>
          Number.isSafeInteger(t.id) &&
          t.id > 0 &&
          t.id < s.nextTrain &&
          t.owner === player &&
          Number.isSafeInteger(t.bought) &&
          t.bought >= 0 &&
          t.bought < s.books.length &&
          Number.isSafeInteger(t.serviced) &&
          t.serviced >= -1 &&
          t.serviced < s.books.length &&
          Array.isArray(t.upkeep) &&
          t.upkeep.length === 2 &&
          t.upkeep.every((n) => Number.isSafeInteger(n) && n >= 0) &&
          t.receipts.length === 2 &&
          t.receipts.every((n) => Number.isSafeInteger(n) && n >= 0) &&
          t.waits.length === 2 &&
          t.waits.every((n) => Number.isSafeInteger(n) && n >= 0) &&
          [t.run, t.loaded].every(
            (pair) =>
              pair?.length === 2 &&
              pair.every((n) => Number.isFinite(n) && n >= 0),
          ) &&
          engineModel(t.engine) &&
          [t.revenue, t.trips].every(
            (v) => Number.isSafeInteger(v) && v >= 0,
          ) &&
          typeof t.priority === 'boolean' &&
          (!t.priority || s.priority !== null) &&
          !routeError(s, t.stops) &&
          validPlace(s, t, built) &&
          t.cars.every((car) => validCar(s, t, car)),
      )
    )
      throw Error('Invalid save')
    return s
  }
  function validGrowth({ people, sites, active, lively }: State) {
    return (
      lively?.length === towns.length &&
      lively.every((v) => typeof v === 'boolean') &&
      people.length === towns.length &&
      people.every(
        (n, i) =>
          Number.isInteger(n) &&
          n >= 0 &&
          n <= Math.max(largestTown, towns[i].demand) &&
          (!towns[i].rural || n === 0),
      ) &&
      new Set(sites.map(({ p }) => p)).size === sites.length &&
      sites.every(
        ({ p, kind, paid }) =>
          valid(p) &&
          !water(p) &&
          industryType(kind) &&
          Number.isSafeInteger(paid) &&
          paid >= 0,
      ) &&
      (active === null || !!towns[active])
    )
  }
  function validCareer(s: State) {
    if (!levels.some(({ id }) => id === s.level)) return false
    const served = months(s.calendar, s.time)
    return (
      Number.isSafeInteger(s.points) &&
      s.points >= 0 &&
      s.points <= mostPoints * Math.floor(served / 12) &&
      typeof s.unsignalled === 'boolean' &&
      Number.isSafeInteger(s.years) &&
      s.years >= career(s.level).years &&
      (s.ending !== null || served < 12 * s.years)
    )
  }
  function validPriority({ priority: p, stations, time }: State) {
    return (
      p === null ||
      (classes.includes(p.kind) &&
        p.from !== p.to &&
        [p.from, p.to].every((i) => stations[i] >= 0) &&
        Number.isSafeInteger(p.since) &&
        p.since >= 0 &&
        p.since <= time &&
        p.stocked.length === stations.length &&
        p.stocked.every(
          (v, i) => typeof v === 'boolean' && (!v || stations[i] >= 0),
        ) &&
        p.stocked[p.from] &&
        !p.stocked[p.to])
    )
  }
  function validShares({ total, treasury, price }: Shares, held = 0) {
    return (
      [total, treasury, held].every(
        (n) => Number.isSafeInteger(n) && n >= 0 && n % lot === 0,
      ) &&
      total > 0 &&
      treasury + held <= total &&
      Number.isFinite(price) &&
      price > 0
    )
  }
  function validFinance(s: State) {
    return (
      Number.isInteger(s.climate) &&
      !!climates[s.climate] &&
      s.bonds.every((rate) => Number.isInteger(rate) && rate > 0) &&
      Number.isSafeInteger(s.bankruptcies) &&
      s.bankruptcies >= 0 &&
      typeof s.receivership === 'boolean' &&
      [null, 'dismissed', 'takeover', 'retired'].includes(s.ending) &&
      s.rivals.every(
        ({ stake }) =>
          Number.isSafeInteger(stake) && stake >= 0 && stake % lot === 0,
      ) &&
      validShares(s.shares, raided(s)) &&
      Number.isFinite(s.holders.average) &&
      s.holders.average > 0 &&
      Number.isSafeInteger(s.holders.anger) &&
      (s.offer === null ||
        (s.stations[s.offer.town] >= 0 &&
          Number.isFinite(s.offer.price) &&
          s.offer.price > 0)) &&
      s.rivals.every(
        (rival) =>
          validShares(rival.shares, rival.held) &&
          Number.isSafeInteger(rival.bonds) &&
          rival.bonds >= 0 &&
          Number.isSafeInteger(rival.revenue) &&
          rival.revenue >= 0,
      )
    )
  }
  function validRivals(s: State) {
    const count = (n: number) => Number.isFinite(n) && n >= 0
    return (
      competitions.includes(s.competition) &&
      new Set(s.rivals.map((rival) => rival.id)).size === s.rivals.length &&
      s.rivals.every(
        (rival) =>
          companies.some(({ id }) => id === rival.id) &&
          typeof rival.name === 'string' &&
          typeof rival.president === 'string' &&
          Number.isSafeInteger(rival.cash) &&
          rival.stations.length === towns.length &&
          rival.stations.every(
            (p, i) =>
              p === -1 ||
              (valid(p) &&
                !water(p) &&
                gap(p, towns[i].p) <= stationSizes.length),
          ) &&
          rival.routes.every(
            ({ a, b, edges }) =>
              rival.stations[a] >= 0 &&
              rival.stations[b] >= 0 &&
              edges.length > 0 &&
              edges.every(
                ([u, v]) =>
                  valid(u) &&
                  valid(v) &&
                  distance(u, v) > 0 &&
                  distance(u, v) < 1.5,
              ),
          ),
      ) &&
      s.wars.length === s.stations.length &&
      s.wars.every((war, i) => {
        const both = s.rivals.filter(
          ({ stations }) => stations[i] >= 0 && s.stations[i] >= 0,
        )
        return war === null
          ? !both.length
          : both.length === 1 &&
              both[0].id === war.rival &&
              Number.isSafeInteger(war.periods) &&
              war.periods >= 0 &&
              war.service.length === 2 &&
              war.service.every(count)
      }) &&
      s.papers.length <= maxPapers &&
      [...(s.news === null ? [] : [s.news]), ...s.papers].every(
        ({ text, second }) => typeof text === 'string' && count(second),
      )
    )
  }
  function validPlace(s: State, t: Train, built: Set<number>) {
    const n = t.stops.length
    const station = (i: number) => s.stations[t.stops[i].town]
    return (
      typeof t.moving === 'boolean' &&
      Number.isInteger(t.at) &&
      t.at < n &&
      t.at >= (t.moving ? -2 : -1) &&
      t.path.length > 1 &&
      t.path.every(valid) &&
      t.path.slice(1).every((p, i) => built.has(key(t.path[i], p))) &&
      s.stations.includes(t.path[0]) &&
      s.stations.includes(t.path.at(-1)!) &&
      Number.isSafeInteger(t.duration) &&
      t.duration > 0 &&
      Number.isSafeInteger(t.elapsed) &&
      t.elapsed >= 0 &&
      typeof t.paused === 'boolean' &&
      typeof t.forced === 'boolean' &&
      (!t.forced || (t.moving && t.held === null)) &&
      (t.held === null ||
        (t.moving &&
          Number.isSafeInteger(t.held) &&
          t.held >= 0 &&
          t.held <= s.time)) &&
      (t.moving
        ? t.elapsed < t.duration &&
          validLeg(s, t) &&
          (t.at === -2 || t.path.at(-1) === station((t.at + 1) % n))
        : (t.elapsed === 0 || t.elapsed === t.duration) &&
          (t.at === -1 || here(t) === station(t.at)))
    )
  }
  function validLeg(s: State, t: Train) {
    const { from, to } = segment(s, t)
    return (
      !!from &&
      !!to &&
      (t.held === null
        ? t.elapsed >= from.time && t.elapsed < Math.max(to.time, from.time + 1)
        : t.elapsed === from.time)
    )
  }
  function validCar(s: State, t: Train, { cargo, load }: Car) {
    if (cargo !== 'Passengers' && !cargoNames.includes(cargo)) return false
    return (
      load === null ||
      ([load.from, load.to].every((i) => s.stations[i] >= 0) &&
        load.from !== load.to &&
        (t.stops.some((stop) => stop.town === load.to) ||
          (t.at === -2 && s.stations[load.to] === t.path.at(-1))) &&
        Number.isInteger(load.amount) &&
        load.amount > 0 &&
        load.amount <= carSize(cargo) &&
        Number.isSafeInteger(load.since) &&
        load.since <= s.time)
    )
  }
  const rivalAt = (s: State, town: number) =>
    s.rivals.find((rival) => rival.stations[town] >= 0)
  // Railroads may not share or cross each other's track. They can only meet in
  // a station.
  function trespass(lines: Edge[]) {
    const tiles = new Set(lines.flat())
    const known = new Set(lines.map(([a, b]) => key(a, b)))
    return (u: number, v: number, stations: number[]) =>
      [u, v].some((p) => tiles.has(p) && !stations.includes(p)) ||
      known.has(key(u, v)) ||
      (distance(u, v) > 1 && known.has(key(cell(x(u), y(v)), cell(x(v), y(u)))))
  }
  const rivalLines = (s: State) =>
    s.rivals.flatMap((rival) => rival.routes.flatMap((route) => route.edges))
  // A line starts and ends at a town's existing station, or a rival's. Bends stay where
  // they were placed, even beside a station.
  function stakes(s: State, points: number[]) {
    return points.map((p, i) => {
      if (i > 0 && i < points.length - 1) return p
      const town = near(p)
      const station = s.stations[town] ?? -1
      return station >= 0 ? station : (rivalAt(s, town)?.stations[town] ?? p)
    })
  }
  const plainCost = (u: number, v: number) => (distance(u, v) > 1 ? 210 : 150)
  const edgeCost = (
    u: number,
    v: number,
    works: Track[4] = 'trestle',
  ) =>
    plainCost(u, v) +
    (works === 'tunnel'
      ? Math.round(tunnelPrice * distance(u, v))
      : (isBridge(u, v) ? bridgeType(works!).price : 0) +
        (hills(u) || hills(v) ? 240 : 0))
  // What it costs today. The books of worth keep the price of normal times.
  const priceOfTrack = (
    s: State,
    u: number,
    v: number,
    works?: Track[4],
  ) => Math.round(edgeCost(u, v, works) * pace(s.climate))
  const bridgesForSale = (s: State) =>
    bridgeTypes.filter((type) => type.year <= year(s))
  // The segments of one bridge: those that share a river tile.
  function crossing(s: State, a: number, b: number) {
    const found = new Set<Track>()
    const open = [a, b].filter(water)
    const seen = new Set(open)
    for (const line of s.track)
      if (key(line[0], line[1]) === key(a, b)) found.add(line)
    while (open.length) {
      const p = open.pop()!
      for (const line of s.track) {
        if (line[0] !== p && line[1] !== p) continue
        found.add(line)
        for (const q of [line[0], line[1]])
          if (water(q) && !seen.has(q)) {
            seen.add(q)
            open.push(q)
          }
      }
    }
    return [...found]
  }
  // Every bridge, or those that touch one tile.
  function bridges(s: State, p?: number) {
    const seen = new Set<ReturnType<typeof key>>()
    return s.track.flatMap(([a, b]) => {
      if (!isBridge(a, b) || seen.has(key(a, b))) return []
      const lines = crossing(s, a, b)
      for (const [u, v] of lines) seen.add(key(u, v))
      return p === undefined || lines.some(([u, v]) => u === p || v === p)
        ? [lines]
        : []
    })
  }
  const washed = (s: State, a: number, b: number) =>
    !!s.washout?.some(([u, v]) => key(u, v) === key(a, b))
  // Replacing a bridge costs the full price of the new one.
  function upgradeQuote(s: State, a: number, b: number, kind: BridgeKind) {
    const type = bridgeType(kind)
    const lines = crossing(s, a, b)
    const price = lines.reduce(
      (n, [, , , double]) =>
        n +
        Math.round(
          type.price * pace(s.climate) * (double ? 1 + doublingRate : 1),
        ),
      0,
    )
    const error = washed(s, a, b)
      ? 'Wait until the bridge is rebuilt.'
      : !lines.some(([, , , , now]) => now && bridgeType(now as BridgeKind).risk > type.risk)
        ? 'Choose a better bridge.'
        : type.year > year(s)
          ? 'Not for sale yet.'
          : s.receivership
            ? 'Repay every bond before building bridges.'
            : price > s.cash
              ? 'Insufficient funds.'
              : ''
    return { price, error }
  }
  function upgradeBridge(s: State, a: number, b: number, kind: BridgeKind) {
    const { price, error } = upgradeQuote(s, a, b, kind)
    if (error) return false
    const lines = new Set(crossing(s, a, b).map(([u, v]) => key(u, v)))
    s.track = s.track.map(([u, v, owner, double, bridge]): Track => [
      u,
      v,
      owner,
      double,
      lines.has(key(u, v)) ? kind : bridge,
    ])
    post(s, 'construction', -price)
    return true
  }
  // Station areas may not share a tile.
  function crowded(
    s: State,
    stations: number[],
    town: number,
    p: number,
    reach: number,
  ) {
    return stations.some(
      (q, i) => i !== town && q >= 0 && gap(p, q) <= reach + (s.reach[i] || 1),
    )
  }
  // The tunnel segments, and the squares inside a tunnel. Its two mouths are
  // open to other track, and no two tunnels share one.
  const bored = new WeakMap<
    object,
    { length: number; lines: Set<ReturnType<typeof key>>; inside: Set<number> }
  >()
  function tunnels(s: { track: Track[] }) {
    let known = bored.get(s.track)
    if (known?.length !== s.track.length) {
      const lines = s.track.filter((line) => line[4] === 'tunnel')
      const ends = lines.flatMap(([a, b]) => [a, b])
      known = {
        length: s.track.length,
        lines: new Set(lines.map(([a, b]) => key(a, b))),
        inside: new Set(ends.filter((p, i) => ends.indexOf(p) !== i)),
      }
      bored.set(s.track, known)
    }
    return known
  }
  const isTunnel = (s: State, a: number, b: number) =>
    tunnels(s).lines.has(key(a, b))
  const inTunnel = (s: State, p: number) => tunnels(s).inside.has(p)
  // Where a tunnel can replace part of a line. As in the original it runs
  // straight and level, so it comes out where the ground is no higher than
  // where it went in, starting from the lower or the higher side. It passes
  // under open land only.
  function bores(s: State, squares: number[]) {
    const used = new Set(s.track.flatMap(([a, b]) => [a, b]))
    const mouths = new Set(
      s.track.flatMap(([a, b, , , works]) => (works === 'tunnel' ? [a, b] : [])),
    )
    const found: number[][] = []
    for (let i = 0; i < squares.length - 2; i++) {
      const start = squares[i]
      if (mouths.has(start) || water(start)) continue
      const step = squares[i + 1] - start
      let best = 0
      let top = Infinity
      for (let n = 1; n <= longestTunnel && i + n < squares.length; n++) {
        const p = squares[i + n]
        if (p - squares[i + n - 1] !== step || isBridge(squares[i + n - 1], p))
          break
        // `top` is the lowest square passed under so far.
        const mouth = Math.max(heights[start], heights[p])
        if (n > 1 && top > mouth && !mouths.has(p)) {
          const peak = Math.max(
            ...squares.slice(i + 1, i + n).map((q) => heights[q]),
          )
          if (peak >= mouth + tunnelDepth) best = n
        }
        if (used.has(p) || squares.indexOf(p) !== squares.lastIndexOf(p)) break
        top = Math.min(top, heights[p])
      }
      if (!best) continue
      found.push(squares.slice(i, i + best + 1))
      i += best
    }
    return found
  }
  // What a line through these squares costs. Distant squares are joined by a
  // digital straight line. Shared edges are paid for once.
  function measure(
    s: State,
    points: number[],
    bridge: BridgeKind,
    tunnel = false,
  ) {
    const squares = points.slice(0, 1)
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i],
        dx = x(b) - x(a),
        dy = y(b) - y(a)
      const steps = Math.max(Math.abs(dx), Math.abs(dy))
      for (let j = 1; j <= steps; j++)
        squares.push(
          cell(
            Math.round(x(a) + (dx * j) / steps),
            Math.round(y(a) + (dy * j) / steps),
          ),
        )
    }
    const tunnels = tunnel ? bores(s, squares) : []
    const under = new Set(
      tunnels.flatMap((bore) => bore.slice(1).map((p, i) => key(bore[i], p))),
    )
    const known = new Set(s.track.map(([a, b]) => key(a, b)))
    const edges: Edge[] = []
    let cost = 0,
      bridges = 0,
      grades = 0,
      steepest = 0
    for (let i = 1; i < squares.length; i++) {
      const [u, v] = [squares[i - 1], squares[i]]
      if (known.has(key(u, v))) continue
      known.add(key(u, v))
      edges.push([u, v])
      const bore = under.has(key(u, v))
      cost += priceOfTrack(s, u, v, bore ? 'tunnel' : bridge)
      if (bore) continue
      steepest = Math.max(steepest, Math.abs(grade(u, v)))
      if (isBridge(u, v)) bridges++
      if (hills(u) || hills(v)) grades++
    }
    return { edges, cost, bridges, grades, steepest, tunnels }
  }
  // Rules for the track itself, wherever it runs.
  function trackError(
    s: State,
    points: number[],
    { edges, bridges }: ReturnType<typeof measure>,
    bridge: BridgeKind,
  ) {
    if (s.receivership && edges.length)
      return 'Repay every bond before laying more track.'
    const foreign = trespass(rivalLines(s))
    const ends = [points[0], points.at(-1)!].filter((p) =>
      s.rivals.some(({ stations }) => stations.includes(p)),
    )
    if (edges.some((edge) => edge.some(sea)))
      return 'Track cannot cross open water.'
    if (edges.some(([u, v]) => foreign(u, v, ends)))
      return "You cannot cross a rival's track."
    if (edges.some((edge) => edge.some((p) => inTunnel(s, p))))
      return 'Track cannot cross or join a tunnel.'
    return bridges && bridgeType(bridge).year > year(s)
      ? 'That bridge is not for sale yet.'
      : ''
  }
  // Leaves a new railway enough for its first engine and any depots still
  // needed to run it.
  function budgetError(s: State, cost: number, depots = 0) {
    if (cost > s.cash) return 'Insufficient funds.'
    const first =
      Math.min(...catalog(year(s)).map((e) => e.price)) + depots * depot
    if (s.trains.length || cost + first <= s.cash) return ''
    return (
      'Reserve $' +
      first.toLocaleString('en-US') +
      (depots ? ' for stations and your first engine.' : ' for your first engine.')
    )
  }
  const stationCount = (s: State) => s.stations.filter((p) => p >= 0).length
  // Track can run anywhere on land, with or without stations.
  function trackQuote(
    s: State,
    points: number[],
    bridge: BridgeKind = 'trestle',
    tunnel = false,
  ) {
    if (!points.every(valid))
      return { ...measure(s, [], bridge), error: 'Off the map.' }
    const line = measure(s, points, bridge, tunnel)
    const error =
      points.length < 2
        ? 'Lay at least one piece of track.'
        : [points[0], points.at(-1)!].some(water)
          ? 'Start and finish on land.'
          : trackError(s, points, line, bridge) ||
            (!line.cost
              ? 'There is already track here.'
              : budgetError(s, line.cost, Math.max(0, 2 - stationCount(s))))
    return { ...line, error }
  }
  function addTrack(
    s: State,
    { edges, tunnels }: ReturnType<typeof measure>,
    bridge: BridgeKind,
  ) {
    const under = new Set(
      tunnels.flatMap((bore) => bore.slice(1).map((p, i) => key(bore[i], p))),
    )
    s.queues = []
    s.track.push(
      ...edges.map(([a, b]): Track => [
        a,
        b,
        player,
        false,
        under.has(key(a, b)) ? 'tunnel' : isBridge(a, b) ? bridge : null,
      ]),
    )
    for (const t of s.trains) settle(s, t)
  }
  function layTrack(
    s: State,
    points: number[],
    bridge: BridgeKind = 'trestle',
    tunnel = false,
  ) {
    const q = trackQuote(s, points, bridge, tunnel)
    if (q.error) return false
    addTrack(s, q, bridge)
    post(s, 'construction', -q.cost)
    return true
  }
  // A station of any size goes anywhere on the player's track. It takes the name
  // of the place it stands beside, or else of the nearest town or place in its
  // area. One in open country gets a name of its own, after the others.
  function slotFor(s: State, p: number, reach: number) {
    if (settled(s, near(p))) return near(p)
    const [town] = settledWithin(s, p, reach)
    if (town !== undefined) return town
    const [place] = towns
      .flatMap((t, i) => (settled(s, i) && gap(p, t.p) <= reach ? [i] : []))
      .sort((a, b) => distance(p, towns[a].p) - distance(p, towns[b].p))
    if (place !== undefined) return place
    // A name can be used again once its station is gone.
    const free = s.stations.findIndex((q, i) => !towns[i] && q < 0)
    return free < 0 ? s.stations.length : free
  }
  const endings = ['Junction', 'Siding', 'Crossing', 'Halt', 'Yard']
  function countryName(s: State, p: number) {
    const names = endings.map((ending) => nearest(s, p) + ' ' + ending)
    const used = new Set(s.outposts.filter((_, i) => s.stations[towns.length + i] >= 0))
    for (let n = 2; ; n++) {
      const name = names.find((name) => !used.has(name))
      if (name) return name
      names.push(nearest(s, p) + ' Junction ' + n)
    }
  }
  // A rival's station in a town that this area would take in.
  const rivalIn = (s: State, p: number, reach: number) =>
    townsWithin(p, reach)
      .map((town) => ({ town, rival: rivalAt(s, town) }))
      .find(({ town, rival }) => rival && rival.stations[town] !== p)
  function stationQuote(s: State, p: number, reach: number) {
    const cost = stationSize(reach)?.price ?? 0
    const onMap = valid(p) && !!cost
    const town = onMap ? slotFor(s, p, reach) : -1
    const foreign = onMap ? rivalIn(s, p, reach) : undefined
    const error = !cost
      ? 'Choose a size.'
      : !onMap ||
          water(p) ||
          !s.track.some(([a, b]) => a === p || b === p)
        ? 'Stations go on your own track.'
        : inTunnel(s, p)
          ? 'No stations in tunnels.'
        : s.stations[town] >= 0
          ? nameOf(s, town) + ' already has a station.'
          : foreign
            ? 'Use the ' +
              foreign.rival!.name +
              ' station in ' +
              towns[foreign.town].name +
              '.'
            : crowded(s, s.stations, town, p, reach)
              ? 'Too close to another station.'
              : stationCount(s) >= maxStations
                ? 'A railroad can have ' + maxStations + ' stations at most.'
                : budgetError(s, cost, stationCount(s) ? 0 : 1)
    return {
      town,
      name: !onMap ? '' : (towns[town]?.name ?? countryName(s, p)),
      // The towns it would serve, and their people.
      serves: onMap ? settledWithin(s, p, reach) : [],
      people: onMap
        ? townsWithin(p, reach).reduce((sum, i) => sum + s.people[i], 0)
        : 0,
      cost,
      error,
    }
  }
  // Room for one more station in every list.
  function addSlot(s: State) {
    s.outposts.push('')
    s.stations.push(-1)
    s.stationOwners.push(null)
    s.opened.push(null)
    s.reach.push(0)
    s.engineShops.push(false)
    s.shops.push(false)
    s.served.push(false)
    s.wars.push(null)
    s.markets.push(...makeMarkets([nowhere]))
    for (const row of s.passengers.waiting) row.push(0)
    s.passengers.waiting.push(s.stations.map(() => 0))
    s.priority?.stocked.push(false)
  }
  // Nobody waits for a town's own station once another one serves the town.
  function clearQueues(s: State) {
    s.stations.forEach((p, i) => {
      if (!taken(s, i) && (towns[i] || p >= 0)) return
      s.passengers.waiting[i].fill(0)
      for (const row of s.passengers.waiting) row[i] = 0
    })
  }
  function openStation(s: State, i: number, p: number, reach: number) {
    if (!towns[i]) {
      const name = countryName(s, p)
      if (i === s.stations.length) addSlot(s)
      s.outposts[i - towns.length] = name
    }
    if (s.stations.every((p) => p < 0)) s.engineShops[i] = true
    const before = areaOf(s, i)
    s.stations[i] = p
    s.reach[i] = reach
    s.stationOwners[i] = player
    s.opened[i] = months(s.calendar, s.time)
    startWar(s, i)
    openMarkets(s, i, before)
    clearQueues(s)
    // It takes over from a tower on its tile.
    s.towers = s.towers.filter((tower) => tower !== p)
  }
  // Content stockholders bring a newly served town's leaders to invest.
  function inviteTown(s: State, town: number) {
    if (isTown(s, town) && s.holders.anger <= 0 && !s.receivership)
      s.offer = { town, price: s.shares.price }
  }
  function placeStation(s: State, p: number, reach: number) {
    const { town, cost, error } = stationQuote(s, p, reach)
    if (error) return false
    const expanding = stationCount(s) > 0
    openStation(s, town, p, reach)
    s.queues = []
    for (const t of s.trains) settle(s, t)
    post(s, 'construction', -cost)
    if (expanding) inviteTown(s, town)
    return true
  }
  // A line with a depot at each end, quoted and built in one step. The scripts
  // and tests use it. The interface lays track and places stations separately.
  function survey(s: State, points: number[], bridge: BridgeKind = 'trestle') {
    const stops: Edge[] = []
    if (!points.every(valid))
      return {
        ...measure(s, [], bridge),
        stops,
        error: 'Off the map.',
      }
    let error = ''
    for (const p of [points[0], points.at(-1)!]) {
      if (p === undefined) continue
      const town = near(p)
      if (!settled(s, town) || water(p)) {
        error = 'Finish on land beside a town, farm, camp or mine.'
        continue
      }
      if (s.stations[town] >= 0 && s.stations[town] !== p)
        error = 'Use the existing station for ' + towns[town].name + '.'
      const rival = rivalAt(s, town)
      if (rival && rival.stations[town] !== p)
        error =
          'Use the ' + rival.name + ' station in ' + towns[town].name + '.'
      if (s.stations[town] < 0 && !stops.some(([i]) => i === town))
        stops.push([town, p])
    }
    if (points.length < 2 || near(points[0]) === near(points.at(-1)!))
      error = 'Choose two different places.'
    const line = measure(s, points, bridge)
    const cost = line.cost + stops.length * depot
    if (!error) error = trackError(s, points, line, bridge)
    const planned = [...s.stations]
    for (const [i, p] of stops) planned[i] = p
    if (!error && stops.some(([i, p]) => crowded(s, planned, i, p, 1)))
      error = 'Too close to another station.'
    if (!error && !cost)
      error = 'Track already built. Open Trains to start service.'
    if (!error) error = budgetError(s, cost)
    return { ...line, stops, cost, error }
  }
  function build(s: State, points: number[], bridge: BridgeKind = 'trestle') {
    const q = survey(s, points, bridge)
    if (q.error) return false
    const expanding = stationCount(s) > 0
    for (const [i, p] of q.stops) openStation(s, i, p, 1)
    addTrack(s, q, bridge)
    post(s, 'construction', -q.cost)
    const joined = q.stops.filter(([i]) => isTown(s, i)).at(-1)
    if (expanding && joined) inviteTown(s, joined[0])
    return true
  }
  function startWar(s: State, town: number, second = Math.floor(s.time)) {
    const rival = rivalAt(s, town)
    if (!rival || !(s.stations[town] >= 0)) return
    s.wars[town] = { rival: rival.id, periods: 0, service: [0, 0] }
    report(
      s,
      'Rate war with ' + rival.name + ' in ' + towns[town].name + '.',
      second,
    )
  }
  function report(s: State, text: string, second = Math.floor(s.time)) {
    // Several towns can vote in the same second.
    if (s.news?.second === second) {
      s.news = { second, text: s.news.text + ' ' + text }
      return
    }
    if (s.news) s.papers = [s.news, ...s.papers].slice(0, maxPapers)
    s.news = { second, text }
  }
  // What deliveries to a town pay, against the normal rate. A rate war halves
  // it. New stations, and stations won in a war, pay double.
  const premium = (s: State, town: number, second = s.time) =>
    s.wars[town] ? 0.5 : doubled(s, town, second) ? 2 : 1
  // Deliveries to a new station earn double until the fiscal period ends.
  const doubled = (s: State, town: number, second = s.time) =>
    s.opened[town] !== null &&
    period(s.opened[town]!) === period(months(s.calendar, second))
  // The last month of the current fiscal period.
  function periodEnd(s: State) {
    const now = months(s.calendar, s.time)
    const last = (period(now) + 1) * periodMonths - 1
    return { year: s.calendar.year + Math.floor(last / 12), month: last % 12 }
  }
  function buildShop(s: State, town: number) {
    if (
      !(s.stations[town] >= 0) ||
      s.shops[town] ||
      s.engineShops[town] ||
      s.wars[town] !== null ||
      s.cash < shopPrice
    )
      return false
    s.shops[town] = true
    post(s, 'construction', -shopPrice)
    return true
  }
  // Cargo that a new or larger station reaches for the first time.
  function openMarkets(s: State, i: number, before: Catchment) {
    const area = areaOf(s, i)
    const m = s.markets[i]
    const [initial] = makeMarkets([area])
    for (const c of area.outputs)
      if (!before.outputs.includes(c)) m.stock[c] = initial.stock[c]
    for (const c of area.buys)
      if (!before.buys.includes(c)) m.orders[c] = initial.orders[c]
  }
  function enlargeError(s: State, town: number) {
    const size = stationSize(s.reach[town] + 1)
    if (!(s.stations[town] >= 0) || !size) return 'No larger station.'
    if (crowded(s, s.stations, town, s.stations[town], s.reach[town] + 1))
      return 'Its area would overlap another station.'
    if (rivalIn(s, s.stations[town], s.reach[town] + 1))
      return 'Its area would take in a rival’s station.'
    return size.price > s.cash ? 'Insufficient funds.' : ''
  }
  // The larger station replaces the old one at its full price.
  function enlarge(s: State, town: number) {
    if (enlargeError(s, town)) return false
    const before = areaOf(s, town)
    s.reach[town]++
    post(s, 'construction', -stationSize(s.reach[town]).price)
    openMarkets(s, town, before)
    clearQueues(s)
    return true
  }
  function buildEngineShop(s: State, town: number) {
    if (
      !(s.stations[town] >= 0) ||
      s.engineShops[town] ||
      s.wars[town] !== null ||
      s.cash < engineShopPrice
    )
      return false
    s.engineShops[town] = true
    post(s, 'construction', -engineShopPrice)
    return true
  }
  // Labels each town with its connected network, or -1 without a station.
  function networks(s: { stations: number[]; track: Track[] }) {
    const links = new Map<number, number[]>()
    for (const [a, b] of s.track) {
      links.set(a, [...(links.get(a) ?? []), b])
      links.set(b, [...(links.get(b) ?? []), a])
    }
    const label = new Map<number, number>()
    s.stations.forEach((station, i) => {
      if (station < 0 || label.has(station)) return
      label.set(station, i)
      const open = [station]
      while (open.length)
        for (const p of links.get(open.pop()!) ?? [])
          if (!label.has(p)) {
            label.set(p, i)
            open.push(p)
          }
    })
    return s.stations.map((station) => label.get(station) ?? -1)
  }
  // Shortest physical distance through shared track and junctions.
  function pathBetween(s: State, a: number, b: number) {
    return route(s, s.stations[a], s.stations[b])
  }
  // Trains ask for the same routes again and again. The answers hold until
  // more track is laid or a flood takes a bridge.
  const routes = new WeakMap<
    object,
    {
      length: number
      washout: Edge[] | null
      paths: Map<number, number[]>
      // The whole railway, and what a flood has left of it.
      whole: Graph
      open: Graph
    }
  >()
  function route(s: State, start: number, end: number) {
    let known = routes.get(s.track)
    if (known?.length !== s.track.length || known.washout !== s.washout) {
      known = {
        length: s.track.length,
        washout: s.washout,
        paths: new Map(),
        whole: graph(s.track),
        open: graph(s.track.filter(([a, b]) => !washed(s, a, b))),
      }
      routes.set(s.track, known)
    }
    const id = start * cols * rows + end
    let path = known.paths.get(id)
    if (!path) {
      // Around a washed out bridge if possible. Otherwise trains wait for it.
      path = search(known.open, start, end)
      if (!path.length && s.washout) path = search(known.whole, start, end)
      known.paths.set(id, path)
    }
    return [...path]
  }
  // The shortest timber run on the map, which suits a first railway, and where
  // the goods can go after that. Null once no mill can be fed.
  function opening(s: State) {
    const at = (site: Site) => (settled(s, near(site.p)) ? near(site.p) : -1)
    const type = (site: Site) => industryType(site.kind)
    const runs = s.sites.flatMap((mill) => {
      const { input } = type(mill)
      if (!input || at(mill) < 0) return []
      return s.sites
        .filter((from) => {
          const { input: needs, output } = type(from)
          return !needs && output === input && at(from) >= 0
        })
        .map((from) => ({ from, mill, length: distance(from.p, mill.p) }))
    })
    if (!runs.length) return null
    const { from, mill, length } = runs.reduce((a, b) =>
      b.length < a.length ? b : a,
    )
    const product = type(mill).output
    const buyers = s.sites
      .filter((site) => type(site).input === product && at(site) >= 0)
      .sort((a, b) => distance(a.p, mill.p) - distance(b.p, mill.p))
    return {
      from: at(from),
      to: at(mill),
      cargo: type(from).output,
      length,
      product,
      next: buyers.length
        ? { town: at(buyers[0]), makes: type(buyers[0]).output }
        : null,
    }
  }
  // Deals the towns' industries out afresh. Farms, camps and mines away from
  // the towns stay, since they are named for what they make.
  function shuffleIndustries(s: State) {
    const count = scenario.sites.length
    const settled = s.sites
    if (terrain) {
      for (let attempt = 0; attempt < 300; attempt++) {
        const { sites, seed } = deal(s.seed)
        s.seed = seed
        s.sites = sites
        if (fairStart(s)) {
          s.markets = makeMarkets(areasOf(s))
          return
        }
      }
      s.sites = settled
      return
    }
    for (let attempt = 0; attempt < 500; attempt++) {
      const kinds = settled.slice(0, count).map(({ kind }) => kind)
      for (let i = count - 1; i > 0; i--) {
        const j = Math.floor(random(s) * (i + 1))
        ;[kinds[i], kinds[j]] = [kinds[j], kinds[i]]
      }
      s.sites = settled.map((site, i) => ({
        ...site,
        kind: kinds[i] ?? site.kind,
      }))
      if (fairStart(s)) {
        s.markets = makeMarkets(areasOf(s))
        return
      }
    }
    s.sites = settled
  }
  // Works stand in a town and apart from what feeds them, so goods have to
  // travel. The first timber run is short and leaves money for an engine.
  function fairStart(s: State) {
    const first = opening(s)
    return (
      !!first?.next &&
      first.length <= firstRun &&
      !survey(s, [towns[first.from].p, towns[first.to].p]).error &&
      s.sites.every(({ p, kind }) => {
        const { input } = industryType(kind)
        return (
          !input ||
          (near(p) >= 0 &&
            s.sites.every(
              (other) =>
                industryType(other.kind).output !== input ||
                gap(p, other.p) > worksGap / 2,
            ))
        )
      })
    )
  }
  // The percentage climb from one tile to the next, or below zero going down.
  // Bridges are level.
  const grade = (u: number, v: number) =>
    isBridge(u, v) ? 0 : (heights[v] - heights[u]) / distance(u, v)
  // The time a segment takes, measured in tiles of level track. A tunnel is
  // level.
  const effort = (u: number, v: number, tunnel: boolean) =>
    distance(u, v) * (tunnel ? 1 : climb(grade(u, v)))
  // Where track leads from each square, and the time that takes.
  type Graph = Map<number, [to: number, time: number][]>
  function graph(track: Track[]) {
    const links: Graph = new Map()
    const link = (from: number, to: number, tunnel: boolean) => {
      if (!links.has(from)) links.set(from, [])
      links.get(from)!.push([to, effort(from, to, tunnel)])
    }
    for (const [u, v, , , works] of track) {
      link(u, v, works === 'tunnel')
      link(v, u, works === 'tunnel')
    }
    return links
  }
  // The quickest way, which can go around a hill.
  function search(links: Graph, start: number, end: number): number[] {
    if (!valid(start) || !valid(end) || start === end) return []
    const dist = new Map([[start, 0]]),
      prev = new Map<number, number>(),
      open = new Set([start])
    while (open.size) {
      const p = [...open].reduce((i, j) =>
        dist.get(i)! < dist.get(j)! ? i : j,
      )
      if (p === end) {
        const path = [p]
        while (path[0] !== start) path.unshift(prev.get(path[0])!)
        return path
      }
      open.delete(p)
      for (const [n, time] of links.get(p) ?? []) {
        const d = dist.get(p)! + time
        if (d < (dist.get(n) ?? Infinity)) {
          dist.set(n, d)
          prev.set(n, p)
          open.add(n)
        }
      }
    }
    return []
  }

  const pathLength = (path: number[]) =>
    path.slice(1).reduce((sum, p, i) => sum + distance(path[i], p), 0)
  const pathEffort = (s: State, path: number[]) =>
    path
      .slice(1)
      .reduce((sum, p, i) => sum + effort(path[i], p, isTunnel(s, path[i], p)), 0)
  // How far along the path a train is when this part of its time is gone.
  function covered(s: State, path: number[], part: number) {
    if (part >= 1) return pathLength(path)
    let left = part * pathEffort(s, path)
    let along = 0
    for (let i = 1; i < path.length; i++) {
      const cost = effort(
        path[i - 1],
        path[i],
        isTunnel(s, path[i - 1], path[i]),
      )
      const far = distance(path[i - 1], path[i])
      if (left < cost) return along + (far * left) / cost
      left -= cost
      along += far
    }
    return along
  }
  const tripTime = (s: State, path: number[], model: Engine, cars: number) =>
    travelSeconds(pathEffort(s, path), model, cars)
  const signal = (s: State, p: number) =>
    s.stations.includes(p) || s.towers.includes(p)
  // Every train asks for the blocks every second. They hold until track or
  // signals change.
  const maps = new WeakMap<
    object,
    { id: string; blocks: ReturnType<typeof blocksOf> }
  >()
  function blocks(s: State) {
    const id = [s.track.length, ...s.stations, ...s.towers].join()
    let known = maps.get(s.track)
    if (known?.id !== id) {
      known = { id, blocks: blocksOf(s.track, (p) => signal(s, p)) }
      maps.set(s.track, known)
    }
    return known.blocks
  }
  // The signals along a leg and the second at which the train reaches each.
  function marks(s: State, { path, duration }: Train) {
    const total = pathEffort(s, path)
    let along = 0
    return path.flatMap((p, i) => {
      if (i) along += effort(path[i - 1], p, isTunnel(s, path[i - 1], p))
      if (i === path.length - 1) return [{ p, time: duration }]
      if (i && !signal(s, p)) return []
      return [
        {
          p,
          time: Math.min(duration - 1, Math.floor((along / total) * duration)),
        },
      ]
    })
  }
  // The stretch between two signals that a train is on, or waits to enter.
  function segment(s: State, t: Train) {
    const all = marks(s, t)
    const i = all.findIndex(({ p }) => p === t.last)
    return { from: all[i], to: all[i + 1] }
  }
  // Puts a running train past every signal behind it, after signals are added.
  function settle(s: State, t: Train) {
    if (!t.moving || t.held !== null) return
    t.last = marks(s, t)
      .filter(({ time }) => time <= t.elapsed)
      .at(-1)!.p
  }
  const blockAhead = (s: State, t: Train) =>
    blocks(s).at(t.last, t.path[t.path.indexOf(t.last) + 1])
  // Trains running in a block. Those waiting at its signals are clear of it.
  const occupants = (s: State, block?: Block) =>
    s.trains.filter(
      (t) => t.moving && t.held === null && blockAhead(s, t) === block,
    )
  // Single track takes one train per block. Double track throughout takes two.
  function clear(s: State, block?: Block) {
    // Nothing is sent toward a washed out bridge.
    if (s.washout && block?.edges.some(([a, b]) => washed(s, a, b)))
      return false
    return !s.dispatcher || occupants(s, block).length < (block?.double ? 2 : 1)
  }
  // Lets waiting trains into free blocks.
  function signalTrains(s: State, second: number) {
    for (const t of s.trains.filter((t) => t.held !== null).sort(rightOfWay))
      while (t.held !== null && !t.paused) {
        const next = t.path[t.path.indexOf(t.last) + 1]
        const order = s.dispatcher ? orderAt(s, t.last, next) : undefined
        if (order === 'hold') break
        if (!order && !clear(s, blockAhead(s, t))) break
        if (order) s.overrides = without(s, t.last, next)
        t.forced = order === 'proceed'
        t.held = null
        const { from, to } = segment(s, t)
        if (to.time > from.time) break
        t.last = to.p
        t.held = second
        t.forced = false
      }
  }
  // Counts the trains kept waiting by others. A pause, a Hold signal and a
  // washed out bridge are not the traffic's fault.
  function countWaits(s: State) {
    for (const t of s.trains) {
      if (t.held === null || t.paused) continue
      const p = t.last
      const q = t.path[t.path.indexOf(p) + 1]
      const block = blockAhead(s, t)
      if (orderAt(s, p, q) === 'hold') continue
      if (block?.edges.some(([a, b]) => washed(s, a, b))) continue
      t.waits[0]++
      const queue = s.queues.find(([a, b]) => a === p && b === q)
      if (queue) queue[2]++
      else s.queues.push([p, q, 1, 0])
    }
  }
  // The signal that delays trains most, if any is jammed.
  function jam(s: State) {
    const year = 12 * s.calendar.secondsPerMonth
    const [worst] = s.queues
      .map(([p, q, now, before]) => ({ p, q, waited: Math.max(now, before) }))
      .sort((a, b) => b.waited - a.waited)
    if (!s.dispatcher || !worst || worst.waited < jamShare * year) return null
    const block = blocks(s).at(worst.p, worst.q)
    return block ? { ...worst, years: worst.waited / year, block } : null
  }
  // The signal at p for trains that leave it toward its neighbor q.
  const orderAt = (s: State, p: number, q: number) =>
    s.overrides.find(([a, b]) => a === p && b === q)?.[2]
  const without = (s: State, p: number, q: number) =>
    s.overrides.filter(([a, b]) => a !== p || b !== q)
  function setSignal(s: State, p: number, q: number, order: Order | null) {
    if (!signal(s, p) || !s.track.some(([a, b]) => key(a, b) === key(p, q)))
      return false
    s.overrides = without(s, p, q)
    if (order) s.overrides.push([p, q, order])
    signalTrains(s, Math.floor(s.time))
    return true
  }
  function towerError(s: State, p: number) {
    if (signal(s, p)) return 'This square already has signals.'
    const ends = s.track
      .filter(([a, b]) => a === p || b === p)
      .map(([a, b]) => (a === p ? b : a))
    if (!ends.length) return 'Build signal towers on track.'
    // The original asks for straight track. Our surveyed lines bend by
    // themselves, so gentle bends are allowed. Switches and sharp turns are not.
    const [u, v] = ends.map((q) => [x(q) - x(p), y(q) - y(p)])
    if (ends.length !== 2 || u[0] * v[0] + u[1] * v[1] >= 0)
      return 'No towers on switches or sharp turns.'
    if (ends.some((q) => isBridge(p, q))) return 'No towers on bridges.'
    if (inTunnel(s, p)) return 'No towers in tunnels.'
    return towerPrice > s.cash ? 'Insufficient funds.' : ''
  }
  function buildTower(s: State, p: number) {
    if (towerError(s, p)) return false
    s.towers.push(p)
    s.queues = []
    post(s, 'construction', -towerPrice)
    for (const t of s.trains) settle(s, t)
    return true
  }
  const doublingCost = (s: State, block: Block) =>
    Math.round(
      block.edges
        .filter(([, , , double]) => !double)
        .reduce(
          (sum, [a, b, , , bridge]) => sum + priceOfTrack(s, a, b, bridge),
          0,
        ) * doublingRate,
    )
  // The stretches of track that touch a tile. Each runs on until the next
  // signal, switch or end of the line.
  function stretches(s: State, p: number) {
    const ends = new Map<number, Track[]>()
    for (const line of s.track)
      for (const q of [line[0], line[1]])
        ends.set(q, [...(ends.get(q) ?? []), line])
    const seen = new Set<Track>()
    return (ends.get(p) ?? []).flatMap((first) => {
      if (seen.has(first)) return []
      const lines: Track[] = []
      const open = [first]
      seen.add(first)
      while (open.length) {
        const line = open.pop()!
        lines.push(line)
        for (const q of [line[0], line[1]]) {
          const met = ends.get(q)!
          if (signal(s, q) || met.length !== 2) continue
          for (const next of met)
            if (!seen.has(next)) {
              seen.add(next)
              open.push(next)
            }
        }
      }
      return [lines]
    })
  }
  // The land is sold. What was built on it is not.
  function removalQuote(s: State, p: number, q: number) {
    const lines = stretches(s, p).find((lines) =>
      lines.some(([a, b]) => key(a, b) === key(p, q)),
    )
    if (!lines) return { lines: [], price: 0, error: 'There is no track here.' }
    const gone = new Set(lines.map(([a, b]) => key(a, b)))
    const price = lines.reduce(
      (sum, [a, b]) =>
        sum + Math.round(plainCost(a, b) * landShare * pace(s.climate)),
      0,
    )
    const rest = {
      ...s,
      track: s.track.filter(([a, b]) => !gone.has(key(a, b))),
    }
    let error = lines.some(([a, b]) => washed(s, a, b))
      ? 'Wait until the bridge is rebuilt.'
      : ''
    for (const t of s.trains) {
      if (error) break
      const { town } = t.stops[(t.at + 1) % t.stops.length]
      if (t.moving && crosses(t.path, gone))
        error = `Train ${t.id} is on its way over this track.`
      else if (
        routeError(rest, t.stops) ||
        (t.path.at(-1) !== s.stations[town] &&
          here(t) !== s.stations[town] &&
          !route(rest, t.moving ? t.path.at(-1)! : here(t), s.stations[town])
            .length)
      )
        error = `Train ${t.id} needs this track. Change its route or retire it first.`
    }
    return { lines, price, error }
  }
  const crosses = (path: number[], gone: Set<ReturnType<typeof key>>) =>
    path.slice(1).some((p, i) => gone.has(key(path[i], p)))
  function removeTrack(s: State, p: number, q: number) {
    const { lines, price, error } = removalQuote(s, p, q)
    if (error) return false
    const gone = new Set(lines.map(([a, b]) => key(a, b)))
    s.queues = []
    s.track = s.track.filter(([a, b]) => !gone.has(key(a, b)))
    s.towers = s.towers.filter((tower) =>
      s.track.some(([a, b]) => a === tower || b === tower),
    )
    s.overrides = s.overrides.filter(
      ([a, b]) => signal(s, a) && !gone.has(key(a, b)),
    )
    for (const t of s.trains) {
      if (t.moving) settle(s, t)
      else if (crosses(t.path, gone)) {
        // A standing train keeps the leg that brought it here. Show it the
        // next one instead.
        const { town } = t.stops[(t.at + 1) % t.stops.length]
        t.path = route(s, here(t), s.stations[town])
        t.elapsed = 0
        t.duration = tripTime(s, t.path, engineModel(t.engine)!, t.cars.length)
      }
    }
    post(s, 'construction', price)
    return true
  }
  // Everyone's markets follow the new list. Goods already in stock stay, and
  // loads under way are still accepted.
  function setSites(s: State, sites: Site[]) {
    const before = areasOf(s)
    s.sites = sites
    s.stations.forEach((_, i) => openMarkets(s, i, before[i]))
  }
  // Open land for an industry close to a place, nearest first.
  function openLand(s: State, center: number, kind: string) {
    const taken = new Set([
      ...towns.map(({ p }) => p),
      ...s.stations,
      ...s.rivals.flatMap(({ stations }) => stations),
      ...s.sites.map(({ p }) => p),
      ...s.track.flatMap(([a, b]) => [a, b]),
    ])
    // Another works that uses the same material may be too close.
    const works = industryType(kind).input
      ? s.sites.filter((site) => site.kind === kind)
      : []
    if (center < 0) return []
    const across = 2 * siteRadius + 1
    return Array.from({ length: across * across }, (_, i) => [
      x(center) - siteRadius + (i % across),
      y(center) - siteRadius + Math.floor(i / across),
    ])
      .filter(([i, j]) => i >= 0 && j >= 0 && i < cols && j < rows)
      .map(([i, j]) => cell(i, j))
      .filter(
        (p) =>
          !water(p) &&
          !hills(p) &&
          !taken.has(p) &&
          works.every((site) => gap(p, site.p) > worksGap),
      )
      .sort((a, b) => distance(a, center) - distance(b, center) || a - b)
  }
  function investQuote(s: State, town: number, kind: string) {
    const { price = 0, input, name } = industryType(kind)
    const p = openLand(s, s.stations[town], kind)[0] ?? -1
    const error =
      !price || (input && !isTown(s, town))
        ? 'It cannot be built here.'
        : !(s.stations[town] >= 0)
          ? 'Build a station first.'
          : input && s.sites.some((site) => site.kind === kind) && p < 0
            ? `No room, or another ${name.toLowerCase()} is too close.`
            : p < 0
              ? 'There is no suitable site.'
              : price > s.cash
                ? 'Insufficient funds.'
                : ''
    return { price, p, error }
  }
  function invest(s: State, town: number, kind: string) {
    const { price, p, error } = investQuote(s, town, kind)
    if (error) return false
    post(s, 'construction', -price)
    setSites(s, [...s.sites, { p, kind, paid: price }])
    return true
  }
  const nearest = (s: State, p: number) =>
    towns
      .filter((_, i) => settled(s, i))
      .reduce((t, u) => (distance(u.p, p) < distance(t.p, p) ? u : t)).name
  // One industry opens, closes or changes. The last of its kind stays, so that
  // every product keeps a maker and a buyer. So do the farms, camps and mines
  // that a place is named after.
  function changeIndustry(s: State, second: number) {
    if (random(s) >= industryChance) return
    const pick = <T>(list: T[]): T | undefined =>
      list[Math.floor(random(s) * list.length)]
    const event = pick(['open', 'close', 'change'])
    const kind = pick(industries)!
    const label = kind.name.toLowerCase()
    if (event === 'open') {
      const town = pick(towns.filter((t, i) => !t.rural && settled(s, i)))
      const p = town && pick(openLand(s, town.p, kind.id))
      if (p === undefined) return
      setSites(s, [...s.sites, { p, kind: kind.id, paid: 0 }])
      return report(s, `New ${label} near ${nearest(s, p)}.`, second)
    }
    const old = pick(
      s.sites.filter(
        (site) =>
          !towns.some((t) => t.rural && t.p === site.p) &&
          s.sites.filter((other) => other.kind === site.kind).length > 1,
      ),
    )
    if (!old) return
    const was = industryType(old.kind).name.toLowerCase()
    const rest = s.sites.filter((site) => site !== old)
    if (event === 'close') {
      setSites(s, rest)
      return report(s, `The ${was} near ${nearest(s, old.p)} has closed.`, second)
    }
    if (
      kind.id === old.kind ||
      (kind.input &&
        rest.some(
          (site) => site.kind === kind.id && gap(site.p, old.p) <= worksGap,
        ))
    )
      return
    setSites(s, [...rest, { ...old, kind: kind.id }])
    report(
      s,
      `The ${was} near ${nearest(s, old.p)} has become a ${label}.`,
      second,
    )
  }
  // Each January the cities of a region are founded and follow their history.
  // Paid deliveries in the year speed one up and can take it further.
  function growCities(s: State, second: number) {
    const now = date(s.calendar, second).year
    towns.forEach(({ history, name }, i) => {
      if (!history) return
      const n = s.people[i]
      if (!n) {
        if (now >= history.founded) foundCity(s, i, second)
        return
      }
      const goal = historicSize(history.sizes, now - scenario.year)
      const lively = s.lively[i] ? 1 : 0
      const chance =
        n + 1 <= goal ? catchUp[lively] : lively && n < goal + lead ? boom : 0
      if (n >= largestTown || random(s) >= chance) return
      s.people[i]++
      if (s.people[i] % 5 === 0) report(s, `${name} is growing.`, second)
    })
    s.lively = s.lively.map(() => false)
  }
  // A new city brings its own industries. A station already there serves it and
  // takes its name.
  function foundCity(s: State, i: number, second: number) {
    const before = areasOf(s)
    const { p, name } = towns[i]
    s.people[i] = 1
    s.sites = dealResources([towns[i]], land, () => random(s), s.sites, [
      ...centers.filter((center) => center !== p),
      ...s.stations.filter((at) => at >= 0),
      ...s.rivals.flatMap(({ routes }) =>
        routes.flatMap(({ edges }) => edges.flat()),
      ),
      ...s.track.flatMap(([a, b]) => [a, b]),
    ])
    s.stations.forEach((_, j) => openMarkets(s, j, before[j]))
    const station = s.stations.findIndex((_, j) => inReach(s, j, p))
    if (station >= towns.length) s.outposts[station - towns.length] = name
    clearQueues(s)
    report(
      s,
      station < 0
        ? `${name} has been founded.`
        : `${name} has been founded beside your station.`,
      second,
    )
  }
  // Each January industries come and go and places grow. On a map without a
  // history, that is the town served last and any other.
  function develop(s: State, second: number) {
    const { active } = s
    s.active = null
    if (terrain) growCities(s, second)
    if (months(s.calendar, second) < settledYears * 12) return
    // A region has room for more to happen each year.
    const rounds = Math.max(1, Math.round(scenario.towns.length / 20))
    for (let round = 0; round < rounds; round++) {
      if (!terrain) growTowns(s, active, second)
      changeIndustry(s, second)
    }
  }
  function growTowns(s: State, active: number | null, second: number) {
    const chosen = Math.floor(random(s) * scenario.towns.length)
    for (const i of new Set([active ?? chosen, chosen])) {
      const n = s.people[i]
      if (!n || Math.floor(random(s) * largestTown) < n) continue
      s.people[i]++
      if (s.people[i] % 5 === 0)
        report(s, `${towns[i].name} is growing.`, second)
    }
  }
  function doublingError(s: State, block: Block) {
    if (block.edges.some(([a, b]) => washed(s, a, b)))
      return 'Wait until the bridge is rebuilt.'
    if (block.edges.some(([, , , , works]) => works === 'tunnel'))
      return 'A tunnel carries one track. A signal tower outside it divides the line.'
    if (
      block.edges.some(
        ([, , , , works]) =>
          works && works !== 'tunnel' && !bridgeType(works).double,
      )
    )
      return 'A wooden trestle carries one track. Replace the bridge first.'
    return doublingCost(s, block) > s.cash ? 'Insufficient funds.' : ''
  }
  // Lays a second track through the block that holds this segment.
  function doubleTrack(s: State, a: number, b: number) {
    const block = blocks(s).at(a, b)
    if (!block || block.double || doublingError(s, block)) return false
    if (s.receivership) return false
    post(s, 'construction', -doublingCost(s, block))
    const edges = new Set(block.edges.map(([a, b]) => key(a, b)))
    s.queues = []
    s.track = s.track.map(([a, b, owner, double, bridge]): Track => [
      a,
      b,
      owner,
      double || edges.has(key(a, b)),
      bridge,
    ])
    return true
  }
  const blocksAt = (s: State, p: number) =>
    blocks(s)
      .around(p)
      .map((block) => ({
        ...block,
        cost: doublingCost(s, block),
        error: doublingError(s, block),
        trains: occupants(s, block).map((t) => t.id),
        // Another train can enter now.
        clear: clear(s, block),
      }))
  function setDispatcher(s: State, on: boolean) {
    s.dispatcher = on
    if (!on) s.unsignalled = true
    // Trains pass through each other without signals, so none is at risk.
    if (!on) for (const t of s.trains) t.forced = false
    signalTrains(s, Math.floor(s.time))
  }
  function pause(s: State, id: number, paused: boolean) {
    const t = s.trains.find((t) => t.id === id)
    if (!t) return false
    t.paused = paused
    return true
  }
  // The next town on the route that will take this cargo, or -1. A stop back at
  // the same town does not count.
  function destination(s: State, stops: Stop[], i: number, cargo: Traffic) {
    for (let k = 1; k < stops.length; k++) {
      const { town } = stops[(i + k) % stops.length]
      if (town === stops[i].town) continue
      if (
        cargo === 'Passengers'
          ? isTown(s, town)
          : areaOf(s, town).buys.includes(cargo)
      )
        return town
    }
    return -1
  }
  const supplies = (s: State, town: number): Traffic[] => [
    ...(isTown(s, town) ? (['Passengers', 'Mail'] as const) : []),
    ...areaOf(s, town).outputs,
  ]
  // The cars leaving each stop if everything that can be is loaded. A car can
  // stay on past a stop that lists none, so this runs a lap more than there are
  // stops to settle. A train that
  // changes route starts from the next stop with the loads it has.
  function consists(
    s: State,
    stops: Stop[],
    cars: Car[] = [],
    first = 0,
    seen = (_cars: Car[]) => {},
  ) {
    const result: Car[][] = []
    for (let n = 0; n < (stops.length + 1) * stops.length; n++) {
      const i = (first + n) % stops.length
      const stop = stops[i]
      // A car without a load to pick up, or a buyer for it, runs empty.
      const emptied = cars.map((car) =>
        car.load && car.load.to >= 0 && car.load.to !== stop.town
          ? car
          : { ...car, load: null },
      )
      cars = couple(emptied, stop.cars).map((car) => ({
        ...car,
        load: car.load ?? {
          from: stop.town,
          to:
            stop.cars.length || supplies(s, stop.town).includes(car.cargo)
              ? destination(s, stops, i, car.cargo)
              : -1,
          amount: 1,
          since: 0,
        },
      }))
      seen(cars)
      result[i] = cars
    }
    return result
  }
  const longest = (s: State, stops: Stop[]) =>
    Math.max(1, ...consists(s, stops).map((cars) => cars.length))
  // What a route needs even after a supplier or buyer on it has closed.
  function routeError(s: State, stops: Stop[]) {
    if (stops.length < 2 || stops.length > maxStops)
      return 'Choose two to ' + maxStops + ' stops.'
    if (!stops.every(({ town }) => s.stations[town] >= 0))
      return 'Connect two stations first.'
    const next = (i: number) => stops[(i + 1) % stops.length].town
    if (stops.some((stop, i) => stop.town === next(i)))
      return 'Choose a different town for each stop in a row.'
    if (stops.some((stop, i) => !pathBetween(s, stop.town, next(i)).length))
      return 'Connect every stop by track first.'
    if (!stops.every((stop) => ['none', 'any', 'full'].includes(stop.wait)))
      return 'Choose when to leave each stop.'
    if (stops.every((stop) => !stop.cars.length)) return 'Add at least one car.'
    const known = (cargo: Traffic) =>
      cargo === 'Passengers' || cargoNames.includes(cargo)
    return stops.every(
      ({ cars }) => cars.length <= maxCars && cars.every(known),
    )
      ? ''
      : 'A train can pull ' + maxCars + ' cars at most.'
  }
  function planError(s: State, stops: Stop[]) {
    const error = routeError(s, stops)
    if (error) return error
    for (const [i, { town, cars }] of stops.entries())
      for (const cargo of cars) {
        if (!supplies(s, town).includes(cargo))
          return nameOf(s, town) + ' does not supply ' + cargo + '.'
        if (destination(s, stops, i, cargo) < 0)
          return 'No other stop buys ' + cargo + '.'
      }
    if (longest(s, stops) > maxCars)
      return 'A train can pull ' + maxCars + ' cars at most.'
    return ''
  }
  // One lap without delays. Tariffs apply at pickup, premiums at delivery.
  function forecast(s: State, stops: Stop[], engine: string, train?: Train) {
    const model = engineModel(engine)!
    const cars = consists(s, stops)
    const legs = stops.map((stop, i) =>
      tripTime(
        s,
        pathBetween(s, stop.town, stops[(i + 1) % stops.length].town),
        model,
        cars[i].length,
      ),
    )
    const change = train && transfer(s, train, stops)
    const start = change?.town ?? startingShop(s, stops)
    const first = change?.found ?? stops.findIndex(({ town }) => town === start)
    let departure = Math.floor(s.time)
    if (train?.moving) departure += train.duration - train.elapsed
    if (first < 0 && start >= 0)
      departure += tripTime(s, pathBetween(s, start, stops[0].town), model, 0)
    const departures: number[] = []
    for (let n = 0; n < stops.length; n++) {
      const i = (Math.max(0, first) + n) % stops.length
      departures[i] = departure
      departure += legs[i]
    }
    const loads = stops.map((stop, i) =>
      [
        ...new Set(
          stop.cars.length
            ? stop.cars
            : cars[i].flatMap(({ cargo, load }) =>
                load!.from === stop.town && load!.to >= 0 ? [cargo] : [],
              ),
        ),
      ].flatMap((cargo) => {
        const to = destination(s, stops, i, cargo)
        if (to < 0) return []
        let seconds = 0
        for (let k = i; ; k = (k + 1) % stops.length) {
          seconds += legs[k]
          if (stops[(k + 1) % stops.length].town === to) break
        }
        const multiplier = premium(s, to, departures[i] + seconds)
        const pay =
          rate(
            cargo,
            distance(spot(s, stop.town), spot(s, to)),
            seconds,
            date(s.calendar, departures[i]).year,
          ) *
          multiplier *
          revenueShare(s.level)
        return [{ cargo, to, seconds, pay, multiplier }]
      }),
    )
    return { legs, loads }
  }
  function service(s: State, stops: Stop[], engine: string) {
    const model = engineModel(engine)
    const plan = planError(s, stops)
    const price =
      (model?.price ?? 0) + (plan ? 0 : extraCar * (longest(s, stops) - 1))
    const error =
      !model || !forSale(model, year(s))
        ? 'Choose an engine that is for sale.'
        : plan ||
          (s.trains.length >= maxTrains
            ? 'A railroad can run ' + maxTrains + ' trains at most.'
            : startingShop(s, stops) < 0
              ? 'No engine shop is connected to this route.'
              : price > s.cash
                ? 'Insufficient funds.'
                : '')
    return { price, error }
  }
  // Where a new train is built: at the first stop with an engine shop, or else
  // at the shop closest to the first stop.
  function startingShop(s: State, stops: Stop[]) {
    const stop = stops.find(({ town }) => s.engineShops[town])
    if (stop) return stop.town
    let nearest = -1,
      best = Infinity
    s.engineShops.forEach((shop, i) => {
      if (!shop) return
      const path = pathBetween(s, i, stops[0].town)
      const length = path.length ? pathLength(path) : Infinity
      if (length < best) [nearest, best] = [i, length]
    })
    return nearest
  }
  function dispatch(s: State, stops: Stop[], engine: string) {
    const { error, price } = service(s, stops, engine)
    if (error) return false
    post(s, 'equipment', -price)
    const shop = startingShop(s, stops)
    const at = stops.findIndex((stop) => stop.town === shop)
    const next = stops[(at + 1) % stops.length].town
    const path = pathBetween(s, shop, next)
    const train: Train = {
      id: s.nextTrain++,
      owner: player,
      engine,
      bought: months(s.calendar, s.time),
      serviced: -1,
      priority: false,
      stops: copyStops(stops),
      at,
      moving: false,
      last: s.stations[shop],
      held: null,
      forced: false,
      paused: false,
      path,
      elapsed: 0,
      duration: tripTime(
        s,
        path,
        engineModel(engine)!,
        stops[at]?.cars.length ?? 0,
      ),
      cars: [],
      revenue: 0,
      trips: 0,
      receipts: [0, 0],
      upkeep: [0, 0],
      waits: [0, 0],
      run: [0, 0],
      loaded: [0, 0],
    }
    s.trains.push(train)
    stand(s, train, Math.floor(s.time))
    signalTrains(s, Math.floor(s.time))
    return true
  }
  // Where a waiting train is. A new one has not used its first leg yet.
  const here = (t: Train) => (t.elapsed ? t.path.at(-1)! : t.path[0])
  // Loads that can still be picked up for a buyer. Inbound materials reserve
  // warehouse space until they are converted into finished goods.
  function available(s: State, from: number, to: number, cargo: Traffic) {
    if (cargo === 'Passengers') return s.passengers.waiting[from][to]
    const buyer = s.markets[to],
      site = areaOf(s, to).sites.find((f) => f.input === cargo)
    const inTransit = s.trains
      .flatMap((t) => t.cars)
      .filter((car) => car.cargo === cargo && car.load?.to === to).length
    const room = site
      ? capacity - buyer.stock[site.output] - inTransit
      : capacity
    return Math.max(
      0,
      Math.min(s.markets[from].stock[cargo], buyer.orders[cargo], room),
    )
  }
  // One second at a station: change cars, load what there is, leave if ready.
  function stand(s: State, t: Train, second: number) {
    if (t.at >= 0) {
      const stop = t.stops[t.at]
      // A closed buyer can leave loads aboard for longer than was planned.
      t.cars = couple(t.cars, stop.cars).slice(0, maxCars)
      for (const car of t.cars) board(s, t, car, second)
      // Nor does a train wait for goods that nobody makes or buys any more.
      const hopeful = t.cars.filter(
        ({ cargo, load }) =>
          load ||
          (supplies(s, stop.town).includes(cargo) &&
            destination(s, t.stops, t.at, cargo) >= 0),
      )
      if (t.paused || !readyToLeave(t, hopeful)) return
    } else t.cars = t.cars.filter((car) => car.load)
    t.priority =
      !!s.priority &&
      s.priority.stocked[s.stations.indexOf(here(t))] &&
      carries(t.cars, s.priority)
    const town = s.stations.indexOf(here(t))
    if (s.wars[town])
      for (const { cargo, load } of t.cars)
        if (load?.from === town)
          s.wars[town].service[0] += load.amount / carSize(cargo)
    const next = t.stops[(t.at + 1) % t.stops.length].town
    t.path = route(s, here(t), s.stations[next])
    t.duration = tripTime(s, t.path, engineModel(t.engine)!, t.cars.length)
    t.elapsed = 0
    t.moving = true
    // Every departure waits for the signal, often for no time at all.
    t.last = t.path[0]
    t.held = second
  }
  function board(s: State, t: Train, car: Car, second: number) {
    const from = t.stops[t.at].town
    const { cargo, load } = car
    if (load && load.from !== from) return
    const to = load?.to ?? destination(s, t.stops, t.at, cargo)
    if (to < 0) return
    const amount = Math.min(
      carSize(cargo) - (load?.amount ?? 0),
      available(s, from, to, cargo),
    )
    if (!amount) return
    if (load) load.amount += amount
    else car.load = { from, to, amount, since: second }
    if (cargo === 'Passengers') s.passengers.waiting[from][to] -= amount
    else {
      s.markets[from].stock[cargo] -= amount
      s.markets[to].orders[cargo] -= amount
    }
  }
  // Takes a load off without delivering it. A buyer's order opens again. Goods
  // and riders are saved only if the train has not left their station.
  function unload(s: State, t: Train, car: Car) {
    if (!car.load) return
    const { from, to, amount } = car.load
    // A train held at its departure signal is still in the station.
    const place = !t.moving ? here(t) : t.held === null ? -1 : t.last
    const saved = place === s.stations[from]
    // It was counted as taken away when the train set out.
    const war = s.wars[from]
    if (saved && t.moving && war)
      war.service[0] = Math.max(0, war.service[0] - amount / carSize(car.cargo))
    if (car.cargo === 'Passengers') {
      const queue = s.passengers.waiting[from]
      if (saved) queue[to] = Math.min(queueLimit, queue[to] + amount)
    } else {
      const { orders } = s.markets[to]
      const { stock } = s.markets[from]
      orders[car.cargo] = Math.min(maxOrders, orders[car.cargo] + amount)
      if (saved)
        stock[car.cargo] = Math.min(capacity, stock[car.cargo] + amount)
    }
    car.load = null
  }
  // A new route takes effect at the next station. Loads the new route can
  // still deliver stay aboard. Longer trains pay for their extra cars.
  function rerouteCost(s: State, t: Train, stops: Stop[]) {
    return extraCar * Math.max(0, longest(s, stops) - longest(s, t.stops))
  }
  // Where a changed train stands in its new route, and the loads it keeps. A
  // train on the move still delivers at the station ahead.
  function transfer(s: State, t: Train, stops: Stop[]) {
    const town = s.stations.indexOf(t.moving ? t.path.at(-1)! : here(t))
    // The same town can be on the route twice. Take the next visit from here.
    const n = stops.length
    const current = Math.max(0, t.at + (t.moving ? 1 : 0))
    const order = stops.map((_, k) => (current + k) % n)
    const found = order.find((i) => stops[i].town === town) ?? -1
    // A waiting train keeps what it loaded here if the new route takes it to
    // the same place. The rest goes back to the station.
    const same = found >= 0 && !stops[found].cars.length
    const listed =
      t.moving || found < 0
        ? []
        : same
          ? t.cars.map(({ cargo }) => cargo)
          : [...stops[found].cars]
    const kept = new Set(
      t.cars.filter(({ cargo, load }) => {
        if (!load) return false
        if (t.moving && load.to === town) return true
        if (t.moving || load.from !== town)
          return stops.some((stop) => stop.town === load.to)
        const i = listed.indexOf(cargo)
        if (i < 0 || destination(s, stops, found, cargo) !== load.to)
          return false
        listed.splice(i, 1)
        return true
      }),
    )
    const keeps = (car: Car) => kept.has(car)
    return { town, found, keeps }
  }
  function rerouteError(s: State, t: Train, stops: Stop[]) {
    const error = planError(s, stops)
    if (error) return error
    const { town, found, keeps } = transfer(s, t, stops)
    if (found < 0 && !pathBetween(s, town, stops[0].town).length)
      return 'No track leads from this train to the first stop.'
    let most = 0
    // Empty cars come along only to a stop on the route.
    const kept = t.cars
      .map((car) => (keeps(car) ? car : { ...car, load: null }))
      .filter((car) => found >= 0 || (car.load && car.load.to !== town))
    consists(s, stops, kept, Math.max(0, found), (cars) => {
      most = Math.max(most, cars.length)
    })
    if (most > maxCars)
      return (
        'With the loads aboard, this train would pull more than ' +
        maxCars +
        ' cars.'
      )
    return rerouteCost(s, t, stops) > s.cash ? 'Insufficient funds.' : ''
  }
  function reroute(s: State, id: number, stops: Stop[]) {
    const t = s.trains.find((t) => t.id === id)
    if (!t || rerouteError(s, t, stops)) return false
    const cost = rerouteCost(s, t, stops)
    if (cost) post(s, 'equipment', -cost)
    const { found, keeps } = transfer(s, t, stops)
    for (const car of t.cars) if (!keeps(car)) unload(s, t, car)
    const n = stops.length
    t.stops = copyStops(stops)
    t.at = t.moving ? (found < 0 ? -2 : (found + n - 1) % n) : found
    return true
  }
  const age = (s: State, t: Train, month = months(s.calendar, s.time)) =>
    Math.floor((month - t.bought) / 12)
  // Whether the train has passed a maintenance shop this fiscal period.
  const serviced = (s: State, t: Train, month = months(s.calendar, s.time)) =>
    t.serviced >= 0 && period(t.serviced) === period(month)
  const yearlyUpkeep = (s: State, t: Train, month?: number) =>
    Math.round(fullUpkeep(s, t, month) * (serviced(s, t, month) ? shopRate : 1))
  const fullUpkeep = (s: State, t: Train, month?: number) =>
    upkeep.train(
      engineModel(t.engine)!.price,
      longest(s, t.stops),
      age(s, t, month),
    )
  // The new engine takes over at once, as in the original. The train keeps its
  // place on the line and its load.
  function replaceEngine(s: State, id: number, engine: string) {
    const t = s.trains.find((t) => t.id === id),
      model = engineModel(engine)
    if (!t || !model || !forSale(model, year(s)) || model.price > s.cash)
      return false
    const duration = tripTime(s, t.path, model, t.cars.length)
    const before = t.moving ? segment(s, t) : null
    post(s, 'equipment', -model.price)
    t.engine = engine
    if (!before) t.elapsed = t.elapsed && duration
    t.duration = duration
    if (before) {
      // It stays on the same stretch, short of the signal ahead.
      const { from, to } = segment(s, t)
      const run = t.elapsed - before.from.time
      const share = run / Math.max(1, before.to.time - before.from.time)
      const along =
        run && Math.max(1, Math.round(share * (to.time - from.time)))
      t.elapsed = Math.max(from.time, Math.min(to.time - 1, from.time + along))
    }
    t.bought = months(s.calendar, s.time)
    return true
  }
  // Anything aboard earns nothing.
  function retire(s: State, id: number) {
    const i = s.trains.findIndex((t) => t.id === id)
    if (i < 0) return false
    for (const car of s.trains[i].cars) unload(s, s.trains[i], car)
    s.trains.splice(i, 1)
    return true
  }
  const yearlyInterest = (s: State) =>
    Math.round((s.bonds.reduce((sum, rate) => sum + rate, 0) * bondValue) / 100)
  const nextRate = (s: State) =>
    bondRate(s.bonds.length, s.climate, s.bankruptcies)
  function bondError(s: State) {
    return s.receivership
      ? 'No one will lend until every bond is repaid.'
      : nextRate(s) >= rateLimit
        ? 'No one will lend at less than ' + rateLimit + '%.'
        : ''
  }
  function sellBond(s: State) {
    if (bondError(s)) return false
    s.bonds.push(nextRate(s))
    post(s, 'bonds', bondValue)
    return true
  }
  // The most expensive one goes first.
  function repayBond(s: State) {
    if (!s.bonds.length || s.cash < bondValue) return false
    s.bonds.splice(s.bonds.indexOf(Math.max(...s.bonds)), 1)
    post(s, 'bonds', -bondValue)
    if (!s.bonds.length) s.receivership = false
    return true
  }
  const bankruptError = (s: State) =>
    s.bonds.length ? '' : 'There are no bonds to be relieved of.'
  // Cash repays what it can, half of the other bonds are written off, and the
  // company's own shares are lost.
  function declareBankruptcy(s: State) {
    if (bankruptError(s)) return false
    while (repayBond(s));
    s.bonds.sort((a, b) => a - b)
    s.bonds.length = Math.ceil(s.bonds.length / 2)
    s.bankruptcies++
    s.receivership = s.bonds.length > 0
    s.offer = null
    s.shares = { total: sharesIssued, treasury: 0, price: s.shares.price }
    for (const rival of s.rivals) rival.stake = 0
    s.shares.price = sharePrice(worth(s), 0, sharesIssued)
    return true
  }
  const trackValue = (edges: Edge[]) =>
    edges.reduce((sum, [a, b]) => sum + edgeCost(a, b), 0)
  // Everything on the balance sheet but cash. Every part is whole dollars.
  function holdings(s: State): Holdings {
    const { price, total, treasury } = s.shares
    return {
      sharePrice: price,
      track: Math.round(
        s.track.reduce(
          (n, [a, b, , two, bridge]) =>
            n + edgeCost(a, b, bridge) * (two ? 1 + doublingRate : 1),
          0,
        ),
      ),
      facilities:
        s.reach.reduce((n, reach) => n + (stationSize(reach)?.price ?? 0), 0) +
        s.engineShops.filter(Boolean).length * engineShopPrice +
        s.shops.filter(Boolean).length * shopPrice +
        s.towers.length * towerPrice,
      trains: s.trains.reduce(
        (n, t) =>
          n +
          engineModel(t.engine)!.price +
          Math.max(0, t.cars.length - 1) * extraCar,
        0,
      ),
      industries: s.sites.reduce((n, { paid }) => n + paid, 0),
      treasury: saleValue(price, total - treasury - raided(s), treasury),
      stock: s.rivals.reduce(
        (n, rival) =>
          n + saleValue(rival.shares.price, publicShares(rival), rival.held),
        0,
      ),
      bonds: s.bonds.length * bondValue,
    }
  }
  const worth = (s: State) => netWorth(s.cash, holdings(s))
  // The player's shares held by other railroads.
  const raided = (s: State) =>
    s.rivals.reduce((sum, { stake }) => sum + stake, 0)
  // A treasury with half of the shares keeps the president safe.
  const secure = (s: State) => s.shares.treasury >= s.shares.total / 2
  function rivalWorth(rival: Rival) {
    const { shares } = rival
    return Math.round(
      rival.cash +
        trackValue(rival.routes.flatMap(({ edges }) => edges)) +
        rival.stations.filter((p) => p >= 0).length * depot +
        rival.routes.length * rivalTrains +
        saleValue(shares.price, publicShares(rival), shares.treasury) -
        rival.bonds * bondValue,
    )
  }
  // The player's trades in its own stock, or in a rival's. Own shares go to the
  // treasury.
  function holding(s: State, id: string) {
    if (id === player)
      return { shares: s.shares, held: raided(s), own: s.shares.treasury }
    const rival = s.rivals.find((r) => r.id === id)
    return rival && { shares: rival.shares, held: rival.held, own: rival.held }
  }
  function stockQuote(s: State, id: string, buying: boolean) {
    const stock = holding(s, id)
    if (!stock) return { price: 0, amount: 0, error: 'No such railroad.' }
    const open = publicShares(stock)
    if (buying ? !open : !stock.own)
      return {
        price: 0,
        amount: 0,
        error: buying ? 'The public has no shares left.' : 'You hold none.',
      }
    const price = (buying ? buyingPrice : sellingPrice)(
      stock.shares.price,
      open,
    )
    const amount = Math.round(price * lot)
    const rival = s.rivals.find((r) => r.id === id)
    const error = !buying
      ? ''
      : rival && oneTooMany(s, rival)
        ? 'This level allows no more holdings in other railroads.'
        : amount > s.cash
          ? 'Not enough cash.'
          : ''
    return { price, amount, error }
  }
  // Whether shares in this railroad would be one holding too many.
  const oneTooMany = (s: State, rival: Rival) =>
    !rival.held &&
    s.rivals.filter(({ held }) => held).length >= stakeLimit(s.level)
  function tradeStock(s: State, id: string, buying: boolean) {
    const { price, amount, error } = stockQuote(s, id, buying)
    if (error) return false
    const rival = s.rivals.find((r) => r.id === id)
    const change = buying ? lot : -lot
    if (rival) rival.held += change
    else s.shares.treasury += change
    ;(rival ?? s).shares.price = price
    post(s, 'shares', buying ? -amount : amount)
    return true
  }
  // With no public shares left, all of the rest can be had at twice the price.
  function tenderCost(rival: Rival) {
    const rest = rival.shares.total - rival.held
    return publicShares(rival) || !rest
      ? 0
      : Math.round(2 * rival.shares.price * rest)
  }
  function tender(s: State, id: string) {
    const rival = s.rivals.find((r) => r.id === id)
    const cost = rival && tenderCost(rival)
    if (!rival || !cost || cost > s.cash || oneTooMany(s, rival)) return false
    post(s, 'shares', -cost)
    rival.held = rival.shares.total
    rival.shares.treasury = 0
    return true
  }
  function acceptOffer(s: State) {
    if (!s.offer) return false
    s.shares.total += lot
    post(s, 'shares', Math.round(s.offer.price * lot))
    s.offer = null
    return true
  }
  // Moves money from a railroad the player controls, or to it if negative.
  function takeCash(s: State, id: string, amount = transferSize) {
    const rival = s.rivals.find((r) => r.id === id)
    if (!rival || !controls(rival) || !Number.isSafeInteger(amount))
      return false
    if (amount > 0 ? rival.cash < amount : s.cash < -amount) return false
    rival.cash -= amount
    // Buyers see the money go, so the shares lose or gain what it was worth.
    const { shares } = rival
    shares.price = Math.max(
      1,
      Math.round((shares.price - amount / shares.total) * 100) / 100,
    )
    post(s, 'shares', amount)
    return true
  }
  function repayRivalBond(s: State, id: string) {
    const rival = s.rivals.find((r) => r.id === id)
    if (!rival || !controls(rival) || !rival.bonds || rival.cash < bondValue)
      return false
    rival.bonds--
    rival.cash -= bondValue
    return true
  }
  // Orders a railroad the player controls to build between two towns.
  function orderQuote(s: State, id: string, from: number, to: number) {
    const none = { plan: null, price: 0 }
    const rival = s.rivals.find((r) => r.id === id)
    if (!rival || !controls(rival))
      return { ...none, error: 'You do not control this railroad.' }
    if (!(rival.stations[from] >= 0))
      return { ...none, error: 'It must build from one of its stations.' }
    if (!settled(s, to) || towns[to].rural || rivalAt(s, to) || s.stations[to] >= 0 || taken(s, to))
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
  function moveClimate(s: State, second: number) {
    const next = nextClimate(s.climate, random(s), random(s))
    if (next === s.climate) return
    const better = next > s.climate
    s.climate = next
    report(
      s,
      (better ? 'Trade is better: ' : 'Trade is worse: ') +
        climates[next].toLowerCase() +
        '.',
      second,
    )
  }
  // A price of 100 or more splits every share in two.
  function split(shares: Shares) {
    if (shares.price < splitPrice) return false
    shares.total *= 2
    shares.treasury *= 2
    shares.price = cents(shares.price / 2)
    return true
  }
  // The stockholders meet at the end of each fiscal period.
  function meet(s: State, second: number, month: number) {
    for (const rival of s.rivals) {
      rival.shares.price = sharePrice(
        rivalWorth(rival) +
          saleValue(
            s.shares.price,
            publicShares({ shares: s.shares, held: raided(s) }),
            rival.stake,
          ),
        rival.revenue,
        rival.shares.total,
      )
      rival.revenue = 0
      if (split(rival.shares)) rival.held *= 2
    }
    const received = s.books
      .slice(month - periodMonths, month)
      .reduce((sum, book) => sum + receipts(book), 0)
    const before = s.shares.price
    const price = sharePrice(worth(s), received, s.shares.total)
    const { average, anger, mood } = judge(
      s.holders,
      price,
      month / periodMonths,
      before,
    )
    s.shares.price = price
    s.holders = { average, anger }
    s.offer = null
    const safe = secure(s)
    if (anger >= patience && !safe) s.ending = 'dismissed'
    const text =
      'Shares went from $' +
      before.toFixed(2) +
      ' to $' +
      price.toFixed(2) +
      '. Stockholders are ' +
      mood +
      '.'
    if (split(s.shares)) {
      s.holders.average = cents(average / 2)
      for (const rival of s.rivals) rival.stake *= 2
    }
    report(
      s,
      text +
        (price >= splitPrice ? ' Every share was split in two.' : '') +
        (s.ending
          ? ' They have chosen another president.'
          : anger >= warning && !safe
            ? ' They may replace you if this goes on.'
            : ''),
      second,
    )
  }
  // Bills for the open month, then a new month.
  function closeMonth(s: State) {
    const month = s.books.length - 1
    const bill = (yearly: number) => -Math.round(yearly / 12)
    let total = 0
    for (const t of s.trains) {
      const charge = bill(yearlyUpkeep(s, t, month))
      t.upkeep[0] -= charge
      total += charge
    }
    post(s, 'trainUpkeep', total)
    const segments = s.track.reduce((n, [, , , two]) => n + (two ? 2 : 1), 0)
    const stations = s.reach.reduce(
      (sum, reach) => sum + (stationSize(reach)?.upkeep ?? 0),
      0,
    )
    post(s, 'lineUpkeep', bill(stations + segments * upkeep.segment))
    const december = month % 12 === 11
    if (december && s.bonds.length) post(s, 'interest', -yearlyInterest(s))
    if (december && s.cash < 0)
      post(s, 'interest', Math.round(s.cash * overdraftRate))
    if (december) {
      for (const t of s.trains) {
        t.receipts = [0, t.receipts[0]]
        t.upkeep = [0, t.upkeep[0]]
        t.waits = [0, t.waits[0]]
        t.run = [0, t.run[0]]
        t.loaded = [0, t.loaded[0]]
      }
      s.queues = s.queues
        .filter(([, , now]) => now)
        .map(([p, q, now]) => [p, q, 0, now])
    }
    s.books.push(openBook(s.cash))
  }
  function fee(s: State, second = s.time) {
    if (!s.priority) return 0
    const { from, to, since } = s.priority
    return priorityFee(
      distance(spot(s, from), spot(s, to)),
      (Math.floor(second) - since) / s.calendar.secondsPerMonth,
      date(s.calendar, second).year,
    )
  }
  function closePriority(s: State, paid: number) {
    s.priority = null
    s.lastFee = paid
    for (const t of s.trains) t.priority = false
  }
  // Once a month there may be a new request, between two connected towns and
  // for a class of cargo that the first one supplies.
  function seekPriority(s: State, second: number) {
    if (s.priority) return
    const draw = () => random(s)
    const network = networks(s)
    const pairs = network.flatMap((n, from) =>
      network.flatMap((m, to) =>
        n >= 0 &&
        n === m &&
        from !== to &&
        isTown(s, from) &&
        isTown(s, to)
          ? [[from, to]]
          : [],
      ),
    )
    const connected = new Set(pairs.flat()).size
    const roll = draw()
    if (
      !pairs.length ||
      roll >= priorityChance(connected, Math.min(fullNetwork, scenario.towns.length))
    )
      return
    const pick = <T>(list: T[]) => list[Math.floor(draw() * list.length)]
    const [from, to] = pick(pairs)
    const kinds = supplies(s, from)
      .filter((cargo) =>
        s.stations.some(
          (_, i) =>
            i !== from &&
            network[i] === network[from] &&
            isTown(s, i) &&
            (cargo === 'Passengers' || areaOf(s, i).buys.includes(cargo)),
        ),
      )
      .map(payClass)
    s.priority = {
      kind: pick([...new Set(kinds)]),
      from,
      to,
      since: second,
      stocked: s.stations.map((_, i) => i === from),
    }
  }
  function random(s: State) {
    const { seed, value } = nextRandom(s.seed)
    s.seed = seed
    return value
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
    const others = [
      ...s.track.map(([a, b]): Edge => [a, b]),
      ...s.rivals
        .filter((r) => r !== rival)
        .flatMap((r) => r.routes.flatMap(({ edges }) => edges)),
    ]
    const blocked = trespass(others)
    // It may enter or leave a station shared with the player, but not touch
    // other track in a town.
    const ends = [from, ...to].filter((p) => s.stations.includes(p))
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
      previous = new Map<number, number>(),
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
          const v = cell(col, row)
          if (done.has(v) || sea(v) || blocked(u, v, ends)) continue
          const sum =
            cost.get(u)! + (laid.has(key(u, v)) ? 0 : priceOfTrack(s, u, v))
          if (sum < (cost.get(v) ?? Infinity)) {
            cost.set(v, sum)
            previous.set(v, u)
            open.push(v, sum)
          }
        }
    }
    return to.map((end) => {
      if (!previous.has(end)) return null
      const edges: Edge[] = []
      for (let p = end; p !== from; p = previous.get(p)!)
        edges.unshift([previous.get(p)!, p])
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
          const far = distance(towns[home].p, towns[town].p)
          return (
            routeIncome(far, s.people[home] + s.people[town]) /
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
    const tiles = to.map((town) =>
      s.stations[town] >= 0 ? s.stations[town] : towns[town].p,
    )
    // A line may enter only the player's station that it is bound for, so those
    // need a search each.
    const open = tiles.filter((p) => !s.stations.includes(p))
    const shared = rivalLinesTo(s, rival, start, open)
    return to
      .flatMap((town, i) => {
        const tile = tiles[i]
        const line = open.includes(tile)
          ? shared[open.indexOf(tile)]
          : rivalLine(s, rival, start, tile)
        if (!line) return []
        const price = line.cost + depot + rivalTrains
        const income = routeIncome(
          distance(towns[from].p, towns[town].p),
          s.people[from] + s.people[town],
        )
        return [{ from, town, tile, edges: line.edges, price, income }]
      })
      .sort((a, b) => b.income / b.price - a.income / a.price)
  }
  function runRivals(s: State, second: number) {
    if (s.competition === 'off') return
    const month = months(s.calendar, second)
    if (month && month % periodMonths === 0) councils(s, second)
    for (const rival of s.rivals) {
      for (const { a, b } of rival.routes) {
        const income = Math.round(
          (routeIncome(
            distance(towns[a].p, towns[b].p),
            s.people[a] + s.people[b],
          ) *
            pace(s.climate) *
            (controls(rival) ? 1 : rivalShare(s.level))) /
            (s.wars[a] || s.wars[b] ? 2 : 1),
        )
        rival.cash += income
        rival.revenue += income
      }
      if (month % 12 === 0)
        rival.cash -= (rival.bonds * bondValue * openingRate) / 100
      s.wars.forEach((war, town) => {
        // One the player controls does not compete for the town.
        if (war?.rival === rival.id && !controls(rival))
          war.service[1] += rivalService(
            rival.routes.filter(({ a, b }) => a === town || b === town).length,
          )
      })
      if (rival.stake && (controls(rival) || secure(s)))
        sellStake(s, rival, second)
      // One the player controls waits for orders.
      if (controls(rival)) continue
      if (random(s) < (terrain ? regionExpansion : expansionChance)) expand(s, rival, second)
      manage(rival)
      if (s.competition === 'cutthroat') raid(s, rival, second)
      if (s.ending) return
    }
    if (
      month >= quietMonths &&
      s.rivals.length < scenario.rivals &&
      s.stations.some((p) => p >= 0) &&
      random(s) < foundingChance
    )
      found(s, second)
  }
  const unserved = (s: State) =>
    towns.flatMap(({ rural }, i) =>
      !rural &&
      settled(s, i) &&
      s.stations[i] < 0 &&
      !taken(s, i) &&
      !rivalAt(s, i) ? [i] : [],
    )
  function found(s: State, second: number) {
    const company = companies.find(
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
          .filter(({ price }) => price + depot + rivalReserve <= rivalCash)
          .slice(0, 1),
      )
      .sort((a, b) => b.income / b.price - a.income / a.price)
    if (!best) return
    const { from, town, tile, edges, price } = best
    s.rivals.push({
      ...company,
      cash: rivalCash - price - depot,
      stations: towns.map((t, i) =>
        i === from ? t.p : i === town ? tile : -1,
      ),
      routes: [{ a: from, b: town, edges }],
      revenue: 0,
      bonds: 1,
      held: 0,
      stake: 0,
      shares: {
        total: sharesIssued,
        treasury: 0,
        price: sharePrice(rivalCash - bondValue, 0, sharesIssued),
      },
    })
    report(
      s,
      company.name +
        ' has opened a line from ' +
        towns[from].name +
        ' to ' +
        towns[town].name +
        '.',
      second,
    )
  }
  const controls = (rival: Rival) => rival.held > rival.shares.total / 2
  const publicShares = ({ shares, held }: { shares: Shares; held: number }) =>
    shares.total - shares.treasury - held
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
    if (cost + rivalReserve > rival.cash || random(s) >= raidChance) return
    shares.price = buyingPrice(shares.price, open)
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
      second,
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
      report(s, rival.name + ' has sold its shares in your railway.', second)
  }
  // Repays its bond when it can, then buys its own shares with a large surplus
  // or to keep ahead of the player's holding.
  function manage(rival: Rival) {
    const { shares } = rival
    if (rival.bonds && rival.cash >= rivalSurplus[0]) {
      rival.bonds--
      rival.cash -= bondValue
    }
    const open = publicShares(rival)
    if (
      !open ||
      (rival.held <= shares.treasury && rival.cash < rivalSurplus[1])
    )
      return
    const price = buyingPrice(shares.price, open)
    const cost = Math.round(price * lot)
    if (cost + rivalReserve > rival.cash) return
    rival.cash -= cost
    shares.price = price
    shares.treasury += lot
  }
  function expand(s: State, rival: Rival, second: number) {
    const own = towns.flatMap((_, i) => (rival.stations[i] >= 0 ? [i] : []))
    const search = (to: number[]) =>
      (terrain ? promising(s, own, to).slice(0, surveyHomes) : own)
        .flatMap((from) => prospects(s, rival, from, to).slice(0, 1))
        .sort((a, b) => b.income / b.price - a.income / a.price)[0]
    const targets = towns.flatMap(({ rural }, i) =>
      !rural && s.stations[i] >= 0 && !rivalAt(s, i) ? [i] : [],
    )
    const attack = s.competition === 'cutthroat' && random(s) < attackChance
    const plan =
      (attack && search(targets)) ||
      search(unserved(s)) ||
      (s.competition === 'cutthroat' && search(targets))
    if (!plan || plan.price + rivalReserve > rival.cash) return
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
    if (s.stations[town] >= 0) startWar(s, town, second)
    else
      report(s, rival.name + ' has built to ' + towns[town].name + '.', second)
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
        report(s, name + ' chose your railway over ' + rival.name + '.', second)
      } else if (war.periods >= votingPeriods && share <= 1 - majority) {
        s.wars[town] = null
        evict(s, town)
        report(
          s,
          name + ' chose ' + rival.name + '. Your line there is gone.',
          second,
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
          second,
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
    for (let n = -1; n !== caved.size; ) {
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
      s.wars[i] = null
      if (!towns[i]) [s.markets[i]] = makeMarkets([nowhere])
      if (s.offer?.town === i) s.offer = null
    })
    clearQueues(s)
    const left = new Set(s.track.map(([a, b]) => key(a, b)))
    s.overrides = s.overrides.filter(
      ([p, q]) => signal(s, p) && left.has(key(p, q)),
    )
    s.trains = s.trains.filter((t) => !doomed.has(t) && shorten(s, t))
  }
  // The last tile a moving train has reached.
  function tileOf(s: State, t: Train) {
    const along = covered(s, t.path, t.elapsed / t.duration)
    return t.path
      .filter((_, i) => pathLength(t.path.slice(0, i + 1)) <= along + 1e-9)
      .at(-1)!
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
    if (planError(s, stops)) return false
    const town = s.stations.indexOf(t.moving ? t.path.at(-1)! : here(t))
    if (!pathBetween(s, town, stops[0].town).length && town !== stops[0].town)
      return false
    const at = stops.findIndex((stop) => stop.town === town)
    const n = stops.length
    t.stops = stops
    t.at = t.moving ? (at < 0 ? -2 : (at + n - 1) % n) : at
    if (!t.moving) {
      // The line that brought it here may be gone.
      t.path = pathBetween(s, town, stops[(t.at + 1) % n].town)
      t.elapsed = 0
      t.duration = tripTime(s, t.path, engineModel(t.engine)!, t.cars.length)
    }
    for (const car of t.cars)
      if (
        car.load &&
        car.load.to !== town &&
        !stops.some((stop) => stop.town === car.load!.to)
      )
        unload(s, t, car)
    return true
  }
  function advance(s: State, t: Train, second: number) {
    t.elapsed++
    const { to } = segment(s, t)
    if (t.elapsed < to.time) return
    t.elapsed = to.time
    if (to.p === t.path.at(-1)) return arrive(s, t, second)
    t.last = to.p
    t.held = second
    t.forced = false
  }
  // Counts the leg just run, before anything is unloaded.
  function countRun(s: State, t: Train) {
    const length = pathLength(t.path)
    const run = length * t.cars.length
    const loaded =
      length *
      t.cars.reduce(
        (sum, { cargo, load }) => sum + (load?.amount ?? 0) / carSize(cargo),
        0,
      )
    s.work[0].run += run
    s.work[0].loaded += loaded
    t.run[0] += run
    t.loaded[0] += loaded
  }
  // Cargo that went to waste at the player's stations. Riders count if the
  // track reached the town they were bound for.
  function countLost(s: State, goods: number[], riders: number[][]) {
    goods.forEach((n, i) => {
      if (s.stations[i] >= 0) s.work[0].lost += n
    })
    if (!riders.some((row) => row.some(Boolean))) return
    const network = networks(s)
    riders.forEach((row, a) =>
      row.forEach((n, b) => {
        if (network[a] >= 0 && network[a] === network[b])
          s.work[0].lost += n / carSize('Passengers')
      }),
    )
  }
  function arrive(s: State, t: Train, second: number) {
    countRun(s, t)
    t.moving = false
    t.forced = false
    t.at = t.at === -2 ? -1 : (t.at + 1) % t.stops.length
    const town = s.stations.indexOf(here(t))
    if (
      s.shops.some(
        (shop, i) =>
          (shop || s.engineShops[i]) && t.path.includes(s.stations[i]),
      )
    )
      t.serviced = months(s.calendar, second)
    if (t.priority && s.priority) {
      t.priority = false
      s.priority.stocked[town] = true
      if (town === s.priority.to) {
        const paid = fee(s, second)
        post(s, 'priority', paid)
        t.revenue += paid
        t.receipts[0] += paid
        closePriority(s, paid)
      }
    }
    let paid = false
    for (const car of t.cars)
      if (car.load?.to === town) {
        deliver(s, t, car.cargo, car.load, second)
        car.load = null
        paid = true
      }
    if (paid) t.trips++
  }
  // The rate is the one in force at pickup, for the time the load has waited
  // and traveled.
  function deliver(
    s: State,
    t: Train,
    cargo: Traffic,
    load: Load,
    second: number,
  ) {
    const { from, to, amount, since } = load
    const pay = rate(
      cargo,
      distance(spot(s, from), spot(s, to)),
      second - since,
      date(s.calendar, since).year,
    )
    const receipt = Math.round(
      amount * pay * premium(s, to, second) * revenueShare(s.level),
    )
    if (cargo === 'Passengers') {
      s.passengers.riders += amount
      s.passengers.fares += receipt
    } else {
      const buyer = s.markets[to]
      const site = areaOf(s, to).sites.find((f) => f.input === cargo)
      buyer.delivered[cargo] += amount
      // Goods returned by a changed train can have filled the warehouse since.
      if (site)
        buyer.stock[site.output] = Math.min(
          capacity,
          buyer.stock[site.output] + amount,
        )
      s.loads += amount
      s.earned += receipt
    }
    post(
      s,
      cargo === 'Passengers' ? 'fares' : cargo === 'Mail' ? 'mail' : 'freight',
      receipt,
    )
    s.work[0].carried += amount / carSize(cargo)
    t.revenue += receipt
    t.receipts[0] += receipt
    for (const i of [from, to]) {
      s.served[i] = true
      for (const town of settledWithin(s, s.stations[i], s.reach[i])) {
        s.served[town] = true
        s.lively[town] = true
      }
    }
    s.active = settledWithin(s, s.stations[to], s.reach[to])[0] ?? s.active
    if (s.wars[to]) s.wars[to].service[0] += amount / carSize(cargo)
  }
  // New passengers per destination. Larger stations draw more.
  const riders = (s: State) =>
    s.stations.map((_, i) =>
      Math.round(peopleAt(s, i) * (stationSize(s.reach[i])?.riders ?? 1) * pace(s.climate)),
    )
  // Loads of mail each town sends in eight normal seconds. It grows with the
  // town and the station, as passengers do.
  const mail = (s: State) =>
    s.stations.map(
      (_, i) => (peopleAt(s, i) * (stationSize(s.reach[i])?.riders ?? 1)) / mailTown,
    )
  // Each January the lost bridge opens again, or a flood may take another.
  function flood(s: State, second: number) {
    const place = ([a]: Edge) => nearest(s, a)
    if (s.washout) {
      report(
        s,
        'The bridge near ' + place(s.washout[0]) + ' has been rebuilt.',
        second,
      )
      s.washout = null
      return
    }
    if (!floodsStrike(s.level)) return
    if (months(s.calendar, second) < floodGrace * 12) return
    const lost = bridges(s).find(
      (lines) =>
        random(s) <
        Math.max(...lines.map(([, , , , kind]) => bridgeType(kind as BridgeKind).risk)),
    )
    if (!lost) return
    s.washout = lost.map(([a, b]): Edge => [a, b])
    report(
      s,
      'A flood has washed out the bridge near ' +
        place(s.washout[0]) +
        '. It takes a year to rebuild.',
      second,
    )
    // Trains still at the platform may leave another way.
    for (const t of s.trains)
      if (t.moving && t.held !== null && t.last === t.path[0]) {
        t.path = route(s, t.path[0], t.path.at(-1)!)
        t.duration = tripTime(s, t.path, engineModel(t.engine)!, t.cars.length)
      }
  }
  // Whether a train past its last signal reaches the gap within a second.
  function plunges(s: State, t: Train) {
    if (!s.washout || !t.moving || t.held !== null) return false
    const at = (second: number) => covered(s, t.path, second / t.duration)
    const start = at(t.elapsed),
      end = at(Math.min(t.elapsed + 1, segment(s, t).to.time))
    let along = 0
    const first = t.path.indexOf(t.last)
    return t.path.slice(1).some((p, i) => {
      const from = along
      along += distance(t.path[i], p)
      return (
        i >= first && from < end && along > start && washed(s, t.path[i], p)
      )
    })
  }
  // Trains that will meet within a second. Only a train let in on a Proceed
  // signal is in danger. A single track has room for one train in any place, a
  // double track for two.
  function collision(s: State) {
    if (!s.dispatcher || !s.trains.some((t) => t.forced)) return []
    const running = s.trains.filter((t) => t.moving && t.held === null)
    const ways = running.map((t) => {
      const { to } = segment(s, t)
      const block = blockAhead(s, t)
      const lines = t.path.slice(1).map((p, i) => ({
        from: t.path[i],
        to: p,
        far: distance(t.path[i], p),
      }))
      // Where it is after this part of the second.
      const at = (part: number) => {
        const elapsed = Math.min(t.elapsed + part, to.time)
        let left = covered(s, t.path, elapsed / t.duration)
        const line =
          lines.find(({ far }) =>
            left < far ? true : ((left -= far), false),
          ) ?? lines.at(-1)!
        const share = Math.min(1, left / line.far)
        return {
          x: x(line.from) + (x(line.to) - x(line.from)) * share,
          y: y(line.from) + (y(line.to) - y(line.from)) * share,
          line,
        }
      }
      return { t, block, at }
    })
    const near = (a: { x: number; y: number }, b: { x: number; y: number }) =>
      Math.hypot(a.x - b.x, a.y - b.y) < crashGap
    const signals = [...s.towers, ...s.stations.filter((p) => p >= 0)].map(
      (p) => ({ x: x(p), y: y(p) }),
    )
    const double = new Set(
      s.track.filter((line) => line[3]).map(([a, b]) => key(a, b)),
    )
    for (let step = 1; step <= crashSteps; step++) {
      // There is room for any number beside a signal.
      const places = ways
        .map(({ t, block, at }) => ({ t, block, ...at(step / crashSteps) }))
        .filter((place) => !signals.some((p) => near(p, place)))
      for (const place of places) {
        const together = places.filter(
          (other) => other.block === place.block && near(place, other),
        )
        const room = double.has(key(place.line.from, place.line.to)) ? 2 : 1
        if (together.length > room && together.some(({ t }) => t.forced))
          return together.map(({ t }) => t)
      }
    }
    return []
  }
  // Shippers take the lost kinds of cargo off every other train and out of
  // every station.
  function wreck(s: State, trains: Train[], what: string, second: number) {
    const lost = new Set(
      trains.flatMap((t) =>
        t.cars.flatMap(({ cargo, load }) => (load ? [cargo] : [])),
      ),
    )
    for (const t of trains) retire(s, t.id)
    for (const other of s.trains)
      for (const car of other.cars)
        if (lost.has(car.cargo)) unload(s, other, car)
    s.stations.forEach((p, i) => {
      if (p < 0) return
      for (const cargo of lost)
        if (cargo === 'Passengers') s.passengers.waiting[i].fill(0)
        else s.markets[i].stock[cargo] = 0
    })
    report(
      s,
      what +
        (lost.size
          ? ' Shippers have withdrawn all ' +
            [...lost].join(' and ').toLowerCase() +
            ' from the railway.'
          : ''),
      second,
    )
  }
  const pointsThisYear = (s: State) =>
    yearPoints(
      s.level,
      s.competition === 'cutthroat',
      s.dispatcher && !s.unsignalled,
    )
  function serveYear(s: State) {
    s.points += pointsThisYear(s)
    s.unsignalled = !s.dispatcher
  }
  // The score if the president left now, or as the game ended.
  function retirement(s: State) {
    const years = Math.floor(months(s.calendar, s.time) / 12)
    return retirementScore(
      worth(s),
      years,
      s.rivals.filter(controls).length,
      s.ending === 'dismissed' || s.ending === 'takeover',
      difficultyFactor(s.points, years, pointsThisYear(s)),
      s.books.reduce((total, book) => total + receipts(book), 0),
    )
  }
  // Chosen before a new game.
  function setLevel(s: State, level: Level) {
    s.level = level
    s.years = career(level).years
  }
  function endCareer(s: State) {
    if (s.ending) return false
    s.ending = 'retired'
    return true
  }
  function tick(s: State, seconds: number) {
    if (!Number.isFinite(seconds) || seconds <= 0 || s.ending) return
    const start = Math.floor(s.time)
    s.time = Math.round((s.time + seconds) * 1e9) / 1e9
    // Advance in economic seconds. Process all arrivals before new departures.
    for (let i = start + 1; i <= Math.floor(s.time); i++) {
      // The first second of a month closes the last one before anything else.
      if ((i - s.calendar.epoch) % s.calendar.secondsPerMonth === 0) {
        closeMonth(s)
        seekPriority(s, i)
        runRivals(s, i)
        const month = months(s.calendar, i)
        if (month % 12 === 0) moveClimate(s, i)
        if (month % 12 === 0 && !s.ending) flood(s, i)
        if (month % 12 === 0 && !s.ending) develop(s, i)
        if (month % periodMonths === 0) {
          // As the stockholders see it, before they set the new price.
          s.sheets.push(holdings(s))
          s.work = [noWork(), s.work[0]]
          if (!s.ending) meet(s, i, month)
        }
        if (month % 12 === 0) serveYear(s)
        if (!s.ending && month >= 12 * s.years) {
          s.ending = 'retired'
          report(s, `Your ${s.years} years are up. You have retired.`, i)
        }
        if (s.ending) {
          s.time = i
          return
        }
      }
      if (s.priority && fee(s, i) < smallestFee) closePriority(s, 0)
      countLost(
        s,
        production(areasOf(s), s.markets, i, pace(s.climate), mail(s)),
        i % 6 === 0 ? replenish(s.passengers, riders(s)) : [],
      )
      for (const t of s.trains.filter((t) => plunges(s, t)))
        wreck(s, [t], `Train ${t.id} is lost at the washed out bridge.`, i)
      for (let hit = collision(s); hit.length; hit = collision(s))
        wreck(
          s,
          hit,
          `Trains ${hit.map(({ id }) => id).join(' and ')} have collided and are lost.`,
          i,
        )
      for (const t of s.trains)
        if (t.moving && t.held === null) advance(s, t, i)
      for (const t of s.trains) if (!t.moving) stand(s, t, i)
      signalTrains(s, i)
      countWaits(s)
    }
  }
  function position(s: State, t: Train, fraction = 0, offset = 0) {
    const { path } = t
    const lengths = path.slice(1).map((p, i) => distance(path[i], p))
    const phase =
      (t.elapsed + (t.moving && t.held === null ? fraction : 0)) / t.duration
    let left = covered(s, path, phase) - offset
    const visible = left >= 0
    left = Math.max(0, left)
    let i = 0
    while (i < lengths.length - 1 && left >= lengths[i]) left -= lengths[i++]
    const a = path[i],
      b = path[i + 1],
      dx = x(b) - x(a),
      dy = y(b) - y(a)
    return {
      x: x(a) + (dx * left) / lengths[i],
      y: y(a) + (dy * left) / lengths[i],
      visible,
      from: a,
      to: b,
      angle: Math.atan2(dy, dx),
    }
  }

  function objective(s: State) {
    const served = towns.filter(({ rural }, i) => !rural && s.served[i]).length
    // A region has more towns than a railway can serve, and no last goal.
    const total = terrain ? 0 : scenario.towns.length
    const contract = scenario.contract
    const delivered = contract
      ? s.markets.reduce((n, m) => n + m.delivered[contract.cargo], 0)
      : 0
    return {
      served,
      total,
      delivered,
      won: !terrain && served === total && (!contract || delivered >= contract.loads),
    }
  }
  return {
    scenario,
    investQuote,
    invest,
    profiles,
    areasOf,
    coverage,
    cols,
    rows,
    size,
    x,
    y,
    cell,
    towns,
    places,
    nameOf,
    townsWithin,
    river,
    water,
    sea,
    isBridge,
    isTunnel,
    inTunnel,
    inReach,
    bridges,
    bridgesForSale,
    washed,
    upgradeQuote,
    upgradeBridge,
    stretches,
    removalQuote,
    removeTrack,
    hills,
    height,
    near,
    industry,
    options,
    fresh,
    valid,
    restore,
    stakes,
    distance,
    pathLength,
    opening,
    shuffleIndustries,
    survey,
    build,
    trackQuote,
    layTrack,
    stationQuote,
    placeStation,
    networks,
    pathBetween,
    destination,
    supplies,
    planError,
    longest,
    forecast,
    service,
    available,
    dispatch,
    rerouteCost,
    rerouteError,
    reroute,
    year,
    age,
    yearlyUpkeep,
    serviced,
    doubled,
    periodEnd,
    buildShop,
    enlarge,
    enlargeError,
    buildEngineShop,
    startingShop,
    riders,
    mail,
    fee,
    signal,
    towerError,
    buildTower,
    doubleTrack,
    blocksAt,
    setDispatcher,
    pause,
    jam,
    nearest,
    settled,
    orderAt,
    setSignal,
    rivalAt,
    evict,
    premium,
    holdings,
    worth,
    retirement,
    endCareer,
    setLevel,
    nextRate,
    yearlyInterest,
    bondError,
    sellBond,
    repayBond,
    bankruptError,
    declareBankruptcy,
    stockQuote,
    tradeStock,
    tenderCost,
    tender,
    acceptOffer,
    controls,
    publicShares,
    raided,
    secure,
    takeCash,
    repayRivalBond,
    orderQuote,
    orderTrack,
    replaceEngine,
    retire,
    tick,
    position,
    objective,
  }
}
export type Simulation = ReturnType<typeof createSimulation>
export type State = ReturnType<Simulation['fresh']>
export const {
  cols,
  rows,
  size,
  x,
  y,
  cell,
  towns,
  river,
  water,
  isBridge,
  bridges,
  bridgesForSale,
  washed,
  upgradeQuote,
  upgradeBridge,
  hills,
  near,
  industry,
  options,
  fresh,
  valid,
  restore,
  survey,
  build,
  pathBetween,
  service,
  available,
  dispatch,
  tick,
  position,
  objective,
} = createSimulation(valley)
