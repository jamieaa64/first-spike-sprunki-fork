// The calendar and the company's monthly books. The last book is the open
// month. Costs are negative, so opening cash plus every account is closing cash.
export const accounts = [
  'fares',
  'mail',
  'freight',
  'priority',
  'lodging',
  'trainUpkeep',
  'lineUpkeep',
  'interest',
  'construction',
  'equipment',
  'bonds',
  'shares',
  'bonus',
  'embezzled',
] as const
export type Account = (typeof accounts)[number]
// The rest are purchases and financing, not part of the operating result.
export const financing: Account[] = ['bonds', 'shares', 'bonus', 'embezzled']
export const purchases: Account[] = ['construction', 'equipment']
export const operating = accounts.filter(
  (a) => !purchases.includes(a) && !financing.includes(a),
)
export const receipts = (book: Book) =>
  book.fares + book.mail + book.freight + book.priority + book.lodging
export type Book = { opening: number } & Record<Account, number>
// The date is counted from the epoch, in whole simulation seconds.
export type Calendar = {
  year: number
  secondsPerMonth: number
  epoch: number
}
// How well the trains used what there was to carry, in carloads and in cars
// times squares. A coach with ten of its twenty seats taken is half a carload.
export type Work = {
  // Delivered, and lost at the player's stations because nobody came for it.
  carried: number
  lost: number
  // Run by every car, and the part of that with a load.
  run: number
  loaded: number
}
export const noWork = (): Work => ({ carried: 0, lost: 0, run: 0, loaded: 0 })
export const validWork = (work: Work[]) =>
  Array.isArray(work) &&
  work.length === 2 &&
  work.every(
    (w) =>
      [w?.carried, w?.lost, w?.run, w?.loaded].every(
        (n) => Number.isFinite(n) && n >= 0,
      ) && w.loaded <= w.run + 1e-6,
  )
export function openBook(opening: number): Book {
  return {
    opening,
    fares: 0,
    mail: 0,
    freight: 0,
    priority: 0,
    lodging: 0,
    trainUpkeep: 0,
    lineUpkeep: 0,
    interest: 0,
    construction: 0,
    equipment: 0,
    bonds: 0,
    shares: 0,
    bonus: 0,
    embezzled: 0,
  }
}
// What the president has slipped into the treasury.
export const embezzled = (books: Book[]) =>
  books.reduce((sum, book) => sum + book.embezzled, 0)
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
// Sums the monthly books over spans of that many months, from the first one.
function spans(calendar: Calendar, books: Book[], length: number) {
  const sums: (Book & { year: number; closing: number })[] = []
  books.forEach((book, i) => {
    if (i % length === 0)
      sums.push({
        ...openBook(book.opening),
        year: calendar.year + i / 12,
        closing: 0,
      })
    const sum = sums.at(-1)!
    for (const a of accounts) sum[a] += book[a]
    sum.closing = closing(book)
  })
  return sums
}
export const annual = (calendar: Calendar, books: Book[]) =>
  spans(calendar, books, 12)
// The last one is the unfinished period.
export const periods = (calendar: Calendar, books: Book[]) =>
  spans(calendar, books, periodMonths)
// The balance sheet apart from cash. Assets count at what they cost and stock
// at what it would bring. Bonds are what is owed.
export const assets = [
  'track',
  'facilities',
  'trains',
  'industries',
  'treasury',
  'stock',
] as const
export type Holdings = Record<
  (typeof assets)[number] | 'bonds' | 'sharePrice',
  number
>
export const netWorth = (cash: number, held: Holdings) =>
  assets.reduce((sum, a) => sum + held[a], cash) - held.bonds
// One sheet is kept for each closed period. The books give its cash.
export const validSheets = (sheets: Holdings[], books: Book[]) =>
  Array.isArray(sheets) &&
  sheets.length === period(books.length - 1) &&
  sheets.every(
    (held) =>
      Number.isFinite(held?.sharePrice) &&
      held.sharePrice >= 0 &&
      [...assets, 'bonds' as const].every(
        (a) => Number.isSafeInteger(held?.[a]) && held[a] >= 0,
      ),
  )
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
