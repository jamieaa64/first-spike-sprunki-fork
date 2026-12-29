import { cargoNames, capacity, rawOf, type Cargo, type Catchment, type Market } from './market.ts'
import { payClass, classes, type Traffic } from './pay.ts'
import { seats } from './passengers.ts'

// How much there is to carry, in carloads for each year of normal trade, as in R
// (tile.ml, station.ml). Four times a year half of what a place makes arrives at
// its station, and a car holds 160.
export const normalYear = 240
const yearly = (amount: number) => (4 * amount) / 2 / 160
// A mine or logging camp makes the least, and an oil well or salt mine a little
// more. Farms, ranches and harbors make the most.
const lean: Partial<Record<Cargo, number>> = {
  Timber: 64,
  Coal: 64,
  Ore: 64,
  Oil: 96,
  Nitrates: 96,
  Wool: 96,
  Chemicals: 96,
}
export const siteYield = (cargo: Cargo) => yearly(lean[cargo] ?? 128)
// Each point of a town's size is a block. The first three are village blocks and
// the rest city blocks, which send far more, as in R.
export const villageBlocks = 3
// The village and city squares in some area.
export type Blocks = { village: number; city: number }
export const squareCount = ({ village, city }: Blocks) => village + city
export const blocksOfTown = (size: number): Blocks => ({
  village: Math.min(size, villageBlocks),
  city: Math.max(0, size - villageBlocks),
})
export const placeKind = (size: number) =>
  size <= villageBlocks
    ? 'Village'
    : size < 6
      ? 'Town'
      : size < 9
        ? 'City'
        : 'Large city'
// Our maps have far fewer town squares than the original's, so each sends twice
// what it does in R.
const thinTowns = 2
export const mailYield = yearly(24 * thinTowns)
export const riderYield = yearly(32 * thinTowns)
export const villageMail = yearly(4 * thinTowns)
export const villageRiders = yearly(12 * thinTowns)
// The riders of some squares, counted in city squares.
export const cityBlocks = ({ village, city }: Blocks) =>
  (village * villageRiders) / riderYield + city
// What their people send, in carloads for each year.
export const townMail = ({ village, city }: Blocks) =>
  village * villageMail + city * mailYield
export const townRiders = ({ village, city }: Blocks) =>
  village * villageRiders + city * riderYield
export const month = normalYear / 12

// Whole loads that appear in this second, spread evenly over the year.
export const arrivals = (second: number, yearly: number) =>
  Math.floor((second * yearly) / normalYear) -
  Math.floor(((second - 1) * yearly) / normalYear)

// The part of what waits that is gone each month, by class. Others carry it, or
// it spoils (M 62). In R a quarter of the mail is lost every three months, and
// less of each class after it.
const impatience = [4, 6, 8, 10, 12].map((n) => 1 - (1 - 1 / n) ** (1 / 3))
export const wasting = (traffic: Traffic) =>
  impatience[classes.indexOf(payClass(traffic))]
export const wasted = (n: number, share: number, second: number) => {
  if (second % month) return 0
  const k = second / month
  return Math.min(n, Math.floor(n * share * (k + 1)) - Math.floor(n * share * k))
}

// What a place makes in a normal year, without a works that waits for material.
export type Yield = Partial<Record<Traffic, number>>
export function yields(
  area: Catchment,
  // The town squares in the station's area.
  people: Blocks,
  // A small map has few farms and mines, so each gives twice as much there.
  rich = 1,
): Yield {
  const made: Yield = {}
  for (const c of area.sites.flatMap(rawOf)) made[c] = (made[c] ?? 0) + siteYield(c) * rich
  if (squareCount(people)) {
    made.Mail = townMail(people)
    made.Passengers = townRiders(people)
  }
  return made
}

// The most riders who wait at a station, as many carloads as of anything else.
export const queueLimit = capacity * seats

// One second of supply at a place. Returns the carloads that went to waste.
export function supply(
  market: Market,
  waiting: number[],
  i: number,
  made: Yield,
  second: number,
  // Against normal times.
  pace: number,
  keeps: (traffic: Traffic) => boolean,
) {
  const lost: Yield = {}
  const lose = (traffic: Traffic, n: number) => {
    if (n) lost[traffic] = (lost[traffic] ?? 0) + n
  }
  if (second % month === 0) {
    for (const c of cargoNames) {
      if (!market.stock[c] || keeps(c)) continue
      const n = wasted(market.stock[c], wasting(c), second)
      market.stock[c] -= n
      lose(c, n)
    }
    const n = keeps('Passengers')
      ? 0
      : wasted(waiting[i], wasting('Passengers'), second)
    waiting[i] -= n
    lose('Passengers', n / seats)
  }
  for (const [traffic, yearly] of Object.entries(made) as [Traffic, number][]) {
    if (traffic === 'Passengers') {
      const n = arrivals(second, yearly * pace * seats)
      const room = queueLimit - waiting[i]
      waiting[i] += Math.min(room, n)
      lose(traffic, Math.max(0, n - room) / seats)
      continue
    }
    const n = arrivals(second, yearly * pace)
    const room = capacity - market.stock[traffic as Cargo]
    market.stock[traffic as Cargo] += Math.min(room, n)
    lose(traffic, Math.max(0, n - room))
  }
  return lost
}

// What the player's trains took from each station and what was lost there, this
// year and last, in carloads.
export type Tally = {
  taken: [Yield, Yield]
  lost: [Yield, Yield]
  // How many people the station drew when the year began, to tell its growth.
  crowd: number
}
export const noTally = (): Tally => ({
  taken: [{}, {}],
  lost: [{}, {}],
  crowd: 0,
})
export function count(into: Yield, from: Yield) {
  for (const [traffic, n] of Object.entries(from) as [Traffic, number][])
    into[traffic] = (into[traffic] ?? 0) + n
}
export const validTally = (t: Tally) =>
  Number.isFinite(t.crowd) &&
  t.crowd >= 0 &&
  [...t.taken, ...t.lost].every((part) =>
    Object.values(part).every((n) => Number.isFinite(n) && n >= 0),
  )
