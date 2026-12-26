// What a dollar bought. Every price, bill and rate in the game is set in dollars
// of 1872 and follows this index. Bonds and cash are plain dollars.

// Consumer prices in each year from 1825, 1967 being 100. The figures are the
// Federal Reserve Bank of Minneapolis's, which are estimates before 1913:
// https://www.minneapolisfed.org/about-us/monetary-policy/inflation-calculator/consumer-price-index-1800-
const first = 1825
const index = [
  34, 34, 34, 33, 32, 32, 32, 30, 29, 30, 31, 33, 34, 32, 32, 30, 31, 29, 28,
  28, 28, 27, 28, 26, 25, 25, 25, 25, 25, 27, 28, 27, 28, 26, 27, 27, 27, 30, 37,
  47, 46, 44, 42, 40, 40, 38, 36, 36, 36, 34, 33, 32, 32, 29, 28, 29, 29, 29, 28,
  27, 27, 27, 27, 27, 27, 27, 27, 27, 27, 26, 25, 25, 25, 25, 25, 25, 25, 26, 27,
  27, 27, 27, 28, 27, 27, 28, 28, 29, 29.7, 30.1, 30.4, 32.7, 38.5, 45.2, 52.1,
  60.2, 53.6, 50.3, 51.2, 51.5, 52.7, 53.2, 52.2, 51.6, 51.6, 50.2, 45.7, 41,
  38.9, 40.2, 41.2, 41.7, 43.2, 42.3, 41.8, 42.1, 44.2, 49.1, 52, 52.9, 54.1,
  58.6, 67.1, 72.2, 71.5, 72.3, 78, 79.8, 80.4, 80.7, 80.5, 81.7, 84.4, 86.7,
  87.6, 88.9, 89.8, 90.9, 92, 93.2, 94.7, 97.5, 100.2, 104.5, 110.2, 116.7,
  121.7, 125.7, 133.4, 148.2, 161.7, 171,
]
const at = (year: number) =>
  index[Math.min(index.length - 1, Math.max(0, year - first))]
// Prices in a year against those of 1872.
export const dollar = (year: number) => at(year) / at(1872)
// What something costs now, in whole dollars. The state holds this year's index.
export const priced = (s: { dollar: number }, base: number) =>
  Math.round(base * s.dollar)
