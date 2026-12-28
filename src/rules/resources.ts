import { type Site, industryType } from './growth.ts'
import type { Industry } from './market.ts'

// Deals industries out over a region. A drawn map lists its own, but a region
// has hundreds, and every new game places them afresh around its cities. A city
// founded later brings its own.
type Land = {
  cols: number
  rows: number
  height: (p: number) => number
  water: (p: number) => boolean
  sea: (p: number) => boolean
  river: (p: number) => boolean
  // Kinds that keep to one part of the map, with the squares of the towns there
  // that have been founded. Other kinds can go anywhere.
  homes?: Record<string, number[]>
  // The squares of all towns that have been founded.
  settled: number[]
}
// A city has room for one works, and for one more with every so many squares, so
// a great city holds several, as in the original. This share of the places is
// taken when a game begins.
export const squaresPerWorks = 5
// The share of cities that begin with a farm, camp or mine on their edge, and,
// each of two times, with one a short way off, which may be a field.
const worksShare = 0.75
const edgeShare = 0.1
const nearShare = 0.6
// Farms, camps and mines on a whole region. The owner wanted more than the 200 or
// so of the original's maps. Many lie in open country, wherever the land suits them.
const producers = 260
// How far from any town the open country begins.
const openCountry = 4
const countryside = 14
// Some producers of one kind lie together, such as a coalfield, for the player to
// seek out. The share of places in open country that are fields, and the most
// producers in one. One station can reach them all.
const fieldShare = 0.3
const fieldSize = 4
// Raw producers sure to be there of each kind, as far as the land allows.
const homeProducers = 4
// The chance each year that a works or farm in a shrinking trade closes.
export const fadeChance = 0.08
// A works and the farms or mines that feed it stand further apart than this, so
// that goods have to travel. Works of one kind keep twice the distance.
const feedGap = 3

// From this height up a region has more mines and timber.
export const highGround = 3
// Harbors stand at the edge of the sea and landings at that of a river, each at
// least this far from the next of its kind.
const portGap = 8
// They serve a city, so one stands this near, within reach of the same terminal.
const portReach = 3
// How many of each kind there are, as far as the coast and the cities allow. The
// original's western map has 12 harbors.
const ports = 12
const isPort = ({ land }: Pick<Industry, 'land'>) =>
  land === 'coast' || land === 'river'
// Ports of a kind that the map gives to certain cities. There is one at each of
// them, always in the same place, and it never closes, changes or moves.
export const isFixed = (
  kind: Pick<Industry, 'id' | 'land'>,
  homes?: Record<string, unknown>,
) => isPort(kind) && !!homes?.[kind.id]
// Whether another of this kind is too close, by its distance.
export const crowded = (kind: Industry, away: number) =>
  isPort(kind) && away < portGap

// Works stand in the towns: those with an input, glass works, and power plants and
// shipyards, which only buy. The others lie around them.
export const isWorks = ({ input, output, land, city }: Industry) =>
  !!input || !!city || (!output && !land)
// By the sea every second industry is a harbor, where a map has them.
function pickRaw(kinds: Industry[], random: () => number) {
  const ports = kinds.filter(({ land }) => land === 'coast')
  const from = ports.length && random() < 0.5 ? ports : kinds
  return from[Math.floor(random() * from.length)]?.id
}

// Whether a square is in the part of the map where this kind belongs: as near to
// one of its towns as the country around a city reaches.
export const atHome = (
  { id }: Pick<Industry, 'id'>,
  p: number,
  { cols, homes }: Pick<Land, 'cols' | 'homes'>,
) =>
  !homes?.[id] ||
  homes[id].some(
    (q) =>
      Math.abs((p % cols) - (q % cols)) <= countryside &&
      Math.abs(Math.floor(p / cols) - Math.floor(q / cols)) <= countryside,
  )

