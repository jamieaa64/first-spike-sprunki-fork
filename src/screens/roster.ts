// The lists of trains and stations. For trains: which run the same service,
// which need attention, and in what order to show them.
import { waiting } from '../map/board.ts'
import { engineModel } from '../engines/engines.ts'
import { capacity, cargoNames, type Cargo, type Catchment } from '../rules/market.ts'
import type { Traffic } from '../rules/pay.ts'
import type { Simulation, State } from '../sim/sim.ts'
import type { Train } from '../rules/trains.ts'

export const orders = {
  number: 'Number',
  best: 'Best earners',
  worst: 'Worst earners',
  waiting: 'Longest waits',
  oldest: 'Oldest engines',
} as const
export type Sorting = keyof typeof orders

// Years after which an engine is worth replacing. Breakdowns begin at ten.
export const oldAge = 15

export const net = (t: Train) =>
  t.receipts[0] + t.receipts[1] - t.upkeep[0] - t.upkeep[1]
const waited = (t: Train) => t.waits[0] + t.waits[1]
const mean = (trains: Train[], f: (t: Train) => number) =>
  trains.reduce((sum, t) => sum + f(t), 0) / trains.length

export type Group = {
  key: string
  trains: Train[]
  // What is wrong with the route itself, if anything.
  error: string
  // What needs attention, by the number of the train.
  troubles: Map<number, string[]>
}

// Trains with the same stops, cars and rules for leaving run the same service.
export function services(sim: Simulation, s: State): Group[] {
  const groups = new Map<string, Group>()
  const year = 12 * s.calendar.secondsPerMonth
  for (const t of s.trains) {
    const key = JSON.stringify([t.type, t.stops])
    let group = groups.get(key)
    if (!group) {
      const error =
        sim.planError(s, t.stops, t.type) ||
        (sim.idleCars(s, t.stops, t.type).flat()[0] ?? '')
      group = { key, trains: [], error, troubles: new Map() }
      groups.set(key, group)
    }
    group.trains.push(t)
    const age = sim.age(s, t)
    const wrong = [
      group.error && 'Route needs a change',
      t.paused && 'Paused',
      // Half a year at one signal, or half of last year at all of them.
      !t.paused &&
        ((t.held !== null && s.time - t.held >= year / 2) ||
          t.waits[1] >= year / 2) &&
        'Stuck behind other trains',
      age >= 1 && net(t) < 0 && 'Losing money',
      age >= oldAge && 'Old engine',
    ].filter((text) => typeof text === 'string' && text !== '') as string[]
    if (wrong.length) group.troubles.set(t.id, wrong)
  }
  return [...groups.values()]
}

