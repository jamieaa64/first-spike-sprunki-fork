import { seats } from './passengers.ts'
import type { Traffic } from './pay.ts'

// The original game's limits.
export const maxStops = 4
export const maxCars = 8
// Kept on all maps but the regions, as is the limit on stations.
export const maxTrains = 32
// When to leave a stop: at once, with anything aboard, or with every car full.
export type Wait = 'none' | 'any' | 'full'
// Cars lists what the train takes when it leaves this stop. Loaded cars for
// towns further on stay coupled whether or not they are listed. With drop, the
// train leaves with no empty cars. An empty list without drop keeps the cars it
// has.
export type Stop = { town: number; cars: Traffic[]; wait: Wait; drop?: boolean }
// The original's four types. All make the stops on their list. Between those they
// call at every station from this size up: 1 is a depot and 3 a terminal, and no
// station is a 4.
export const trainTypes = {
  local: { name: 'Local', from: 1, about: 'every station on the way' },
  through: { name: 'Through', from: 2, about: 'passes depots by' },
  express: { name: 'Express', from: 3, about: 'only terminals on the way' },
  limited: { name: 'Limited', from: 4, about: 'only the stops listed' },
} as const
export type TrainType = keyof typeof trainTypes
// A stop the train makes: one on its list, or a station on the way to the next
// one. Then "at" is the listed stop before it.
export type Call = Stop & { at: number; via: boolean }
// Seconds a train stands at a stop on its list, to unload and load, before any
// time to change cars. And at a station it only calls at on the way.
export const stopTime = 15
export const callTime = 8
export const longestStand = stopTime + 1 + maxCars
export type Load = {
  from: number
  to: number
  amount: number
  // Simulation second of pickup. Pay depends on the time since then.
  since: number
}
export type Car = { cargo: Traffic; load: Load | null }
// A named train earns a quarter more from passengers, as in the original.
export const nameBonus = 1.25
export const trainNameLimit = 24
// How far a trip must beat the fastest one so far to count as a record.
export const recordMargin = 1.1
export type Train = {
  id: number
  // Empty until it sets a record and the player names it.
  name: string
  // It has set a record, and the player has yet to name it or decline.
  nameable: boolean
  // The second it last left a stop.
  left: number
  owner: string
  engine: string
  // Month of purchase, counted like the books. Replacing the engine resets it.
  bought: number
  // Month it last passed a maintenance shop, or -1.
  serviced: number
  // Carrying the priority shipment.
  priority: boolean
  stops: Stop[]
  type: TrainType
  // The station on the way that it is at, or last left, since the stop below. Otherwise -1.
  via: number
  // The stop the train is at, or last left while moving. After a change of
  // route it can be nowhere on the list. Then it is -1 at a station, or -2 on
  // the way to one, and stop 0 comes next.
  at: number
  // A station the player sent it to out of turn, or -1. It can be off the route,
  // which the train takes up again from there.
  sent: number
  moving: boolean
  // The station or signal tower a moving train last passed or stopped at, and
  // the second it began to wait there for the next block. Null while it runs.
  last: number
  // Where that is on its path, which can pass a square twice to turn around.
  step: number
  held: number | null
  // Whether it entered this block on a Proceed signal. Only then can it collide.
  forced: boolean
  // Seconds until a broken engine runs again, or 0. It stands between signals
  // and keeps its block.
  broken: number
  // Seconds until its cars have been changed at a station, or 0.
  changing: number
  // Pulled over for a train of a higher class. Only while signals are off.
  aside: boolean
  // The player's order to stop at the next signal.
  paused: boolean
  // The current leg. A waiting train keeps the leg that brought it here.
  path: number[]
  elapsed: number
  duration: number
  cars: Car[]
  revenue: number
  trips: number
  // Receipts for this year and the last.
  receipts: [number, number]
  // Actual monthly costs billed this year and last.
  upkeep: [number, number]
  // Seconds spent waiting for a block in use, this year and the last.
  waits: [number, number]
  // Squares run by all of its cars together, this year and the last, and the
  // part of that with a load.
  run: [number, number]
  loaded: [number, number]
}
export const titleOf = ({ id, name }: Pick<Train, 'id' | 'name'>) =>
  name || 'Train № ' + id
export const carSize = (cargo: Traffic) => (cargo === 'Passengers' ? seats : 1)

// The cars that leave a stop. With nothing listed the train keeps the cars it
// has. Otherwise loaded ones stay, then empties make up the list. Used both for real trains and to plan the longest one a route needs.
export function couple(aboard: Car[], listed: Traffic[], drop = false): Car[] {
  if (drop) return aboard.filter((car) => car.load)
  if (!listed.length) return aboard
  const cars = aboard.filter((car) => car.load)
  const spare = cars.map((car) => car.cargo)
  for (const cargo of listed) {
    const i = spare.indexOf(cargo)
    if (i >= 0) spare.splice(i, 1)
    else cars.push({ cargo, load: null })
  }
  return cars
}
// The cars a train without any takes on at a stop. One that lists none keeps the
// same cars, so they are those of the last stop before it that says.
export function firstCars(stops: Pick<Stop, 'cars' | 'drop'>[], i: number) {
  for (let n = 0; n < stops.length; n++) {
    const { cars, drop } = stops.at(i - n)!
    if (cars.length || drop) return drop ? [] : cars
  }
  return []
}
// Seconds to change the cars: one for each car swapped, added or left behind.
// Cars are free, as in the original, but changing them takes time.
export function changeTime(before: Pick<Car, 'cargo'>[], after: Pick<Car, 'cargo'>[]) {
  const spare = before.map(({ cargo }) => cargo)
  let added = 0
  for (const { cargo } of after) {
    const i = spare.indexOf(cargo)
    if (i >= 0) spare.splice(i, 1)
    else added++
  }
  return Math.max(added, spare.length)
}
export function readyToLeave(wait: Wait, hopeful: Car[]) {
  if (wait === 'none' || !hopeful.length) return true
  return wait === 'any'
    ? hopeful.some((car) => car.load)
    : hopeful.every((car) => car.load?.amount === carSize(car.cargo))
}
// Passengers and mail run both ways between towns that buy them. Freight comes home empty.
export function shuttle(
  a: number,
  b: number,
  cargo: Traffic,
  cars = 1,
  // Whether the first place takes them too.
  back = cargo === 'Passengers' || cargo === 'Mail',
): Stop[] {
  const list = (): Traffic[] => Array.from({ length: cars }, () => cargo)
  // Mail and riders come both ways, so the train takes what there is and goes on.
  // At a village a load of mail can take years.
  const both = cargo === 'Passengers' || cargo === 'Mail'
  const wait: Wait = both ? 'none' : 'any'
  return [
    { town: a, cars: list(), wait },
    { town: b, cars: back ? list() : [], wait: both ? wait : 'none' },
  ]
}
// A plain copy. The interface hands over reactive objects, which
// structuredClone refuses.
export const copyStops = (stops: Stop[]): Stop[] =>
  stops.map(({ town, cars, wait, drop }) => ({
    town,
    cars: [...cars],
    wait,
    ...(drop ? { drop: true } : {}),
  }))
