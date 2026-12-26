// What a station at a square would reach: the towns, industries and goods. Also
// the industries a new game starts with.
import { dealResources } from '../resources.ts'
import { nextRandom } from '../priority.ts'
import { type Site, industryType } from '../growth.ts'
import { stationSizes } from '../stations.ts'
import {
  type Catchment,
  catchment,
  options as marketOptions,
  type Cargo,
} from '../market.ts'
import type { Traffic } from '../pay.ts'
import { commonKinds, industries, type Scenario } from '../scenarios.ts'
import type { LandPart } from './land.ts'

export function createCoverage(
  scenario: Scenario,
  { cols, rows, height, water, sea, towns, terrain, cell, gap, distance }: LandPart,
) {
  // A works stands in the middle of its city. Nothing else goes there.
  const land = { cols, rows, height, water, sea }

  // A town buys only what its map can ever make, so Europe's wine and arms stay
  // there. A map with its own industries hides everything else it lacks too.
  const made = new Set(
    [
      ...commonKinds(scenario),
      ...industries.filter(({ id }) => id in scenario.later),
    ].map(({ output }) => output),
  )
  const wanted = (cargo: Cargo) =>
    cargo === 'Mail' ||
    made.has(cargo) ||
    (!scenario.common && cargo !== 'Wine' && cargo !== 'Armaments')
  const offered = (sites: Parameters<typeof catchment>[0], rural: boolean) => {
    const area = catchment(sites, rural)
    return { ...area, buys: area.buys.filter(wanted) }
  }

  // On such a map, industries dealt onto an island could never be reached, so
  // only land joined to the first town takes them.
  if (scenario.common && terrain) {
    const joined = new Set([towns[0].p])
    for (const p of joined)
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const [a, b] = [(p % cols) + i, Math.floor(p / cols) + j]
          if (a >= 0 && b >= 0 && a < cols && b < rows && !sea(cell(a, b)))
            joined.add(cell(a, b))
        }
    land.water = (p: number) => water(p) || !joined.has(p)
  }

  const centers = towns.map(({ p }) => p)

  // The industries of a region, and the seed that follows.
  function deal(seed: number) {
    const sites = dealResources(
      towns.filter(({ demand }) => demand),
      land,
      () => {
        const next = nextRandom(seed)
        seed = next.seed
        return next.value
      },
      [],
      towns.filter(({ demand }) => !demand).map(({ p }) => p),
      industries.filter(({ id }) => scenario.later[id] <= scenario.year),
      scenario.common && commonKinds(scenario),
    )
    return { sites, seed }
  }

  // A station collects from the tiles within its reach. No two stations may
  // claim the same tile. Unbuilt towns preview a depot on the center tile.
  const startingSites: Site[] = terrain
    ? deal(scenario.seed).sites
    : [...scenario.sites, ...scenario.places].map(({ col, row, industry }) => ({
        p: cell(col, row),
        kind: industry.id,
        paid: 0,
      }))

  // The towns whose center a station here would reach, nearest first. It serves
  // all of their people.
  const within = new Map<number, number[]>()

  function townsWithin(p: number, reach = 1) {
    const id = p * (stationSizes.length + 1) + reach
    if (!within.has(id))
      within.set(
        id,
        towns
          .flatMap((t, i) => (!t.rural && gap(p, t.p) <= reach ? [i] : []))
          .sort((a, b) => distance(p, towns[a].p) - distance(p, towns[b].p)),
      )
    return within.get(id)!
  }

  // A city of a region that is not founded yet has nobody.
  const inhabited = (people: number[], i: number) =>
    !towns[i].history || people[i] > 0

  // One set of areas for each list of industries. The list is replaced, never
  // changed, when an industry opens or closes.
  const caches = new WeakMap<Site[], Map<number, Catchment>>()

  function coverage(
    p: number,
    reach = 1,
    sites = startingSites,
    people = scenario.towns.map(({ demand }) => demand),
  ) {
    const rural = !townsWithin(p, reach).some((i) => inhabited(people, i))
    if (!caches.has(sites)) caches.set(sites, new Map())
    const cache = caches.get(sites)!
    const id = 2 * (p * (stationSizes.length + 1) + reach) + (rural ? 1 : 0)
    if (!cache.has(id))
      cache.set(
        id,
        offered(
          sites
            .filter((site) => gap(p, site.p) <= reach)
            .map((site) => industryType(site.kind)),
          rural,
        ),
      )
    return cache.get(id)!
  }

  const profile = (
    i: number,
    stations: number[],
    reach: number[],
    sites: Site[],
    people?: number[],
  ) =>
    stations[i] >= 0
      ? coverage(stations[i], reach[i], sites, people)
      : towns[i]
        ? coverage(towns[i].p, 1, sites, people)
        : nowhere

  const profiles = (
    stations: number[],
    reach: number[] = [],
    sites = startingSites,
    people?: number[],
  ) =>
    Array.from({ length: Math.max(towns.length, stations.length) }, (_, i) =>
      profile(i, stations, reach, sites, people),
    )

  const nowhere = offered([], true)

  // Whether people travel to and from here. A station in the country has none
  // unless its area takes in the middle of a town.
  const populated = (stations: number[], reach: number[], i: number) =>
    stations[i] >= 0
      ? townsWithin(stations[i], reach[i]).length > 0
      : !!towns[i] && !towns[i].rural

  const industry = profiles([])

  function options(
    a: number,
    b: number,
    stations: number[] = [],
    reach: number[] = [],
    sites = startingSites,
  ): Traffic[] {
    const areas = profiles(stations, reach, sites)
    if (!areas[a] || !areas[b] || a === b) return []
    const goods = marketOptions(areas[a], areas[b])
    return [a, b].every((i) => populated(stations, reach, i))
      ? [...goods, 'Passengers']
      : goods
  }

  return {
    land,
    centers,
    deal,
    startingSites,
    townsWithin,
    inhabited,
    coverage,
    profile,
    profiles,
    nowhere,
    industry,
    options,
  }
}
export type CoveragePart = ReturnType<typeof createCoverage>
