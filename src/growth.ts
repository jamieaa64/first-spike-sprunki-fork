import type { Industry } from './market.ts'
import { industries } from './scenarios.ts'

// How the map changes over the years. The rates are ours.
// `paid` is what the player spent on it, or 0. It counts as the company's
// property until the industry closes.
export type Site = { p: number; kind: string; paid: number }
export const industryType = (kind: string): Industry =>
  industries.find(({ id }) => id === kind)!
// Nothing changes before this many years have passed.
export const settledYears = 2
// The chance each January that an industry opens, closes or changes.
// The original's map holds hundreds of industries and loses one now and then.
// Ours holds about ten, so they have to change less often.
export const industryChance = 1 / 6
// A town stops growing at this many passengers per destination. The larger it
// is, the less likely it grows.
export const largestTown = 20
// How far from a town new industries stand, and from the chosen station.
export const siteRadius = 3
// The longest first timber run a new map may offer, in tiles.
export const firstRun = 9
// Two works that use the same material never share a station's area.
export const worksGap = 2 * siteRadius
