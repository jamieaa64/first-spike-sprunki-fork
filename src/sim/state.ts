// Everything that changes during a game, as plain data that can be saved, and the
// few helpers that every other part uses.
import type { Desk, News } from '../rules/press.ts'
import {
  type Calendar,
  openBook,
  type Book,
  type Holdings,
  noWork,
  type Work,
  type Account,
  date,
} from '../rules/books.ts'
import { type Priority, nextRandom } from '../rules/priority.ts'
import { firstPeople } from '../rules/population.ts'
import { passengerOffice } from '../rules/passengers.ts'
import { noTally, queueLimit } from '../rules/supply.ts'
import { amenityKinds, type Amenity } from '../rules/stations.ts'
import { markets as makeMarkets } from '../rules/market.ts'
import type { Queue, Override } from '../rules/signals.ts'
import type { Competition, Rival, War, Feud } from '../rules/rivals.ts'
import { type Level, career } from '../rules/career.ts'
import {
  normalClimate,
  openingRate,
  sharesIssued,
  sharePrice,
  bondValue,
  type Shares,
} from '../rules/finance.ts'
import type { Train } from '../rules/trains.ts'
import type { BridgeKind } from '../rules/bridges.ts'
import type { Scenario } from '../maps/scenarios.ts'
import type { LandPart } from './land.ts'
import type { Claim, CoveragePart } from './coverage.ts'
import type { Achievements } from './achievements.ts'
import type { History } from './history.ts'

export const version = 59
// The only company so far. Rivals will bring their own IDs.
export const player = 'player'
// The longest name a railroad can have.
export const nameLimit = 48
// How much old news a railway keeps.
export const maxPapers = 11
export type Edge = [number, number]
export type Track = [
  ...Edge,
  owner: string,
  double: boolean,
  // The bridge, tunnel or ferry that carries it, if any.
  works: BridgeKind | 'tunnel' | 'ferry' | null,
]

export type Population = {
  now: number[]
  most: number[]
  ahead: number[]
  census: number[][]
  largest: number
}
function beginPopulation(towns: LandPart['settlements'], year: number): Population {
  const now = towns.map((t, i) => firstPeople(t, i, year))
  return {
    now,
    most: [...now],
    ahead: now.map(() => 0),
    census: [[...now]],
    largest: now.indexOf(Math.max(...now)),
  }
}

