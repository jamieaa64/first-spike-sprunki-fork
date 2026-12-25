// Marks every station as long established, so a test or a comparison sees the
// normal rates instead of the double rates at new stations.
export function settle(s) {
  s.opened = s.opened.map((month) => (month === null ? null : -1))
  return s
}
