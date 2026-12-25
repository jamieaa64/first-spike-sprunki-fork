// Each town generates its own demand for each destination. Queues are
// directional and independent of the freight warehouse at the station.
export const seats = 20
export const queueLimit = 120
export function passengerOffice(demand: number[]) {
  return {
    waiting: demand.map((rate, a) =>
      demand.map((_, b) => (a === b ? 0 : Math.min(queueLimit, rate * 5))),
    ),
    fares: 0,
    riders: 0,
  }
}
type Office = ReturnType<typeof passengerOffice>
export function replenish(office: Office, demand: number[]) {
  office.waiting.forEach((row, a) =>
    row.forEach((n, b) => {
      if (a !== b) row[b] = Math.min(queueLimit, n + demand[a])
    }),
  )
}
export function fare(distance: number, seconds: number) {
  return Math.round((35 + distance * 9) * Math.min(1.5, distance / seconds))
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
