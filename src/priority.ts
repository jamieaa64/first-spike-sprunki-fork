import { dollar } from './prices.ts'
import { payClass } from './pay.ts'
import type { Car } from './trains.ts'

// A one-off request, at most one at a time. It asks for a class of cargo, and
// any car of that class carries it beside its normal load.
export type Priority = {
  kind: ReturnType<typeof payClass>
  from: number
  to: number
  since: number
  // Stations where a train can pick it up: the origin, and every station a
  // train has brought it to.
  stocked: boolean[]
}
// The shape follows the original: the fee falls fast, then slowly, until the
// request is withdrawn. The values are ours.
const perTile = 50
const halfLife = 6
// In dollars of 1872, as is the figure above.
export const smallestFee = 50
export function priorityFee(distance: number, months: number, year: number) {
  return Math.round((perTile * distance * dollar(year)) / (1 + months / halfLife))
}
// Larger networks hear of more requests. With every town on the line there is
// one about every eight months.
export const priorityChance = (connected: number, towns: number) =>
  (connected / towns) ** 2 / 8
export const carries = (cars: Car[], priority: Priority) =>
  cars.some((car) => payClass(car.cargo) === priority.kind)
// A small random generator whose state is saved, so that a reload cannot
// change what happens next.
export function nextRandom(seed: number) {
  const next = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return { seed: next, value: next / 2 ** 32 }
}
