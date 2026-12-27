// The railroad's notable firsts and records, kept in the save with the second
// each happened. The simulation writes them where it notices them.
import type { State } from './state.ts'

export type Achievement = {
  at: number
  text: string
  // A station, town or train to open from it.
  town?: number
  train?: number
}
// `since` is the second the list began: 0, or later for a railway saved before
// there was a list.
export type Achievements = { since: number; list: Achievement[] }
export const maxAchievements = 400
const longest = 200

// Each thing is written once. The founding stays when the list is full.
export function achieve(
  s: State,
  at: number,
  text: string,
  link: { town?: number; train?: number } = {},
) {
  const { list } = s.achievements
  if (list.some((a) => a.text === text)) return
  list.push({ at, text, ...link })
  if (list.length > maxAchievements) list.splice(1, 1)
}

export const validAchievements = (
  { since, list }: Achievements,
  time: number,
  towns: number,
) =>
  Number.isSafeInteger(since) &&
  since >= 0 &&
  since <= time &&
  Array.isArray(list) &&
  list.length <= maxAchievements &&
  list.every(
    ({ at, text, town, train }) =>
      Number.isSafeInteger(at) &&
      at >= 0 &&
      at <= time &&
      typeof text === 'string' &&
      text.length <= longest &&
      (town === undefined ||
        (Number.isInteger(town) && town >= 0 && town < towns)) &&
      (train === undefined || (Number.isSafeInteger(train) && train > 0)),
  )
