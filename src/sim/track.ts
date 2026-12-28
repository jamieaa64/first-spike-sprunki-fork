// Laying track, bridges, tunnels, ferries and second track, and what they cost.
import { steepGrade } from '../rules/grades.ts'
import {
  type Edge,
  type Track,
  player,
  type State,
  type StatePart,
} from './state.ts'
import { tunnelPrice, longestTunnel, tunnelDepth } from '../rules/tunnels.ts'
import { bridgeType, bridgeTypes, type BridgeKind } from '../rules/bridges.ts'
import { pace } from '../rules/finance.ts'
import { doublingRate, type Block } from '../rules/signals.ts'
import { catalog } from '../engines/engines.ts'
import { depot } from '../rules/stations.ts'
import { achieve } from './achievements.ts'
import { milesPerSquare, whole } from '../rules/units.ts'
import type { LandPart } from './land.ts'
import type { CoveragePart } from './coverage.ts'
import type { RoutesPart } from './routes.ts'
import type { SignalsPart } from './signals.ts'

// The price of land in a town, against open country (R, tile.ml). In open country
// land is a fifth of the price of track for each of the two squares it joins.
const villageLand = 5
const cityLand = 10
// Round lengths of line worth writing down.
const marks = [1000, 5000, 10000]

export function createTrack({
  stock,
  span,
  lineScale,
  money,
  key,
  distance,
  cell,
  x,
  y,
  isBridge,
  isFerry,
  hills,
  water,
  heights,
  sea,
  valid,
  blockAt,
  towns,
  terrain,
  year,
  post,
  washed,
  grade,
  turnAt,
  inTunnel,
  settle,
  signal,
  blocks,
  occupants,
  clear,
}: LandPart &
  Pick<CoveragePart, 'blockAt'> &
  StatePart &
  RoutesPart &
  SignalsPart) {
  const each = lineScale ?? milesPerSquare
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

  // A bridge or ferry has no room for a junction, so no square of water may have
  // more than two pieces of track.
  function branchesOnWater(lines: readonly (Edge | Track)[]) {
    const pieces = new Map<number, number>()
    return lines.some(([a, b]) =>
      [a, b].some((p) => {
        if (!water(p)) return false
        pieces.set(p, (pieces.get(p) ?? 0) + 1)
        return pieces.get(p)! > 2
      }),
    )
  }

  // As in the original, a bridge runs straight over one river square, from land to
  // land (M 52). It may cross at 45 degrees. Older track is left alone.
  function crookedBridge(laid: readonly Track[], edges: Edge[]) {
    const river = (p: number) => water(p) && !sea(p)
    const over = new Set(edges.flat().filter(river))
    if (!over.size) return false
    const banks = new Map<number, number[]>()
    for (const [a, b] of [...laid, ...edges])
      for (const [p, q] of [[a, b], [b, a]])
        if (over.has(p)) banks.set(p, [...(banks.get(p) ?? []), q])
    return [...banks].some(
      ([p, ends]) =>
        ends.some(water) || ends.length !== 2 || ends[0] + ends[1] !== 2 * p,
    )
  }

  // Track runs straight through a station (R, trackmap.ml). At most two pieces meet
  // there, one opposite the other, so lines branch off outside it.
  function straightAt(lines: readonly (Edge | Track)[], p: number) {
    const ends = lines.flatMap(([a, b]) => (a === p ? [b] : b === p ? [a] : []))
    return ends.length < 2 || (ends.length === 2 && ends[0] + ends[1] === 2 * p)
  }

  // The shapes the original allows (M 50-51). A line turns by a right angle at
  // most. One line may branch off at a square, at 45 degrees from straight track,
  // and none may cross. Only squares that new track touches are checked.
  function shapeError(s: State, edges: Edge[]) {
    const lines = [...s.track, ...edges]
    const known = new Set(lines.map(([a, b]) => key(a, b)))
    if (
      edges.some(
        ([u, v]) =>
          x(u) !== x(v) &&
          y(u) !== y(v) &&
          known.has(key(cell(x(u), y(v)), cell(x(v), y(u)))),
      )
    )
      return 'Track cannot cross your own track.'
    const touched = new Map<number, (Edge | Track)[]>(
      edges.flat().map((p) => [p, []]),
    )
    for (const line of lines) {
      touched.get(line[0])?.push(line)
      touched.get(line[1])?.push(line)
    }
    for (const [p, met] of touched) {
      if (s.stations.includes(p) && !straightAt(met, p))
        return 'Track runs straight through a station. Turn or branch off outside it.'
      const ends = met.map(([a, b]) => (a === p ? b : a))
      if (water(p) && ends.length < 2)
        return 'A bridge or ferry must reach land on both sides.'
      if (ends.length > 3)
        return 'Track cannot cross your own track, and only one line can branch off at a square.'
      if (ends.length === 3) {
        const branch = ends.find((_, i) => {
          const [a, b] = ends.filter((_, j) => j !== i)
          return turnAt(a, p, b) === 0
        })
        if (
          branch === undefined ||
          ends.some((q) => q !== branch && turnAt(q, p, branch) === 2)
        )
          return 'A line can only branch off straight track, and at a gentle angle.'
      }
      if (ends.length === 2) {
        const turn = turnAt(ends[0], p, ends[1])
        if (turn > 2) return 'Track cannot turn back on itself.'
        if (turn === 2 && met.some((line) => line[3]))
          return 'Two tracks cannot turn at a right angle.'
      }
    }
    return ''
  }

  // The squares where a line turns at a right angle, or more sharply where a branch
  // is all that was left of a switch.
  const corners = new WeakMap<object, { length: number; squares: Set<number> }>()
  function sharpTurns(s: State) {
    let known = corners.get(s.track)
    if (known?.length !== s.track.length) {
      const ends = new Map<number, number[]>()
      for (const [a, b] of s.track)
        for (const [p, q] of [[a, b], [b, a]])
          ends.set(p, [...(ends.get(p) ?? []), q])
      known = {
        length: s.track.length,
        squares: new Set(
          [...ends].flatMap(([p, met]) =>
            met.length === 2 && turnAt(met[0], p, met[1]) >= 2 ? [p] : [],
          ),
        ),
      }
      corners.set(s.track, known)
    }
    return known.squares
  }

  const rivalLines = (s: State) =>
    s.rivals.flatMap((rival) => rival.routes.flatMap((route) => route.edges))

  // Track and open land under it (R, tilemap.ml).
  const plainCost = (u: number, v: number) =>
    (distance(u, v) > 1 ? 15000 : 10000) * span

  // What the land of a square costs above open country, against it. On the small
  // maps the plain price covers towns too.
  function townLand(s: State, p: number) {
    const kind = terrain && blockAt(p, s.sites, s.people)?.kind
    return kind ? (kind === 'city' ? cityLand : villageLand) - 1 : 0
  }
  // A tunnel passes under it.
  const landCost = (s: State, u: number, v: number) =>
    Math.round(
      (plainCost(u, v) / 5) * (townLand(s, u) + townLand(s, v)),
    )

  const edgeCost = (
    s: State,
    u: number,
    v: number,
    works: Track[4] = 'trestle',
  ) =>
    plainCost(u, v) +
    (works === 'tunnel' ? 0 : landCost(s, u, v)) +
    (works === 'tunnel'
      ? Math.round(tunnelPrice * span * distance(u, v))
      : isBridge(u, v)
        ? bridgeType(works as BridgeKind).price
        : 0)

  // A ferry costs the same as plain track, as in the original.
  // What it costs today. The books of worth leave the economy out.
  const priceOfTrack = (s: State, u: number, v: number, works?: Track[4]) =>
    Math.round(edgeCost(s, u, v, works) * pace(s.climate))

  const bridgesForSale = (s: State) =>
    bridgeTypes.filter((type) => type.year <= year(s))

  // The segments of one bridge: those that share a river tile.
  function crossing(s: State, a: number, b: number) {
    const found = new Set<Track>()
    const river = (p: number) => water(p) && !sea(p)
    const open = [a, b].filter(river)
    const seen = new Set(open)
    for (const line of s.track)
      if (key(line[0], line[1]) === key(a, b)) found.add(line)
    while (open.length) {
      const p = open.pop()!
      for (const line of s.track) {
        if (line[0] !== p && line[1] !== p) continue
        if (!isBridge(line[0], line[1])) continue
        found.add(line)
        for (const q of [line[0], line[1]])
          if (river(q) && !seen.has(q)) {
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

  // Replacing a bridge costs the full price of the new one.
  function upgradeQuote(s: State, a: number, b: number, kind: BridgeKind) {
    const type = bridgeType(kind)
    const lines = crossing(s, a, b)
    const price = lines.reduce(
      (n, [, , , double]) =>
        n +
        Math.round(type.price * pace(s.climate) * (double ? 1 + doublingRate : 1)),
      0,
    )
    const error = washed(s, a, b)
      ? 'Wait until the bridge is rebuilt.'
      : !lines.some(
            ([, , , , now]) =>
              now && bridgeType(now as BridgeKind).risk > type.risk,
          )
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

  // Where a tunnel can replace part of a line. As in the original it runs
  // straight and level, so it comes out where the ground is no higher than
  // where it went in, starting from the lower or the higher side. It passes
  // under open land only.
  function bores(s: State, squares: number[]) {
    const used = new Set(s.track.flatMap(([a, b]) => [a, b]))
    const mouths = new Set(
      s.track.flatMap(([a, b, , , works]) =>
        works === 'tunnel' ? [a, b] : [],
      ),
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
        const before = squares[i + n - 1]
        if (p - before !== step || isBridge(before, p) || isFerry(before, p))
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

  // Where a long line would turn on a bridge, moves the bank before or after it so
  // that the bridge is straight.
  function straighten(run: number[]) {
    const dry = (p: number) => valid(p) && !water(p)
    const joins = (p: number, q: number | undefined) =>
      q !== undefined && distance(p, q) < 2 && p !== q
    for (let i = 1; i < run.length - 1; i++) {
      const [before, over, after] = [run[i - 1], run[i], run[i + 1]]
      if (!water(over) || sea(over) || before + after === 2 * over) continue
      const [far, close] = [2 * over - before, 2 * over - after]
      if (dry(before) && dry(far) && joins(far, run[i + 2])) run[i + 1] = far
      else if (dry(after) && dry(close) && joins(close, run[i - 2]))
        run[i - 1] = close
    }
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
      const run = Array.from({ length: steps + 1 }, (_, j) =>
        cell(
          Math.round(x(a) + (dx * j) / steps),
          Math.round(y(a) + (dy * j) / steps),
        ),
      )
      straighten(run)
      squares.push(...run.slice(1))
    }
    const tunnels = tunnel ? bores(s, squares) : []
    const under = new Set(
      tunnels.flatMap((bore) => bore.slice(1).map((p, i) => key(bore[i], p))),
    )
    const known = new Set(s.track.map(([a, b]) => key(a, b)))
    const edges: Edge[] = []
    // The steep pieces, each from its lower end to its upper one.
    const steep: { from: number; to: number; percent: number }[] = []
    let cost = 0,
      land = 0,
      bridges = 0,
      ferries = 0,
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
      land += Math.round(landCost(s, u, v) * pace(s.climate))
      const rise = grade(u, v)
      const percent = Math.abs(rise)
      steepest = Math.max(steepest, percent)
      if (percent >= steepGrade)
        steep.push(
          rise > 0 ? { from: u, to: v, percent } : { from: v, to: u, percent },
        )
      if (isBridge(u, v)) bridges++
      if (isFerry(u, v)) ferries++
      if (hills(u) || hills(v)) grades++
    }
    const sharp = squares.filter(
      (p, i) =>
        i > 0 &&
        i < squares.length - 1 &&
        turnAt(squares[i - 1], p, squares[i + 1]) === 2,
    ).length
    return { edges, cost, land, bridges, ferries, grades, steepest, steep, sharp, tunnels }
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
    if (edges.some(([u, v]) => foreign(u, v, ends)))
      return "You cannot cross a rival's track."
    if (edges.some((edge) => edge.some((p) => inTunnel(s, p))))
      return 'Track cannot cross or join a tunnel.'
    if (branchesOnWater([...s.track, ...edges]))
      return 'Track cannot branch off on a bridge or ferry.'
    if (crookedBridge(s.track, edges))
      return 'A bridge must go straight over one river square, from land to land.'
    return bridges && bridgeType(bridge).year > year(s)
      ? 'That bridge is not for sale yet.'
      : ''
  }

  // Leaves a new railway enough for its first engine and any depots still
  // needed to run it.
  function budgetError(s: State, cost: number, depots = 0) {
    if (cost > s.cash) return 'Insufficient funds.'
    const first =
      Math.min(...catalog(year(s), stock).map((e) => e.price)) +
      depots * depot
    if (s.trains.length || cost + first <= s.cash) return ''
    return (
      'Reserve ' +
      money(first) +
      (depots
        ? ' for stations and your first engine.'
        : ' for your first engine.')
    )
  }

  const stationCount = (s: State) => s.stations.filter((p) => p >= 0).length

  // Track can run anywhere on land, and over open water by ferry, with or without stations.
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
            shapeError(s, line.edges) ||
            (!line.cost
              ? 'There is already track here.'
              : budgetError(s, line.cost, Math.max(0, 2 - stationCount(s))))
    return { ...line, error }
  }

  const lineMiles = (s: State) =>
    s.track.reduce((sum, [a, b]) => sum + distance(a, b), 0) * each

  function addTrack(
    s: State,
    { edges, tunnels }: ReturnType<typeof measure>,
    bridge: BridgeKind,
  ) {
    const under = new Set(
      tunnels.flatMap((bore) => bore.slice(1).map((p, i) => key(bore[i], p))),
    )
    const second = Math.floor(s.time)
    if (!s.track.length && edges.length)
      achieve(s, second, 'The first track was laid. The railroad is founded.')
    const before = lineMiles(s)
    s.queues = []
    s.track.push(
      ...edges.map(([a, b]): Track => [
        a,
        b,
        player,
        false,
        under.has(key(a, b))
          ? 'tunnel'
          : isFerry(a, b)
            ? 'ferry'
            : isBridge(a, b)
              ? bridge
              : null,
      ]),
    )
    for (const t of s.trains) settle(s, t)
    const after = lineMiles(s)
    for (const mark of marks)
      if (before < mark && after >= mark)
        achieve(s, second, `${whole(mark)} miles of track.`)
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

  // The rest of a line with a trestle, a tunnel, a ferry or a right angle in it can
  // still have two tracks (M 54).
  const cornered = (s: State, [a, b]: Track) =>
    sharpTurns(s).has(a) || sharpTurns(s).has(b)
  const takesTwo = (s: State, line: Track) =>
    !cornered(s, line) && roomForTwo(line)
  const roomForTwo = ([, , , , works]: Track) =>
    works !== 'tunnel' &&
    works !== 'ferry' &&
    (!works || bridgeType(works).double)
  const toDouble = (s: State, lines: Track[]) =>
    lines.filter((line) => !line[3] && takesTwo(s, line))

  // A second track along these pieces, where there is room for one.
  function doublingQuote(s: State, pieces: Track[]) {
    const lines = toDouble(s, pieces)
    const cost = Math.round(
      lines.reduce(
        (sum, [a, b, , , bridge]) => sum + priceOfTrack(s, a, b, bridge),
        0,
      ) * doublingRate,
    )
    const single = pieces.filter((line) => !line[3])
    const works = new Set(single.map((line) => line[4]))
    const error = s.receivership
      ? 'Repay every bond before laying more track.'
      : lines.some(([a, b]) => washed(s, a, b))
        ? 'Wait until the bridge is rebuilt.'
        : lines.length
          ? cost > s.cash
            ? 'Insufficient funds.'
            : ''
          : !single.length
            ? 'There are two tracks here already.'
            : single.some((line) => cornered(s, line))
              ? 'A right angle turn carries one track.'
            : works.has('tunnel')
              ? 'A tunnel carries one track.'
              : works.has('ferry')
                ? 'A ferry carries one track.'
                : 'A wooden trestle carries one track. Replace the bridge first.'
    return { lines, cost, error }
  }

  // The pieces of track between squares in a row.
  function along(s: State, squares: number[]) {
    const steps = new Set(squares.slice(1).map((p, i) => key(squares[i], p)))
    return s.track.filter(([a, b]) => steps.has(key(a, b)))
  }
  const doubleQuote = (s: State, squares: number[]) =>
    doublingQuote(s, along(s, squares))
  const doubleAlong = (s: State, squares: number[]) =>
    double(s, along(s, squares))

  function double(s: State, pieces: Track[]) {
    const { lines, cost, error } = doublingQuote(s, pieces)
    if (error) return false
    post(s, 'construction', -cost)
    const edges = new Set(lines.map(([a, b]) => key(a, b)))
    s.queues = []
    s.track = s.track.map(([a, b, owner, double, bridge]): Track => [
      a,
      b,
      owner,
      double || edges.has(key(a, b)),
      bridge,
    ])
    s.overrides = s.overrides.filter(([p]) => signal(s, p))
    for (const t of s.trains) settle(s, t)
    return true
  }

  // Lays a second track through the block that holds this piece.
  function doubleTrack(s: State, a: number, b: number) {
    const block = blocks(s).at(a, b)
    return !!block && double(s, block.edges as Track[])
  }

  const blocksAt = (s: State, p: number) =>
    blocks(s)
      .around(p)
      .map((block) => {
        // What a second track would cover.
        const { lines: room, cost, error } = doublingQuote(
          s,
          block.edges as Track[],
        )
        return {
        ...block,
        cost,
        error,
        room,
        trains: occupants(s, block).map((t) => t.id),
        // Another train can enter now.
        clear: clear(s, block),
        }
      })

  return {
    trespass,
    straightAt,
    cornered,
    plainCost,
    landCost,
    edgeCost,
    priceOfTrack,
    bridgesForSale,
    bridges,
    upgradeQuote,
    upgradeBridge,
    measure,
    trackError,
    budgetError,
    stationCount,
    trackQuote,
    addTrack,
    layTrack,
    doubleTrack,
    doubleQuote,
    doubleAlong,
    blocksAt,
  }
}
export type TrackPart = ReturnType<typeof createTrack>
