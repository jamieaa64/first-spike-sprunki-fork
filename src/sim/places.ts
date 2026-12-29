// Towns, farms and stations as they stand now: names, people, markets and who
// serves them.
import { yields, squareCount, type Blocks } from '../rules/supply.ts'
import type { Traffic } from '../rules/pay.ts'
import { period, months, periodMonths } from '../rules/books.ts'
import { type Catchment, markets as makeMarkets } from '../rules/market.ts'
import type { Track, State } from './state.ts'
import { seats } from '../rules/passengers.ts'
import { pace } from '../rules/finance.ts'
import type { LandPart } from './land.ts'
import type { CoveragePart } from './coverage.ts'

export function createPlaces({
  terrain,
  gap,
  towns,
  x,
  size,
  y,
  distance,
  inhabited,
  townsWithin,
  blockAt,
  blocksWithin,
  holder,
  freeFor,
  profile,
  profiles,
}: LandPart & CoveragePart) {
  const inReach = (s: State, i: number, p: number) =>
    s.stations[i] >= 0 &&
    gap(s.stations[i], p) <= s.reach[i] &&
    holder(p, s.stations, s.claims) === i
  const freeAt = (s: State, p: number, reach: number) =>
    freeFor(p, reach, s.stations, s.claims)

  const settled = (s: State, i: number) => !!towns[i] && inhabited(s.people, i)

  // The towns whose middle is in an area, nearest first. What another station
  // has is left out here and below.
  const middlesWithin = (s: State, p: number, reach: number) => {
    const free = freeAt(s, p, reach)
    return townsWithin(p, reach).filter((i) => settled(s, i) && free(towns[i].p))
  }
  // Those with any square in it.
  const settledWithin = (s: State, p: number, reach: number) =>
    [
      ...new Set([
        ...middlesWithin(s, p, reach),
        ...blocksWithin(p, reach, s.sites, s.people, freeAt(s, p, reach)).towns,
      ]),
    ].sort((a, b) => distance(p, towns[a].p) - distance(p, towns[b].p))

  const squareAt = (s: State, p: number) => blockAt(p, s.sites, s.people)?.kind
  const squaresWithin = (s: State, p: number, reach: number) =>
    blocksWithin(p, reach, s.sites, s.people, freeAt(s, p, reach)).blocks

  const isTown = (s: State, i: number) =>
    s.stations[i] >= 0
      ? settledWithin(s, s.stations[i], s.reach[i]).length > 0
      : settled(s, i) && !towns[i].rural

  // A town that a station with another name serves.
  const taken = (s: State, i: number) =>
    !!towns[i] &&
    s.stations[i] < 0 &&
    s.stations.some((_, j) => inReach(s, j, towns[i].p))

  const nameOf = (s: State, i: number) =>
    towns[i]?.name ?? s.outposts[i - towns.length]

  // Where cargo to and from here is measured from.
  const spot = (s: State, i: number) =>
    s.stations[i] >= 0 ? s.stations[i] : towns[i].p

  // The town squares that a station takes in, or that a depot in the middle of
  // the town would.
  const squaresOf = (s: State, i: number): Blocks =>
    s.stations[i] >= 0
      ? squaresWithin(s, s.stations[i], s.reach[i])
      : settled(s, i) && !taken(s, i)
        ? squaresWithin(s, towns[i].p, 1)
        : { village: 0, city: 0 }

  // Everything a train can stop at or a station could serve, for display. The
  // towns and places come first, then the stations away from all of them.
  const places = (s: State) =>
    s.stations.map((p, i) => {
      const at = towns[i]?.p ?? p
      return {
        name: nameOf(s, i),
        p: at,
        x: x(at) * size + 20,
        y: y(at) * size + 20,
        rural: !isTown(s, i),
        // Served by another station, or a station that is gone.
        hidden: taken(s, i) || (towns[i] ? !settled(s, i) : p < 0),
        // A station that is gone, a city that is not founded yet, or one whose
        // name a station beside it bears.
        absent: towns[i]
          ? !settled(s, i) ||
            (taken(s, i) && s.outposts.includes(towns[i].name))
          : p < 0,
      }
    })

  // Much quicker than all of them on a large map.
  const areaOf = (s: State, i: number) =>
    profile(i, s.stations, s.reach, s.sites, s.people, s.complex, s.claims)

  const areasOf = (s: State) =>
    profiles(s.stations, s.reach, s.sites, s.people, s.complex, s.claims)

  const rivalAt = (s: State, town: number) =>
    s.rivals.find((rival) => rival.stations[town] >= 0)

  // Nobody waits for a town's own station once another one serves the town.
  function clearQueues(s: State) {
    s.stations.forEach((p, i) => {
      if (!taken(s, i) && (towns[i] || p >= 0)) return
      s.passengers.waiting[i] = 0
    })
  }

  // What deliveries to a town pay, against the normal rate. A rate war halves
  // it. New stations, and stations won in a war, pay double.
  const premium = (s: State, town: number, second = s.time) =>
    s.wars[town] ? 0.5 : doubled(s, town, second) ? 2 : 1

  // Deliveries to a new station earn double until the fiscal period ends.
  const doubled = (s: State, town: number, second = s.time) =>
    s.opened[town] !== null &&
    period(s.opened[town]!) === period(months(s.calendar, second))

  // The last month of the current fiscal period.
  function periodEnd(s: State) {
    const now = months(s.calendar, s.time)
    const last = (period(now) + 1) * periodMonths - 1
    return { year: s.calendar.year + Math.floor(last / 12), month: last % 12 }
  }

  // What waits at a new station of a large map: what comes in a quarter of a year,
  // as in R, in whole loads.
  const opening = (s: State, i: number, traffic: Traffic, carload = 1) =>
    Math.round(((makes(s, i)[traffic] ?? 0) * carload) / 4)

  // The people of a town start coming when its station opens.
  function openDoors(s: State, i: number) {
    if (!terrain) return
    s.markets[i].stock.Mail = opening(s, i, 'Mail')
    s.passengers.waiting[i] = opening(s, i, 'Passengers', seats)
  }

  // Cargo that a new or larger station reaches for the first time.
  function openMarkets(s: State, i: number, before: Catchment) {
    const area = areaOf(s, i)
    const m = s.markets[i]
    const [initial] = makeMarkets([area])
    for (const c of area.outputs)
      if (!before.outputs.includes(c))
        m.stock[c] = terrain ? opening(s, i, c) : initial.stock[c]
    for (const c of area.buys)
      if (!before.buys.includes(c)) m.orders[c] = initial.orders[c]
  }

  // Labels each town with its connected network, or -1 without a station.
  function networks(s: { stations: number[]; track: Track[] }) {
    const links = new Map<number, number[]>()
    for (const [a, b] of s.track) {
      links.set(a, [...(links.get(a) ?? []), b])
      links.set(b, [...(links.get(b) ?? []), a])
    }
    const label = new Map<number, number>()
    s.stations.forEach((station, i) => {
      if (station < 0 || label.has(station)) return
      label.set(station, i)
      const open = [station]
      while (open.length)
        for (const p of links.get(open.pop()!) ?? [])
          if (!label.has(p)) {
            label.set(p, i)
            open.push(p)
          }
    })
    return s.stations.map((station) => label.get(station) ?? -1)
  }

  const nearest = (s: State, p: number) =>
    towns
      .filter((_, i) => settled(s, i))
      .reduce((t, u) => (distance(u.p, p) < distance(t.p, p) ? u : t)).name

  const crowd = (s: State, i: number) => squareCount(squaresOf(s, i))

  // What a station makes for each year of normal trade, by the town squares in
  // its area.
  const madeAt = (area: Catchment, people: Blocks) =>
    yields(area, people, terrain ? 1 : 2)
  const makes = (s: State, i: number, area = areaOf(s, i)) =>
    madeAt(area, squaresOf(s, i))

  // Carloads for each year at the present pace of trade.
  const yearly = (s: State, i: number) => {
    const made = makes(s, i)
    for (const traffic of Object.keys(made) as Traffic[])
      made[traffic]! *= pace(s.climate)
    return made
  }

  return {
    inReach,
    freeAt,
    settled,
    settledWithin,
    middlesWithin,
    squareAt,
    squaresWithin,
    squaresOf,
    isTown,
    taken,
    nameOf,
    spot,
    places,
    areaOf,
    areasOf,
    rivalAt,
    clearQueues,
    premium,
    doubled,
    periodEnd,
    openMarkets,
    openDoors,
    networks,
    nearest,
    crowd,
    madeAt,
    makes,
    yearly,
  }
}
export type PlacesPart = ReturnType<typeof createPlaces>
