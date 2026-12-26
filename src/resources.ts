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
}
// The share of cities that begin with a works, and with a farm, camp or mine
// on their edge.
const worksShare = 0.75
const edgeShare = 0.6
// Raw producers near each city, and as many again in the country around it.
const nearby = 1
// The share of works, and of raw producers, that go to the late kinds, those
// that only some maps have.
const lateShare = 0.4
const countryside = 14
// Works and what feeds them stand further apart than this, so that goods have
// to travel. Works of one kind keep twice the distance.
const feedGap = 3

// From this height up a region has more mines and timber.
export const highGround = 3
// Harbors stand this close to the sea, and landings to a river.
const shore = { coast: 2, river: 1 }

// Works stand in the towns: those with an input, and power plants and shipyards,
// which only buy. The others lie around them.
export const isWorks = ({ input, output, land, city }: Industry) =>
  !!input || !!city || (!output && !land)
// By the sea every second industry is a harbor, where a map has them.
function pickRaw(kinds: Industry[], random: () => number) {
  const ports = kinds.filter(({ land }) => land === 'coast')
  const from = ports.length && random() < 0.5 ? ports : kinds
  return from[Math.floor(random() * from.length)]?.id
}

// Whether an industry without an input belongs on this square.
export function suited(
  { land }: Pick<Industry, 'land'>,
  p: number,
  { cols, rows, height, sea, river }: Omit<Land, 'water'>,
) {
  if (!land) return true
  if (land === 'high' || land === 'low')
    return height(p) >= highGround === (land === 'high')
  const [reach, wet] = [shore[land], land === 'coast' ? sea : river]
  const [col, row] = [p % cols, Math.floor(p / cols)]
  for (let j = Math.max(0, row - reach); j <= Math.min(rows - 1, row + reach); j++)
    for (let i = Math.max(0, col - reach); i <= Math.min(cols - 1, col + reach); i++)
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
    const { input, output } = industryType(kind)
    return sites.every((site) => {
      const other = industryType(site.kind)
      const apart = gap(site.p, p)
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
        ((works && !kind.city) || suited(kind, p, land)),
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
    const pick = random()
    return pick < mine ? 'mine' : pick < mine + camp ? 'camp' : 'farm'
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
  const shuffled = towns
    .map(({ p }) => ({ p, order: random() }))
    .sort((a, b) => a.order - b.order)
  for (const { p } of shuffled) {
    if (random() >= worksShare || used.has(p)) continue
    const recent = newcomer(true, p)
    if (recent && add(p, recent)) continue
    if (common) {
      const works = common
        .filter(({ input }) => input)
        .map(({ id }) => ({ id, order: random() }))
        .sort((a, b) => a.order - b.order)
      works.some(({ id }) => add(p, id))
      continue
    }
    const kind = random() < 0.55 ? 'sawmill' : 'workshop'
    if (!add(p, kind)) add(p, kind === 'sawmill' ? 'workshop' : 'sawmill')
  }
  for (const { p } of towns) used.add(p)
  const scatter = (p: number, from: number, to: number) => {
    for (let attempt = 0; attempt < 12; attempt++) {
      const step = () =>
        Math.floor(random() * (2 * to + 1)) - to
      const [i, j] = [step(), step()]
      if (Math.max(Math.abs(i), Math.abs(j)) < from) continue
      const q = open((p % cols) + i, Math.floor(p / cols) + j)
      const kind = q >= 0 && raw(q)
      if (kind && add(q, kind)) return
    }
  }
  for (const { p } of shuffled) {
    if (random() < edgeShare) scatter(p, 1, 1)
    for (let i = 0; i < nearby; i++) {
      scatter(p, 2, 7)
      scatter(p, 8, countryside)
    }
  }
  return sites
}
