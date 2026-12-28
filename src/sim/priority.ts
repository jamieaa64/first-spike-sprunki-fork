// The priority shipment.
import { priorityFee, priorityChance } from '../rules/priority.ts'
import { date } from '../rules/books.ts'
import { payClass } from '../rules/pay.ts'
import type { State, StatePart } from './state.ts'
import type { Scenario } from '../maps/scenarios.ts'
import type { LandPart } from './land.ts'
import type { PlacesPart } from './places.ts'
import type { SchedulesPart } from './schedules.ts'

// How many connected towns bring the most priority shipments.
const fullNetwork = 20

export function createPriority(
  scenario: Scenario,
  {
    distance,
    span,
    random,
    spot,
    networks,
    isTown,
    areaOf,
    supplies,
  }: LandPart & StatePart & PlacesPart & SchedulesPart,
) {
  function fee(s: State, second = s.time) {
    if (!s.priority) return 0
    const { from, to, since } = s.priority
    return priorityFee(
      span * distance(spot(s, from), spot(s, to)),
      (Math.floor(second) - since) / s.calendar.secondsPerMonth,
      date(s.calendar, second).year,
    )
  }

  function closePriority(s: State, paid: number) {
    s.priority = null
    s.lastFee = paid
    for (const t of s.trains) t.priority = false
  }

  // Once a month there may be a new request, between two connected towns and
  // for a class of cargo that the first one supplies.
  function seekPriority(s: State, second: number) {
    if (s.priority) return
    const draw = () => random(s)
    const network = networks(s)
    const pairs = network.flatMap((n, from) =>
      network.flatMap((m, to) =>
        n >= 0 && n === m && from !== to && isTown(s, from) && isTown(s, to)
          ? [[from, to]]
          : [],
      ),
    )
    const connected = new Set(pairs.flat()).size
    const roll = draw()
    if (
      !pairs.length ||
      roll >=
        priorityChance(connected, Math.min(fullNetwork, scenario.towns.length))
    )
      return
    const pick = <T>(list: T[]) => list[Math.floor(draw() * list.length)]
    const [from, to] = pick(pairs)
    const kinds = supplies(s, from)
      .filter((cargo) =>
        s.stations.some(
          (_, i) =>
            i !== from &&
            network[i] === network[from] &&
            isTown(s, i) &&
            (cargo === 'Passengers'
              ? areaOf(s, i).riders
              : areaOf(s, i).buys.includes(cargo)),
        ),
      )
      .map(payClass)
    if (!kinds.length) return
    s.priority = {
      kind: pick([...new Set(kinds)]),
      from,
      to,
      since: second,
      stocked: s.stations.map((_, i) => i === from),
    }
  }

  return { fee, closePriority, seekPriority }
}
export type PriorityPart = ReturnType<typeof createPriority>
