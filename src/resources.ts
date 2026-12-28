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
// The share of cities that begin with a works, with a farm, camp or mine on their
// edge, and, each of two times, with one a short way off, which may be a field.
const worksShare = 0.75
const edgeShare = 0.1
const nearShare = 0.6
// Farms, camps and mines on a whole region. The owner wanted more than the 200 or
// so of the original's maps. Many lie in open country, wherever the land suits them.
const producers = 260
// How far from any town the open country begins.
const openCountry = 4
// The share of works, and of raw producers, that go to the late kinds, those
// that only some maps have.
const lateShare = 0.4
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
// Works and what feeds them stand further apart than this, so that goods have
// to travel. Works of one kind keep twice the distance.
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
// Whether another of this kind is too close, by its distance.
export const crowded = (kind: Industry, away: number) =>
  isPort(kind) && away < portGap

const commonRaws = () => ['farm', 'camp', 'mine'].map(industryType)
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
  towns: { p: number }[],
  land: Land,
  random: () => number,
  // What is there already, and squares where nothing can go.
  before: Site[] = [],
  blocked: number[] = [],
  // Kinds that only some maps have, and that have arrived.
  late: Industry[] = [],
  // The everyday kinds, on a map that has its own.
  common?: Industry[],
): Site[] {
  const { cols, rows, height, water } = land
  const sites = [...before]
  const used = new Set([...blocked, ...before.map(({ p }) => p)])
  const gap = (p: number, q: number) =>
    Math.max(
      Math.abs((p % cols) - (q % cols)),
      Math.abs(Math.floor(p / cols) - Math.floor(q / cols)),
    )
  // Works keep clear of others that use the same material, of what feeds them and of what they
  // feed.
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
        (input && other.output === input) || (output && other.input === output)
      return !linked || apart > feedGap
    })
  }
  // One of the late kinds, or none. Raw producers also need the right ground.
  const newcomer = (works: boolean, p: number) => {
    const kinds = late.filter(
      (kind) =>
        isWorks(kind) === works &&
        (works && !kind.city ? atHome(kind, p, land) : suited(kind, p, land)),
    )
    return kinds.length && random() < lateShare
      ? pickRaw(kinds, random)
      : undefined
  }
  const add = (p: number, kind: string) => {
    if (!fits(p, kind)) return false
    sites.push({ p, kind, paid: 0 })
    used.add(p)
    return true
  }
  // High ground has mines and timber, low ground farms, the north more timber.
  const raw = (p: number) => {
    const recent = newcomer(false, p)
    if (recent) return recent
    if (common) {
      return pickRaw(
        common.filter((kind) => !isWorks(kind) && suited(kind, p, land)),
        random,
      )
    }
    const high = height(p) >= highGround
    const north = p < (cols * rows) / 4
    const mine = high ? 0.45 : 0.15
    const camp = high || north ? 0.45 : 0.3
    // Each by its share, among those that belong here.
    const shares = [
      ['mine', mine],
      ['camp', camp],
      ['farm', 1 - mine - camp],
    ] as const
    const here = shares.filter(([kind]) => suited(industryType(kind), p, land))
    let pick = random() * here.reduce((sum, [, share]) => sum + share, 0)
    return here.find(([, share]) => (pick -= share) < 0)?.[0]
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
  const shuffled = towns
    .map(({ p }) => ({ p, order: random() }))
    .sort((a, b) => a.order - b.order)
  // Kinds that keep to one part of the map would seldom turn up by chance, so they
  // come first: one works of each, and raw producers at a few of their own towns.
  for (const kind of [...(common ?? []), ...late]) {
    const own = land.homes?.[kind.id]
    if (!own) continue
    let left = isWorks(kind) ? 1 : homeProducers
    for (const { p } of shuffled.filter(({ p }) => own.includes(p))) {
      const placed = isWorks(kind)
        ? !used.has(p) && add(p, kind.id)
        : scatter(p, 2, 7, kind) >= 0
      if (placed && !--left) break
    }
  }
  for (const { p } of shuffled) {
    if (random() >= worksShare || used.has(p)) continue
    const recent = newcomer(true, p)
    if (recent && add(p, recent)) continue
    if (common) {
      const works = common
        .filter((kind) => isWorks(kind) && atHome(kind, p, land))
        .map(({ id }) => ({ id, order: random() }))
        .sort((a, b) => a.order - b.order)
      works.some(({ id }) => add(p, id))
      continue
    }
    const kind = random() < 0.55 ? 'sawmill' : 'workshop'
    if (!add(p, kind)) add(p, kind === 'sawmill' ? 'workshop' : 'sawmill')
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
  const raws = [...(common ?? commonRaws()), ...late].filter((kind) => !isWorks(kind))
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
