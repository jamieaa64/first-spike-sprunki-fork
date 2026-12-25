export const cols = 22,
  rows = 14,
  size = 40
export const x = (p: number) => p % cols
export const y = (p: number) => Math.floor(p / cols)
export const cell = (a: number, b: number) => a + b * cols
export const towns = [
  { name: 'Pine Ridge', p: cell(3, 3), cargo: 'Timber' },
  { name: 'Mill Creek', p: cell(9, 7), cargo: 'Lumber' },
  { name: 'Fairfield', p: cell(5, 11), cargo: 'Grain' },
  { name: 'Kingsport', p: cell(18, 10), cargo: 'Mail' },
  { name: 'Iron Hill', p: cell(16, 3), cargo: 'Ore' },
].map((t) => ({ ...t, x: x(t.p) * size + 20, y: y(t.p) * size + 20 }))
export const river = (h: number) =>
  510 + 36 * Math.sin(h / 61) + 14 * Math.cos(h / 26)
export const water = (p: number) =>
  Math.floor(river(y(p) * size + 20) / size) === x(p)
const bank = (p: number) => x(p) * size + 20 - river(y(p) * size + 20)
export const isBridge = (u: number, v: number) =>
  water(u) || water(v) || bank(u) * bank(v) < 0
export const hills = (p: number) => x(p) >= 14 && y(p) < 3
export const near = (p: number) =>
  towns.findIndex(
    (t) => Math.max(Math.abs(x(t.p) - x(p)), Math.abs(y(t.p) - y(p))) <= 1,
  )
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
}
export const fresh = () => ({
  cash: 85000,
  earned: 0,
  loads: 0,
  time: 0,
  stations: towns.map(() => -1),
  track: [] as Edge[],
  trains: [] as Train[],
})
export type State = ReturnType<typeof fresh>
const distance = (a: number, b: number) => Math.hypot(x(a) - x(b), y(a) - y(b))
const key = (a: number, b: number) =>
  Math.min(a, b) * cols * rows + Math.max(a, b)
export const valid = (p: number) =>
  Number.isInteger(p) && p >= 0 && p < cols * rows
export function restore(data: string): State {
  const s: State = JSON.parse(data)
  if (
    ![s.cash, s.earned, s.loads, s.time].every(
      (v) => Number.isFinite(v) && v >= 0,
    ) ||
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
        t.duration > 0 &&
        Number.isFinite(t.elapsed) &&
        Number.isFinite(t.pay),
    )
  )
    throw Error('Invalid save')
  return s
}
// Digital straight line between survey stakes. Shared edges are paid for once.
export function survey(s: State, points: number[]) {
  const known = new Set(s.track.map(([a, b]) => key(a, b)))
  const edges: Edge[] = [],
    stops: Edge[] = []
  let cost = 0,
    bridges = 0,
    grades = 0,
    error = ''
  if (!points.every(valid))
    return { edges, stops, cost, bridges, grades, error: 'Outside the valley' }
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
export function build(s: State, points: number[]) {
  const q = survey(s, points)
  if (q.error) return false
  for (const [i, p] of q.stops) s.stations[i] = p
  s.track.push(...q.edges)
  s.cash -= q.cost
  return true
}
// Shortest physical distance through shared track and junctions.
export function pathBetween(s: State, a: number, b: number) {
  const start = s.stations[a],
    end = s.stations[b]
  if (!valid(start) || !valid(end) || start === end) return []
  const dist = new Map([[start, 0]]),
    prev = new Map<number, number>(),
    open = new Set([start])
  while (open.size) {
    const p = [...open].reduce((i, j) => (dist.get(i)! < dist.get(j)! ? i : j))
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
export function service(s: State, a: number, b: number, engine: number) {
  const path = pathBetween(s, a, b),
    model = engines[engine]
  const length = path
    .slice(1)
    .reduce((sum, p, i) => sum + distance(path[i], p), 0)
  const duration = Math.ceil(length / (model?.speed || 1))
  const pay = path.length
    ? 1400 + 300 * Math.round(distance(towns[a].p, towns[b].p))
    : 0
  const error =
    !model || !path.length
      ? 'Connect two stations first.'
      : s.trains.some((t) => t.a === a && t.b === b)
        ? 'Already running in this direction.'
        : model.price > s.cash
          ? 'Insufficient funds.'
          : ''
  return { train: { a, b, path, engine, elapsed: 0, duration, pay }, error }
}
export function dispatch(s: State, a: number, b: number, engine: number) {
  const { train, error } = service(s, a, b, engine)
  if (error) return false
  s.cash -= engines[engine].price
  s.trains.push(train)
  return true
}
export function tick(s: State, seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return
  s.time += seconds
  for (const t of s.trains) {
    const count = (v: number) => Math.floor((v + t.duration) / (2 * t.duration))
    const loads = count(t.elapsed + seconds) - count(t.elapsed)
    t.elapsed += seconds
    s.loads += loads
    s.cash += loads * t.pay
    s.earned += loads * t.pay
  }
}
export function position(t: Train) {
  const phase = (t.elapsed / t.duration) % 2,
    reverse = phase >= 1
  const path = reverse ? [...t.path].reverse() : t.path
  const lengths = path.slice(1).map((p, i) => distance(path[i], p))
  let left = (phase % 1) * lengths.reduce((a, b) => a + b, 0)
  let i = 0
  while (i < lengths.length - 1 && left >= lengths[i]) left -= lengths[i++]
  const a = path[i],
    b = path[i + 1],
    dx = x(b) - x(a),
    dy = y(b) - y(a)
  return {
    x: x(a) + (dx * left) / lengths[i],
    y: y(a) + (dy * left) / lengths[i],
    angle: Math.atan2(dy, dx),
  }
}

// Preserve the original transaction history and existing services during upgrade.
export function upgrade(raw: string) {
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
  return restore(
    JSON.stringify({
      ...s,
      cash: old.cash,
      earned: old.earned,
      time: old.time,
      loads: old.loads,
    }),
  )
}