// The groups and trains that match, in order. A number finds that train alone.
// Anything else is looked for in the names of stops, cargo and engines.
export function roster(
  sim: Simulation,
  s: State,
  groups: Group[],
  { search = '', sorting = 'number' as Sorting, attention = false } = {},
) {
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const number = /^(?:№|#)?\s*(\d+)$/.exec(search.trim())?.[1]
  const found = groups.flatMap((group) => {
    const route = group.trains[0].stops
      .flatMap(({ town, cars }) => [sim.nameOf(s, town), ...cars])
      .join(' ')
    const trains = group.trains.filter((t) => {
      if (attention && !group.troubles.has(t.id)) return false
      if (number) return t.id === +number
      const text = (route + ' ' + t.name + ' ' + engineModel(t.engine)!.name).toLowerCase()
      return words.every((word) => text.includes(word))
    })
    return trains.length ? [{ ...group, trains }] : []
  })
  // Lowest first.
  const value: Record<Sorting, (t: Train) => number> = {
    number: (t) => t.id,
    best: (t) => -net(t),
    worst: net,
    waiting: (t) => -waited(t),
    oldest: (t) => t.bought,
  }
  const f = value[sorting]
  for (const { trains } of found) trains.sort((a, b) => f(a) - f(b))
  // A group stands by its average, but by its first train when in order of
  // number or age.
  const first = sorting === 'number' || sorting === 'oldest'
  const rank = new Map(
    found.map((g) => [g, first ? f(g.trains[0]) : mean(g.trains, f)]),
  )
  return found.sort((a, b) => rank.get(a)! - rank.get(b)!)
}

export const stationOrders = {
  name: 'Name',
  waiting: 'Most waiting',
  busy: 'Most trains',
  quiet: 'Fewest trains',
  wasted: 'Most wasted',
} as const
// By one of these, or by how much of one cargo waits.
export type StationSorting = keyof typeof stationOrders | Traffic

export type Depot = {
  i: number
  name: string
  // Trains with a stop here.
  trains: number
  goods: ReturnType<typeof waiting>['goods']
  mail: number
  riders: number
  buys: string[]
  // Carloads of mail and freight that wasted away, in this year or the last,
  // whichever was worse.
  wasted: { cargo: Cargo; loads: number }[]
  troubles: string[]
}

// Carloads of freight wasted in a year that are worth a look. Nearly every
// station loses one now and then.
const wasteful = 2

const loadsOf = (d: Depot, cargo: Traffic) =>
  cargo === 'Passengers'
    ? d.riders
    : cargo === 'Mail'
      ? d.mail
      : (d.goods.find((g) => g.cargo === cargo)?.loads ?? 0)

// The player's stations, with what waits there and what needs attention.
export function depots(sim: Simulation, s: State, areas: Catchment[]): Depot[] {
  const calls = new Map<number, number>()
  for (const { stops, type } of s.trains)
    for (const town of new Set(sim.callsOn(s, stops, type).map(({ town }) => town)))
      calls.set(town, (calls.get(town) ?? 0) + 1)
  const network = sim.networks(s)
  const stuck = new Set(sim.jams(s).map(({ p }) => p))
  return s.stations.flatMap((p, i) => {
    if (p < 0) return []
    const { goods, mail, riders } = waiting(s, i, areas[i])
    const trains = calls.get(i) ?? 0
    const [now, before] = s.tally[i].lost
    const wasted = cargoNames
      .map((cargo) => ({
        cargo,
        loads: Math.round(Math.max(now[cargo] ?? 0, before[cargo] ?? 0)),
      }))
      .filter(({ loads }) => loads)
    const troubles = [
      // One with nothing to pick up may stand there for its signals.
      !trains &&
        !!(mail || riders || goods.some(({ loads }) => loads)) &&
        'No trains stop here',
      trains &&
        goods.some(({ loads }) => loads >= capacity) &&
        'Freight is piling up',
      wasted.some(({ cargo, loads }) => cargo !== 'Mail' && loads >= wasteful) &&
        'Freight is wasting',
      stuck.has(p) && 'Trains are stuck here',
      s.wars[i] && 'Rate war',
    ].filter((text) => typeof text === 'string') as string[]
    return [
      {
        i,
        name: sim.nameOf(s, i),
        trains,
        goods: goods.filter(({ loads }) => loads),
        mail: mail ?? 0,
        riders: riders ?? 0,
        buys: areas[i].buys,
        wasted,
        troubles,
      },
    ]
  })
}

// Looks for the words in the name and in what waits or sells there.
export function findDepots(
  all: Depot[],
  { search = '', sorting = 'name' as StationSorting, attention = false } = {},
) {
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean)
  // A coach carries twenty riders, and a car one load.
  const amount = (d: Depot) =>
    d.goods.reduce((n, { loads }) => n + loads, d.mail) + d.riders / 20
  const lost = (d: Depot) => d.wasted.reduce((n, { loads }) => n + loads, 0)
  const order: Record<keyof typeof stationOrders, (a: Depot, b: Depot) => number> = {
    name: () => 0,
    waiting: (a, b) => amount(b) - amount(a),
    busy: (a, b) => b.trains - a.trains,
    quiet: (a, b) => a.trains - b.trains,
    wasted: (a, b) => lost(b) - lost(a),
  }
  const inOrder =
    sorting in order
      ? order[sorting as keyof typeof order]
      : (a: Depot, b: Depot) =>
          loadsOf(b, sorting as Traffic) - loadsOf(a, sorting as Traffic)
  return all
    .filter((d) => {
      if (attention && !d.troubles.length) return false
      const text = [d.name, ...d.goods.map(({ cargo }) => cargo), ...d.buys]
        .map((word) => (word === 'Steel' ? 'Steel Iron' : word))
        .join(' ')
        .toLowerCase()
      return words.every((word) => text.includes(word))
    })
    .sort((a, b) => inOrder(a, b) || a.name.localeCompare(b.name))
}

// How many cars of a train run full on average, such as "2 of 3". Both amounts
// are sums over the distance run, one for each car.
export const fullCars = (loaded: number, run: number, cars: number) =>
  run && cars ? `${Math.round((loaded / run) * cars)} of ${cars}` : '–'
