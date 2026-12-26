import { bridgeType } from './bridges.ts'
import { industryType } from './growth.ts'
import { cargoNames, type Catchment } from './market.ts'
import type { Simulation, State } from './sim.ts'

// A square's ground and buildings share one description with the map key.
// Crops and woodland illustrate the surroundings. Only a site supplies cargo.
export function board(sim: Simulation, state: State) {
  const { cols, rows, x, y, towns, scenario } = sim
  const sites = new Map(state.sites.map((s) => [s.p, industryType(s.kind)]))
  // Crops surround every farm.
  const fields = new Set<number>()
  for (const { p, kind } of state.sites)
    if (kind === 'farm')
      for (let b = -2; b <= 2; b++)
        for (let a = -2; a <= 2; a++)
          if (Math.hypot(a, b) <= 2.5 && x(p) + a >= 0 && x(p) + a < cols)
            fields.add(p + a + b * cols)
  const centers = new Map(
    towns.flatMap((town, i) => (sim.settled(state, i) ? [[town.p, town]] : [])),
  )
  // Most of a region is a little above the sea, so only real hills are drawn.
  const rise = scenario.terrain ? 2 : 0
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
    const town = centers.get(p)
    const site = sites.get(p)
    const ground = sim.sea(p)
      ? 'Open water'
      : sim.water(p)
      ? 'River'
      : sim.hills(p)
        ? 'Mountain'
        : level > rise
          ? 'Hill'
          : houses.has(p) || town || site
            ? 'Plain'
            : fields.has(p) && n < 76
              ? 'Cropland'
              : n < 30 + 14 * Math.sin(x(p) * 1.4 + y(p) * 0.8)
                ? 'Woodland'
                : 'Meadow'
    return { ground, level, site, town, houses: houses.get(p) ?? 0 } as const
  })
}
export type Board = ReturnType<typeof board>

// What a train could pick up at a town or place now. Goods made here are listed
// even when none are ready, and so are leftovers of an industry that closed.
// Riders count only if the player's track reaches where they are going.
export function waiting(
  state: State,
  i: number,
  area: Catchment,
  network: number[],
) {
  const { stock } = state.markets[i]
  const mail = area.buys.includes('Mail')
  return {
    goods: cargoNames
      .filter((c) => c !== 'Mail' && (area.outputs.includes(c) || stock[c]))
      .map((cargo) => ({ cargo, loads: stock[cargo] })),
    mail: mail || stock.Mail ? stock.Mail : null,
    // Farms, camps and mines have no passengers.
    riders: mail
      ? state.passengers.waiting[i].reduce(
          (sum, n, j) =>
            network[i] >= 0 && network[j] === network[i] ? sum + n : sum,
          0,
        )
      : null,
  }
}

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
  if (site) parts.push(site.output ? site.name + ' → ' + site.output : site.name)
  if (state.towers.includes(p)) parts.push('Signal tower')
  const lines = state.track.filter(([a, b]) => a === p || b === p)
  if (lines.length)
    parts.push(lines.some((line) => line[3]) ? 'Double track' : 'Track')
  const span = lines.find((line) => line[4])
  if (span?.[4])
    parts.push(
      span[4] === 'tunnel'
        ? 'Tunnel'
        : span[4] === 'ferry'
          ? 'Ferry'
          : bridgeType(span[4]).name,
   )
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
        sim.nameOf(state, i),
    )
  if (ground === 'River' && !span) parts.push('Bridge required')
  else if (
    i < 0 &&
    !town &&
    sim.settled(state, sim.near(p)) &&
    state.stations[sim.near(p)] < 0 &&
    !sim.places(state)[sim.near(p)].hidden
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
