// Reading a saved game and refusing one that does not make sense.
import { queueLimit, validTally } from '../rules/supply.ts'
import { desks } from '../rules/press.ts'
import {
  version,
  player,
  maxPapers,
  nameLimit,
  type State,
  type StatePart,
} from './state.ts'
import { validOffice } from '../rules/passengers.ts'
import { censusYears } from '../rules/population.ts'
import { validBooks, validSheets, validWork, months, date } from '../rules/books.ts'
import { amenityKinds, stationSize, stationSizes } from '../rules/stations.ts'
import { orders } from '../rules/signals.ts'
import { validMarket, cargoNames } from '../rules/market.ts'
import { bridgeTypes, bridgeType, type BridgeKind } from '../rules/bridges.ts'
import { engineModel, repairTime } from '../engines/engines.ts'
import { largestTown, industryType } from '../rules/growth.ts'
import { levels, mostPoints, career } from '../rules/career.ts'
import { classes } from '../rules/pay.ts'
import { type Shares, lot, climates } from '../rules/finance.ts'
import { warTrains, competitions, companies } from '../rules/rivals.ts'
import {
  type Train,
  type Car,
  carSize,
  maxCars,
  longestStand,
  trainNameLimit,
  trainTypes,
} from '../rules/trains.ts'
import type { Scenario } from '../maps/scenarios.ts'
import type { LandPart } from './land.ts'
import type { SignalsPart } from './signals.ts'
import type { RoutesPart } from './routes.ts'
import type { SchedulesPart } from './schedules.ts'
import type { FinancePart } from './finance.ts'
import type { HistoryPart } from './history.ts'
import { validAchievements } from './achievements.ts'

