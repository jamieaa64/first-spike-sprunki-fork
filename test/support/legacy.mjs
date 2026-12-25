// Rewrites a current state in the shape versions 1 through 4 used.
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
  ])
    delete s[field]
  s.track = s.track.map(([a, b]) => [a, b])
  for (const t of s.trains) {
    delete t.id
    delete t.owner
    delete t.bought
    delete t.receipts
    t.engine = ['sparrow', 'red-swift'].indexOf(t.engine)
  }
  return s
}
