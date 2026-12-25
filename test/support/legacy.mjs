// Rewrites a current state, without its trains, in the shape versions 1
// through 4 used. Tests supply old trains themselves.
export function legacy(state) {
  const s = structuredClone(state)
  for (const field of [
    'version',
    'towns',
    'calendar',
    'books',
    'nextTrain',
    'stationOwners',
    'served',
    'opened',
    'shops',
    'reach',
    'engineShops',
    'seed',
    'priority',
    'lastFee',
    'towers',
    'dispatcher',
    'competition',
    'rivals',
    'wars',
    'news',
    'climate',
    'bonds',
    'bankruptcies',
    'receivership',
    'shares',
    'holders',
    'offer',
    'dismissed',
  ])
    delete s[field]
  s.track = s.track.map(([a, b]) => [a, b])
  for (const t of s.trains) {
    delete t.serviced
    delete t.priority
    delete t.last
    delete t.held
    delete t.paused
  }
  // Old books had no priority account.
  for (const book of s.books ?? []) {
    delete book.priority
    delete book.bonds
    delete book.shares
  }
  return s
}
// A converted two-stop train in the old terms, to compare with a fixture.
export function oldTrain(t) {
  const [out, back] = t.stops
  const loads = t.cars.flatMap((car) => (car.load ? [car.load] : []))
  const returning = t.moving ? t.at === 1 : t.at === 0 && t.elapsed > 0
  return {
    a: out.town,
    b: back.town,
    path: returning ? [...t.path].reverse() : t.path,
    engine: ['sparrow', 'red-swift'].indexOf(t.engine),
    elapsed: t.elapsed + (returning ? t.duration : 0),
    duration: t.duration,
    cargo: out.cars[0],
    cars: out.cars.length,
    loaded: loads.reduce((n, load) => n + load.amount, 0),
    trips: t.trips,
    revenue: t.revenue,
  }
}