export function createSaves(
  scenario: Scenario,
  {
    towns,
    key,
    valid,
    water,
    gap,
    isBridge,
    isFerry,
    distance,
    townIds,
    year,
    inTunnel,
    here,
    signal,
    segment,
    routeError,
    raided,
    beginHistory,
    validHistory,
  }: LandPart &
    HistoryPart &
    StatePart &
    RoutesPart &
    SignalsPart &
    SchedulesPart &
    FinancePart,
) {
  // Each station has a claim for its present reach, and its claims grow.
  const validClaims = (s: State) =>
    Array.isArray(s.claims) &&
    s.claims.every(
      ([i, reach], n) =>
        s.stations[i] >= 0 &&
        Number.isInteger(reach) &&
        reach >= 1 &&
        s.claims.slice(0, n).every(([j, before]) => j !== i || before < reach),
    ) &&
    s.stations.every(
      (p, i) =>
        p < 0 || s.claims.filter(([j]) => j === i).at(-1)?.[1] === s.reach[i],
    )

  function restore(data: string): State {
    const s: State = JSON.parse(data)
    if (s.version !== version) throw Error('Save is from a different version')
    if (s.scenarioId !== scenario.id)
      throw Error('Save is from a different scenario')
    if (s.start !== scenario.year)
      throw Error('Save began in a different year')
    const count = towns.length + (s.outposts?.length ?? NaN)
    const built = new Set(s.track.map(([a, b]) => key(a, b)))
    if (
      typeof s.name !== 'string' ||
      s.name.length > nameLimit ||
      !validOffice(s.passengers, count, queueLimit) ||
      s.tally?.length !== count ||
      !s.tally.every(validTally) ||
      !Number.isFinite(s.cash) ||
      ![s.earned, s.loads, s.time, s.record].every((v) => Number.isFinite(v) && v >= 0) ||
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
      !validClaims(s) ||
      amenityKinds.some(
        (kind) =>
          s[kind]?.length !== count ||
          !s[kind].every(
            (has, i) =>
              typeof has === 'boolean' && (!has || s.stations[i] >= 0),
          ),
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
      // A railway saved before these began to be kept has neither.
      (s.achievements !== undefined &&
        !validAchievements(s.achievements, s.time, count)) ||
      (s.history !== undefined && !validHistory(s.history)) ||
      typeof s.dispatcher !== 'boolean' ||
      typeof s.joined !== 'boolean' ||
      (s.joined && !scenario.frontier) ||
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
            : isFerry(a, b)
              ? bridge === 'ferry' && !double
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
          typeof t.name === 'string' &&
          t.name.length <= trainNameLimit &&
          typeof t.nameable === 'boolean' &&
          Number.isSafeInteger(t.left) &&
          t.left >= 0 &&
          t.left <= s.time &&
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
    s.achievements ??= { since: Math.floor(s.time), list: [] }
    if (!s.history) beginHistory(s)
    return s
  }

  function validPopulation({ population, start, calendar, time, ending }: State) {
    const whole = (row: number[]) =>
      row?.length === towns.length &&
      row.every((n) => Number.isSafeInteger(n) && n >= 0)
    // A railway that ended in January was not counted that year.
    const years = date(calendar, time).year - start
    const counts = [years, ending ? years - 1 : years].map(
      (n) => 1 + Math.floor(n / censusYears),
    )
    return (
      !!population &&
      [population.now, population.most, population.ahead].every(whole) &&
      !!towns[population.largest] &&
      counts.includes(population.census?.length) &&
      population.census.every(whole)
    )
  }

  function validGrowth(s: State) {
    const { people, sites, active, lively } = s
    return (
      validPopulation(s) &&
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
    if (typeof s.complex !== 'boolean') return false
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
          Array.isArray(rival.bonds) &&
          rival.bonds.every((rate) => Number.isInteger(rate) && rate > 0) &&
          Number.isSafeInteger(rival.founded) &&
          Number.isFinite(rival.holders?.average) &&
          rival.holders.average > 0 &&
          Number.isSafeInteger(rival.holders.anger) &&
          Number.isSafeInteger(rival.given) &&
          rival.given >= 0 &&
          typeof rival.moved === 'boolean' &&
          Number.isSafeInteger(rival.revenue) &&
          rival.revenue >= 0,
      )
    )
  }

  function validRivals(s: State) {
    const count = (n: number) => Number.isFinite(n) && n >= 0
    return (
      competitions.includes(s.competition) &&
      // Left out, it is as many as the map allows.
      (s.mostRivals === undefined ||
        (Number.isInteger(s.mostRivals) &&
          s.mostRivals >= 1 &&
          s.mostRivals <= scenario.rivals)) &&
      new Set(s.rivals.map((rival) => rival.id)).size === s.rivals.length &&
      s.rivals.every(
        (rival) =>
          (scenario.companies ?? companies).some(({ id }) => id === rival.id) &&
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
              war.service.every(count) &&
              Number.isInteger(war.extra) &&
              war.extra >= 0 &&
              war.extra <= warTrains
      }) &&
      Array.isArray(s.feuds) &&
      // Two rivals share a town only while they fight over it.
      towns.every((_, i) => {
        const here = s.rivals.filter(({ stations }) => stations[i] >= 0)
        const feuds = s.feuds.filter(({ town }) => town === i)
        return feuds.length
          ? feuds.length === 1 &&
              here.length === 2 &&
              s.stations[i] < 0 &&
              here[0].stations[i] === here[1].stations[i] &&
              here.every(({ id }) => feuds[0].sides.includes(id))
          : here.length <= 1
      }) &&
      s.feuds.every(
        ({ town, periods, sides, service }) =>
          !!towns[town] &&
          sides.length === 2 &&
          sides[0] !== sides[1] &&
          Number.isSafeInteger(periods) &&
          periods >= 0 &&
          service.length === 2 &&
          service.every(count),
      ) &&
      s.papers.length <= maxPapers &&
      [...(s.news === null ? [] : [s.news]), ...s.papers].every(
        ({ text, second, stories }) =>
          count(second) &&
          typeof text === 'string' &&
          (stories === undefined ||
            stories.every(
              ({ desk, text }) =>
                (desk === 'notes' || desk in desks) && typeof text === 'string',
            )),
      )
    )
  }

  function validPlace(s: State, t: Train, built: Set<number>) {
    const n = t.stops.length
    const station = (i: number) => s.stations[t.stops[i].town]
    return (
      typeof t.moving === 'boolean' &&
      Object.hasOwn(trainTypes, t.type) &&
      Number.isInteger(t.via) &&
      (t.via === -1 || (t.at >= 0 && s.stations[t.via] >= 0)) &&
      Number.isInteger(t.sent) &&
      (t.sent === -1 || s.stations[t.sent] >= 0) &&
      Number.isInteger(t.at) &&
      t.at < n &&
      t.at >= (t.moving ? -2 : -1) &&
      t.path.length > 1 &&
      (!t.moving || t.path[t.step] === t.last) &&
      t.path.every(valid) &&
      t.path.slice(1).every((p, i) => built.has(key(t.path[i], p))) &&
      s.stations.includes(t.path.at(-1)!) &&
      Number.isSafeInteger(t.duration) &&
      t.duration > 0 &&
      Number.isSafeInteger(t.elapsed) &&
      t.elapsed >= 0 &&
      typeof t.paused === 'boolean' &&
      typeof t.forced === 'boolean' &&
      (!t.forced || (t.moving && t.held === null)) &&
      Number.isInteger(t.changing) &&
      t.changing >= 0 &&
      t.changing <= longestStand &&
      (!t.changing || !t.moving) &&
      Number.isSafeInteger(t.broken) &&
      t.broken >= 0 &&
      t.broken <= repairTime &&
      (!t.broken || (t.moving && t.held === null)) &&
      typeof t.aside === 'boolean' &&
      (!t.aside || (!s.dispatcher && t.moving && t.held === null)) &&
      (t.held === null ||
        (t.moving &&
          Number.isSafeInteger(t.held) &&
          t.held >= 0 &&
          t.held <= s.time)) &&
      (t.moving
        ? t.elapsed < t.duration &&
          validLeg(s, t) &&
          // It can be bound for any station on the way.
          (t.sent >= 0
            ? t.path.at(-1) === s.stations[t.sent]
            : t.at === -2 ||
              t.type !== 'limited' ||
              t.path.at(-1) === station((t.at + 1) % n))
        : (t.elapsed === 0 || t.elapsed === t.duration) &&
          (t.at === -1 ||
            here(t) === (t.via < 0 ? station(t.at) : s.stations[t.via])))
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
        (t.type !== 'limited' ||
          t.stops.some((stop) => stop.town === load.to) ||
          // It keeps a load for the town it was bound for when its route changed.
          (t.at === -2 && (t.sent >= 0 || s.stations[load.to] === t.path.at(-1)))) &&
        Number.isInteger(load.amount) &&
        load.amount > 0 &&
        load.amount <= carSize(cargo) &&
        Number.isSafeInteger(load.since) &&
        load.since <= s.time)
    )
  }

  return { restore }
}
export type SavesPart = ReturnType<typeof createSaves>
