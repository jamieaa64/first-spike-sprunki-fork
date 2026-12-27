// Riders wait at a station for the next train, as mail does, and go wherever it
// goes. The original has one supply of passengers for each station too.
export const seats = 20
// `size` is how many people a town sends, and `limit` the most who wait.
export const passengerOffice = (sizes: number[], limit: number) => ({
  waiting: sizes.map((size) => Math.min(limit, size * 12)),
  fares: 0,
  riders: 0,
})
type Office = ReturnType<typeof passengerOffice>
export const validOffice = (o: Office, count: number, limit: number) =>
  [o.riders, o.fares].every((n) => Number.isSafeInteger(n) && n >= 0) &&
  o.waiting.length === count &&
  o.waiting.every((n) => Number.isInteger(n) && n >= 0 && n <= limit)
