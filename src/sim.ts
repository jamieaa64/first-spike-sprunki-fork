import { valley, type Scenario } from './scenarios.ts'
import {
  goods,
  options as marketOptions,
  markets as makeMarkets,
  validMarket,
  production,
  capacity,
  extraCar,
  type Cargo,
} from './market.ts'
export const depot = 8500
export const engines = [
  { name: 'Sparrow', price: 16000, speed: 1 },
  { name: 'Red Swift', price: 29000, speed: 1.6 },
]
export type Edge = [number, number]
type Train = {
  a: number
  b: number
  path: number[]
  elapsed: number
  duration: number
  pay: number
  engine: number
  cargo: Cargo
  cars: number
  loaded: number
  revenue: number
  trips: number
}
export function createSimulation(scenario: Scenario) {
  const { cols, rows, river } = scenario
  const size = 40
  const industry = scenario.towns.map((t) => t.industry)
  const options = (a: number, b: number) => marketOptions(industry, a, b)
  const x = (p: number) => p % cols
  const y = (p: number) => Math.floor(p / cols)
  const cell = (a: number, b: number) => a + b * cols

  const towns = scenario.towns.map(({ name, col, row }) => ({
    name,
    p: cell(col, row),
    x: col * size + 20,
    y: row * size + 20,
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
  const fresh = () => ({
    scenarioId: scenario.id,
    cash: scenario.cash,
    markets: makeMarkets(industry),
    earned: 0,
    loads: 0,
    time: 0,
    stations: towns.map(() => -1),
    track: [] as Edge[],
    trains: [] as Train[],
  })
  type State = ReturnType<typeof fresh>
  const distance = (a: number, b: number) =>
    Math.hypot(x(a) - x(b), y(a) - y(b))
  const key = (a: number, b: number) =>
    Math.min(a, b) * cols * rows + Math.max(a, b)
  const valid = (p: number) => Number.isInteger(p) && p >= 0 && p < cols * rows
  function restore(data: string): State {
    const s: State = JSON.parse(data)
    // Saves from the single-map release predate scenario IDs.
    if (s.scenarioId === undefined) s.scenarioId = valley.id
    if (s.scenarioId !== scenario.id)
      throw Error('Save belongs to a different scenario')
    if (
      ![s.cash, s.earned, s.loads, s.time].every(
        (v) => Number.isFinite(v) && v >= 0,
      ) ||
      s.markets.length !== towns.length ||
      !s.markets.every(validMarket) ||
      s.stations.length !== towns.length ||
      !s.stations.every(
        (p, i) => p === -1 || (valid(p) && near(p) === i && !water(p)),
      ) ||
      !s.track.every(
        ([a, b]) =>
          valid(a) && valid(b) && distance(a, b) > 0 && distance(a, b) < 1.5,
      ) ||
      !s.trains.every(
        (t) =>
          t.path.length > 1 &&
          t.path.every(valid) &&
          t.path[0] === s.stations[t.a] &&
          t.path.at(-1) === s.stations[t.b] &&
          engines[t.engine] &&
          options(t.a, t.b).includes(t.cargo) &&
          Number.isInteger(t.cars) &&
          t.cars >= 1 &&
          t.cars <= 4 &&
          Number.isInteger(t.loaded) &&
          t.loaded >= 0 &&
          t.loaded <= t.cars &&
          Number.isSafeInteger(t.duration) &&
          t.duration > 0 &&
          [t.revenue, t.trips, t.elapsed].every(
            (v) => Number.isSafeInteger(v) && v >= 0,
          ) &&
          t.elapsed < 2 * t.duration &&
          Number.isFinite(t.elapsed) &&
          Number.isFinite(t.pay),
      )
    )
      throw Error('Invalid save')
    return s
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
    if (!error && !cost)
      error = 'Track already built. Open Trains to start service.'
    if (!error && cost > s.cash) error = 'Insufficient funds.'
    if (!error && !s.trains.length && cost + engines[0].price > s.cash)
      error = 'Reserve $16,000 for your first engine.'
    return { edges, stops, cost, bridges, grades, error }
  }
  function build(s: State, points: number[]) {
    const q = survey(s, points)
    if (q.error) return false
    for (const [i, p] of q.stops) s.stations[i] = p
    s.track.push(...q.edges)
    s.cash -= q.cost
    return true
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

  function service(
    s: State,
    a: number,
    b: number,
    engine: number,
    cargo: Cargo = options(a, b)[0] ?? 'Mail',
    cars = 1,
  ) {
    const path = pathBetween(s, a, b),
      model = engines[engine]
    const length = path
      .slice(1)
      .reduce((sum, p, i) => sum + distance(path[i], p), 0)
    const duration = Math.ceil(
      (length * (1 + 0.12 * (cars - 1))) / (model?.speed || 1),
    )
    const pay =
      path.length && goods[cargo]
        ? goods[cargo].rate +
          (cargo === 'Mail' ? 110 : 300) *
            Math.round(distance(towns[a].p, towns[b].p))
        : 0
    const price = (model?.price ?? 0) + extraCar * (cars - 1)
    const error =
      !model || !path.length
        ? 'Connect two stations first.'
        : !options(a, b).includes(cargo)
          ? 'No market for this cargo.'
          : !Number.isInteger(cars) || cars < 1 || cars > 4
            ? 'Choose one to four cars.'
            : s.trains.some((t) => t.a === a && t.b === b && t.cargo === cargo)
              ? 'This cargo already has service.'
              : price > s.cash
                ? 'Insufficient funds.'
                : cargo !== 'Mail' &&
                    industry[a].input &&
                    !s.trains.some(
                      (t) => t.b === a && t.cargo === industry[a].input,
                    )
                  ? 'Start a ' +
                    industry[a].input +
                    ' service to ' +
                    towns[a].name +
                    ' first.'
                  : ''
    return {
      train: {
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
      },
      price,
      error,
    }
  }
  // A departure reserves both cargo and buyer orders. Inbound materials
  // reserve warehouse space until converted into finished goods at arrival.
  function available(s: State, t: Train) {
    const buyer = s.markets[t.b],
      site = industry[t.b]
    const inTransit = s.trains.reduce(
      (n, other) =>
        n + (other.b === t.b && other.cargo === t.cargo ? other.loaded : 0),
      0,
    )
    const room =
      site.input === t.cargo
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
  function load(s: State, t: Train) {
    t.loaded = available(s, t)
    s.markets[t.a].stock[t.cargo] -= t.loaded
    s.markets[t.b].orders[t.cargo] -= t.loaded
  }
  function dispatch(
    s: State,
    a: number,
    b: number,
    engine: number,
    cargo?: Cargo,
    cars = 1,
  ) {
    const { train, error, price } = service(s, a, b, engine, cargo, cars)
    if (error) return false
    s.cash -= price
    load(s, train)
    s.trains.push(train)
    return true
  }
  function deliver(s: State, t: Train) {
    const amount = t.loaded * t.pay,
      site = industry[t.b],
      buyer = s.markets[t.b]
    buyer.delivered[t.cargo] += t.loaded
    if (site.input === t.cargo) buyer.stock[site.output] += t.loaded
    s.loads += t.loaded
    s.cash += amount
    s.earned += amount
    t.revenue += amount
    t.trips++
    t.loaded = 0
  }
  function tick(s: State, seconds: number) {
    if (!Number.isFinite(seconds) || seconds <= 0) return
    const start = Math.floor(s.time)
    s.time = Math.round((s.time + seconds) * 1e9) / 1e9
    // Advance in economic seconds. Process all arrivals before new departures.
    for (let i = start + 1; i <= Math.floor(s.time); i++) {
      production(industry, s.markets, i)
      for (const t of s.trains) {
        if (!t.loaded && t.elapsed === 0) continue
        t.elapsed = (t.elapsed + 1) % (2 * t.duration)
        if (t.elapsed === t.duration) deliver(s, t)
      }
      for (const t of s.trains) if (!t.elapsed && !t.loaded) load(s, t)
    }
  }
  function position(t: Train, fraction = 0, offset = 0) {
    const phase =
        (t.elapsed + (t.loaded || t.elapsed ? fraction : 0)) / t.duration,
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
    for (const { id, elapsed } of old.lines) {
      const [a, b, pay] = legacy[id]
      s.cash = 1000000
      build(s, [towns[a].p, towns[b].p])
      const { train } = service(s, a, b, 0)
      s.trains.push({ ...train, elapsed, pay })
    }
    return migrate(
      JSON.stringify({
        ...s,
        cash: old.cash,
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
    s.markets = makeMarkets(industry)
    const supported = new Set<number>()
    for (let pass = 0; pass < industry.length; pass++) {
      for (const t of s.trains) {
        const site = industry[t.a]
        if (
          (!site.input || supported.has(t.a)) &&
          industry[t.b].input === site.output
        )
          supported.add(t.b)
      }
    }
    for (const t of s.trains) {
      t.cargo =
        industry[t.a].input && !supported.has(t.a)
          ? 'Mail'
          : options(t.a, t.b)[0]
      t.cars = 1
      t.loaded = 0
      t.trips = 0
      t.revenue = 0
      t.elapsed = Math.floor(t.elapsed) % (2 * t.duration)
    }
    for (const t of s.trains)
      if (t.elapsed < t.duration) {
        load(s, t)
        if (!t.loaded) t.elapsed = 0
      }
    return restore(JSON.stringify(s))
  }

  function objective(s: State) {
    const served = new Set(
      s.trains.filter((t) => t.trips > 0).flatMap((t) => [t.a, t.b]),
    ).size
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
