// The opening screens, painted a pixel at a time on a small canvas as if for a
// screen of 1990. Everything here is our own drawing.

export const screen = { width: 320, height: 200 }
export const studio = 'Slow Freight Software'

// Letters of five by seven, a row to each number, for the few words we paint.
const font: Record<string, number[]> = {
  A: [14, 17, 17, 31, 17, 17, 17],
  E: [31, 16, 16, 30, 16, 16, 31],
  F: [31, 16, 16, 30, 16, 16, 16],
  G: [14, 17, 16, 23, 17, 17, 15],
  H: [17, 17, 17, 31, 17, 17, 17],
  I: [31, 4, 4, 4, 4, 4, 31],
  K: [17, 18, 20, 24, 20, 18, 17],
  L: [16, 16, 16, 16, 16, 16, 31],
  N: [17, 25, 21, 19, 17, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14],
  P: [30, 17, 17, 30, 16, 16, 16],
  R: [30, 17, 17, 30, 20, 18, 17],
  S: [15, 16, 16, 14, 1, 1, 30],
  T: [31, 4, 4, 4, 4, 4, 4],
  W: [17, 17, 17, 21, 21, 27, 17],
}
export const wordWidth = (word: string, size: number) =>
  (word.length * 6 - 1) * size

// The three hammer blows of the last scene, in seconds from its start.
export const blows = [0.8, 1.7, 2.6]
// How long each scene lasts. The title stays until the menu is closed.
export const lengths = { card: 3.6, title: 8.5, spike: 3.5 }
// When each word of the title lands.
export const landings = [3.2, 4]

