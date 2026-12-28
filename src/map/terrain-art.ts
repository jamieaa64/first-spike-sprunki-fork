// Map squares are 40 pixels across. Each square gets its own repeatable
// variation so ridges and woods join up without identical rows of peaks.
export type Rect = (x: number, y: number, w: number, h: number, color: string) => void

export function drawTerrain(
  rect: Rect,
  ground: 'Mountain' | 'Hill' | 'Woodland' | 'Cropland',
  level: number,
  rand: (n: number) => number,
) {
  if (ground === 'Mountain') {
    const peak = (x: number, base: number, h: number, radius: number) => {
      const snow = Math.floor(h / 3)
      for (let i = 0; i < h; i++) {
        const y = base - h + i
        const w = Math.floor((radius * i) / (h - 1))
        const ridge = x + Math.floor(w / 4)
        rect(x - w, y, 2 * w + 1, 1, i < snow ? '#c7cccb' : '#625857')
        rect(x - w, y, ridge - x + w + 1, 1, i < snow ? '#fff9df' : '#cbb58c')
        if (i >= snow) {
          rect(ridge - 1, y, 2, 1, i < snow + 3 ? '#fff9df' : '#997e64')
          if (i % 4 < 2) rect(x - w + 1, y, 2, 1, '#ede0b4')
          if (i > snow + 3) rect(x + w - 2, y, 2, 1, '#867464')
        }
      }
      rect(x - radius + 1, base, 2 * radius, 2, '#776849')
      rect(x - radius + 4, base + 2, radius, 1, '#958461')
    }
    peak(10, 31, 18 + rand(9), 10)
    peak(23 + rand(3), 33, 26 + rand(6), 14)
    if (rand(2)) peak(12 + rand(14), 36, 12 + rand(5), 9)
    return
  }

  if (ground === 'Hill') {
    const hill = (x: number, base: number, rise: number) => {
      for (let i = 0; i < rise; i++) {
        const w = Math.round(12 * Math.sqrt(1 - (i / rise) ** 2))
        rect(x - w, base - i, 2 * w, 1, i < 3 ? '#657c45' : '#82974b')
        rect(x - w, base - i, w + 2, 1, i < 3 ? '#92a94f' : '#cbd078')
        if (i > 4) rect(x - w, base - i, 2, 1, '#e0df91')
      }
      rect(x - 9, base + 1, 18, 1, '#82974b')
      rect(x - 7, base - 3, 5, 1, '#a6b664')
    }
    const left = rand(2) ? 13 : 26
    hill(left, 25 + rand(3), 12 + Math.min(level, 4) * 2)
    hill(39 - left, 32 + rand(3), 10 + rand(5))
    return
  }

  if (ground === 'Woodland') {
    for (const [a, b] of [[11, 23], [25, 22], [7, 34], [30, 33], [18, 37]]) {
      const x = a + rand(3)
      const y = b - rand(3)
      const shade = rand(2) ? '#214e3b' : '#30593a'
      const light = rand(2) ? '#589047' : '#709a44'
      rect(x - 5, y - 1, 12, 3, '#657c45')
      rect(x - 1, y - 5, 3, 6, '#65432d')
      if (rand(3)) {
        const tip = y - 17 - rand(4)
        for (let k = 0; k < 4; k++) {
          const w = 1 + 2 * k
          rect(x - w, tip + 4 * k, 2 * w, 4, shade)
          rect(x - w, tip + 4 * k, w, 3, light)
          rect(x - w, tip + 4 * k, 2, 1, '#93b653')
        }
      } else {
        rect(x - 5, y - 14, 10, 11, shade)
        rect(x - 7, y - 12, 14, 7, shade)
        rect(x - 4, y - 16, 7, 8, light)
        rect(x - 6, y - 12, 6, 5, light)
        rect(x - 3, y - 15, 4, 2, '#93b653')
      }
    }
    return
  }

  // Golden furrows, edged by a hedge and broken by a strip of stubble.
  const across = rand(2)
  rect(2, 2, 36, 36, '#d8a951')
  rect(2, 36, 36, 2, '#92733e')
  rect(1, 4, 2, 32, '#82904f')
  const gap = 12 + rand(13)
  for (let i = 4; i < 36; i += 4) {
    for (const [start, length] of [[4, gap - 4], [gap + 3, 32 - gap]]) {
      const straw = rand(3) ? '#f9df87' : '#ebc766'
      if (across) {
        rect(start, i, length, 2, straw)
        rect(start, i + 2, length, 1, '#b58e48')
      } else {
        rect(i, start, 2, length, straw)
        rect(i + 2, start, 1, length, '#b58e48')
      }
    }
  }
}
