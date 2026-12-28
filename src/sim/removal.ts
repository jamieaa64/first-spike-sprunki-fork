// Taking up track.
import type { Track, State, StatePart } from './state.ts'
import { pace } from '../rules/finance.ts'
import type { Train } from '../rules/trains.ts'
import { engineModel } from '../engines/engines.ts'
import type { SignalsPart } from './signals.ts'
import type { LandPart } from './land.ts'
import type { TrackPart } from './track.ts'
import type { RoutesPart } from './routes.ts'
import type { SchedulesPart } from './schedules.ts'

// Share of plain track's price that its land brings when it is taken up.
export const landShare = 1 / 3

export function createRemoval({
  key,
  post,
  washed,
  here,
  route,
  tripTime,
  signal,
  settle,
  turnAt,
  inTunnel,
  water,
  plainCost,
  landCost,
  routeError,
}: LandPart &
  StatePart &
  RoutesPart &
  SignalsPart &
  TrackPart &
  SchedulesPart) {
  // The track that could go from a tile, one choice for each way out of it.
  // `whole` stretches run on until the next signal, switch or end of the line.
  // Otherwise only the track on the tile itself goes, one way at a time at a
  // signal or switch. A bridge, ferry or tunnel always goes whole.
  function stretches(s: State, p: number, whole = true) {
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
          if ((signal(s, q) && !water(q)) || met.length !== 2) continue
          if (!whole && q !== p && !water(q) && !inTunnel(s, q)) continue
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

  // Whether only a branch and the wrong half of its main line would be left at a
  // switch, a shape that cannot be laid.
  const leavesHairpin = (track: Track[], gone: Track[]) =>
    [...new Set(gone.flatMap(([a, b]) => [a, b]))].some((p) => {
      const left = track.flatMap(([a, b]) => (a === p ? [b] : b === p ? [a] : []))
      return left.length === 2 && turnAt(left[0], p, left[1]) > 2
    })

  // Where a train calls next. One whose route changed under way starts at the top.
  const nextStop = (t: Train) => t.stops[(Math.max(-1, t.at) + 1) % t.stops.length]

  // The land is sold. What was built on it is not.
  function removalQuote(s: State, p: number, q: number, whole = true) {
    const lines = stretches(s, p, whole).find((lines) =>
      lines.some(([a, b]) => key(a, b) === key(p, q)),
    )
    if (!lines) return { lines: [], price: 0, error: 'There is no track here.' }
    const gone = new Set(lines.map(([a, b]) => key(a, b)))
    const price = lines.reduce(
      (sum, [a, b]) =>
        sum + Math.round((plainCost(a, b) + landCost(s, a, b)) * landShare * pace(s.climate)),
      0,
    )
    const rest = {
      ...s,
      track: s.track.filter(([a, b]) => !gone.has(key(a, b))),
    }
    let error = lines.some(([a, b]) => washed(s, a, b))
      ? 'Wait until the bridge is rebuilt.'
      : leavesHairpin(rest.track, lines)
        ? 'What is left would turn back on itself. Remove the branch first.'
        : ''
    for (const t of s.trains) {
      if (error) break
      const { town } = nextStop(t)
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

  function removeTrack(s: State, p: number, q: number, whole = true) {
    const { lines, price, error } = removalQuote(s, p, q, whole)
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
        const { town } = nextStop(t)
        t.path = route(s, here(t), s.stations[town])
        t.elapsed = 0
        t.duration = tripTime(s, t.path, engineModel(t.engine)!, t.cars.length)
      }
    }
    post(s, 'construction', price)
    return true
  }

  return { stretches, removalQuote, removeTrack }
}
export type RemovalPart = ReturnType<typeof createRemoval>