// Makes the function that starts a new game. What it returns is the state.
function newGames(
  scenario: Scenario,
  { towns, settlements, startingSites, industry }: LandPart & CoveragePart,
) {
  // The seed decides which priority shipments a new game offers.
  const fresh = (cash = scenario.cash, seed = 1) => ({
    version,
    // Stations, markets and queues follow this order.
    towns: towns.map((t) => t.id),
    // The names of stations away from every town, farm, camp and mine. They
    // follow the towns in every list below.
    outposts: [] as string[],
    calendar: {
      year: scenario.year,
      secondsPerMonth: scenario.secondsPerMonth,
      epoch: 0,
    } as Calendar,
    books: [openBook(cash)] as Book[],
    // The balance sheet at the end of each fiscal period, apart from cash.
    sheets: [] as Holdings[],
    // This fiscal period and the one before it.
    work: [noWork(), noWork()] as [Work, Work],
    nextTrain: 1,
    seed,
    priority: null as Priority | null,
    // What the last priority shipment paid, or 0 if it was withdrawn.
    lastFee: 0,
    // Month each station opened, counted like the books, or -1 if it is older
    // than the books. Null without a station.
    opened: towns.map((): number | null => null),
    // How many tiles each station reaches: 1, 2 or 3. Zero without a station.
    reach: towns.map(() => 0),
    // Each time a station was built or enlarged, in order. A square that two could
    // reach belongs to the first.
    claims: [] as Claim[],
    engineShops: towns.map(() => false),
    // Maintenance shops.
    shops: towns.map(() => false),
    ...(Object.fromEntries(
      amenityKinds.map((kind) => [kind, towns.map(() => false)]),
    ) as Record<Amenity, boolean[]>),
    // What was carried away from each station and what was lost there.
    tally: towns.map(noTally),
    // Towns with a paid delivery. This outlives the trains that made it.
    served: towns.map(() => false),
    // Passengers from each town to every other in six normal seconds.
    people: settlements.map((t) => t.demand),
    // How many people live in each town, the most there ever were, the squares it
    // gained beyond its history, and a count of all every few years from the first.
    // Then the largest one.
    population: beginPopulation(settlements, scenario.year),
    // The industries now on the map.
    sites: startingSites.map((site) => ({ ...site })),
    // The last town to receive a load this year. It is the likeliest to grow.
    active: null as number | null,
    // The towns with a paid delivery this year.
    lively: settlements.map(() => false),
    passengers: passengerOffice(
      settlements.map((t) => t.demand),
      queueLimit,
    ),
    scenarioId: scenario.id,
    // The year the game began in.
    start: scenario.year,
    // The railroad's name. Empty until it has two stations or the player picks
    // one.
    name: '',
    cash,
    markets: makeMarkets(industry),
    earned: 0,
    loads: 0,
    time: 0,
    stations: towns.map(() => -1),
    stationOwners: towns.map(() => null) as (string | null)[],
    track: [] as Track[],
    // The bridge a flood has taken, until it is rebuilt.
    washout: null as Edge[] | null,
    // Tiles with a signal tower. Every station has signals of its own.
    towers: [] as number[],
    // Where trains waited for each other. New track or signals start it afresh.
    queues: [] as Queue[],
    // Signals the player has set by hand.
    overrides: [] as Override[],
    // Whether signals hold trains. Off, they pass through each other.
    dispatcher: false,
    competition: 'friendly' as Competition,
    // The most rivals at one time, chosen before the game.
    mostRivals: scenario.rivals,
    // In a complex economy a station buys only what its town and industries
    // need. Fixed for the game.
    complex: true,
    // The fastest trip so far, in squares a second between two stops.
    record: 0,
    // Both are fixed for the game. The level sets what pays and, through
    // `setLevel`, how many years the career lasts.
    level: 'branch' as Level,
    years: career('branch').years as number,
    // Difficulty points for each year served, and whether signals have been
    // off at any time in this one.
    points: 0,
    unsignalled: true,
    rivals: [] as Rival[],
    // A rate war in each town, or null.
    wars: towns.map((): War | null => null),
    // Towns that two rivals fight over.
    feuds: [] as Feud[],
    climate: normalClimate,
    // The yearly rate of each bond outstanding.
    bonds: [openingRate],
    bankruptcies: 0,
    // Whether the bonus for joining the two sides of the map has been paid.
    joined: false,
    // After a bankruptcy no track is laid until every bond is repaid.
    receivership: false,
    shares: {
      total: sharesIssued,
      treasury: 0,
      price: sharePrice(cash - bondValue, 0, sharesIssued),
    } as Shares,
    holders: {
      average: sharePrice(cash - bondValue, 0, sharesIssued),
      anger: 0,
    },
    // A newly served town's offer to buy a fresh issue of shares.
    offer: null as { town: number; price: number } | null,
    // How the game ended: the stockholders replaced the president, a rival
    // took the railway over, or the president retired.
    ending: null as 'dismissed' | 'takeover' | 'retired' | null,
    // The last thing a rival, a council or the stockholders did.
    news: null as News | null,
    // The news before that, newest first.
    papers: [] as News[],
    trains: [] as Train[],
    // Firsts and records, and when track and stations came and went.
    achievements: { since: 0, list: [] } as Achievements,
    history: { since: scenario.year, log: [] } as History,
  })

  return fresh
}
export type State = ReturnType<ReturnType<typeof newGames>>

export function createState(
  scenario: Scenario,
  parts: LandPart & CoveragePart,
) {
  const fresh = newGames(scenario, parts)

  const townIds = parts.towns.map((t) => t.id)

  // Every change to the treasury goes through the open month.
  function post(s: State, account: Account, amount: number) {
    s.cash += amount
    s.books.at(-1)![account] += amount
  }

  const year = (s: State) => date(s.calendar, s.time).year

  function report(
    s: State,
    text: string,
    second = Math.floor(s.time),
    desk: Desk = 'local',
  ) {
    const story = { desk, text }
    // Several towns can vote in the same second.
    if (s.news?.second === second) {
      s.news = {
        second,
        text: s.news.text + ' ' + text,
        stories: [...(s.news.stories ?? []), story],
      }
      return
    }
    if (s.news) s.papers = [s.news, ...s.papers].slice(0, maxPapers)
    s.news = { second, text, stories: [story] }
  }

  function random(s: State) {
    const { seed, value } = nextRandom(s.seed)
    s.seed = seed
    return value
  }

  return { townIds, fresh, post, year, report, random }
}
export type StatePart = ReturnType<typeof createState>
