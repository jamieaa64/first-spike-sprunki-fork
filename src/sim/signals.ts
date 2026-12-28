// Blocks, signals and towers, and which train may go next.
import {
  blocksOf,
  type Block,
  rightOfWay,
  rank,
  patienceMonths,
  jamShare,
  type Order,
  towerPrice,
} from '../rules/signals.ts'
import type { Train } from '../rules/trains.ts'
import type { State, StatePart } from './state.ts'
import type { RoutesPart } from './routes.ts'
import type { LandPart } from './land.ts'

export function createSignals({
  key,
  x,
  y,
  isBridge,
  isFerry,
  post,
  pathEffort,
  pullOfTrain,
  covered,
  distance,
  effort,
  isTunnel,
  washed,
  inTunnel,
}: LandPart & StatePart & RoutesPart) {
  // Where two tracks run into one, trains wait for each other, so there are
  // signals without a tower. They hold until the track changes.
  const ends = new WeakMap<object, { length: number; at: Set<number> }>()
  function narrows(s: State) {
    let known = ends.get(s.track)
    if (known?.length !== s.track.length) {
      const [one, two] = [false, true].map(
        (double) =>
          new Set(
            s.track.flatMap(([a, b, , both]) => (both === double ? [a, b] : [])),
          ),
      )
      known = {
        length: s.track.length,
        at: new Set([...two].filter((p) => one.has(p))),
      }
      ends.set(s.track, known)
    }
    return known.at
  }
  const signal = (s: State, p: number) =>
    s.stations.includes(p) || s.towers.includes(p) || narrows(s).has(p)
  // Every square with signals.
  const signalled = (s: State) => [
    ...new Set([...s.stations.filter((p) => p >= 0), ...s.towers, ...narrows(s)]),
  ]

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
  function marks(s: State, t: Train) {
    const { path, duration } = t
    const pull = pullOfTrain(t)
    const total = pathEffort(s, path, pull)
    let along = 0
    return path.flatMap((p, i) => {
      if (i) along += effort(path[i - 1], p, isTunnel(s, path[i - 1], p), pull, path[i - 2])
      if (i === path.length - 1) return [{ p, i, time: duration }]
      if (i && !signal(s, p)) return []
      return [
        {
          p,
          i,
          time: Math.min(duration - 1, Math.floor((along / total) * duration)),
        },
      ]
    })
  }

  // The stretch between two signals that a train is on, or waits to enter.
  function segment(s: State, t: Train) {
    const all = marks(s, t)
    const i = all.findIndex((mark) => mark.i === t.step)
    return { from: all[i], to: all[i + 1] }
  }

  // Puts a running train past every signal behind it, after signals change. One
  // that waited at a signal that is gone runs on.
  function settle(s: State, t: Train) {
    if (!t.moving) return
    const all = marks(s, t)
    if (t.held !== null) {
      if (all.some(({ i }) => i === t.step)) return
      t.held = null
    }
    const { p, i } = all.filter(({ time }) => time <= t.elapsed).at(-1)!
    t.last = p
    t.step = i
  }

  const blockAhead = (s: State, t: Train) =>
    blocks(s).at(t.last, t.path[t.step + 1])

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
    const ahead = (t: Train) =>
      map.at(t.last, t.path[t.step + 1])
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
    const turns = rightOfWay(
      second,
      patienceMonths * s.calendar.secondsPerMonth,
    )
    for (const t of s.trains.filter((t) => t.held !== null).sort(turns))
      while (t.held !== null && !t.paused) {
        const next = t.path[t.step + 1]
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
        t.step = to.i
        t.held = second
        t.forced = false
      }
    pullOver(s)
  }

  // The pieces of track a train is on during the next second.
  function sweep(s: State, t: Train) {
    const { path, elapsed, duration } = t
    const from = covered(s, t, elapsed / duration)
    const to = covered(s, t, Math.min(1, (elapsed + 1) / duration))
    let along = 0
    return path.slice(1).flatMap((p, i) => {
      const start = along
      along += distance(path[i], p)
      return start < to && along > from ? [[path[i], p]] : []
    })
  }

  // With signals off, a train that meets or is passed by one of a higher class
  // waits in a siding until that one is by. So does the younger of two that
  // meet in one class, but not one that follows another. Two tracks have room
  // for both.
  function pullOver(s: State) {
    for (const t of s.trains) t.aside = false
    if (s.dispatcher) return
    const double = new Set(
      s.track.filter((line) => line[3]).map(([a, b]) => key(a, b)),
    )
    // The best class running over each piece, by direction.
    const taken = new Map<string, number>()
    const running = s.trains.filter(
      (t) => t.moving && t.held === null && !t.broken,
    )
    for (const t of running.sort(
      (a, b) => rank(a.cars) - rank(b.cars) || a.id - b.id,
    )) {
      const own = rank(t.cars)
      const pieces = sweep(s, t).filter(([a, b]) => !double.has(key(a, b)))
      t.aside = pieces.some(
        ([a, b]) =>
          taken.has(`${b},${a}`) || (taken.get(`${a},${b}`) ?? own) < own,
      )
      if (!t.aside)
        for (const [a, b] of pieces)
          if (!taken.has(`${a},${b}`)) taken.set(`${a},${b}`, own)
    }
  }

  // Counts the trains kept waiting by others. A pause, a Hold signal and a
  // washed out bridge are not the traffic's fault.
  function countWaits(s: State) {
    const map = blocks(s)
    for (const t of s.trains) {
      if (t.held === null || t.paused) continue
      const p = t.last
      const q = t.path[t.step + 1]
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
    if (ends.some((q) => isFerry(p, q))) return 'No towers on ferries.'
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

  function setDispatcher(s: State, on: boolean) {
    s.dispatcher = on
    // A year counts as signalled if they are on before the first train runs.
    if (!on) s.unsignalled = true
    else if (!s.trains.length) s.unsignalled = false
    // Trains pass through each other without signals, so none is at risk.
    if (!on) for (const t of s.trains) t.forced = false
    signalTrains(s, Math.floor(s.time))
  }

  return {
    signal,
    signalled,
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
