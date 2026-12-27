import { dollar } from './prices.ts'
import type { Cargo } from './market.ts'
import { seats } from './passengers.ts'

export type Traffic = Cargo | 'Passengers'
// Classes run from the most to the least sensitive to distance and speed.
// They follow the original game. docs/research.md explains the evidence.
export const classes = [
  'Mail',
  'Passengers',
  'Fast freight',
  'Slow freight',
  'Bulk freight',
] as const
const classOf: Record<Traffic, number> = {
  Mail: 0,
  Passengers: 1,
  Furniture: 2,
  Merchandise: 2,
  Food: 2,
  Fruit: 2,
  Textiles: 2,
  Automobiles: 2,
  Livestock: 2,
  Lumber: 3,
  Grain: 3,
  Steel: 3,
  Metal: 3,
  Cotton: 3,
  Paper: 3,
  Fuel: 3,
  Timber: 4,
  Coal: 4,
  Oil: 4,
  Ore: 4,
  // Europe's own, ranked as the original ranks them.
  Wine: 2,
  Grapes: 2,
  Armaments: 2,
  Fertilizer: 3,
  Wool: 4,
  Nitrates: 4,
  Beer: 2,
  Hops: 3,
  Chemicals: 4,
  // Japan's own. Silk and fish were hurried to market, and rice went by the load.
  Silk: 2,
  Fish: 2,
  Tea: 2,
  Sake: 2,
  Cocoons: 3,
  Rice: 3,
  // South Africa's own.
  Diamonds: 2,
  Sugar: 3,
  Cane: 4,
  // South America's own.
  Coffee: 3,
  Yerba: 3,
}
export const payClass = (traffic: Traffic) => classes[classOf[traffic]]
// Dollars of 1872 per point of value in a full car. Sets the size of the economy:
// a first line repays its cost in about two years on every map.
const scale = 0.4
// One of our tiles stands for about four on the original's larger maps.
const tileLength = 4
// Turns tiles per second into the speed units the standard below uses.
const speedUnits = 20 / 3

// On a map with a frontier, what direction does to pay: twice as much due east or
// west, half as much due north or south, and a blend of the two between.
export const heading = (across: number, down: number) =>
  across || down
    ? (2 * Math.abs(across) + Math.abs(down) / 2) /
      (Math.abs(across) + Math.abs(down))
    : 1

// Pay for one carload, or for one rider. Distance is the straight line between
// towns. Seconds is the time the train takes, so detours and slow engines cost.
export function rate(
  traffic: Traffic,
  distance: number,
  seconds: number,
  year: number,
) {
  const rank = classOf[traffic]
  const reach = tileLength * distance * (5 - rank) + 40 * (rank + 1)
  // Customers expect faster trains each year. Lower classes hardly notice.
  const patience = 2 * rank * rank
  const standard = (year - 1790) / 10
  const pace =
    ((speedUnits * distance) / seconds + patience) / (standard + patience)
  const car = scale * reach * pace * dollar(year)
  // Whole dollars for a carload, dollars and cents for a ticket.
  return traffic === 'Passengers'
    ? Math.round((100 * car) / seats) / 100
    : Math.round(car)
}
