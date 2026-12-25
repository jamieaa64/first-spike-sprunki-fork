import { seats, passengerOffice, validOffice, replenish } from './passengers.ts'
import {
  openBook,
  validBooks,
  type Account,
  date,
  months,
  type Book,
  type Calendar,
} from './books.ts'
import {
  catalog,
  engineModel,
  engines,
  forSale,
  overdraftRate,
  upkeep,
} from './engines.ts'
import { rate, type Traffic } from './pay.ts'
import { valley, type Scenario } from './scenarios.ts'
import {
  catchment,
  options as marketOptions,
  markets as makeMarkets,
  validMarket,
  production,
  capacity,
  maxOrders,
  extraCar,
} from './market.ts'
export const depot = 8500
export const version = 6
// The only company so far. Rivals will bring their own IDs.
export const player = 'player'
// Versions 1 through 4 stored a position in this list.
const legacyEngines = ['sparrow', 'red-swift']
export { engines }
export type Edge = [number, number]
type Track = [...Edge, owner: string]
type Train = {
  id: number
  owner: string
  ridersByLeg: [number, number]

  a: number
  b: number
  path: number[]
  elapsed: number
  duration: number
  pay: number
  engine: string
  cargo: Traffic
  cars: number
  loaded: number
  revenue: number
  trips: number
  // Month of purchase, counted like the books. Replacing the engine resets it.
  bought: number
  // Receipts for this year and the last.
  receipts: [number, number]
}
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
  const fresh = (cash = scenario.cash) => ({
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
  // Everything in versions 3 and 4 belonged to the player and had no date.
  // The calendar starts now and prior cash becomes the opening balance.
  function identify(s: State) {
    s.version = 5
    s.towns = [...townIds]
    s.calendar = { ...fresh().calendar, epoch: Math.floor(s.time) }
    s.books = [openBook(s.cash)]
    s.stationOwners = s.stations.map((p) => (p >= 0 ? player : null))
    s.track = s.track.map(([a, b]) => [a, b, player])
    s.trains.forEach((t, i) => {
      t.id = i + 1
      t.owner = player
      t.engine = legacyEngines[t.engine as unknown as number]
    })
    s.nextTrain = s.trains.length + 1
  }
  // Costs start now. Existing engines count as new, and nothing is charged for
  // the years before.
  function addCosts(s: State) {
    s.version = version
    s.books = s.books.map((book) => ({ ...openBook(0), ...book }))
    s.served = towns.map((_, i) =>
      s.trains.some((t) => t.trips > 0 && (t.a === i || t.b === i)),
    )
    for (const t of s.trains) {
      t.bought = months(s.calendar, s.time)
      t.receipts = [0, 0]
    }
  }
  function restore(data: string): State {
    const s: State = JSON.parse(data)
    if (![undefined, 5, version].includes(s.version))
      throw Error('Save is from a different version')
    const built = new Set(s.track.map(([a, b]) => key(a, b)))
    // Saves from the single-map release predate scenario IDs.
    if (s.scenarioId === undefined) s.scenarioId = valley.id
    if (s.version === undefined && s.passengers === undefined) {
      if (s.trains.some((t) => t.cargo === 'Passengers'))
        throw Error('Missing passenger ledger')
      s.passengers = passengerOffice(demand)
      for (const t of s.trains) t.ridersByLeg = [0, 0]
    }
    if (s.scenarioId !== scenario.id)
      throw Error('Save belongs to a different scenario')
    if (s.version === undefined) identify(s)
    if (s.version === 5) addCosts(s)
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
          t.receipts.length === 2 &&
          t.receipts.every((n) => Number.isSafeInteger(n) && n >= 0) &&
          t.path.length > 1 &&
          t.path.every(valid) &&
          t.path[0] === s.stations[t.a] &&
          t.path.at(-1) === s.stations[t.b] &&
          t.path.slice(1).every((p, i) => built.has(key(t.path[i], p))) &&
          engineModel(t.engine) &&
          options(t.a, t.b, s.stations).includes(t.cargo) &&
          t.ridersByLeg.length === 2 &&
          t.ridersByLeg.every((n) => Number.isSafeInteger(n) && n >= 0) &&
          Number.isInteger(t.cars) &&
          t.cars >= 1 &&
          t.cars <= 4 &&
          Number.isInteger(t.loaded) &&
          t.loaded >= 0 &&
          t.loaded <= t.cars * (t.cargo === 'Passengers' ? seats : 1) &&
          Number.isSafeInteger(t.duration) &&
          t.duration > 0 &&
          [t.revenue, t.trips, t.elapsed].every(
            (v) => Number.isSafeInteger(v) && v >= 0,
          ) &&
          t.elapsed < 2 * t.duration &&
          Number.isFinite(t.elapsed) &&
          Number.isFinite(t.pay) &&
          t.pay >= 0,
      )
    )
      throw Error('Invalid save')
    return s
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
            (distance(u, v) > 1 ? 2100 : 1500) +
            (bridge ? 3800 : 0) +
            (grade ? 2400 : 0)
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
    const start = s.stations[a],
      end = s.stations[b]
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
        (1 + model.drag * (cars - 1))) /
        model.speed,
    )
  // The current rate for a trip that takes this long.
  function quote(
    s: State,
    t: Pick<Train, 'a' | 'b' | 'cargo' | 'duration'>,
    second: number,
  ) {
    return rate(
      t.cargo,
      distance(towns[t.a].p, towns[t.b].p),
      t.duration,
      date(s.calendar, second).year,
    )
  }
  function service(
    s: State,
    a: number,
    b: number,
    engine: string,
    cargo: Traffic = options(a, b, s.stations)[0] ?? 'Mail',
    cars = 1,
  ) {
    const path = pathBetween(s, a, b),
      model = engineModel(engine)
    const duration = model ? tripTime(path, model, cars) : 0
    const input = profiles(s.stations)[a]?.sites.find(
      (site) => site.output === cargo,
    )?.input
    const pay =
      path.length && model ? quote(s, { a, b, cargo, duration }, s.time) : 0
    const price = (model?.price ?? 0) + extraCar * (cars - 1)
    const error =
      !model || !forSale(model, year(s))
        ? 'Choose an engine that is for sale.'
        : !path.length
          ? 'Connect two stations first.'
          : !options(a, b, s.stations).includes(cargo)
            ? 'No market for this cargo.'
            : !Number.isInteger(cars) || cars < 1 || cars > 4
              ? 'Choose one to four cars.'
              : s.trains.some(
                    (t) =>
                      t.cargo === cargo &&
                      ((t.a === a && t.b === b) ||
                        (cargo === 'Passengers' && t.a === b && t.b === a)),
                  )
                ? cargo === 'Passengers'
                  ? 'A shuttle already serves both directions.'
                  : 'This cargo already has service.'
                : price > s.cash
                  ? 'Insufficient funds.'
                  : input &&
                      !s.trains.some((t) => t.b === a && t.cargo === input)
                    ? 'Start a ' +
                      input +
                      ' service to ' +
                      towns[a].name +
                      ' first.'
                    : ''
    return {
      train: {
        id: s.nextTrain,
        owner: player,
        a,
        b,
        path,
        engine,
        elapsed: 0,
        duration,
        pay,
        cargo,
        cars,
        loaded: 0,
        trips: 0,
        revenue: 0,
        bought: months(s.calendar, s.time),
        receipts: [0, 0] as [number, number],
        ridersByLeg: [0, 0] as [number, number],
      },
      price,
      error,
    }
  }
  // A departure reserves both cargo and buyer orders. Inbound materials
  // reserve warehouse space until converted into finished goods at arrival.
  function available(s: State, t: Train) {
    if (t.cargo === 'Passengers')
      return Math.min(t.cars * seats, s.passengers.waiting[t.a][t.b])
    const buyer = s.markets[t.b],
      site = coverage(s.stations[t.b]).sites.find((f) => f.input === t.cargo)
    const inTransit = s.trains.reduce(
      (n, other) =>
        n + (other.b === t.b && other.cargo === t.cargo ? other.loaded : 0),
      0,
    )
    const room = site
      ? capacity - buyer.stock[site.output] - inTransit
      : capacity
    return Math.max(
      0,
      Math.min(
        t.cars,
        s.markets[t.a].stock[t.cargo],
        buyer.orders[t.cargo],
        room,
      ),
    )
  }
  // Pay is fixed when a train is loaded and holds until it is delivered.
  function load(s: State, t: Train, second = s.time) {
    board(s, t)
    if (t.loaded) t.pay = quote(s, t, second)
  }
  function board(s: State, t: Train) {
    if (t.cargo === 'Passengers') {
      const [from, to] = t.elapsed === 0 ? [t.a, t.b] : [t.b, t.a]
      t.loaded = Math.min(t.cars * seats, s.passengers.waiting[from][to])
      s.passengers.waiting[from][to] -= t.loaded
      return
    }
    t.loaded = available(s, t)
    s.markets[t.a].stock[t.cargo] -= t.loaded
    s.markets[t.b].orders[t.cargo] -= t.loaded
  }
  function dispatch(
    s: State,
    a: number,
    b: number,
    engine: string,
    cargo?: Traffic,
    cars = 1,
  ) {
    const { train, error, price } = service(s, a, b, engine, cargo, cars)
    if (error) return false
    post(s, 'equipment', -price)
    s.nextTrain++
    load(s, train)
    s.trains.push(train)
    return true
  }
  const age = (s: State, t: Train, month = months(s.calendar, s.time)) =>
    Math.floor((month - t.bought) / 12)
  const yearlyUpkeep = (s: State, t: Train, month?: number) =>
    upkeep.train(engineModel(t.engine)!.price, t.cars, age(s, t, month))
  // The new engine takes over at once, as in the original. The train keeps its
  // place on the line, its load and the rate that load was picked up at.
  function replaceEngine(s: State, id: number, engine: string) {
    const t = s.trains.find((t) => t.id === id),
      model = engineModel(engine)
    if (!t || !model || !forSale(model, year(s)) || model.price > s.cash)
      return false
    const duration = tripTime(t.path, model, t.cars)
    const returning = t.elapsed >= t.duration
    const along = t.elapsed - (returning ? t.duration : 0)
    // Never land on a station, which would skip or repeat an arrival.
    const moved = along
      ? Math.min(
          duration - 1,
          Math.max(1, Math.round((along * duration) / t.duration)),
        )
      : 0
    post(s, 'equipment', -model.price)
    t.engine = engine
    t.duration = duration
    t.elapsed = moved + (returning ? duration : 0)
    t.bought = months(s.calendar, s.time)
    return true
  }
  // Anything aboard is lost and earns nothing. Its order opens again.
  function retire(s: State, id: number) {
    const i = s.trains.findIndex((t) => t.id === id)
    if (i < 0) return false
    const [t] = s.trains.splice(i, 1)
    if (t.cargo !== 'Passengers') {
      const { orders } = s.markets[t.b]
      orders[t.cargo] = Math.min(maxOrders, orders[t.cargo] + t.loaded)
    }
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
  function deliver(s: State, t: Train) {
    const amount = t.loaded * t.pay,
      site = coverage(s.stations[t.b]).sites.find((f) => f.input === t.cargo),
      buyer = s.markets[t.b]
    if (t.cargo === 'Passengers') {
      s.passengers.riders += t.loaded
      s.passengers.fares += amount
      t.ridersByLeg[t.elapsed === 0 ? 1 : 0] += t.loaded
    } else {
      buyer.delivered[t.cargo] += t.loaded
      if (site) buyer.stock[site.output] += t.loaded
      s.loads += t.loaded
      s.earned += amount
    }
    post(
      s,
      t.cargo === 'Passengers'
        ? 'fares'
        : t.cargo === 'Mail'
          ? 'mail'
          : 'freight',
      amount,
    )
    t.revenue += amount
    t.receipts[0] += amount
    if (t.loaded) {
      t.trips++
      s.served[t.a] = s.served[t.b] = true
    }
    t.loaded = 0
  }
  function tick(s: State, seconds: number) {
    if (!Number.isFinite(seconds) || seconds <= 0) return
    const start = Math.floor(s.time)
    s.time = Math.round((s.time + seconds) * 1e9) / 1e9
    // Advance in economic seconds. Process all arrivals before new departures.
    const areas = profiles(s.stations)
    for (let i = start + 1; i <= Math.floor(s.time); i++) {
      // The first second of a month closes the last one before anything else.
      if ((i - s.calendar.epoch) % s.calendar.secondsPerMonth === 0)
        closeMonth(s)
      production(areas, s.markets, i)
      if (i % 6 === 0) replenish(s.passengers, demand)
      for (const t of s.trains) {
        if (t.cargo !== 'Passengers' && !t.loaded && t.elapsed === 0) continue
        t.elapsed = (t.elapsed + 1) % (2 * t.duration)
        if (
          t.elapsed === t.duration ||
          (t.cargo === 'Passengers' && t.elapsed === 0)
        )
          deliver(s, t)
      }
      for (const t of s.trains)
        if (
          !t.loaded &&
          (t.elapsed === 0 ||
            (t.cargo === 'Passengers' && t.elapsed === t.duration))
        )
          load(s, t, i)
    }
  }
  function position(t: Train, fraction = 0, offset = 0) {
    const phase =
        (t.elapsed +
          (t.loaded || t.elapsed || t.cargo === 'Passengers' ? fraction : 0)) /
        t.duration,
      reverse = phase >= 1
    const path = reverse ? [...t.path].reverse() : t.path
    const lengths = path.slice(1).map((p, i) => distance(path[i], p))
    let left = (phase % 1) * lengths.reduce((a, b) => a + b, 0) - offset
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

  // Preserve the original transaction history and existing services during upgrade.
  function upgrade(raw: string) {
    if (scenario.id !== valley.id)
      throw Error('Legacy saves require Iron Valley')
    const old = JSON.parse(raw)
    const s = fresh(1000000)
    const legacy = [
      [0, 1, 3600],
      [2, 1, 3100],
      [1, 3, 7100],
      [4, 1, 8300],
      [2, 3, 9400],
      [4, 3, 4500],
      [0, 2, 4800],
    ]
    for (const { id, elapsed } of old.lines) {
      const [a, b, pay] = legacy[id]
      s.cash = 1000000
      build(s, [towns[a].p, towns[b].p])
      const { train } = service(s, a, b, 'sparrow')
      s.trains.push({ ...train, elapsed, pay })
      s.nextTrain++
    }
    return migrate(
      JSON.stringify({
        ...s,
        cash: old.cash,
        calendar: { ...s.calendar, epoch: Math.floor(old.time) },
        books: [openBook(old.cash)],
        earned: old.earned,
        time: old.time,
        loads: old.loads,
      }),
    )
  }

  // Earlier trains retain their per-car rate. Unserved or incompatible
  // commodities fall back to mail so old networks can keep operating.
  function migrate(raw: string) {
    if (scenario.id !== valley.id)
      throw Error('Legacy saves require Iron Valley')
    const s: State = JSON.parse(raw)
    const legacy = profiles(s.stations)
    s.markets = makeMarkets(legacy)
    s.passengers = passengerOffice(demand)
    const supported = new Set<number>()
    for (let pass = 0; pass < industry.length; pass++) {
      for (const t of s.trains) {
        const site = legacy[t.a].sites[0]
        if (
          (!site.input || supported.has(t.a)) &&
          legacy[t.b].sites[0].input === site.output
        )
          supported.add(t.b)
      }
    }
    for (const t of s.trains) {
      t.cargo =
        legacy[t.a].sites[0].input && !supported.has(t.a)
          ? 'Mail'
          : options(t.a, t.b)[0]
      t.ridersByLeg = [0, 0]
      t.cars = 1
      t.loaded = 0
      t.trips = 0
      t.revenue = 0
      t.elapsed = Math.floor(t.elapsed) % (2 * t.duration)
    }
    for (const t of s.trains)
      if (t.elapsed < t.duration) {
        board(s, t)
        if (!t.loaded) t.elapsed = 0
      }
    return restore(JSON.stringify(s))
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
    service,
    available,
    dispatch,
    year,
    age,
    yearlyUpkeep,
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
