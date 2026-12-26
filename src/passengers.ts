// Each town generates its own demand for each destination. Queues are
// directional and independent of the freight warehouse at the station. Nobody
// travels to or from a place without demand.
export const seats = 20
export const queueLimit = 120
export function passengerOffice(demand: number[]) {
  return {
    waiting: demand.map((rate, a) =>
      demand.map((_, b) =>
        a === b || !demand[b] ? 0 : Math.min(queueLimit, rate * 5),
      ),
    ),
    fares: 0,
    riders: 0,
  }
}
type Office = ReturnType<typeof passengerOffice>
// Returns the riders who gave up at each queue because it was full.
export function replenish(office: Office, demand: number[]) {
  return office.waiting.map((row, a) =>
    row.map((n, b) => {
      if (a === b || !demand[b]) return 0
      row[b] = Math.min(queueLimit, n + demand[a])
      return n + demand[a] - row[b]
    }),
  )
}
export function validOffice(o: Office, count: number) {
  return (
    [o.riders, o.fares].every((n) => Number.isSafeInteger(n) && n >= 0) &&
    o.waiting.length === count &&
    o.waiting.every(
      (row, a) =>
        row.length === count &&
        row.every(
          (n, b) =>
            Number.isInteger(n) &&
            n >= 0 &&
            n <= queueLimit &&
            (a !== b || n === 0),
        ),
    )
  )
}
