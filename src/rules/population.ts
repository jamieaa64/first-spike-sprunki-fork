// How many people live in each city, for the player to read. What a town sends
// and buys goes by its size instead, the squares it has on the map.
import type { History } from '../maps/scenarios.ts'

// The people are written down this often, for the chart of a city's page.
export const censusYears = 5
// How a city grows each year after its last count in history. Ours, and the same
// as in scripts/population.mjs.
const drift = 1.005
// Each square that a served city has gained beyond its history adds a quarter.
const extra = 1 / 4
// The part of the way that a city goes in a year to where it should be, so that a
// new square does not bring thousands on one day.
const pace = 1 / 4

// Between two counts a city grows at an even rate.
export function historicPeople({ founded, since, people }: History, year: number) {
  if (year < founded) return 0
  const at = Math.max(0, (year - since) / 10)
  const last = people.length - 1
  if (at >= last) return people[last] * drift ** (10 * (at - last))
  const [before, after] = [people[Math.floor(at)], people[Math.floor(at) + 1]]
  // It was founded since the last count.
  if (!before) {
    const age = (year - Math.max(founded, since + 10 * Math.floor(at))) / 10
    const first = Math.min(after, 400)
    return first * (after / first) ** Math.min(1, age)
  }
  return before * (after / before) ** (at % 1)
}
// The towns of the small maps are made up, and so are their people: about 5,000 in
// one of size three and 300,000 in the largest. No two of a size are alike.
const peopleOfSize = (size: number, i: number) =>
  5000 * (size / 3) ** 2.2 * (0.88 + 0.06 * ((i * 3) % 5))

export const firstPeople = (
  town: { history?: History; demand: number },
  i: number,
  year: number,
) =>
  Math.round(
    town.history ? historicPeople(town.history, year) : peopleOfSize(town.demand, i),
  )

// A year later. `ahead` counts the squares a city gained beyond its history.
export function nextPeople(
  town: { history?: History },
  i: number,
  now: number,
  size: number,
  ahead: number,
  year: number,
) {
  const { history } = town
  if (!size) return 0
  if (!history) return Math.round(now + pace * (peopleOfSize(size, i) - now))
  const [before, after] = [year - 1, year].map((y) => historicPeople(history, y))
  if (!now || !before) return Math.round(after)
  const grown = (now * after) / before
  return Math.round(grown + pace * (after * (1 + extra * ahead) - grown))
}

// As exact as the counts are: three figures.
export const about = (people: number) =>
  Number(people.toPrecision(3)).toLocaleString('en-US')

// What the news tells. Smaller steps only of the cities the player serves.
const milestones: [people: number, words: string][] = [
  [10000, '10,000'],
  [25000, '25,000'],
  [50000, '50,000'],
  [100000, '100,000'],
  [250000, '250,000'],
  [500000, '500,000'],
  [1000000, 'a million'],
  [2000000, 'two million'],
  [5000000, 'five million'],
  [10000000, 'ten million'],
]
const great = 1000000
export function milestone(most: number, now: number, served: boolean) {
  const passed = milestones.filter(([n]) => n > most && n <= now).at(-1)
  return passed && (served || passed[0] >= great) ? passed[1] : ''
}
// A city takes the first place from another only when it is this much larger.
export const overtakes = 1.02
