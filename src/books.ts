// The calendar and the company's monthly books. The last book is the open
// month. Costs are negative, so opening cash plus every account is closing cash.
export const accounts = [
  'fares',
  'mail',
  'freight',
  'priority',
  'trainUpkeep',
  'lineUpkeep',
  'interest',
  'construction',
  'equipment',
  'bonds',
  'shares',
] as const
export type Account = (typeof accounts)[number]
// The rest are purchases and financing, not part of the operating result.
export const financing: Account[] = ['bonds', 'shares']
export const purchases: Account[] = ['construction', 'equipment']
export const operating = accounts.filter(
  (a) => !purchases.includes(a) && !financing.includes(a),
)
export const receipts = (book: Book) =>
  book.fares + book.mail + book.freight + book.priority
export type Book = { opening: number } & Record<Account, number>
// The date is counted from the epoch, in whole simulation seconds. Older saves
// get an epoch at conversion, so their calendar starts at the opening date.
export type Calendar = {
  year: number
  secondsPerMonth: number
  epoch: number
}
export function openBook(opening: number): Book {
  return {
    opening,
    fares: 0,
    mail: 0,
    freight: 0,
    priority: 0,
    trainUpkeep: 0,
    lineUpkeep: 0,
    interest: 0,
    construction: 0,
    equipment: 0,
    bonds: 0,
    shares: 0,
  }
}
export function closing(book: Book) {
  return accounts.reduce((sum, a) => sum + book[a], book.opening)
}
export function months(calendar: Calendar, time: number) {
  return Math.floor(
    (Math.floor(time) - calendar.epoch) / calendar.secondsPerMonth,
  )
}
export function date(calendar: Calendar, time: number) {
  const n = months(calendar, time)
  return { year: calendar.year + Math.floor(n / 12), month: n % 12 }
}
// The original's fiscal period is two years. The first starts with the calendar.
export const periodMonths = 24
export const period = (month: number) => Math.floor(month / periodMonths)
export function annual(calendar: Calendar, books: Book[]) {
  const years: (Book & { year: number; closing: number })[] = []
  books.forEach((book, i) => {
    if (i % 12 === 0)
      years.push({
        ...openBook(book.opening),
        year: calendar.year + i / 12,
        closing: 0,
      })
    const year = years.at(-1)!
    for (const a of accounts) year[a] += book[a]
    year.closing = closing(book)
  })
  return years
}
export function validBooks(
  calendar: Calendar,
  books: Book[],
  time: number,
  cash: number,
) {
  return (
    Number.isSafeInteger(calendar.year) &&
    Number.isSafeInteger(calendar.secondsPerMonth) &&
    calendar.secondsPerMonth > 0 &&
    Number.isSafeInteger(calendar.epoch) &&
    calendar.epoch >= 0 &&
    calendar.epoch <= time &&
    books.length === months(calendar, time) + 1 &&
    books.every(
      (book, i) =>
        [book.opening, ...accounts.map((a) => book[a])].every(
          Number.isFinite,
        ) && closing(book) === (books[i + 1]?.opening ?? cash),
    )
  )
}
