// What is said of a train: its cars and load, where it is bound, and what holds
// it up.
import type { ComputedRef } from 'vue'
import type { Simulation, State } from '../sim/sim'
import { goods } from '../rules/market'
import type { Traffic } from '../rules/pay'
import { carSize, type Train } from '../rules/trains'
import { averageMph } from '../rules/units'

export function trainWords({
  sim,
  state,
  towns,
  called,
}: {
  sim: Simulation
  state: State
  towns: ComputedRef<ReturnType<Simulation['places']>>
  called: (text: string) => string
}) {
  const routeTrouble = ({ stops, type }: Train) =>
    sim.planError(state, stops, type) ||
    sim.idleCars(state, stops, type).flat().join(' ')
  const carName = (cargo: Traffic) =>
    cargo === 'Passengers' ? 'Coach' : goods[cargo].car
  // Such as "2 Mail car, 1 Coach".
  function consist(t: Train) {
    const counts = new Map<Traffic, number>()
    for (const { cargo } of t.cars)
      counts.set(cargo, (counts.get(cargo) ?? 0) + 1)
    return (
      [...counts].map(([cargo, n]) => n + ' × ' + carName(cargo)).join(', ') ||
      'Engine only'
    )
  }
  function aboard(t: Train) {
    const counts = new Map<Traffic, number>()
    for (const { cargo, load } of t.cars)
      if (load) counts.set(cargo, (counts.get(cargo) ?? 0) + load.amount)
    return (
      [...counts]
        .map(([c, n]) => n + ' ' + (c === 'Passengers' ? 'riders' : called(c)))
        .join(', ') || 'Empty'
    )
  }
  // The same for the card, such as "1 coach · Passengers".
  function carrying(t: Train) {
    const cars = consist(t).replaceAll(' × ', ' ').toLowerCase()
    const loads = new Set(t.cars.flatMap(({ cargo, load }) => (load ? [cargo] : [])))
    return t.cars.length ? `${cars} · ${called([...loads].join(', ')) || 'Empty'}` : cars
  }
  // Where it is, for the card. What holds it up is told in full.
  const whereabouts = (t: Train) =>
    t.moving && t.held === null && !t.broken && !t.aside
      ? `Running to ${bound(t)}.`
      : status(t)
  function status(t: Train) {
    if (t.held !== null) {
      const town = towns.value[state.stations.indexOf(t.last)]?.name
      const where = town ? 'at ' + town : 'at a signal tower'
      return aboard(t) + ' · ' + (t.paused ? 'Paused ' : 'Held ') + where
    }
    if (t.moving) {
      const next = towns.value[state.stations.indexOf(t.path.at(-1)!)].name
      if (t.broken) return `${aboard(t)} · Broken down on the way to ${next}`
      if (t.aside) return `${aboard(t)} · Pulled over for another train, bound for ${next}`
      const speed = averageMph(sim.pathLength(t.path), t.duration)
      return `${aboard(t)} · ${speed} mph, bound for ${next}`
    }
    if (t.paused) return aboard(t) + ' · Paused'
    if (t.sent >= 0) return aboard(t) + ' · Leaving for ' + sim.nameOf(state, t.sent)
    if (t.at < 0) return 'Changing route'
    const { calls, i } = sim.itinerary(state, t)
    const { town, via } = calls[i]
    const short = t.cars.find(
      ({ cargo, load }) => (load?.amount ?? 0) < carSize(cargo),
    )
    if (t.changing)
      return towns.value[town].name + (via ? ' · Calling' : ' · At the platform')
    if (!short) return 'Leaving ' + towns.value[town].name
    const { cargo } = short
    const to = short.load?.to ?? sim.destination(state, calls, i, cargo)
    if (to < 0)
      return towns.value[town].name + ' · ' + aboard(t) + ' · No buyer for ' + called(cargo)
    const reason =
      cargo === 'Passengers' || !state.markets[town].stock[cargo]
        ? called(cargo)
        : !state.markets[to].orders[cargo]
          ? called(cargo) + ' orders from ' + towns.value[to].name
          : 'warehouse space at ' + towns.value[to].name
    return towns.value[town].name + ' · ' + aboard(t) + ' · Waiting for ' + reason
  }
  // Where a train is going now, or calls next.
  const heading = (t: Train) =>
    t.moving
      ? state.stations.indexOf(t.path.at(-1)!)
      : t.sent >= 0
        ? t.sent
        : t.stops[t.at >= 0 ? (t.at + 1) % t.stops.length : 0].town
  const bound = (t: Train) => sim.nameOf(state, heading(t))
  return { carName, consist, carrying, whereabouts, status, routeTrouble, heading, bound }
}
