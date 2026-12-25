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
  periodMonths,
  type Book,
  type Calendar,
} from './books.ts'
import {
  catalog,
  engineModel,
  engines,
  forSale,
  overdraftRate,
  shopPrice,
  shopRate,
  upkeep,
} from './engines.ts'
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
import { addGoods, modernize } from './legacy.ts'
import { valley, type Scenario } from './scenarios.ts'
import {
  catchment,
  options as marketOptions,
  markets as makeMarkets,
  validMarket,
  production,
  capacity,
  cargoNames,
  maxOrders,
  extraCar,
} from './market.ts'
export const depot = 850
export const version = 9
// The only company so far. Rivals will bring their own IDs.
export const player = 'player'
export { engines, shuttle }
export type Edge = [number, number]
type Track = [...Edge, owner: string]
export function createSimulation(scenario: Scenario) {
  const { cols, rows, river } = scenario
  const size = 40
  const demand = scenario.towns.map((t) => t.demand)
  const x = (p: number) => p % cols
  const y = (p: number) => Math.floor(p / cols)
  const cell = (a: number, b: number) => a + b * cols

  const towns = scenario.towns.map((town) => ({
    ...town,
    p: cell(town.col, town.row),
    x: town.col * size + 20,
    y: town.row * size + 20,
  }))
  const water = (p: number) =>
    Math.floor(river(y(p) * size + 20) / size) === x(p)
  const bank = (p: number) => x(p) * size + 20 - river(y(p) * size + 20)
  const isBridge = (u: number, v: number) =>
    water(u) || water(v) || bank(u) * bank(v) < 0

  const hills = (p: number) => scenario.hills(x(p), y(p))
  const near = (p: number) =>
    towns.findIndex(
      (t) => Math.max(Math.abs(x(t.p) - x(p)), Math.abs(y(t.p) - y(p))) <= 1,
    )
  // A station collects from its own tile and its eight neighbors. No two
  // stations may claim the same site. Unbuilt towns preview the center tile.
  const sites = scenario.sites.map((site) => ({
    ...site,
    p: cell(site.col, site.row),
  }))
  const covers = (p: number, q: number) =>
    Math.max(Math.abs(x(p) - x(q)), Math.abs(y(p) - y(q))) <= 1
  const cache = new Map<number, ReturnType<typeof catchment>>()
  function coverage(p: number) {
    if (!cache.has(p))
      cache.set(
        p,
        catchment(
          sites
            .filter((site) => covers(p, site.p))
            .map((site) => site.industry),
        ),
      )
    return cache.get(p)!
  }
  const profiles = (stations: number[]) =>
    towns.map((town, i) => coverage(stations[i] >= 0 ? stations[i] : town.p))
  const industry = profiles([])
  function options(a: number, b: number, stations: number[] = []): Traffic[] {
    if (!towns[a] || !towns[b] || a === b) return []
    const areas = profiles(stations)
    return [...marketOptions(areas[a], areas[b]), 'Passengers']
  }
  const townIds = scenario.towns.map((t) => t.id)
  // The seed decides which priority shipments a new game offers.
  const fresh = (cash = scenario.cash, seed = 1) => ({
    version,
    // Stations, markets and queues follow this order.
    towns: [...townIds],
    calendar: {
      year: scenario.year,
      secondsPerMonth: scenario.secondsPerMonth,
      epoch: 0,
    } as Calendar,
    books: [openBook(cash)] as Book[],
    nextTrain: 1,
    seed,
    priority: null as Priority | null,
    // What the last priority shipment paid, or 0 if it was withdrawn.
    lastFee: 0,
    // Month each station opened, counted like the books, or -1 if it is older
    // than the books. Null without a station.
    opened: towns.map((): number | null => null),
    // Maintenance shops.
    shops: towns.map(() => false),
    // Towns with a paid delivery. This outlives the trains that made it.
    served: towns.map(() => false),
    passengers: passengerOffice(demand),
    scenarioId: scenario.id,
    cash,
    markets: makeMarkets(industry),
    earned: 0,
    loads: 0,
    time: 0,
    stations: towns.map(() => -1),
    stationOwners: towns.map(() => null) as (string | null)[],
    track: [] as Track[],
    trains: [] as Train[],
  })
  type State = ReturnType<typeof fresh>
  const distance = (a: number, b: number) =>
    Math.hypot(x(a) - x(b), y(a) - y(b))
  const key = (a: number, b: number) =>
    Math.min(a, b) * cols * rows + Math.max(a, b)
  // Every change to the treasury goes through the open month.
  function post(s: State, account: Account, amount: number) {
    s.cash += amount
    s.books.at(-1)![account] += amount
  }
  const year = (s: State) => date(s.calendar, s.time).year
  const valid = (p: number) => Number.isInteger(p) && p >= 0 && p < cols * rows
  const world = {
    id: scenario.id,
    townIds,
    demand,
    calendar: fresh().calendar,
    areas: profiles,
  }
  function restore(data: string): State {
    const s: State = JSON.parse(data)
    if (![undefined, 5, 6, 7, 8, version].includes(s.version))
      throw Error('Save is from a different version')
    modernize(s, world)
    const built = new Set(s.track.map(([a, b]) => key(a, b)))
    if (
      !validOffice(s.passengers, towns.length) ||
      !Number.isFinite(s.cash) ||
      ![s.earned, s.loads, s.time].every((v) => Number.isFinite(v) && v >= 0) ||
      !validBooks(s.calendar, s.books, s.time, s.cash) ||
      s.towns.length !== towns.length ||
      !s.towns.every((id, i) => id === townIds[i]) ||
      s.stationOwners.length !== towns.length ||
      !s.stationOwners.every(
        (o, i) => o === (s.stations[i] >= 0 ? player : null),
      ) ||
      s.opened.length !== towns.length ||
      !s.opened.every((month, i) =>
        s.stations[i] < 0
          ? month === null
          : Number.isSafeInteger(month) &&
            month! >= -1 &&
            month! < s.books.length,
      ) ||
      s.shops.length !== towns.length ||
      !s.shops.every(
        (shop, i) => typeof shop === 'boolean' && (!shop || s.stations[i] >= 0),
      ) ||
      !Number.isSafeInteger(s.seed) ||
      s.seed < 0 ||
      !Number.isSafeInteger(s.lastFee) ||
      s.lastFee < 0 ||
      !validPriority(s) ||
      s.served.length !== towns.length ||
      !s.served.every((v) => typeof v === 'boolean') ||
      !Number.isSafeInteger(s.nextTrain) ||
      new Set(s.trains.map((t) => t.id)).size !== s.trains.length ||
      s.markets.length !== towns.length ||
      !s.markets.every(validMarket) ||
      s.stations.length !== towns.length ||
      !s.stations.every(
        (p, i) => p === -1 || (valid(p) && near(p) === i && !water(p)),
      ) ||
      !s.track.every(
        ([a, b, owner]) =>
          owner === player &&
          valid(a) &&
          valid(b) &&
          distance(a, b) > 0 &&
          distance(a, b) < 1.5,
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
          t.receipts.length === 2 &&
          t.receipts.every((n) => Number.isSafeInteger(n) && n >= 0) &&
          engineModel(t.engine) &&
          [t.revenue, t.trips].every(
            (v) => Number.isSafeInteger(v) && v >= 0,
          ) &&
          typeof t.priority === 'boolean' &&
          (!t.priority || s.priority !== null) &&
          !planError(s, t.stops) &&
          validPlace(s, t, built) &&
          t.cars.every((car) => validCar(s, t, car)),
      )
    )
      throw Error('Invalid save')
    return s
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
        p.stocked.length === towns.length &&
        p.stocked.every(
          (v, i) => typeof v === 'boolean' && (!v || stations[i] >= 0),
        ) &&
        p.stocked[p.from] &&
        !p.stocked[p.to])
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
      (t.moving
        ? t.elapsed < t.duration &&
          (t.at === -2 || t.path.at(-1) === station((t.at + 1) % n))
        : (t.elapsed === 0 || t.elapsed === t.duration) &&
          (t.at === -1 || here(t) === station(t.at)))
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
        load.since <= s.time &&
        (load.pay === undefined ||
          (Number.isFinite(load.pay) && load.pay >= 0)))
    )
  }
  // A line starts and ends at a town's existing station. Bends stay where
  // they were placed, even beside a station.
  function stakes(s: State, points: number[]) {
    return points.map((p, i) => {
      if (i > 0 && i < points.length - 1) return p
      const station = s.stations[near(p)] ?? -1
      return station >= 0 ? station : p
    })
  }
  // Digital straight line between survey stakes. Shared edges are paid for once.
  function survey(s: State, points: number[]) {
    const known = new Set(s.track.map(([a, b]) => key(a, b)))
    const edges: Edge[] = [],
      stops: Edge[] = []
    let cost = 0,
      bridges = 0,
      grades = 0,
      error = ''
    if (!points.every(valid))
      return {
        edges,
        stops,
        cost,
        bridges,
        grades,
        error: 'Outside the valley',
      }
    for (const p of [points[0], points.at(-1)!]) {
      if (p === undefined) continue
      const town = near(p)
      if (town < 0 || water(p)) {
        error = 'Finish on land in a shaded town area.'
        continue
      }
      if (s.stations[town] >= 0 && s.stations[town] !== p)
        error = 'Use the existing station for ' + towns[town].name + '.'
      if (s.stations[town] < 0 && !stops.some(([i]) => i === town)) {
        stops.push([town, p])
        cost += depot
      }
    }
    if (points.length < 2 || near(points[0]) === near(points.at(-1)!))
      error = 'Choose two different towns.'
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i],
        dx = x(b) - x(a),
        dy = y(b) - y(a)
      const steps = Math.max(Math.abs(dx), Math.abs(dy))
      let u = a
      for (let j = 1; j <= steps; j++) {
        const v = cell(
          Math.round(x(a) + (dx * j) / steps),
          Math.round(y(a) + (dy * j) / steps),
        )
        if (!known.has(key(u, v))) {
          known.add(key(u, v))
          edges.push([u, v])
          const bridge = isBridge(u, v)
          const grade = hills(u) || hills(v)
          if (bridge) bridges++
          if (grade) grades++
          cost +=
            (distance(u, v) > 1 ? 210 : 150) +
            (bridge ? 380 : 0) +
            (grade ? 240 : 0)
        }
        u = v
      }
    }
    const planned = [...s.stations]
    for (const [i, p] of stops) planned[i] = p
    if (
      !error &&
      sites.some(
        (site) => planned.filter((p) => p >= 0 && covers(p, site.p)).length > 1,
      )
    )
      error = 'A site is already served by another station.'
    if (!error && !cost)
      error = 'Track already built. Open Trains to start service.'
    if (!error && cost > s.cash) error = 'Insufficient funds.'
    const first = Math.min(...catalog(year(s)).map((e) => e.price))
    if (!error && !s.trains.length && cost + first > s.cash)
      error =
        'Reserve $' + first.toLocaleString('en-US') + ' for your first engine.'
    return { edges, stops, cost, bridges, grades, error }
  }
  function build(s: State, points: number[]) {
    const q = survey(s, points)
    if (q.error) return false
    for (const [i, p] of q.stops) {
      s.stations[i] = p
      s.stationOwners[i] = player
      s.opened[i] = months(s.calendar, s.time)
      const area = coverage(p),
        m = s.markets[i]
      const [initial] = makeMarkets([area])
      for (const c of area.outputs)
        if (!industry[i].outputs.includes(c)) m.stock[c] = initial.stock[c]
      for (const c of area.buys)
        if (!industry[i].buys.includes(c)) m.orders[c] = initial.orders[c]
    }
    s.track.push(...q.edges.map(([a, b]): Track => [a, b, player]))
    post(s, 'construction', -q.cost)
    return true
  }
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
    if (!(s.stations[town] >= 0) || s.shops[town] || s.cash < shopPrice)
      return false
    s.shops[town] = true
    post(s, 'construction', -shopPrice)
    return true
  }
  // Labels each town with its connected network, or -1 without a station.
  function networks(s: State) {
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
  // more track is laid.
  const routes = new WeakMap<
    object,
    { length: number; paths: Map<number, number[]> }
  >()
  function route(s: State, start: number, end: number) {
    let known = routes.get(s.track)
    if (known?.length !== s.track.length) {
      known = { length: s.track.length, paths: new Map() }
      routes.set(s.track, known)
    }
    const id = start * cols * rows + end
    let path = known.paths.get(id)
    if (!path) known.paths.set(id, (path = search(s, start, end)))
    return [...path]
  }
  function search(s: State, start: number, end: number): number[] {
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
      for (const [u, v] of s.track) {
        if (u !== p && v !== p) continue
        const n = u === p ? v : u,
          d = dist.get(p)! + distance(p, n)
        if (d < (dist.get(n) ?? Infinity)) {
          dist.set(n, d)
          prev.set(n, p)
          open.add(n)
        }
      }
    }
    return []
  }

  const tripTime = (
    path: number[],
    model: { speed: number; drag: number },
    cars: number,
  ) =>
    Math.ceil(
      (path.slice(1).reduce((sum, p, i) => sum + distance(path[i], p), 0) *
        (1 + model.drag * Math.max(0, cars - 1))) /
        model.speed,
    )
  // The next town on the route that will take this cargo, or -1. A stop back at
  // the same town does not count.
  function destination(s: State, stops: Stop[], i: number, cargo: Traffic) {
    const areas = profiles(s.stations)
    for (let k = 1; k < stops.length; k++) {
      const { town } = stops[(i + k) % stops.length]
      if (town === stops[i].town) continue
      if (cargo === 'Passengers' || areas[town].buys.includes(cargo))
        return town
    }
    return -1
  }
  const supplies = (s: State, town: number): Traffic[] => [
    'Passengers',
    'Mail',
    ...profiles(s.stations)[town].outputs,
  ]
  // The cars leaving each stop if everything on the list is loaded. Two laps
  // are enough to settle, since no load rides for longer than one. A train that
  // changes route starts from the next stop with the loads it has.
  function consists(
    s: State,
    stops: Stop[],
    cars: Car[] = [],
    first = 0,
    seen = (_cars: Car[]) => {},
  ) {
    const result: Car[][] = []
    for (let n = 0; n < 2 * stops.length; n++) {
      const i = (first + n) % stops.length
      const stop = stops[i]
      const kept = cars.filter((car) => car.load && car.load.to !== stop.town)
      cars = couple(kept, stop.cars).map((car) => ({
        ...car,
        load: car.load ?? {
          from: stop.town,
          to: destination(s, stops, i, car.cargo),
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
  function planError(s: State, stops: Stop[]) {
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
    for (const [i, { town, cars }] of stops.entries())
      for (const cargo of cars) {
        if (!supplies(s, town).includes(cargo))
          return towns[town].name + ' does not supply ' + cargo + '.'
        if (destination(s, stops, i, cargo) < 0)
          return 'No other stop buys ' + cargo + '.'
      }
    if (stops.every((stop) => !stop.cars.length)) return 'Add at least one car.'
    if (longest(s, stops) > maxCars)
      return 'A train can pull ' + maxCars + ' cars at most.'
    return ''
  }
  // What each stop's cars would earn at today's rates, leaving without delay.
  function forecast(s: State, stops: Stop[], engine: string) {
    const model = engineModel(engine)!
    const cars = consists(s, stops)
    const legs = stops.map((stop, i) =>
      tripTime(
        pathBetween(s, stop.town, stops[(i + 1) % stops.length].town),
        model,
        cars[i].length,
      ),
    )
    const loads = stops.map((stop, i) =>
      [...new Set(stop.cars)].map((cargo) => {
        const to = destination(s, stops, i, cargo)
        let seconds = 0
        for (let k = i; ; k = (k + 1) % stops.length) {
          seconds += legs[k]
          if (stops[(k + 1) % stops.length].town === to) break
        }
        const pay =
          rate(
            cargo,
            distance(towns[stop.town].p, towns[to].p),
            seconds,
            year(s),
          ) * (doubled(s, to) ? 2 : 1)
        return { cargo, to, seconds, pay }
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
            : price > s.cash
              ? 'Insufficient funds.'
              : '')
    return { price, error }
  }
  function dispatch(s: State, stops: Stop[], engine: string) {
    const { error, price } = service(s, stops, engine)
    if (error) return false
    post(s, 'equipment', -price)
    const path = pathBetween(s, stops[0].town, stops[1].town)
    const train: Train = {
      id: s.nextTrain++,
      owner: player,
      engine,
      bought: months(s.calendar, s.time),
      serviced: -1,
      priority: false,
      stops: copyStops(stops),
      at: 0,
      moving: false,
      path,
      elapsed: 0,
      duration: tripTime(path, engineModel(engine)!, stops[0].cars.length),
      cars: [],
      revenue: 0,
      trips: 0,
      receipts: [0, 0],
    }
    s.trains.push(train)
    stand(s, train, Math.floor(s.time))
    return true
  }
  // Where a waiting train is. A new one has not used its first leg yet.
  const here = (t: Train) => (t.elapsed ? t.path.at(-1)! : t.path[0])
  // Loads that can still be picked up for a buyer. Inbound materials reserve
  // warehouse space until they are converted into finished goods.
  function available(s: State, from: number, to: number, cargo: Traffic) {
    if (cargo === 'Passengers') return s.passengers.waiting[from][to]
    const buyer = s.markets[to],
      site = coverage(s.stations[to]).sites.find((f) => f.input === cargo)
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
      t.cars = couple(t.cars, stop.cars)
      for (const car of t.cars) board(s, t, car, second)
      if (!readyToLeave(t)) return
    } else t.cars = t.cars.filter((car) => car.load)
    t.priority =
      !!s.priority &&
      s.priority.stocked[s.stations.indexOf(here(t))] &&
      carries(t.cars, s.priority)
    const next = t.stops[(t.at + 1) % t.stops.length].town
    t.path = route(s, here(t), s.stations[next])
    t.duration = tripTime(t.path, engineModel(t.engine)!, t.cars.length)
    t.elapsed = 0
    t.moving = true
  }
  function board(s: State, t: Train, car: Car, second: number) {
    const from = t.stops[t.at].town
    const { cargo, load } = car
    if (load && (load.from !== from || load.pay !== undefined)) return
    const to = load?.to ?? destination(s, t.stops, t.at, cargo)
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
    const saved = !t.moving && here(t) === s.stations[from]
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
    const found = stops.findIndex((stop) => stop.town === town)
    const keeps = ({ load }: Car) =>
      !!load &&
      (t.moving
        ? load.to === town || stops.some((stop) => stop.town === load.to)
        : load.from !== town && stops.some((stop) => stop.town === load.to))
    return { town, found, keeps }
  }
  function rerouteError(s: State, t: Train, stops: Stop[]) {
    const error = planError(s, stops)
    if (error) return error
    const { town, found, keeps } = transfer(s, t, stops)
    if (found < 0 && !pathBetween(s, town, stops[0].town).length)
      return 'No track leads from this train to the first stop.'
    let most = 0
    const kept = t.cars.filter((car) => keeps(car) && car.load!.to !== town)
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
    const duration = tripTime(t.path, model, t.cars.length)
    // A moving train must not land on a station, which would skip an arrival.
    const along = t.moving ? t.elapsed : 0
    const moved = along
      ? Math.min(
          duration - 1,
          Math.max(1, Math.round((along * duration) / t.duration)),
        )
      : 0
    post(s, 'equipment', -model.price)
    t.engine = engine
    t.elapsed = t.moving || !t.elapsed ? moved : duration
    t.duration = duration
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
  // Bills for the open month, then a new month.
  function closeMonth(s: State) {
    const month = s.books.length - 1
    const bill = (yearly: number) => -Math.round(yearly / 12)
    post(
      s,
      'trainUpkeep',
      s.trains.reduce((sum, t) => sum + bill(yearlyUpkeep(s, t, month)), 0),
    )
    const stations = s.stations.filter((p) => p >= 0).length
    post(
      s,
      'lineUpkeep',
      bill(stations * upkeep.station + s.track.length * upkeep.segment),
    )
    const december = month % 12 === 11
    if (december && s.cash < 0)
      post(s, 'interest', Math.round(s.cash * overdraftRate))
    if (december) for (const t of s.trains) t.receipts = [0, t.receipts[0]]
    s.books.push(openBook(s.cash))
  }
  function fee(s: State, second = s.time) {
    if (!s.priority) return 0
    const { from, to, since } = s.priority
    return priorityFee(
      distance(towns[from].p, towns[to].p),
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
    const draw = () => {
      const { seed, value } = nextRandom(s.seed)
      s.seed = seed
      return value
    }
    const network = networks(s)
    const pairs = network.flatMap((n, from) =>
      network.flatMap((m, to) =>
        n >= 0 && n === m && from !== to ? [[from, to]] : [],
      ),
    )
    const connected = new Set(pairs.flat()).size
    const roll = draw()
    if (!pairs.length || roll >= priorityChance(connected, towns.length)) return
    const pick = <T>(list: T[]) => list[Math.floor(draw() * list.length)]
    const [from, to] = pick(pairs)
    const kinds = supplies(s, from)
      .filter((cargo) =>
        s.stations.some(
          (p, i) =>
            i !== from &&
            network[i] === network[from] &&
            (cargo === 'Passengers' || coverage(p).buys.includes(cargo)),
        ),
      )
      .map(payClass)
    s.priority = {
      kind: pick([...new Set(kinds)]),
      from,
      to,
      since: second,
      stocked: towns.map((_, i) => i === from),
    }
  }
  function arrive(s: State, t: Train, second: number) {
    t.moving = false
    t.at = t.at === -2 ? -1 : (t.at + 1) % t.stops.length
    const town = s.stations.indexOf(here(t))
    if (s.shops.some((shop, i) => shop && t.path.includes(s.stations[i])))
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
    const pay =
      load.pay ??
      rate(
        cargo,
        distance(towns[from].p, towns[to].p),
        second - since,
        date(s.calendar, since).year,
      )
    const receipt = Math.round(amount * pay * (doubled(s, to, second) ? 2 : 1))
    if (cargo === 'Passengers') {
      s.passengers.riders += amount
      s.passengers.fares += receipt
    } else {
      const buyer = s.markets[to]
      const site = coverage(s.stations[to]).sites.find((f) => f.input === cargo)
      buyer.delivered[cargo] += amount
      if (site) buyer.stock[site.output] += amount
      s.loads += amount
      s.earned += receipt
    }
    post(
      s,
      cargo === 'Passengers' ? 'fares' : cargo === 'Mail' ? 'mail' : 'freight',
      receipt,
    )
    t.revenue += receipt
    t.receipts[0] += receipt
    s.served[from] = s.served[to] = true
  }
  function tick(s: State, seconds: number) {
    if (!Number.isFinite(seconds) || seconds <= 0) return
    const start = Math.floor(s.time)
    s.time = Math.round((s.time + seconds) * 1e9) / 1e9
    // Advance in economic seconds. Process all arrivals before new departures.
    const areas = profiles(s.stations)
    for (let i = start + 1; i <= Math.floor(s.time); i++) {
      // The first second of a month closes the last one before anything else.
      if ((i - s.calendar.epoch) % s.calendar.secondsPerMonth === 0) {
        closeMonth(s)
        seekPriority(s, i)
      }
      if (s.priority && fee(s, i) < smallestFee) closePriority(s, 0)
      production(areas, s.markets, i)
      if (i % 6 === 0) replenish(s.passengers, demand)
      for (const t of s.trains)
        if (t.moving && ++t.elapsed === t.duration) arrive(s, t, i)
      for (const t of s.trains) if (!t.moving) stand(s, t, i)
    }
  }
  function position(t: Train, fraction = 0, offset = 0) {
    const { path } = t
    const lengths = path.slice(1).map((p, i) => distance(path[i], p))
    const phase = (t.elapsed + (t.moving ? fraction : 0)) / t.duration
    let left = phase * lengths.reduce((a, b) => a + b, 0) - offset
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
      angle: Math.atan2(dy, dx),
    }
  }

  // Version 1 had seven fixed lines, each with one train.
  function upgrade(raw: string) {
    if (scenario.id !== valley.id)
      throw Error('Legacy saves require Iron Valley')
    const old = JSON.parse(raw)
    const s = fresh()
    const legacy = [
      [0, 1, 3600],
      [2, 1, 3100],
      [1, 3, 7100],
      [4, 1, 8300],
      [2, 3, 9400],
      [4, 3, 4500],
      [0, 2, 4800],
    ]
    const trains = old.lines.map(({ id, elapsed }: Record<string, number>) => {
      const [a, b, pay] = legacy[id]
      s.cash = 1000000
      build(s, [towns[a].p, towns[b].p])
      const path = pathBetween(s, a, b)
      const duration = tripTime(path, engines[0], 1)
      return { a, b, path, elapsed, duration, pay, engine: 0 }
    })
    const { cash, earned, time, loads } = old
    const { stations, track } = s
    return migrate(
      JSON.stringify({ stations, track, trains, cash, earned, time, loads }),
    )
  }
  function migrate(raw: string) {
    if (scenario.id !== valley.id)
      throw Error('Legacy saves require Iron Valley')
    return restore(JSON.stringify(addGoods(JSON.parse(raw), world)))
  }

  function objective(s: State) {
    const served = s.served.filter(Boolean).length
    const contract = scenario.contract
    const delivered = contract
      ? s.markets.reduce((n, m) => n + m.delivered[contract.cargo], 0)
      : 0
    return {
      served,
      delivered,
      won:
        served === towns.length && (!contract || delivered >= contract.loads),
    }
  }
  return {
    scenario,
    sites,
    profiles,
    coverage,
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
    hills,
    near,
    industry,
    options,
    fresh,
    valid,
    restore,
    stakes,
    survey,
    build,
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
    fee,
    replaceEngine,
    retire,
    tick,
    position,
    upgrade,
    migrate,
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
  upgrade,
  migrate,
  objective,
} = createSimulation(valley)
