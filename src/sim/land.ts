// The map itself: squares, water, heights and where the places are. Nothing here
// changes during a game.
import { heading } from '../rules/pay.ts'
import { relief } from '../rules/grades.ts'
import { stocks, type Engine } from '../engines/engines.ts'
import { cash } from '../rules/units.ts'
import type { Scenario } from '../maps/scenarios.ts'
import { ailing, solemn } from '../rules/surprises.ts'

// On a region, the height at which hills become mountains.
const mountainHeight = 5

export function createLand(scenario: Scenario) {
  const { cols, rows, river } = scenario

  // The engines this map's shops sell in one year or another.
  const stock: readonly Engine[] = stocks[scenario.stock ?? 'america']
  const money = (amount: number) => cash(amount, scenario.currency)

  const size = 40

  // Towns come first in every list, then the farms, camps and mines.
  const settlements = [
    ...scenario.towns.map((t) => ({ ...t, rural: false })),
    ...scenario.places.map(({ id, name, col, row }) => ({
      id,
      name,
      col,
      row,
      demand: 0,
      history: undefined,
      rural: true,
    })),
  ]

  const x = (p: number) => p % cols

  const y = (p: number) => Math.floor(p / cols)

  const cell = (a: number, b: number) => a + b * cols

  const towns = settlements.map((town) => ({
    ...town,
    p: cell(town.col, town.row),
    x: town.col * size + 20,
    y: town.row * size + 20,
  }))

  // Where the river crosses the middle of each row.
  const stream = Array.from({ length: rows }, (_, row) =>
    river(row * size + 20),
  )

  // A region's terrain has a character for each square instead: a height, = for
  // a river and ~ for the sea or a lake.
  const { terrain } = scenario

  const ground = (p: number) => terrain?.[y(p)]?.[x(p)]

  // Only ferries cross open water.
  const sea = (p: number) => ground(p) === '~'

  // On a map that keeps its industries to land with towns, the squares the towns
  // can reach over land. Japan has four such islands.
  let mainland: Set<number> | undefined
  const stranded = (p: number) => {
    if (!scenario.mainland) return false
    if (!mainland) {
      mainland = new Set(towns.map(({ p }) => p))
      for (const q of mainland)
        for (let b = -1; b <= 1; b++)
          for (let a = -1; a <= 1; a++) {
            const [i, j] = [x(q) + a, y(q) + b]
            if (i < 0 || j < 0 || i >= cols || j >= rows) continue
            if (!sea(cell(i, j))) mainland.add(cell(i, j))
          }
    }
    return !mainland.has(p)
  }

  const water = (p: number) =>
    terrain
      ? sea(p) || ground(p) === '='
      : Math.floor(stream[y(p)] / size) === x(p)

  const bank = (p: number) => x(p) * size + 20 - stream[y(p)]

  // Open water is crossed by ferry, and rivers on bridges.
  const isFerry = (u: number, v: number) => sea(u) || sea(v)
  const isBridge = (u: number, v: number) =>
    !isFerry(u, v) &&
    (water(u) || water(v) || (!terrain && bank(u) * bank(v) < 0))

  const heights = terrain
    ? terrain.flatMap((row, j) =>
        [...row].map((char, i) =>
          char === '='
            ? // A river lies as low as the land beside it.
              ([-1, 0, 1]
                .flatMap((b) =>
                  [-1, 0, 1].map((a) => Number(terrain[j + b]?.[i + a])),
                )
                .filter((n) => !Number.isNaN(n))
                .sort((a, b) => a - b)[0] ?? 0)
            : Number(char) || 0,
        ),
      )
    : relief(cols, rows, scenario.knolls, scenario.hills, water)

  const hills = (p: number) =>
    terrain
      ? !water(p) && heights[p] >= mountainHeight
      : scenario.hills(x(p), y(p))

  const height = (p: number) => heights[p]

  const beside = new Map<number, number>()

  towns.forEach(({ col, row }, i) => {
    for (let b = -1; b <= 1; b++)
      for (let a = -1; a <= 1; a++) {
        const p = cell(col + a, row + b)
        if (x(p) === col + a && !beside.has(p)) beside.set(p, i)
      }
  })

  const near = (p: number) => beside.get(p) ?? -1

  const distance = (a: number, b: number) =>
    Math.hypot(x(a) - x(b), y(a) - y(b))

  // What the direction of a trip does to its pay.
  const favor = (a: number, b: number) =>
    scenario.frontier ? heading(x(a) - x(b), y(a) - y(b)) : 1

  const gap = (p: number, q: number) =>
    Math.max(Math.abs(x(p) - x(q)), Math.abs(y(p) - y(q)))

  const key = (a: number, b: number) =>
    Math.min(a, b) * cols * rows + Math.max(a, b)

  const valid = (p: number) => Number.isInteger(p) && p >= 0 && p < cols * rows

  return {
    stock,
    money,
    lineScale: scenario.milesPerSquare,
    // A region has no limit on trains and stations.
    // The large maps have as many squares as the original's. A square of a small
    // drawn map stands for four of those across.
    span: scenario.terrain ? 1 : 4,
    firstYear: scenario.year,
    // Whether no jokes are made in this year here.
    quiet: (year: number) => solemn(scenario.id, year),
    ailing: (train: number, month: number) => ailing(scenario.id, train, month),
    limited: !scenario.terrain,
    cols,
    rows,
    river,
    size,
    settlements,
    x,
    y,
    cell,
    towns,
    terrain,
    sea,
    stranded,
    water,
    isBridge,
    isFerry,
    heights,
    hills,
    height,
    near,
    distance,
    favor,
    gap,
    key,
    valid,
  }
}
export type LandPart = ReturnType<typeof createLand>
