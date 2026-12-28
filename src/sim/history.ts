// When track and stations came and went, for replaying the railroad's history.
//
// Once a game year what stands is compared with what the log adds up to, and
// only the difference is written. So no building, flood, rate war or closing
// company has to report to it. A line of pieces is its first square and one
// digit of direction for each piece, about a byte apiece, to keep saves small.
import { player, type State } from './state.ts'
import { date } from '../rules/books.ts'
import type { LandPart } from './land.ts'

export type Change = [
  year: number,
  owner: string,
  added: string,
  removed: string,
]
// `since` is the first year shown.
export type History = { since: number; log: Change[] }
// A piece of track, as its two squares, or a station on one.
export type Item = [number] | [number, number]
export type Network = Map<string, Map<string, Item>>

const maxChanges = 4000
const maxLength = 100000
const steps = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
]

export function createHistory({ x, y, cell, cols, rows, valid }: LandPart) {
  const name = (item: Item) =>
    item.length === 1
      ? String(item[0])
      : Math.min(...item) + ':' + Math.max(...item)

  // Stations are written alone and pieces are joined into lines, parted by commas.
  function encode(items: Item[]) {
    const out: string[] = []
    const from = new Map<number, Set<number>>()
    for (const item of items) {
      if (item.length === 1) {
        out.push(String(item[0]))
        continue
      }
      const [a, b] = item
      if (!from.has(a)) from.set(a, new Set())
      if (!from.has(b)) from.set(b, new Set())
      from.get(a)!.add(b)
      from.get(b)!.add(a)
    }
    // Lines are started at their ends first, so that few are needed.
    const ends = [...from.keys()].filter((p) => from.get(p)!.size % 2)
    for (const start of [...ends, ...from.keys()]) {
      while (from.get(start)!.size) {
        let line = start + ':'
        for (let p = start; from.get(p)!.size; ) {
          const q: number = from.get(p)!.values().next().value!
          from.get(p)!.delete(q)
          from.get(q)!.delete(p)
          line += steps.findIndex(
            ([a, b]) => a === x(q) - x(p) && b === y(q) - y(p),
          )
          p = q
        }
        out.push(line)
      }
    }
    return out.join(',')
  }

  // Null if it does not make sense.
  function decode(text: string): Item[] | null {
    const items: Item[] = []
    for (const line of text ? text.split(',') : []) {
      const [, start, way] = /^(\d+)(?::([0-7]+))?$/.exec(line) ?? []
      let p = Number(start)
      if (start === undefined || !valid(p)) return null
      if (!way) items.push([p])
      for (const digit of way ?? '') {
        const [a, b] = steps[Number(digit)]
        const [i, j] = [x(p) + a, y(p) + b]
        if (i < 0 || j < 0 || i >= cols || j >= rows) return null
        items.push([p, (p = cell(i, j))])
      }
    }
    return items
  }

  // What stands now, by railroad.
  function standing(s: State): Network {
    const of = (items: Item[]) =>
      new Map(items.map((item) => [name(item), item]))
    const stations = (at: number[]) =>
      at.flatMap((p): Item[] => (p >= 0 ? [[p]] : []))
    return new Map([
      [
        player,
        of([
          ...s.track.map(([a, b]): Item => [a, b]),
          ...stations(s.stations),
        ]),
      ],
      ...s.rivals.map((rival): [string, Map<string, Item>] => [
        rival.id,
        of([
          ...rival.routes.flatMap(({ edges }) => edges),
          ...stations(rival.stations),
        ]),
      ]),
    ])
  }

  function apply(network: Network, [, owner, added, removed]: Change) {
    if (!network.has(owner)) network.set(owner, new Map())
    const items = network.get(owner)!
    for (const item of decode(removed)!) items.delete(name(item))
    for (const item of decode(added)!) items.set(name(item), item)
  }

  // What has changed since the log was last written, as of the given year.
  function changes(s: State, year: number): Change[] {
    const before: Network = new Map()
    for (const change of s.history.log) apply(before, change)
    const now = standing(s)
    return [...new Set([...before.keys(), ...now.keys()])].flatMap(
      (owner): Change[] => {
        const [old, items] = [before.get(owner), now.get(owner)]
        const added = [...(items ?? [])].flatMap(([k, v]) =>
          old?.has(k) ? [] : [v],
        )
        const removed = [...(old ?? [])].flatMap(([k, v]) =>
          items?.has(k) ? [] : [v],
        )
        return added.length || removed.length
          ? [[year, owner, encode(added), encode(removed)]]
          : []
      },
    )
  }

  function record(s: State, year: number) {
    const found = changes(s, year)
    if (s.history.log.length + found.length <= maxChanges)
      s.history.log.push(...found)
  }

  // For a railway saved before there was a history: what stands counts as
  // already there.
  function beginHistory(s: State) {
    const year = date(s.calendar, s.time).year
    s.history = { since: year, log: [] }
    record(s, year)
  }

  const validHistory = ({ since, log }: History) =>
    Number.isSafeInteger(since) &&
    Array.isArray(log) &&
    log.length <= maxChanges &&
    log.every(
      ([year, owner, added, removed]) =>
        Number.isSafeInteger(year) &&
        typeof owner === 'string' &&
        [added, removed].every(
          (text) =>
            typeof text === 'string' &&
            text.length <= maxLength &&
            !!decode(text),
        ),
    )

  return {
    recordHistory: record,
    historyChanges: changes,
    applyChange: apply,
    beginHistory,
    validHistory,
  }
}
export type HistoryPart = ReturnType<typeof createHistory>
