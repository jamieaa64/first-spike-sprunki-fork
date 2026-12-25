// Marks every station as long established, so a test or a comparison sees the
// normal rates instead of the double rates at new stations. Unless told not
// to, it also gives every station an engine shop, so a train starts at the
// first stop on its route. Engine shops service trains, so tests about costs
// should keep only the free one.
export function settle(s, { engineShops = true } = {}) {
  // Signals are tested in signals.mjs. Elsewhere trains pass each other.
  s.dispatcher = false
  // Rivals are tested in rivals.mjs.
  s.competition = 'off'
  // So are bonds and stock, in finance.mjs. The treasury holds half the
  // shares, so the stockholders keep the president.
  s.bonds = []
  s.shares.treasury = s.shares.total / 2
  s.opened = s.opened.map((month) => (month === null ? null : -1))
  if (engineShops) s.engineShops = s.stations.map((p) => p >= 0)
  return s
}
