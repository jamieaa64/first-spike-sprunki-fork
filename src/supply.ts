import { cargoNames, capacity, type Cargo, type Catchment, type Market } from './market.ts'
import { payClass, classes, type Traffic } from './pay.ts'
import { seats } from './passengers.ts'

// How much there is to carry, in carloads for each year of normal trade. The
// original counts it the same way, about two carloads a year for a coal mine
// (M 58). Ours is higher, because our trains make more trips in a year.
export const normalYear = 240
// A farm, camp, mine or harbor. On the small drawn maps each stands alone, and
// makes as much as a whole field of them.
export const siteYield = 4
export const loneYield = 15
// For each point of a town's size, with a depot.
export const mailYield = 0.75
export const riderYield = 1
export const month = normalYear / 12

// Whole loads that appear in this second, spread evenly over the year.
export const arrivals = (second: number, yearly: number) =>
  Math.floor((second * yearly) / normalYear) -
  Math.floor(((second - 1) * yearly) / normalYear)

// The part of what waits that is gone each month, by class. Others carry it, or
// it spoils (M 62). Mail and riders are the least patient, and bulk the most.
const impatience = [0.15, 0.12, 0.1, 0.07, 0.05]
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
  crowd: number,
  each = siteYield,
): Yield {
  const made: Yield = {}
  for (const { input, output } of area.sites)
    if (!input && output) made[output] = (made[output] ?? 0) + each
  if (crowd) {
    made.Mail = crowd * mailYield
    made.Passengers = crowd * riderYield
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
