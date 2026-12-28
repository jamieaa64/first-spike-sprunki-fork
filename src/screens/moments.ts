import { mph } from '../rules/units.ts'
import { bridgeType, type BridgeKind } from '../rules/bridges.ts'
import { engineModel } from '../engines/engines.ts'
import { profile } from '../engines/locomotives.ts'
import type { Simulation, State } from '../sim/sim.ts'
import type { Car, Train } from '../rules/trains.ts'

export type Moment = {
  kind: 'departure' | 'bridge' | 'debut' | 'milestone' | 'dysentery'
  heading: string
  caption: string
  engine: string
  cars: Car[]
  bridge?: BridgeKind
}

// Seconds a scene plays. A new locomotive stands in the light for a while.
const length = ({ kind }: Moment) => (kind === 'debut' || kind === 'dysentery' ? 9 : 4.6)

// Snapshot the consist. A train can unload or reverse while the shot plays.
export function moments(sim: Simulation, s: State) {
  const pending: Moment[] = []
  // The trains already broken down, and the last year the joke was shown.
  let broken = new Set(s.trains.filter((t) => t.broken))
  let mourned = 0
  const crossed = new Set<BridgeKind>()
  let elapsed = 0
  let departed = s.trains.some((t) => t.elapsed || t.trips || t.moving)
  let year = sim.year(s)
  let previous = sim.objective(s)
  const trips = new WeakMap(s.trains.map((t) => [t, t.trips]))
  let riders = s.passengers.riders
  let loads = s.loads
  function film(
    t: Train,
    kind: Moment['kind'],
    heading: string,
    caption: string,
    bridge?: BridgeKind,
  ) {
    pending.push({
      kind,
      heading,
      caption,
      bridge,
      engine: t.engine,
      cars: t.cars.slice(0, 4).map((c) => ({ ...c })),
    })
  }
  function observe() {
    if (!departed) {
      const t = s.trains.find((t) => t.moving && t.held === null)
      if (t) {
        departed = true
        const station = (p: number) => sim.nameOf(s, s.stations.indexOf(p))
        film(
          t,
          'departure',
          'First departure',
          engineModel(t.engine)!.name +
            ' · ' +
            station(t.path[0]) +
            ' → ' +
            station(t.path.at(-1)!),
        )
      }
    }
    const now = sim.year(s)
    if (now !== year) {
      for (const m of sim.stock)
        if (m.year > year && m.year <= now)
          pending.push({
            kind: 'debut',
            heading: 'Introducing the ' + m.name,
            caption:
              m.year +
              ' · ' +
              profile(m.id).role +
              ' · ' +
              mph(m) +
              ' mph · ' +
              sim.money(m.price),
            engine: m.id,
            cars: [],
          })
      year = now
    }
    for (const t of s.trains)
      if (t.broken && !broken.has(t) && mourned !== now && sim.stricken(s, t)) {
        mourned = now
        film(t, 'dysentery', 'Rest in peace, Train ' + t.id, 'The crew expects it back at work shortly')
      }
    broken = new Set(s.trains.filter((t) => t.broken))
    if (loads === s.loads && riders === s.passengers.riders) return
    const goal = sim.objective(s)
    const title =
      !previous.won && goal.won
        ? 'Railway complete'
        : goal.total && goal.served === goal.total && previous.served < goal.total
          ? 'Every town served'
          : !loads && !riders
            ? 'First paid delivery'
            : loads < 100 && s.loads >= 100
              ? '100 loads delivered'
              : riders < 1000 && s.passengers.riders >= 1000
                ? '1,000 passengers carried'
                : ''
    if (title) {
      const t = s.trains.find((t) => t.trips > (trips.get(t) ?? 0))
      if (t)
        film(
          t,
          'milestone',
          title,
          sim.scenario.title +
            ' · ' +
            goal.served +
            (goal.total ? ' of ' + goal.total : '') +
            ' towns served',
        )
    }
    loads = s.loads
    riders = s.passengers.riders
    previous = goal
    for (const t of s.trains) trips.set(t, t.trips)
  }
  // Called with the same segment that the map draws under the locomotive.
  function crossing(t: Train, a: number, b: number) {
    if (!t.moving || t.held !== null) return
    const span = s.track.find(
      ([u, v]) => (u === a && v === b) || (v === a && u === b),
    )?.[4]
    if (!span || span === 'tunnel' || span === 'ferry') return
    if (crossed.has(span) || sim.washed(s, a, b)) return
    crossed.add(span)
    film(
      t,
      'bridge',
      'Across the river',
      bridgeType(span).name + ' · Train № ' + t.id,
      span,
    )
  }
  function skip() {
    pending.shift()
    elapsed = 0
  }
  function advance(dt: number) {
    observe()
    if (!pending.length) return null
    elapsed += dt
    if (elapsed >= length(pending[0])) skip()
    return pending.length
      ? { scene: pending[0], progress: elapsed / length(pending[0]) }
      : null
  }
  return { advance, skip, crossing }
}
