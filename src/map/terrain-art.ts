export function drawTerrain(
  ctx: CanvasRenderingContext2D,
  ground: 'Mountain' | 'Hill' | 'Woodland' | 'Cropland',
  level: number,
  rand: (n: number) => number,
): void {
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }

  if (ground === 'Mountain') {
    // Broad, stepped foothills keep the summits readable at map scale.
    rect(2, 29, 35, 8, '#776849')
    rect(4, 27, 28, 4, '#958461')
    rect(0, 34, 39, 5, '#665b45')
    const peaks = [
      { x: 8 + rand(3), y: 11 + rand(3), h: 12 + Math.min(level, 3) },
      { x: 18 + rand(3), y: 6 + rand(3), h: 14 + Math.min(level, 4) },
      { x: 29 + rand(2), y: 16 + rand(2), h: 7 + rand(2) },
    ]
    for (const peak of peaks) {
      for (let row = 0; row < peak.h; row++) {
        const width = row * 2 + 2
        const left = peak.x - row
        const y = peak.y + row
        const face = row < peak.h * 0.55 ? '#b9b49a' : '#82765f'
        rect(left, y, width, 2, face)
        // A broken snow cap and a distinct shaded face give each peak a ridge.
        if (row < 5 + rand(2)) {
          rect(left, y, Math.max(1, row + 1), 2, row < 3 ? '#eee8d1' : '#d8d1b8')
          if (row > 1) rect(left + row + 1, y, 1, 2, '#9e9a87')
        } else {
          rect(left + Math.floor(width * 0.58), y, Math.ceil(width * 0.42), 2, '#655e50')
        }
        if (row > 6 && row % 3 === 0) rect(left + 2, y + 2, Math.max(2, width - 5), 1, '#a3987b')
      }
      rect(peak.x - 2, peak.y - 1, 5, 2, '#f1ead4')
    }
    rect(6, 32, 9, 2, '#b4a27a')
    rect(23, 31, 11, 2, '#a99872')
    rect(16, 35, 4, 1, '#d1bd8a')
    return
  }

  if (ground === 'Hill') {
    const rise = Math.min(Math.max(level, 0), 5)
    // Overlapping terraces form chunky, sunlit hill shoulders without smooth curves.
    rect(1, 29, 37, 9, '#647649')
    rect(4, 26 - rise, 30, 5 + rise, '#83934d')
    rect(8, 23 - rise, 22, 5, '#a2a85a')
    rect(14, 19 - rise, 13, 5, '#b5b367')
    rect(16, 18 - rise, 8, 2, '#d0c77a')
    rect(2, 32, 13, 2, '#536842')
    rect(25, 30, 11, 2, '#536842')
    rect(6, 27 - rise, 7, 1, '#d4cf82')
    rect(21, 24 - rise, 8, 1, '#d4cf82')
    rect(32, 33, 4, 1, '#c4b96f')
    return
  }

  if (ground === 'Woodland') {
    // A few varied crowns read as a continuous copse while retaining clear gaps.
    const count = 4 + rand(3)
    for (let i = 0; i < count; i++) {
      const x = 7 + rand(20)
      const y = 21 + rand(13)
      const size = 7 + rand(4)
      const canopy = i % 3 === 0 ? '#244d3d' : i % 3 === 1 ? '#326446' : '#3d7548'
      const light = i % 2 ? '#67964d' : '#83a653'
      rect(x - 2, y - 1, size + 4, 3, '#594b35')
      rect(x, y - 4, 3, 6, '#755439')
      rect(x - 3, y - size + 2, size + 6, 4, canopy)
      rect(x - 5, y - size + 2, size + 3, 5, canopy)
      rect(x - 2, y - size - 1, size - 1, 4, canopy)
      rect(x, y - size - 3, Math.max(3, size - 4), 3, canopy)
      rect(x - 3, y - size + 3, 4, 2, light)
      rect(x + 2, y - size, 3, 2, light)
      rect(x + size - 3, y - size + 4, 2, 2, i % 2 ? '#4f8248' : '#29543e')
      if (rand(2)) rect(x - 1, y - 7, 2, 1, '#a5b25e')
    }
    rect(2, 35, 7, 1, '#c0bd75')
    rect(27, 36, 8, 1, '#b9b66e')
    return
  }

  // Two irregular fields, with interrupted furrows and a narrow grass boundary.
  rect(2, 3, 35, 33, '#b58e48')
  rect(3, 4, 33, 7, '#d7ad55')
  rect(3, 13, 33, 9, '#c39749')
  rect(3, 24, 33, 11, '#d1a34d')
  rect(3, 11, 33, 2, '#887844')
  rect(3, 22, 33, 2, '#897744')
  for (let row = 0; row < 9; row++) {
    const y = 5 + row * 3
    const start = row % 2 ? 5 : 4
    const end = 33 + rand(3)
    for (let x = start; x < end; x += 4 + (row % 2)) {
      const width = 2 + rand(3)
      rect(x, y, width, 1, row % 3 ? '#efcf78' : '#ead182')
      if (rand(3) === 0) rect(x + width + 1, y + 1, 1, 1, '#9a783d')
    }
  }
  rect(1, 4, 2, 30, '#82904f')
  rect(36, 7, 2, 25, '#89934f')
  rect(7, 36, 8, 1, '#e1c36b')
  rect(25, 2, 5, 1, '#edcf7d')
}
