import type { BridgeKind } from './bridges.ts'
import type { Car, Train } from './trains.ts'
import { classes, payClass } from './pay.ts'

// Half a depot, as in the original.
export const towerPrice = 25000
// A second track costs less than the first, because the right-of-way is there.
export const doublingRate = 0.5
type Line = readonly [
  number,
  number,
  string,
  boolean,
  BridgeKind | 'tunnel' | 'ferry' | null,
]
// Track between signals. A switch does not divide a block, so every branch
// belongs to it until the next signal.
// The player's orders for the signal at one tile that guards the way to the
// next. Hold stops every train. Proceed lets one in, then goes back to normal.
export type Order = 'hold' | 'proceed'
export type Override = [at: number, toward: number, order: Order]
export const orders: Order[] = ['hold', 'proceed']
// Trains closer than this many tiles are in the same place.
// Seconds that trains spent waiting this year and last at the signal on a tile,
// to go toward a neighbor.
export type Queue = [at: number, toward: number, now: number, before: number]
// A signal is jammed when it holds trains for half a year in one.
export const jamShare = 1 / 2
export const crashGap = 0.5
// How often a second is checked. The fastest trains close in eight tiles a
// second, so none can jump past another between two checks.
export const crashSteps = 16
export type Block = { edges: Line[]; double: boolean }
const edgeKey = (a: number, b: number) => Math.min(a, b) + ',' + Math.max(a, b)

export function blocksOf(track: Line[], signal: (p: number) => boolean) {
  const links = new Map<number, Line[]>()
  for (const line of track)
    for (const p of [line[0], line[1]])
      links.set(p, [...(links.get(p) ?? []), line])
  const blocks = new Map<string, Block>()
  for (const first of track) {
    if (blocks.has(edgeKey(first[0], first[1]))) continue
    const block: Block = { edges: [], double: true }
    const open = [first]
    blocks.set(edgeKey(first[0], first[1]), block)
    while (open.length) {
      const line = open.pop()!
      block.edges.push(line)
      if (!line[3]) block.double = false
      for (const p of [line[0], line[1]])
        if (!signal(p))
          for (const next of links.get(p)!)
            if (!blocks.has(edgeKey(next[0], next[1]))) {
              blocks.set(edgeKey(next[0], next[1]), block)
              open.push(next)
            }
    }
  }
  return {
    at: (a: number, b: number) => blocks.get(edgeKey(a, b)),
    around: (p: number) => [
      ...new Set(
        (links.get(p) ?? []).map(([a, b]) => blocks.get(edgeKey(a, b))!),
      ),
    ],
  }
}
// The class most of the cars belong to, and the higher one in a tie. Mail goes
// first, an engine without cars last.
export function rank(cars: Car[]) {
  const counts = classes.map(
    (name) => cars.filter((car) => payClass(car.cargo) === name).length,
  )
  return cars.length ? counts.indexOf(Math.max(...counts)) : classes.length
}
// The higher class goes first, then whoever has waited longest. A train that
// has waited half a year goes before them all, so that none waits forever.
export const patienceMonths = 6
export const rightOfWay = (now: number, limit: number) => {
  const overdue = (t: Train) => now - t.held! >= limit
  return (a: Train, b: Train) =>
    +overdue(b) - +overdue(a) ||
    (overdue(a) ? a.held! - b.held! : 0) ||
    rank(a.cars) - rank(b.cars) ||
    a.held! - b.held! ||
    a.id - b.id
}
