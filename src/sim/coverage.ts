// What a station at a square would reach: the towns, industries and goods. Also
// the industries a new game starts with.
import { dealResources, fadeChance } from '../resources.ts'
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
import { type Blocks, squareCount, villageBlocks } from '../supply.ts'

// The least size of a city that buys everything in a basic economy.
export const moderateCity = 3
// The least size of a town on a large map that buys passengers, and that buys
// mail and goods. In R a station buys what its blocks want 64 of. Two villages
// want 32 of passengers, and a city block 32 of passengers and mail.
const buyers = { riders: 3, goods: 4 }
// On a thinly settled map the sizes are lower, so that there are this many pairs
// of towns to run passengers between, no more than so many squares apart, and
// this many towns that buy goods.
const [fewestPairs, fewestMarkets, shortLine] = [8, 5, 20]

export function createCoverage(
  scenario: Scenario,
  {
    cols,
    rows,
    height,
    water,
    sea,
    stranded,
    towns,
    terrain,
    cell,
    gap,
    distance,
    hills,
    x,
    y,
  }: LandPart,
) {
  // A works stands in the middle of its city. Nothing else goes there.
  const land = {
    cols,
    rows,
    height,
    water: (p: number) => water(p) || stranded(p),
    sea,
    river: (p: number) => water(p) && !sea(p),
  }

  // On a map with its own industries, towns buy only what it can ever make.
  const made = new Set(
    [
      ...commonKinds(scenario),
      ...industries.filter(({ id }) => id in scenario.later),
    ].flatMap(({ output }) => output ?? []),
  )
  const wanted = (cargo: Cargo) =>
    cargo === 'Mail' ||
    made.has(cargo) ||
    !scenario.common
  const offered = (
    sites: Parameters<typeof catchment>[0],
    rural: boolean,
    everything = false,
    size = Infinity,
  ) => {
    const area = catchment(sites, rural, scenario.townBuys, {
      riders: everything || size >= buyingSize.riders,
      goods: everything || size >= buyingSize.goods,
    })
    const buys = area.buys.filter(wanted)
    return {
      ...area,
      buys: everything ? [...new Set<Cargo>([...buys, 'Mail', ...made])] : buys,
    }
  }

  // The sizes at which towns here buy. Those of a small map all do, because each
  // stands for several.
  function sizesThatBuy() {
    if (!terrain) return { riders: 0, goods: 0 }
    const atLeast = (size: number) =>
      towns.filter(({ rural, demand }) => !rural && demand >= size)
    let { riders, goods } = buyers
    const pairs = () => {
      const large = atLeast(riders)
      return large.flatMap((a, i) =>
        large.slice(i + 1).filter((b) => distance(a.p, b.p) <= shortLine),
      ).length
    }
    while (riders > 1 && pairs() < fewestPairs) riders--
    while (goods > 1 && atLeast(goods).length < fewestMarkets) goods--
    return { riders, goods: Math.max(riders, goods) }
  }
  const buyingSize = sizesThatBuy()

  const centers = towns.map(({ p }) => p)

  // The land, with the towns that some kinds keep to, those that are there yet.
  const settledLand = (people: number[]) => ({
    ...land,
    settled: towns.flatMap(({ p }, i) => (people[i] ? [p] : [])),
    homes:
      scenario.homes &&
      Object.fromEntries(
        Object.entries(scenario.homes).map(([kind, ids]) => [
          kind,
          towns.flatMap(({ id, p }, i) =>
            ids.includes(id) && people[i] ? [p] : [],
          ),
        ]),
      ),
  })

  // The industries of a region, and the seed that follows. A trade that has been
  // shrinking for years has fewer left.
  function deal(seed: number) {
    const draw = () => {
      const next = nextRandom(seed)
      seed = next.seed
      return next.value
    }
    const dealt = dealResources(
      towns.filter(({ demand }) => demand),
      settledLand(towns.map(({ demand }) => demand)),
      draw,
      [],
      towns.filter(({ demand }) => !demand).map(({ p }) => p),
      industries.filter(({ id }) => scenario.later[id] <= scenario.year),
      scenario.common && commonKinds(scenario),
    )
    const kept = new Set<string>()
    const sites = dealt.filter(({ kind }) => {
      const years = scenario.year - (scenario.fades?.[kind] ?? scenario.year)
      if (years <= 0 || !kept.has(kind)) {
        kept.add(kind)
        return true
      }
      return draw() < (1 - fadeChance) ** years
    })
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

  // Each step of a town's size is a square of the map, as in the original. This
  // is the order in which a town takes them: its middle first, then outward and
  // scattered, so that a depot, station and terminal reach as much of a town of
  // nine as under the original's rule in R (mapgen.ml): about 4, 7.5 and 9.
  // Water, mountains, industries and other towns are left out.
  const spread = 5
  const scatter = (p: number) =>
    (Math.imul(p + 1, 2654435761) >>> 0) / 2 ** 32 * 4
  type Plan = Map<number, { town: number; order: number }>
  const plans = new WeakMap<Site[], Plan>()
  // A game that is loaded has a list of its own with the same places in it.
  let latest: { id: string; plan: Plan } | undefined
  function plan(sites: Site[]) {
    let known = plans.get(sites)
    if (known) return known
    const id = sites.map(({ p }) => p).join()
    if (latest?.id !== id) latest = { id, plan: layOut(sites) }
    plans.set(sites, latest.plan)
    return latest.plan
  }
  function layOut(sites: Site[]) {
    const known: Plan = new Map()
    const used = new Set(sites.map(({ p }) => p))
    const middles = new Set(centers)
    const nearest = new Map<number, { town: number; far: number }>()
    towns.forEach(({ p, col, row, rural }, town) => {
      if (rural) return
      for (let b = -spread; b <= spread; b++)
        for (let a = -spread; a <= spread; a++) {
          if (col + a < 0 || col + a >= cols || row + b < 0 || row + b >= rows) continue
          const q = cell(col + a, row + b)
          if (q !== p && (water(q) || hills(q) || used.has(q) || middles.has(q))) continue
          const far = distance(p, q)
          if (far < (nearest.get(q)?.far ?? Infinity)) nearest.set(q, { town, far })
        }
    })
    const lots = towns.map((): [number, number][] => [])
    for (const [q, { town, far }] of nearest)
      lots[town].push([q, far && far + scatter(q)])
    for (const [town, list] of lots.entries())
      list
        .sort((a, b) => a[1] - b[1])
        .forEach(([q], order) => known.set(q, { town, order }))
    return known
  }

  // What part of a town stands on a square. The city is in the middle, with the
  // village around it.
  function blockAt(p: number, sites: Site[], people: number[]) {
    const lot = plan(sites).get(p)
    if (!lot || lot.order >= people[lot.town]) return undefined
    const kind: keyof Blocks =
      lot.order < people[lot.town] - villageBlocks ? 'city' : 'village'
    return { town: lot.town, kind }
  }

  // The squares of towns in a station's area.
  function blocksWithin(p: number, reach: number, sites: Site[], people: number[]) {
    const blocks: Blocks = { village: 0, city: 0 }
    const found = new Set<number>()
    for (let b = Math.max(0, y(p) - reach); b <= Math.min(rows - 1, y(p) + reach); b++)
      for (let a = Math.max(0, x(p) - reach); a <= Math.min(cols - 1, x(p) + reach); a++) {
        const block = blockAt(cell(a, b), sites, people)
        if (!block) continue
        blocks[block.kind]++
        found.add(block.town)
      }
    return { blocks, towns: [...found] }
  }

  // The towns whose center a station here would reach, nearest first.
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
    complex = true,
  ) {
    const size = squareCount(blocksWithin(p, reach, sites, people).blocks)
    const rural = !size && !townsWithin(p, reach).some((i) => inhabited(people, i))
    // In a basic economy a station at a moderate city buys everything.
    const everything = !complex && size >= moderateCity
    if (!caches.has(sites)) caches.set(sites, new Map())
    const cache = caches.get(sites)!
    const id =
      5 * (p * (stationSizes.length + 1) + reach) +
      (everything
        ? 4
        : rural
          ? 0
          : 1 + +(size >= buyingSize.riders) + +(size >= buyingSize.goods))
    if (!cache.has(id))
      cache.set(
        id,
        offered(
          sites
            .filter((site) => gap(p, site.p) <= reach)
            .map((site) => industryType(site.kind)),
          rural,
          everything,
          size,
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
    complex?: boolean,
  ) =>
    stations[i] >= 0
      ? coverage(stations[i], reach[i], sites, people, complex)
      : towns[i]
        ? coverage(towns[i].p, 1, sites, people, complex)
        : nowhere

  const profiles = (
    stations: number[],
    reach: number[] = [],
    sites = startingSites,
    people?: number[],
    complex?: boolean,
  ) =>
    Array.from({ length: Math.max(towns.length, stations.length) }, (_, i) =>
      profile(i, stations, reach, sites, people, complex),
    )

  const nowhere = offered([], true)

  const industry = profiles([])

  function options(
    a: number,
    b: number,
    stations: number[] = [],
    reach: number[] = [],
    sites = startingSites,
    people?: number[],
    complex?: boolean,
  ): Traffic[] {
    const areas = profiles(stations, reach, sites, people, complex)
    if (!areas[a] || !areas[b] || a === b) return []
    const goods = marketOptions(areas[a], areas[b])
    return areas[a].town && areas[b].riders
      ? [...goods, 'Passengers']
      : goods
  }

  return {
    land,
    settledLand,
    centers,
    deal,
    startingSites,
    townsWithin,
    blockAt,
    blocksWithin,
    inhabited,
    buyingSize,
    coverage,
    profile,
    profiles,
    nowhere,
    industry,
    options,
  }
}
export type CoveragePart = ReturnType<typeof createCoverage>
