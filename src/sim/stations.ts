// Placing and enlarging stations, and the shops in them.
import { squareCount } from '../rules/supply.ts'
import { noTally } from '../rules/supply.ts'
import {
  stationSize,
  maxStations,
  depot,
  shopPrice,
  amenities,
  amenityKinds,
  type Amenity,
  engineShopPrice,
} from '../rules/stations.ts'
import { markets as makeMarkets } from '../rules/market.ts'
import { nameLimit, player, type Edge, type State, type StatePart } from './state.ts'
import { months } from '../rules/books.ts'
import { quip } from '../rules/surprises.ts'
import type { BridgeKind } from '../rules/bridges.ts'
import type { LandPart } from './land.ts'
import type { PlacesPart } from './places.ts'
import type { CoveragePart } from './coverage.ts'
import type { RoutesPart } from './routes.ts'
import type { TrackPart } from './track.ts'
import type { SignalsPart } from './signals.ts'

export function createStations({
  limited,
  near,
  gap,
  towns,
  distance,
  valid,
  water,
  townsWithin,
  nowhere,
  terrain,
  post,
  report,
  year,
  quiet,
  rivalAt,
  settled,
  settledWithin,
  middlesWithin,
  squaresWithin,
  nearest,
  nameOf,
  areaOf,
  openMarkets,
  openDoors,
  clearQueues,
  isTown,
  inTunnel,
  settle,
  stationCount,
  budgetError,
  measure,
  trackError,
  addTrack,
  straightAt,
}: LandPart &
  CoveragePart &
  StatePart &
  PlacesPart &
  RoutesPart &
  SignalsPart &
  TrackPart) {
  // A line starts and ends at a town's existing station, or a rival's. Bends stay where
  // they were placed, even beside a station.
  function stakes(s: State, points: number[]) {
    return points.map((p, i) => {
      if (i > 0 && i < points.length - 1) return p
      const town = near(p)
      const station = s.stations[town] ?? -1
      return station >= 0 ? station : (rivalAt(s, town)?.stations[town] ?? p)
    })
  }

  // Station areas may not share a tile.
  function crowded(
    s: State,
    stations: number[],
    town: number,
    p: number,
    reach: number,
  ) {
    return stations.some(
      (q, i) => i !== town && q >= 0 && gap(p, q) <= reach + (s.reach[i] || 1),
    )
  }

  // A station of any size goes anywhere on the player's track. It takes the name
  // of the place it stands beside, or else of the nearest town or place in its
  // area. One in open country gets a name of its own, after the others.
  function slotFor(s: State, p: number, reach: number) {
    if (settled(s, near(p))) return near(p)
    const [town] = middlesWithin(s, p, reach)
    if (town !== undefined) return town
    const [place] = towns
      .flatMap((t, i) => (settled(s, i) && gap(p, t.p) <= reach ? [i] : []))
      .sort((a, b) => distance(p, towns[a].p) - distance(p, towns[b].p))
    if (place !== undefined) return place
    // A name can be used again once its station is gone.
    const free = s.stations.findIndex((q, i) => !towns[i] && q < 0)
    return free < 0 ? s.stations.length : free
  }

  const endings = ['Junction', 'Siding', 'Crossing', 'Halt', 'Yard']

  function countryName(s: State, p: number) {
    const names = endings.map((ending) => nearest(s, p) + ' ' + ending)
    const used = new Set(
      s.outposts.filter((_, i) => s.stations[towns.length + i] >= 0),
    )
    for (let n = 2; ; n++) {
      const name = names.find((name) => !used.has(name))
      if (name) return name
      names.push(nearest(s, p) + ' Junction ' + n)
    }
  }

  // A rival's station in a town that this area would take in.
  const rivalIn = (s: State, p: number, reach: number) =>
    townsWithin(p, reach)
      .map((town) => ({ town, rival: rivalAt(s, town) }))
      .find(({ town, rival }) => rival && rival.stations[town] !== p)
  // While two rivals fight over a town there is no room for a third railroad.
  const contested = (s: State, town: number) =>
    s.feuds.some((feud) => feud.town === town)
  const crowdedOut = 'Two railroads are fighting over this town. Wait until one has it.'

  function stationQuote(s: State, p: number, reach: number) {
    const cost = (stationSize(reach)?.price ?? 0)
    const onMap = valid(p) && !!cost
    const town = onMap ? slotFor(s, p, reach) : -1
    const foreign = onMap ? rivalIn(s, p, reach) : undefined
    const error = !cost
      ? 'Choose a size.'
      : !onMap || water(p) || !s.track.some(([a, b]) => a === p || b === p)
        ? 'Stations go on your own track.'
        : inTunnel(s, p)
          ? 'No stations in tunnels.'
          : !straightAt(s.track, p)
            ? 'Stations go on straight track, away from bends and switches.'
          : townsWithin(p, reach).some((t) => contested(s, t))
            ? crowdedOut
          : s.stations[town] >= 0
            ? nameOf(s, town) + ' already has a station.'
            : foreign
              ? 'Use the ' +
                foreign.rival!.name +
                ' station in ' +
                towns[foreign.town].name +
                '.'
              : crowded(s, s.stations, town, p, reach)
                ? 'Too close to another station.'
                : limited && stationCount(s) >= maxStations
                  ? 'A railroad can have ' + maxStations + ' stations at most.'
                  : budgetError(s, cost, stationCount(s) ? 0 : 1)
    return {
      town,
      name: !onMap ? '' : (towns[town]?.name ?? countryName(s, p)),
      // The towns it would serve, and how many of their squares.
      serves: onMap ? settledWithin(s, p, reach) : [],
      people: onMap
        ? squareCount(squaresWithin(s, p, reach))
        : 0,
      cost,
      error,
    }
  }

  // Room for one more station in every list.
  function addSlot(s: State) {
    s.outposts.push('')
    s.stations.push(-1)
    s.stationOwners.push(null)
    s.opened.push(null)
    s.reach.push(0)
    s.engineShops.push(false)
    s.shops.push(false)
    for (const kind of amenityKinds) s[kind].push(false)
    s.served.push(false)
    s.wars.push(null)
    s.markets.push(...makeMarkets([nowhere]))
    s.passengers.waiting.push(0)
    s.tally.push(noTally())
    s.priority?.stocked.push(false)
  }

  // Named for the first two places it served, once there are two.
  function suggestedName(s: State) {
    const first = towns
      .map(({ name }, i) => ({ name, i }))
      .filter(({ i }) => s.stations[i] >= 0)
      .sort(
        (a, b) =>
          s.opened[a.i]! - s.opened[b.i]! ||
          // The first station of all came with an engine shop.
          Number(s.engineShops[b.i]) - Number(s.engineShops[a.i]),
      )
      .slice(0, 2)
    return first.length < 2
      ? ''
      : first.map(({ name }) => name).join(' & ') + ' Railroad'
  }

  // The player's own name for the railroad. An empty one brings the suggested
  // name back.
  function nameRailroad(s: State, name: string) {
    s.name =
      name.trim().replace(/\s+/g, ' ').slice(0, nameLimit).trim() ||
      suggestedName(s)
    const words = !quiet(year(s)) && quip(s.name)
    if (words) report(s, words)
  }

  function openStation(s: State, i: number, p: number, reach: number) {
    if (!towns[i]) {
      const name = countryName(s, p)
      if (i === s.stations.length) addSlot(s)
      s.outposts[i - towns.length] = name
    }
    if (s.stations.every((p) => p < 0)) s.engineShops[i] = true
    // Nothing was collected here for a railroad until now.
    const before = terrain ? nowhere : areaOf(s, i)
    s.stations[i] = p
    s.reach[i] = reach
    s.stationOwners[i] = player
    s.opened[i] = months(s.calendar, s.time)
    startWar(s, i)
    openMarkets(s, i, before)
    openDoors(s, i)
    clearQueues(s)
    // It takes over from a tower on its tile.
    s.towers = s.towers.filter((tower) => tower !== p)
    s.name ||= suggestedName(s)
  }

  // Content stockholders bring a newly served town's leaders to invest.
  function inviteTown(s: State, town: number) {
    if (isTown(s, town) && s.holders.anger <= 0 && !s.receivership)
      s.offer = { town, price: s.shares.price }
  }

  function placeStation(s: State, p: number, reach: number) {
    const { town, cost, error } = stationQuote(s, p, reach)
    if (error) return false
    const expanding = stationCount(s) > 0
    openStation(s, town, p, reach)
    s.queues = []
    for (const t of s.trains) settle(s, t)
    post(s, 'construction', -cost)
    if (expanding) inviteTown(s, town)
    return true
  }

  // A line with a depot at each end, quoted and built in one step. The scripts
  // and tests use it. The interface lays track and places stations separately.
  function survey(s: State, points: number[], bridge: BridgeKind = 'trestle') {
    const stops: Edge[] = []
    if (!points.every(valid))
      return {
        ...measure(s, [], bridge),
        stops,
        error: 'Off the map.',
      }
    let error = ''
    for (const p of [points[0], points.at(-1)!]) {
      if (p === undefined) continue
      const town = near(p)
      if (!settled(s, town) || water(p)) {
        error = 'Finish on land beside a town, farm, camp or mine.'
        continue
      }
      if (s.stations[town] >= 0 && s.stations[town] !== p)
        error = 'Use the existing station for ' + towns[town].name + '.'
      const rival = rivalAt(s, town)
      if (rival && rival.stations[town] !== p)
        error =
          'Use the ' + rival.name + ' station in ' + towns[town].name + '.'
      if (contested(s, town)) error = crowdedOut
      if (s.stations[town] < 0 && !stops.some(([i]) => i === town))
        stops.push([town, p])
    }
    if (points.length < 2 || near(points[0]) === near(points.at(-1)!))
      error = 'Choose two different places.'
    const line = measure(s, points, bridge)
    const cost = line.cost + stops.length * depot
    if (!error) error = trackError(s, points, line, bridge)
    const planned = [...s.stations]
    for (const [i, p] of stops) planned[i] = p
    if (!error && stops.some(([i, p]) => crowded(s, planned, i, p, 1)))
      error = 'Too close to another station.'
    if (!error && !cost)
      error = 'Track already built. Open Trains to start service.'
    if (!error) error = budgetError(s, cost)
    return { ...line, stops, cost, error }
  }

  function build(s: State, points: number[], bridge: BridgeKind = 'trestle') {
    const q = survey(s, points, bridge)
    if (q.error) return false
    const expanding = stationCount(s) > 0
    for (const [i, p] of q.stops) openStation(s, i, p, 1)
    addTrack(s, q, bridge)
    post(s, 'construction', -q.cost)
    const joined = q.stops.filter(([i]) => isTown(s, i)).at(-1)
    if (expanding && joined) inviteTown(s, joined[0])
    return true
  }

  function startWar(s: State, town: number, second = Math.floor(s.time)) {
    const rival = rivalAt(s, town)
    if (!rival || !(s.stations[town] >= 0)) return
    s.wars[town] = { rival: rival.id, periods: 0, service: [0, 0], extra: 0 }
    report(
      s,
      'Rate war with ' + rival.name + ' in ' + towns[town].name + '.',
      second, 'rivals',
    )
  }

  function buildShop(s: State, town: number) {
    if (
      !(s.stations[town] >= 0) ||
      s.shops[town] ||
      s.engineShops[town] ||
      s.wars[town] !== null ||
      s.cash < shopPrice
    )
      return false
    s.shops[town] = true
    post(s, 'construction', -shopPrice)
    return true
  }

  // Lodging needs a town where passengers arrive, and a store something to keep.
  function amenitySuits(s: State, town: number, kind: Amenity) {
    const { keeps } = amenities[kind]
    const people = settledWithin(s, s.stations[town], s.reach[town]).length > 0
    if (!keeps) return areaOf(s, town).riders
    if (keeps.includes('Mail')) return people
    return areaOf(s, town).outputs.some((c) => keeps.includes(c))
  }

  function buildAmenity(s: State, town: number, kind: Amenity) {
    const price = amenities[kind].price
    if (
      !(s.stations[town] >= 0) ||
      !amenitySuits(s, town, kind) ||
      s[kind][town] ||
      s.wars[town] !== null ||
      s.cash < price
    )
      return false
    s[kind][town] = true
    post(s, 'construction', -price)
    return true
  }

  function enlargeError(s: State, town: number) {
    const size = stationSize(s.reach[town] + 1)
    if (!(s.stations[town] >= 0) || !size) return 'No larger station.'
    if (crowded(s, s.stations, town, s.stations[town], s.reach[town] + 1))
      return 'Its area would overlap another station.'
    if (rivalIn(s, s.stations[town], s.reach[town] + 1))
      return 'Its area would take in a rival’s station.'
    return size.price > s.cash ? 'Insufficient funds.' : ''
  }

  // The larger station replaces the old one at its full price.
  function enlarge(s: State, town: number) {
    if (enlargeError(s, town)) return false
    const before = areaOf(s, town)
    s.reach[town]++
    post(s, 'construction', -stationSize(s.reach[town]).price)
    openMarkets(s, town, before)
    clearQueues(s)
    return true
  }

  function buildEngineShop(s: State, town: number) {
    if (
      !(s.stations[town] >= 0) ||
      s.engineShops[town] ||
      s.wars[town] !== null ||
      s.cash < engineShopPrice
    )
      return false
    s.engineShops[town] = true
    post(s, 'construction', -engineShopPrice)
    return true
  }

  return {
    amenitySuits,
    nameRailroad,
    stakes,
    stationQuote,
    placeStation,
    survey,
    build,
    startWar,
    buildShop,
    buildAmenity,
    enlargeError,
    enlarge,
    buildEngineShop,
  }
}
export type StationsPart = ReturnType<typeof createStations>