// Whether an industry without an input belongs on this square.
export function suited(
  { id, land }: Pick<Industry, 'id' | 'land'>,
  p: number,
  { cols, rows, height, sea, river, homes, settled }: Omit<Land, 'water'>,
) {
  if (isFixed({ id, land }, homes)) return false
  if (!atHome({ id }, p, { cols, homes })) return false
  if (!land) return true
  if (land === 'high' || land === 'low')
    return height(p) >= highGround === (land === 'high')
  const wet = land === 'coast' ? sea : river
  const [col, row] = [p % cols, Math.floor(p / cols)]
  if (
    !settled.some(
      (q) =>
        Math.max(Math.abs((q % cols) - col), Math.abs(Math.floor(q / cols) - row)) <=
        portReach,
    )
  )
    return false
  for (let j = Math.max(0, row - 1); j <= Math.min(rows - 1, row + 1); j++)
    for (let i = Math.max(0, col - 1); i <= Math.min(cols - 1, col + 1); i++)
      if (wet(j * cols + i)) return true
  return false
}

export function dealResources(
  towns: { p: number; size: number }[],
  land: Land,
  random: () => number,
  // The kinds that the map has by now.
  kinds: Industry[],
  // What is there already, and squares where nothing can go.
  before: Site[] = [],
  blocked: number[] = [],
): Site[] {
  const { cols, rows, height, water } = land
  const sites = [...before]
  const used = new Set([...blocked, ...before.map(({ p }) => p)])
  const gap = (p: number, q: number) =>
    Math.max(
      Math.abs((p % cols) - (q % cols)),
      Math.abs(Math.floor(p / cols) - Math.floor(q / cols)),
    )
  // Works keep clear of others that use the same material, and of the farms and
  // mines that feed them. A steel mill and a factory can share a city.
  const fits = (p: number, kind: string) => {
    const type = industryType(kind)
    const { input, output } = type
    let beside = 0
    return sites.every((site) => {
      const other = industryType(site.kind)
      const apart = gap(site.p, p)
      if (site.kind === kind) {
        if (crowded(type, apart)) return false
        if (apart <= 1 && ++beside >= fieldSize) return false
      }
      if (input && other.input === input && apart <= 2 * feedGap) return false
      const linked =
        (input && !other.input && other.output === input) ||
        (!input && output && other.input === output)
      return !linked || apart > feedGap
    })
  }
  const add = (p: number, kind: string) => {
    if (!fits(p, kind)) return false
    sites.push({ p, kind, paid: 0 })
    used.add(p)
    return true
  }
  // High ground has mines and timber first, and low ground a bit of everything.
  const raw = (p: number) => {
    const here = kinds.filter((kind) => !isWorks(kind) && suited(kind, p, land))
    const upland = height(p) >= highGround ? here.filter(({ hills }) => hills) : []
    return pickRaw(upland.length ? upland : here, random)
  }
  const open = (col: number, row: number) => {
    const p = row * cols + col
    return col > 0 &&
      row > 0 &&
      col < cols - 1 &&
      row < rows - 1 &&
      !water(p) &&
      !used.has(p)
      ? p
      : -1
  }
  // Puts a raw producer near a town, of a given kind or of any that belongs there.
  const scatter = (p: number, from: number, to: number, only?: Industry) => {
    for (let attempt = 0; attempt < 12; attempt++) {
      const step = () =>
        Math.floor(random() * (2 * to + 1)) - to
      const [i, j] = [step(), step()]
      if (Math.max(Math.abs(i), Math.abs(j)) < from) continue
      const q = open((p % cols) + i, Math.floor(p / cols) + j)
      if (q < 0) continue
      const kind = only ? suited(only, q, land) && only.id : raw(q)
      if (kind && add(q, kind)) return q
    }
    return -1
  }
  // More producers of the kind just placed, side by side with it.
  const field = (middle: number) => {
    const { kind } = sites.at(-1)!
    if (isPort(industryType(kind))) return
    let left = 1 + Math.floor(random() * (fieldSize - 1))
    for (const j of [-1, 0, 1])
      for (const i of [-1, 0, 1]) {
        const q = open((middle % cols) + i, Math.floor(middle / cols) + j)
        if (left && q >= 0 && random() < 0.6 && suited(industryType(kind), q, land) && add(q, kind))
          left--
      }
  }
  // The nearest square to a city by the water that its port needs, clear of the
  // squares beside its middle if there is one. A sea port that
  // the sea does not reach stands on its river.
  const berth = (p: number, port: Industry) => {
    const [col, row] = [p % cols, Math.floor(p / cols)]
    const near = Array.from({ length: (2 * portReach + 1) ** 2 }, (_, i) => [
      (i % (2 * portReach + 1)) - portReach,
      Math.floor(i / (2 * portReach + 1)) - portReach,
    ])
      .sort(
        ([a, b], [c, d]) =>
          Number(Math.max(Math.abs(a), Math.abs(b)) < 2) -
            Number(Math.max(Math.abs(c), Math.abs(d)) < 2) ||
          a * a + b * b - c * c - d * d,
      )
      .map(([i, j]) => open(col + i, row + j))
      .filter((q) => q >= 0 && q !== p && !land.settled.includes(q))
    const beside = (wet: (q: number) => boolean) =>
      near.find((q) =>
        [-1, 0, 1].some((j) => [-1, 0, 1].some((i) => wet(q + j * cols + i))),
      )
    return (port.land === 'coast' ? beside(land.sea) : undefined) ?? beside(land.river)
  }
  for (const kind of kinds) {
    if (!isFixed(kind, land.homes)) continue
    for (const { p } of towns) {
      if (!land.homes![kind.id].includes(p)) continue
      const q = berth(p, kind)
      if (q === undefined) continue
      sites.push({ p: q, kind: kind.id, paid: 0 })
      used.add(q)
    }
  }
  const shuffled = towns
    .map(({ p, size }) => ({ p, size, order: random() }))
    .sort((a, b) => a.order - b.order)
  // Kinds that keep to one part of the map would seldom turn up by chance, so they
  // come first: one works of each, and raw producers at a few of their own towns.
  for (const kind of kinds) {
    const own = land.homes?.[kind.id]
    if (!own || isFixed(kind, land.homes)) continue
    let left = isWorks(kind) ? 1 : homeProducers
    for (const { p } of shuffled.filter(({ p }) => own.includes(p))) {
      const placed = isWorks(kind)
        ? !used.has(p) && add(p, kind.id)
        : scatter(p, 2, 7, kind) >= 0
      if (placed && !--left) break
    }
  }
  // The works of a city stand on its own squares: one in the middle, and any
  // others around it.
  for (const { p, size } of shuffled)
    for (let n = 0; n < 1 + Math.floor(size / squaresPerWorks); n++) {
      if (random() >= worksShare) continue
      const around = [-1, 0, 1]
        .flatMap((j) => [-1, 0, 1].map((i) => open((p % cols) + i, Math.floor(p / cols) + j)))
        .filter((q) => q >= 0)
      const q = used.has(p) ? around[Math.floor(random() * around.length)] : p
      if (q === undefined) continue
      kinds
        .filter((kind) => isWorks(kind) && atHome(kind, q, land))
        .map(({ id }) => ({ id, order: random() }))
        .sort((a, b) => a.order - b.order)
        .some(({ id }) => add(q, id))
    }
  for (const { p } of towns) used.add(p)
  for (const { p } of shuffled) {
    if (random() < edgeShare) scatter(p, 1, 1)
    for (let i = 0; i < 2; i++)
      if (random() < nearShare && scatter(p, 2, 7) >= 0 && random() < fieldShare) field(sites.at(-1)!.p)
  }
  // A city founded later brings only what is around it.
  if (before.length) return sites
  // A few of every kind are sure to be there, near towns where the land suits
  // them. Harbors and landings would seldom turn up in open country.
  const raws = kinds.filter((kind) => !isWorks(kind) && !isFixed(kind, land.homes))
  for (const kind of raws) {
    const port = isPort(kind)
    let left =
      (port ? ports : homeProducers) -
      sites.filter((site) => site.kind === kind.id).length
    for (const { p } of shuffled) {
      if (left <= 0) break
      if (scatter(p, 2, port ? portReach : 7, kind) >= 0) left--
    }
  }
  const settled = towns.map(({ p }) => p)
  let count = sites.filter(({ kind }) => !isWorks(industryType(kind))).length
  for (let attempt = 0; attempt < 100 * producers && count < producers; attempt++) {
    const p = open(Math.floor(random() * cols), Math.floor(random() * rows))
    if (p < 0 || settled.some((q) => gap(p, q) < openCountry)) continue
    const kind = raw(p)
    if (!kind || !add(p, kind)) continue
    const from = sites.length
    if (random() < fieldShare) field(p)
    count += 1 + sites.length - from
  }
  return sites
}
