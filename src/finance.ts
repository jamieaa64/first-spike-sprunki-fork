// Bonds, stock and the economy, after the original's rules.

// The original opens with a bond and an equal sum from stockholders.
export const bondValue = 500000
export const openingRate = 4
export const sharesIssued = 100000
// Every trade is for this many shares, a tenth of the opening issue.
export const lot = 10000
export const splitPrice = 100

export const climates = [
  'Panic',
  'Recession',
  'Normal times',
  'Prosperity',
  'Boom',
]
export const normalClimate = 2
// Track costs and cargo supply against normal times: from two thirds in a panic
// to four thirds in a boom.
export const pace = (climate: number) => (4 + climate) / 6
// Percent a year on the next bond. It rises with each one outstanding and with
// each past bankruptcy, and falls in better times. None are sold at 9% or more.
export const rateLimit = 9
export const bondRate = (
  outstanding: number,
  climate: number,
  bankruptcies: number,
  // On a map with a frontier the rate rises with every second bond.
  frontier = false,
) =>
  openingRate +
  (frontier ? Math.floor(outstanding / 2) : outstanding) +
  normalClimate - climate + bankruptcies

// Each January. Times improve slowly, and a boom can end in a panic. The odds
// are our own.
export function nextClimate(climate: number, change: number, turn: number) {
  if (change >= 1 / 3) return climate
  if (turn < (climate + 1) / 8)
    return climate === climates.length - 1 ? 0 : Math.max(0, climate - 1)
  return Math.min(climates.length - 1, climate + 1)
}

// One company's stock. The company holds the treasury shares.
export type Shares = { total: number; treasury: number; price: number }
export type Holders = { average: number; anger: number }

export const cents = (price: number) => Math.round(price * 100) / 100
// What a share is worth: assets less debt, and two and a half times the last
// period's receipts, shared among all shares.
export const sharePrice = (worth: number, receipts: number, total: number) =>
  Math.max(1, cents((worth + 2.5 * receipts) / total))

// A large order moves the price, and is settled at the price it reaches. Selling
// undoes the move of buying, so a round trip loses the difference.
export const buyingPrice = (price: number, open: number) =>
  cents(price * (1 + lot / open))
export const sellingPrice = (price: number, open: number) =>
  Math.max(0.01, cents(price / (1 + lot / (open + lot))))
// What a holding would bring if it were all sold now.
export function saleValue(price: number, open: number, held: number) {
  let sum = 0
  for (; held >= lot; held -= lot, open += lot) {
    price = sellingPrice(price, open)
    sum += Math.round(price * lot)
  }
  return sum
}

// Stockholders compare the price with its average over recent periods. The
// first periods count in full, later ones less. A price below the last one
// never pleases them.
export function judge(
  { average, anger }: Holders,
  price: number,
  met: number,
  last: number,
) {
  const next = (average * 7 + price) / 8
  const growth = ((price / next - 1) * 100) / Math.min(4, Math.max(1, met))
  const moods = ['angry', 'worried', 'uneasy', 'pleased', 'delighted'] as const
  const level = [2, 5, 10, 25].filter((n, i) =>
    i < 2 ? growth > n : growth >= n,
  ).length
  const mood = moods[price < last ? Math.min(level, 2) : level]
  const change =
    mood === 'angry' ? 1 : mood === 'pleased' || mood === 'delighted' ? -1 : 0
  return { average: cents(next), anger: anger + change, mood }
}
// They warn at three and replace the president at five.
export const warning = 3
export const patience = 5
