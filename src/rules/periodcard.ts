// What the card says when a fiscal period closes. Worked out once, at that
// moment, and not saved.
import { operating, periods, type Book } from './books.ts'
import { soundYears } from '../engines/engines.ts'
import { titleOf, type Train } from './trains.ts'
import type { State } from '../sim/state.ts'

// What the stockholders' meeting decided. The price is from before any split.
export type Meeting = {
  before: number
  price: number
  mood: string
  split: boolean
  // Whether they may replace the president.
  warned: boolean
}
// Each train's receipts, and what was left after its upkeep, over the two years.
export type Earnings = { id: number; earned: number; net: number }
export type Closing = Meeting & { trains: Earnings[] }

export type Named = { id: number; title: string }
export type PeriodNews = Meeting & {
  period: string
  // The operating result of this period, and of the one before if any.
  result: number
  last: number | null
  best: (Named & { net: number }) | null
  idle: Named[]
  old: Named[]
}

export function periodNews(
  s: State,
  closing: Closing,
  age: (s: State, t: Train, month: number) => number,
): PeriodNews {
  const { trains: earnings, ...meeting } = closing
  const all = periods(s.calendar, s.books)
  const closed = s.sheets.length - 1
  const result = (book: Book) => operating.reduce((n, a) => n + book[a], 0)
  const { year } = all[closed]
  // The month that has just begun.
  const month = s.books.length - 1
  const named = (t: Train) => ({ id: t.id, title: titleOf(t) })
  const found = earnings.flatMap((e) => {
    const t = s.trains.find(({ id }) => id === e.id)
    return t ? [{ ...e, t }] : []
  })
  const best = found
    .filter(({ earned }) => earned > 0)
    .sort((a, b) => b.net - a.net)[0]
  return {
    ...meeting,
    period: year + '–' + String((year + 1) % 100).padStart(2, '0'),
    result: result(all[closed]),
    last: closed ? result(all[closed - 1]) : null,
    best: best ? { ...named(best.t), net: best.net } : null,
    // A train a few months old has had no time to earn.
    idle: found
      .filter(({ earned, t }) => !earned && month - t.bought >= 12)
      .map(({ t }) => named(t)),
    old: s.trains.filter((t) => age(s, t, month) > soundYears).map(named),
  }
}
