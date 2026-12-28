// Floods, washed out bridges, breakdowns and collisions.
import { called } from '../rules/iron.ts'
import type { Edge, State, StatePart } from './state.ts'
import { floodsStrike } from '../rules/career.ts'
import { date, months } from '../rules/books.ts'
import { floodGrace, bridgeType, type BridgeKind } from '../rules/bridges.ts'
import { breakdownChance, engineModel, repairTime } from '../engines/engines.ts'
import type { Train } from '../rules/trains.ts'
import { crashGap, crashSteps } from '../rules/signals.ts'
import type { PlacesPart } from './places.ts'
import type { TrackPart } from './track.ts'
import type { RoutesPart } from './routes.ts'
import type { SignalsPart } from './signals.ts'
import type { LandPart } from './land.ts'
import type { TrainsPart } from './trains.ts'

export function createAccidents({
  distance,
  x,
  y,
  key,
  report,
  random,
  quiet,
  ailing,
  nearest,
  route,
  tripTime,
  covered,
  washed,
  segment,
  signalled,
  blockAhead,
  bridges,
  retire,
  unload,
  age,
  serviced,
}: LandPart &
  StatePart &
  PlacesPart &
  RoutesPart &
  SignalsPart &
  TrackPart &
  TrainsPart) {
  // Each January the lost bridge opens again, or a flood may take another.
  function flood(s: State, second: number) {
    const place = ([a]: Edge) => nearest(s, a)
    if (s.washout) {
      report(
        s,
        'The bridge near ' + place(s.washout[0]) + ' has been rebuilt.',
        second,
      )
      s.washout = null
      return
    }
    if (!floodsStrike(s.level)) return
    if (months(s.calendar, second) < floodGrace * 12) return
    const lost = bridges(s).find(
      (lines) =>
        random(s) <
        Math.max(
          ...lines.map(([, , , , kind]) => bridgeType(kind as BridgeKind).risk),
        ),
    )
    if (!lost) return
    s.washout = lost.map(([a, b]): Edge => [a, b])
    report(
      s,
      'A flood has washed out the bridge near ' +
        place(s.washout[0]) +
        '. It takes a year to rebuild.',
      second,
    )
    // Trains still at the platform may leave another way.
    for (const t of s.trains)
      if (t.moving && t.held !== null && !t.step) {
        t.path = route(s, t.path[0], t.path.at(-1)!)
        t.duration = tripTime(s, t.path, engineModel(t.engine)!, t.cars.length)
      }
  }

  // An old engine out on the line may break down as a month begins. Its age and
  // service are those of the month just billed.
  function breakDown(s: State, second: number) {
    const month = months(s.calendar, second) - 1
    for (const t of s.trains) {
      if (!t.moving || t.held !== null || t.broken) continue
      const chance = breakdownChance(age(s, t, month), serviced(s, t, month))
      if (!chance || random(s) >= chance / 12) continue
      t.broken = repairTime
      const what = stricken(s, t, second) ? 'has died of dysentery' : 'has broken down'
      report(
        s,
        `Train ${t.id} ${what} on the way to ${nearest(s, t.path.at(-1)!)}. Its engine is old.`,
        second,
      )
    }
  }

  // Whether a broken down train is said to have died of dysentery.
  const stricken = (s: State, t: Train, second = Math.floor(s.time)) =>
    t.broken > 0 &&
    !quiet(date(s.calendar, second).year) &&
    ailing(t.id, months(s.calendar, second) - 1)

  // Whether a train past its last signal reaches the gap within a second.
  function plunges(s: State, t: Train) {
    if (!s.washout || !t.moving || t.held !== null || t.broken) return false
    const at = (second: number) => covered(s, t, second / t.duration)
    const start = at(t.elapsed),
      end = at(Math.min(t.elapsed + 1, segment(s, t).to.time))
    let along = 0
    const first = t.step
    return t.path.slice(1).some((p, i) => {
      const from = along
      along += distance(t.path[i], p)
      return (
        i >= first && from < end && along > start && washed(s, t.path[i], p)
      )
    })
  }

  // Trains that will meet within a second. Only a train let in on a Proceed
  // signal is in danger. A single track has room for one train in any place, a
  // double track for two.
  function collision(s: State) {
    if (!s.dispatcher || !s.trains.some((t) => t.forced)) return []
    const running = s.trains.filter((t) => t.moving && t.held === null)
    const ways = running.map((t) => {
      const { to } = segment(s, t)
      const block = blockAhead(s, t)
      const lines = t.path.slice(1).map((p, i) => ({
        from: t.path[i],
        to: p,
        far: distance(t.path[i], p),
      }))
      // Where it is after this part of the second.
      const at = (part: number) => {
        const elapsed = Math.min(t.elapsed + (t.broken ? 0 : part), to.time)
        let left = covered(s, t, elapsed / t.duration)
        const line =
          lines.find(({ far }) =>
            left < far ? true : ((left -= far), false),
          ) ?? lines.at(-1)!
        const share = Math.min(1, left / line.far)
        return {
          x: x(line.from) + (x(line.to) - x(line.from)) * share,
          y: y(line.from) + (y(line.to) - y(line.from)) * share,
          line,
        }
      }
      return { t, block, at }
    })
    const near = (a: { x: number; y: number }, b: { x: number; y: number }) =>
      Math.hypot(a.x - b.x, a.y - b.y) < crashGap
    const signals = signalled(s).map(
      (p) => ({ x: x(p), y: y(p) }),
    )
    const double = new Set(
      s.track.filter((line) => line[3]).map(([a, b]) => key(a, b)),
    )
    for (let step = 1; step <= crashSteps; step++) {
      // There is room for any number beside a signal.
      const places = ways
        .map(({ t, block, at }) => ({ t, block, ...at(step / crashSteps) }))
        .filter((place) => !signals.some((p) => near(p, place)))
      for (const place of places) {
        const together = places.filter(
          (other) => other.block === place.block && near(place, other),
        )
        const room = double.has(key(place.line.from, place.line.to)) ? 2 : 1
        if (together.length > room && together.some(({ t }) => t.forced))
          return together.map(({ t }) => t)
      }
    }
    return []
  }

  // Shippers take the lost kinds of cargo off every other train and out of
  // every station.
  function wreck(s: State, trains: Train[], what: string, second: number) {
    const lost = new Set(
      trains.flatMap((t) =>
        t.cars.flatMap(({ cargo, load }) => (load ? [cargo] : [])),
      ),
    )
    for (const t of trains) retire(s, t.id)
    for (const other of s.trains)
      for (const car of other.cars)
        if (lost.has(car.cargo)) unload(s, other, car)
    s.stations.forEach((p, i) => {
      if (p < 0) return
      for (const cargo of lost)
        if (cargo === 'Passengers') s.passengers.waiting[i] = 0
        else s.markets[i].stock[cargo] = 0
    })
    report(
      s,
      what +
        (lost.size
          ? ' Shippers have withdrawn all ' +
            called([...lost].join(' and '), date(s.calendar, second).year).toLowerCase() +
            ' from the railway.'
          : ''),
      second,
    )
  }

  return { flood, breakDown, stricken, plunges, collision, wreck }
}
export type AccidentsPart = ReturnType<typeof createAccidents>
