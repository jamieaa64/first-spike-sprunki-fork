import { bridgeType } from './bridges.ts'
import { industryType } from './growth.ts'
import type { Simulation, State } from './sim.ts'

// A square's ground and buildings share one description with the map key.
// Crops and woodland illustrate the surroundings. Only a site supplies cargo.
export function board(sim: Simulation, state: State) {
  const { cols, rows, x, y, towns, scenario } = sim
  const sites = new Map(state.sites.map((s) => [s.p, industryType(s.kind)]))
  const farms = state.sites.filter((s) => s.kind === 'farm')
  const houses = new Map<number, number>()
  const lots = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]
  towns.forEach(({ col, row, rural }, i) => {
    if (rural) return
    let left = state.people[i]
    for (const [a, b] of lots) {
      if (!left) break
      const p = sim.cell(col + a, row + b)
      if (
        x(p) !== col + a ||
        p < 0 ||
        p >= cols * rows ||
        sim.water(p) ||
        sites.has(p) ||
        sim.hills(p)
      )
        continue
      const count = Math.min(left, 2)
      houses.set(p, count)
      left -= count
    }
  })
  let seed = scenario.seed
  return Array.from({ length: cols * rows }, (_, p) => {
    const n = (seed = (seed * 16807) % 2147483647) % 100
    const level = sim.height(p)
    const town = towns.find((t) => t.p === p)
    const site = sites.get(p)
    const ground = sim.water(p)
      ? 'River'
      : sim.hills(p)
        ? 'Mountain'
        : level
          ? 'Hill'
          : houses.has(p) || town || site
            ? 'Plain'
            : farms.some(
                  (f) => Math.hypot(x(p) - x(f.p), y(p) - y(f.p)) <= 2.5,
                ) && n < 76
              ? 'Cropland'
              : n < 30 + 14 * Math.sin(x(p) * 1.4 + y(p) * 0.8)
                ? 'Woodland'
                : 'Meadow'
    return { ground, level, site, town, houses: houses.get(p) ?? 0 } as const
  })
}
export type Board = ReturnType<typeof board>

export function squareInfo(
  sim: Simulation,
  state: State,
  tiles: Board,
  p: number,
) {
  const { ground, level, site, town, houses } = tiles[p]
  const parts = [ground, 'Height ' + level]
  if (town) parts.push(town.name)
  if (houses) parts.push('Houses')
  if (site) parts.push(site.name + ' → ' + site.output)
  if (state.towers.includes(p)) parts.push('Signal tower')
  const lines = state.track.filter(([a, b]) => a === p || b === p)
  if (lines.length)
    parts.push(lines.some((line) => line[3]) ? 'Double track' : 'Track')
  const span = lines.find((line) => line[4])
  if (span?.[4]) parts.push(bridgeType(span[4]).name)
  for (const rival of state.rivals)
    if (
      rival.stations.includes(p) ||
      rival.routes.some((r) => r.edges.some(([a, b]) => a === p || b === p))
    )
      parts.push(rival.name)
  const i = state.stations.findIndex((_, i) => sim.inReach(state, i, p))
  if (i >= 0)
    parts.push(
      (state.stations[i] === p ? 'Station at ' : 'In reach of ') +
        sim.towns[i].name,
    )
  if (ground === 'River' && !span) parts.push('Bridge required')
  else if (
    i < 0 &&
    !town &&
    sim.near(p) >= 0 &&
    state.stations[sim.near(p)] < 0
  )
    parts.push('Near ' + sim.towns[sim.near(p)].name)
  if (sim.hills(p)) parts.push('Mountain surcharge')
  return parts.join(' · ')
}

// The player lays track one square at a time, as in the original. Returns the
// new line, or null if the square is not beside its end. Going back over the
// line takes it up. A drag that clips a corner runs diagonally instead.
export function lay(
  sim: Pick<Simulation, 'distance'>,
  line: number[],
  p: number,
  drag = false,
) {
  const at = line.indexOf(p)
  if (at >= 0) return line.slice(0, at + 1)
  const beside = (q: number | undefined) =>
    q !== undefined && sim.distance(q, p) < 1.5
  if (!beside(line.at(-1))) return null
  return drag && beside(line.at(-2))
    ? [...line.slice(0, -1), p]
    : [...line, p]
}
