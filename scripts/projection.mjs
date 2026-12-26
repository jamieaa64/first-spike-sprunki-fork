// The map projection of a region: Albers equal-area conic, with the usual
// parallels for the United States unless the region gives its own. The map can be
// turned clockwise by some degrees, and then north is no longer straight up.
//
// It works on either side of the equator. The cone of a southern region opens the
// other way, so `n` and every radius are negative there. A region cannot have
// parallels that cancel out, such as 10 north and 10 south.
const rad = Math.PI / 180

export function projection(region, cols, rows) {
  const { milesPerSquare, center } = region
  const [p1, p2] = (region.parallels ?? [29.5, 45.5]).map((at) => at * rad)
  const n = (Math.sin(p1) + Math.sin(p2)) / 2
  const c = Math.cos(p1) ** 2 + 2 * n * Math.sin(p1)
  const rho = (lat) => Math.sqrt(c - 2 * n * Math.sin(lat * rad)) / n
  const rho0 = rho(center[1])
  const scale = 3959 / milesPerSquare
  const turn = (region.rotate ?? 0) * rad
  const [cosine, sine] = [Math.cos(turn), Math.sin(turn)]
  // Which half of the world the cone sits on.
  const side = Math.sign(n)
  return {
    side,
    toSquare([lon, lat]) {
      const angle = n * (lon - center[0]) * rad
      const across = scale * rho(lat) * Math.sin(angle)
      const down = -scale * (rho0 - rho(lat) * Math.cos(angle))
      return [
        cols / 2 + (across * cosine - down * sine),
        rows / 2 + (across * sine + down * cosine),
      ]
    },
    toDegrees(x, y) {
      const [i, j] = [x - cols / 2, y - rows / 2]
      const a = (i * cosine + j * sine) / scale
      const b = rho0 + (j * cosine - i * sine) / scale
      const r = Math.hypot(a, b)
      return [
        center[0] + Math.atan2(side * a, side * b) / n / rad,
        Math.asin((c - (r * n) ** 2) / (2 * n)) / rad,
      ]
    },
  }
}
