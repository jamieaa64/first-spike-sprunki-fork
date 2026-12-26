// Blocks, signals and towers, and which train may go next.
import { priced } from '../prices.ts'
import {
  blocksOf,
  type Block,
  rightOfWay,
  jamShare,
  type Order,
  towerPrice,
} from '../signals.ts'
import type { Train } from '../trains.ts'
import type { State, StatePart } from './state.ts'
import type { RoutesPart } from './routes.ts'
import type { LandPart } from './land.ts'

export function createSignals({
  key,
  x,
  y,
  isBridge,
  post,
  pathEffort,
  effort,
  isTunnel,
  washed,
  inTunnel,
}: LandPart & StatePart & RoutesPart) {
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

  // The blocks, with the trains in each counted once, since a large railway has
  // hundreds of both.
  function traffic(s: State) {
    const map = blocks(s)
    const ahead = (t: Train) => map.at(t.last, t.path[t.path.indexOf(t.last) + 1])
    const running = new Map<Block | undefined, number>()
    const count = (block: Block | undefined, n: number) =>
      running.set(block, (running.get(block) ?? 0) + n)
    for (const t of s.trains)
      if (t.moving && t.held === null) count(ahead(t), 1)
    const free = (block?: Block) =>
      !(s.washout && block?.edges.some(([a, b]) => washed(s, a, b))) &&
      (!s.dispatcher || (running.get(block) ?? 0) < (block?.double ? 2 : 1))
    return { around: map.around, ahead, count, free }
  }

  // Lets waiting trains into free blocks, and keeps the count up to date.
  function signalTrains(s: State, second: number) {
    const { ahead, count, free } = traffic(s)
    for (const t of s.trains.filter((t) => t.held !== null).sort(rightOfWay))
      while (t.held !== null && !t.paused) {
        const next = t.path[t.path.indexOf(t.last) + 1]
        const order = s.dispatcher ? orderAt(s, t.last, next) : undefined
        if (order === 'hold') break
        const block = ahead(t)
        if (!order && !free(block)) break
        if (order) s.overrides = without(s, t.last, next)
        t.forced = order === 'proceed'
        t.held = null
        count(block, 1)
        const { from, to } = segment(s, t)
        if (to.time > from.time) break
        count(block, -1)
        t.last = to.p
        t.held = second
        t.forced = false
      }
  }

  // Counts the trains kept waiting by others. A pause, a Hold signal and a
  // washed out bridge are not the traffic's fault.
  function countWaits(s: State) {
    const map = blocks(s)
    for (const t of s.trains) {
      if (t.held === null || t.paused) continue
      const p = t.last
      const q = t.path[t.path.indexOf(p) + 1]
      const block = map.at(p, q)
      if (orderAt(s, p, q) === 'hold') continue
      if (block?.edges.some(([a, b]) => washed(s, a, b))) continue
      t.waits[0]++
      const queue = s.queues.find(([a, b]) => a === p && b === q)
      if (queue) queue[2]++
      else s.queues.push([p, q, 1, 0])
    }
  }

  // The jammed signals, the one that delays trains most first.
  function jams(s: State) {
    if (!s.dispatcher) return []
    const year = 12 * s.calendar.secondsPerMonth
    const map = blocks(s)
    return s.queues
      .map(([p, q, now, before]) => ({ p, q, waited: Math.max(now, before) }))
      .filter(({ waited }) => waited >= jamShare * year)
      .sort((a, b) => b.waited - a.waited)
      .flatMap((queue) => {
        const block = map.at(queue.p, queue.q)
        return block ? [{ ...queue, years: queue.waited / year, block }] : []
      })
  }
  const jam = (s: State) => jams(s)[0] ?? null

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
    return priced(s, towerPrice) > s.cash ? 'Insufficient funds.' : ''
  }

  function buildTower(s: State, p: number) {
    if (towerError(s, p)) return false
    s.towers.push(p)
    s.queues = []
    post(s, 'construction', -priced(s, towerPrice))
    for (const t of s.trains) settle(s, t)
    return true
  }

  function setDispatcher(s: State, on: boolean) {
    s.dispatcher = on
    if (!on) s.unsignalled = true
    // Trains pass through each other without signals, so none is at risk.
    if (!on) for (const t of s.trains) t.forced = false
    signalTrains(s, Math.floor(s.time))
  }

  return {
    signal,
    blocks,
    segment,
    settle,
    blockAhead,
    occupants,
    clear,
    traffic,
    signalTrains,
    countWaits,
    jams,
    jam,
    orderAt,
    setSignal,
    towerError,
    buildTower,
    setDispatcher,
  }
}
export type SignalsPart = ReturnType<typeof createSignals>