export function painter(ctx: CanvasRenderingContext2D) {
  const { width, height } = screen
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
  }
  function word(
    text: string,
    x: number,
    y: number,
    size: number,
    color: (row: number) => string,
  ) {
    for (const [n, letter] of [...text].entries())
      font[letter]?.forEach((bits, row) => {
        for (let i = 0; i < 5; i++)
          if (bits & (16 >> i))
            rect(x + (n * 6 + i) * size, y + row * size, size, size, color(row))
      })
  }
  const middle = (text: string, size: number) =>
    (width - wordWidth(text, size)) / 2

  // The studio's card: a slow boxcar under its name.
  function card(t: number) {
    rect(0, 0, width, height, '#000000')
    // It comes and goes in steps, as a palette fade did.
    const light = Math.min(t / 0.8, (lengths.card - t) / 0.7, 1)
    ctx.globalAlpha = Math.max(0, Math.round(light * 6) / 6)
    badge(t)
    ctx.globalAlpha = 1
  }
  function badge(t: number) {
    const x = 115 + t * 5
    rect(x, 52, 72, 34, '#8c3a24')
    rect(x, 52, 72, 3, '#c26a3f')
    for (let i = 6; i < 72; i += 6) rect(x + i, 56, 1, 30, '#6d2a1a')
    rect(x + 25, 57, 22, 29, '#a9502f')
    rect(x + 25, 57, 1, 29, '#5a2013')
    rect(x + 46, 57, 1, 29, '#5a2013')
    rect(x - 4, 86, 80, 4, '#3a3f45')
    for (const w of [8, 20, 46, 58]) {
      rect(x + w, 88, 8, 8, '#5a626b')
      rect(x + w + 2, 90, 4, 4, '#1d2126')
    }
    rect(60, 96, 200, 1, '#8b949c')
    word('SLOW FREIGHT', middle('SLOW FREIGHT', 2), 112, 2, (row) =>
      row < 3 ? '#ffe7a8' : '#e8a94c',
    )
    word('SOFTWARE', middle('SOFTWARE', 1), 134, 1, () => '#9fb4c0')
  }

  const dusk = [
    '#1b1b3f', '#2b2456', '#472c68', '#6d3570', '#97406c',
    '#c1525f', '#e06f50', '#f29650', '#fbc062', '#ffe08a',
  ]
  const horizon = 128
  function sky() {
    const band = horizon / dusk.length
    dusk.forEach((color, i) => {
      rect(0, i * band, width, band + 1, color)
      // A chequered edge mixes two colors, as when there were few to go round.
      if (i)
        for (let row = 0; row < 3; row++)
          for (let x = row % 2; x < width; x += 2)
            rect(x, i * band - 3 + row, 1, 1, color)
    })
    for (const [x, y] of [
      [22, 10], [61, 23], [97, 7], [143, 17], [188, 9], [226, 26], [259, 12],
      [301, 19], [40, 36], [281, 38], [170, 33],
    ])
      rect(x, y, 1, 1, '#fff6d5')
    // The sun sits on the hills in slices.
    for (let y = -20; y <= 0; y++) {
      const half = Math.sqrt(400 - y * y)
      if (y < -8 || y % 3) rect(214 - half, 124 + y, half * 2, 1, '#fff3b0')
    }
  }
  function range(tops: number[], base: number, color: string, snow?: string) {
    const step = width / (tops.length - 1)
    for (let x = 0; x < width; x++) {
      const i = Math.floor(x / step)
      const part = x / step - i
      const y = Math.round(tops[i] + (tops[i + 1] - tops[i]) * part)
      rect(x, y, 1, base - y, color)
      if (snow && y < 84) rect(x, y, 1, 3 + ((x * 7) % 5), snow)
    }
  }
  const deck = 131
  function valley() {
    range([104, 78, 98, 70, 101, 86, 112, 104, 118, 96, 108], 140, '#5a3565', '#e9b7a4')
    range([122, 112, 124, 110, 121, 127, 128, 126, 118, 124, 112], 150, '#3a2650')
    // The gorge and its river, with the last light in it.
    rect(0, 138, width, 62, '#2a1d3d')
    rect(0, 180, width, 20, '#3d2f5c')
    for (let i = 0; i < 34; i++) {
      const y = 181 + ((i * 7) % 18)
      const wide = 6 + ((i * 5) % 17)
      rect(214 - wide / 2 + ((i * 29) % 46) - 23, y, wide, 1, i % 3 ? '#c1525f' : '#fbc062')
    }
    for (let i = 0; i < 40; i++) {
      rect(0, 138 + i, 64 - i * 0.9 + ((i * 5) % 4), 1, '#150f22')
      rect(262 + i * 0.7 - ((i * 7) % 4), 138 + i, 70, 1, '#150f22')
    }
    // The trestle.
    const wood = '#0d0916'
    rect(0, deck, width, 3, wood)
    rect(0, deck + 5, width, 1, wood)
    for (let x = 2; x < width; x += 6) rect(x, deck - 1, 3, 1, wood)
    for (let x = 58; x <= 268; x += 21) {
      for (let y = deck; y < 188; y++) {
        const lean = (y - deck) * 0.07
        rect(x - 2 - lean, y, 2, 1, wood)
        rect(x + 2 + lean, y, 2, 1, wood)
      }
      for (const y of [146, 160, 174]) rect(x - 7, y, 16, 1, wood)
      for (let k = 0; k < 14 && x < 268; k++) {
        rect(x + 3 + k * 1.2, 146 + k, 1, 1, wood)
        rect(x + 19 - k * 1.2, 146 + k, 1, 1, wood)
      }
    }
    // Pines on both banks.
    for (const [x, tall] of [[8, 34], [22, 25], [38, 30], [288, 29], [303, 37], [316, 26]])
      for (let k = 0; k < tall; k++)
        rect(x - (k % 8) * 0.55 - k * 0.14, 139 - tall + k, 1 + (k % 8) * 1.1 + k * 0.28, 1, '#0d0916')
  }
  // The night express, its nose at `x`.
  function train(x: number, t: number) {
    const black = '#0b0812'
    const top = deck - 1
    for (let i = 0; i < 11; i++) {
      const age = (t * 0.9 + i / 11) % 1
      const size = 3 + age * 11
      const a = x - 9 - age * 62
      const b = top - 22 - age * 26 + Math.sin(i * 3 + age * 5) * 2
      ctx.globalAlpha = Math.round((1 - age) * 5) / 6
      rect(a - size / 2, b - size / 2, size, size, age < 0.4 ? '#f6c9a0' : '#a8718a')
      rect(a - size / 2 + 1, b - size / 2 - 1, size - 2, size + 2, age < 0.4 ? '#f6c9a0' : '#a8718a')
    }
    ctx.globalAlpha = 1
    // Boiler, stack, dome, cab and pilot.
    rect(x - 34, top - 14, 30, 9, black)
    rect(x - 34, top - 14, 30, 1, '#e06f50')
    rect(x - 11, top - 21, 4, 8, black)
    rect(x - 13, top - 23, 8, 3, black)
    rect(x - 21, top - 17, 5, 4, black)
    rect(x - 46, top - 19, 13, 15, black)
    rect(x - 48, top - 20, 17, 2, black)
    rect(x - 43, top - 16, 6, 5, '#ffd66b')
    for (let k = 0; k < 6; k++) rect(x - 4, top - 5 + k, k + 2, 1, black)
    rect(x - 4, top - 16, 4, 4, '#fff3b0')
    // The beam of its lamp.
    ctx.globalAlpha = 0.25
    for (let k = 0; k < 46; k += 2)
      rect(x + k, top - 15 - k * 0.12, 2, 3 + k * 0.34, '#fff3b0')
    ctx.globalAlpha = 1
    const turn = Math.floor(t * 12) % 4
    for (const w of [-42, -31, -20]) {
      rect(x + w, top - 8, 8, 8, black)
      rect(x + w + 2, top - 6, 4, 4, '#6d3570')
      const [i, j] = [[1, 0], [3, 1], [2, 3], [0, 2]][turn]
      rect(x + w + 2 + i, top - 6 + j, 1, 1, '#ffe08a')
    }
    rect(x - 40 + (turn % 2), top - 4, 26, 1, '#c1525f')
    rect(x - 68, top - 11, 19, 8, black)
    // Tender wheels, then four coaches with their lamps lit.
    for (const w of [-66, -56]) rect(x + w, top - 4, 5, 4, black)
    for (let c = 0; c < 4; c++) {
      const a = x - 112 - c * 43
      rect(a, top - 16, 40, 13, black)
      rect(a - 1, top - 17, 42, 2, '#2b1830')
      for (let w = 3; w < 38; w += 6) rect(a + w, top - 13, 4, 5, '#ffd66b')
      for (const w of [3, 9, 27, 33]) rect(a + w, top - 4, 4, 4, black)
      rect(a + 40, top - 6, 3, 1, black)
    }
  }
  // Each word falls and stops dead, with a short shake.
  function title(t: number) {
    for (const [n, text] of ['FIRST', 'SPIKE'].entries()) {
      const since = t - landings[n]
      if (since < -0.3) continue
      const size = 5
      const rest = 14 + n * 41
      const y =
        since < 0
          ? rest - (since / 0.3) ** 2 * 90
          : rest + (since < 0.2 ? (Math.floor(since * 30) % 2) * 2 : 0)
      const x = middle(text, size)
      word(text, x + 3, y + 3, size, () => '#120b1c')
      word(text, x, y, size, (row) =>
        ['#fff8d6', '#ffe89a', '#ffd15c', '#f7a83c', '#dd7a2c', '#b9521f', '#8c3418'][row],
      )
      if (since > 0 && since < 0.12)
        for (let i = 0; i < 26; i++)
          rect(
            x + ((i * 37) % wordWidth(text, size)),
            y + 34 + ((i * 11) % 9) - since * 60,
            2,
            2,
            '#fff8d6',
          )
    }
  }
  function valleyScene(t: number, lettering = true) {
    sky()
    valley()
    // It crosses again and again behind the menu.
    train((((t * 46) % 640) + 640) % 640 - 30, t)
    if (lettering) title(t)
  }

  // Close up: a hammer comes down on the spike three times.
  function spike(t: number) {
    sky()
    range([120, 108, 122, 112, 126, 118, 110, 124, 116, 122, 112], 150, '#3a2650')
    rect(0, 142, width, 58, '#5b3a2a')
    for (let i = 0; i < 90; i++)
      rect((i * 53) % width, 146 + ((i * 17) % 54), 4 + (i % 4), 2, i % 2 ? '#7d5440' : '#412619')
    for (const x of [20, 128, 236]) {
      rect(x, 158, 64, 30, '#4a2b1b')
      rect(x, 158, 64, 5, '#7a4a2c')
      for (let k = 0; k < 4; k++) rect(x + 4, 167 + k * 5, 56, 1, '#34190f')
    }
    rect(0, 148, width, 12, '#59616e')
    rect(0, 148, width, 3, '#f3c9a0')
    rect(0, 151, width, 2, '#99a2ae')
    rect(0, 157, width, 3, '#2c313a')
    const struck = blows.filter((at) => t >= at).length
    const since = struck ? t - blows[struck - 1] : 9
    // The spike goes down a third with each blow.
    const up = 30 - struck * 9
    const jolt = since < 0.08 ? 2 : 0
    rect(157, 158 - up + jolt, 6, up + 4, '#c98f22')
    rect(157, 158 - up + jolt, 2, up + 4, '#ffe08a')
    rect(153, 154 - up + jolt, 14, 5, '#e8b23a')
    rect(153, 154 - up + jolt, 14, 1, '#fff3b0')
    // The hammer swings from the shoulder of someone out of the picture.
    const coming = blows.find((at) => at > t)
    const back = since < 0.12 ? 0 : Math.min(1, (since - 0.12) / 0.4)
    const swing =
      coming === undefined
        ? back
        : coming - t < 0.14
          ? (coming - t) / 0.14
          : struck
            ? back
            : 1
    ctx.save()
    ctx.translate(286, 132 - up + 20)
    ctx.rotate(swing * 1.05)
    rect(-128, -3, 150, 6, '#a86a38')
    rect(-128, -3, 150, 2, '#d99a5b')
    rect(-136, -15, 20, 30, '#4a5260')
    rect(-136, -15, 6, 30, '#aab4c0')
    rect(-136, 11, 20, 4, '#262b33')
    ctx.restore()
    if (since < 0.35)
      for (let i = 0; i < 22; i++) {
        const angle = Math.PI + (i / 21) * Math.PI
        const far = since * (150 + ((i * 47) % 130))
        rect(
          160 + Math.cos(angle) * far,
          152 - up + Math.sin(angle) * far * 0.7 + since * since * 260,
          i % 3 ? 2 : 3,
          2,
          since < 0.12 ? '#ffffff' : i % 2 ? '#ffe08a' : '#f29650',
        )
      }
    // The last blow lights up the whole screen.
    if (struck === blows.length && since < 0.5) {
      ctx.globalAlpha = Math.max(0, 1 - Math.floor(since * 10) / 5)
      rect(0, 0, width, height, '#fff8d6')
      ctx.globalAlpha = 1
    }
  }
  return { card, title: valleyScene, spike, lettering: title, badge }
}
