// The way between two squares and how long it takes, with tunnels and bridges
// that a flood has taken.
import type { Track, Edge, State } from './state.ts'
import { climb } from '../rules/grades.ts'
import {
  type Engine,
  engineModel,
  ferrySpeed,
  levelSpeed,
  strain,
  travelSeconds,
} from '../engines/engines.ts'
import type { Train } from '../rules/trains.ts'
import type { LandPart } from './land.ts'

export function createRoutes({
  key,
  cols,
  rows,
  isBridge,
  isFerry,
  heights,
  distance,
  valid,
}: LandPart) {
  const washed = (s: State, a: number, b: number) =>
    !!s.washout?.some(([u, v]) => key(u, v) === key(a, b))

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

  // The quickest way between two stations over the player's track.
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

  // The percentage climb from one tile to the next, or below zero going down.
  // Bridges and ferries are level.
  const grade = (u: number, v: number) =>
    isBridge(u, v) || isFerry(u, v) ? 0 : (heights[v] - heights[u]) / distance(u, v)

  // What hills and ferries cost a train, next to level track.
  const pullOf = (model: Engine, cars: number) => ({
    strain: strain(model, cars),
    ferry: Math.max(1, levelSpeed(model, cars) / ferrySpeed),
  })
  type Pull = ReturnType<typeof pullOf>
  const ordinary: Pull = {
    ...pullOf(engineModel('american')!, 3),
    strain: 1,
  }

  // The time a segment takes, measured in tiles of level track. A tunnel is
  // level. Without a train's own pull it is that of an ordinary one.
  const effort = (u: number, v: number, tunnel: boolean, pull = ordinary) =>
    distance(u, v) *
    (isFerry(u, v)
      ? pull.ferry
      : tunnel
        ? 1
        : 1 + pull.strain * (climb(grade(u, v)) - 1))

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

  // The quickest way for an ordinary train, which can go around a hill. Every
  // train takes it, whatever its engine.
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

  const pathEffort = (s: State, path: number[], pull: Pull) =>
    path
      .slice(1)
      .reduce(
        (sum, p, i) =>
          sum + effort(path[i], p, isTunnel(s, path[i], p), pull),
        0,
      )

  const pullOfTrain = (t: Train) =>
    pullOf(engineModel(t.engine)!, t.cars.length)

  // How far along its path a train is when this part of its time is gone.
  function covered(s: State, t: Train, part: number) {
    const { path } = t
    const pull = pullOfTrain(t)
    if (part >= 1) return pathLength(path)
    let left = part * pathEffort(s, path, pull)
    let along = 0
    for (let i = 1; i < path.length; i++) {
      const cost = effort(
        path[i - 1],
        path[i],
        isTunnel(s, path[i - 1], path[i]),
        pull,
      )
      const far = distance(path[i - 1], path[i])
      if (left < cost) return along + (far * left) / cost
      left -= cost
      along += far
    }
    return along
  }

  const tripTime = (s: State, path: number[], model: Engine, cars: number) =>
    travelSeconds(pathEffort(s, path, pullOf(model, cars)), model, cars)

  // Where a waiting train is. A new one has not used its first leg yet.
  const here = (t: Train) => (t.elapsed ? t.path.at(-1)! : t.path[0])

  // The last tile a moving train has reached.
  function tileOf(s: State, t: Train) {
    const along = covered(s, t, t.elapsed / t.duration)
    return t.path
      .filter((_, i) => pathLength(t.path.slice(0, i + 1)) <= along + 1e-9)
      .at(-1)!
  }

  return {
    washed,
    isTunnel,
    inTunnel,
    pathBetween,
    route,
    grade,
    effort,
    pathLength,
    pathEffort,
    pullOfTrain,
    covered,
    tripTime,
    here,
    tileOf,
  }
}
export type RoutesPart = ReturnType<typeof createRoutes>
