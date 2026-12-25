import { industryType } from './growth.ts'
import { goods } from './market'
import Phaser from 'phaser'
import type { State, Edge, Simulation } from './sim'

// One color for each rival, in order of founding.
export const rivalColors = ['#31559c', '#7a3a86']

const decks = { trestle: '#805236', girder: '#56666f', masonry: '#a89d87' }
export function launch(
  sim: Simulation,
  state: State,
  plan: () => { points: number[]; edges: Edge[]; building: boolean },
  choose: (id: number) => void,
) {
  const {
    towns,
    position,
    isBridge,
    washed,
    orderAt,
    river,
    near,
    water,
    x,
    y,
    cell,
    cols,
    rows,
    size,
    scenario,
    hills,
    height: level,
    industry,
    coverage,
    profiles,
    blocksAt,
  } = sim
  const width = cols * size,
    height = rows * size
  let ctx: CanvasRenderingContext2D
  function rect(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, h)
  }
  const px = (p: number) => x(p) * size + 20,
    py = (p: number) => y(p) * size + 20
  function house(a: number, b: number) {
    rect(a, b, 15, 15, '#70543a')
    rect(a, b, 12, 13, '#f5dcaa')
    rect(a + 3, b + 4, 4, 7, '#62493a')
    rect(a - 2, b - 4, 18, 6, '#9d4628')
    rect(a + 1, b - 7, 12, 4, '#ce6532')
  }
  const plots = [
    [-58, -34],
    [47, -11],
    [-31, -57],
    [3, -57],
    [-58, -11],
    [47, -34],
    [-14, -57],
    [20, -57],
  ]
  function terrain() {
    let seed = scenario.seed
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    rect(0, 0, width, height, '#b8c580')
    for (let i = 0; i < cols * rows * 2; i++) {
      const x = rand() * width,
        y = rand() * height
      rect(
        x,
        y,
        rand() * 90,
        rand() * 45,
        rand() > 0.5 ? '#e9dc8328' : '#85ac632a',
      )
    }
    // Hills, larger the higher they are. Mountains are drawn later.
    for (let p = 0; p < cols * rows; p++) {
      const tall = level(p)
      if (!tall || hills(p)) continue
      const wide = 14 + tall * 7
      for (let k = 0; k < tall * 4 + 4; k++) {
        const half = wide * Math.sqrt(1 - (k / (tall * 4 + 5)) ** 2)
        const top = py(p) + 12 - k * 2
        rect(px(p) - half, top, 2 * half, 2, k < 3 ? '#8f9a55' : '#a5ad62')
        rect(px(p) - half, top, half * 0.9, 2, k < 3 ? '#a5ad62' : '#c9c883')
      }
    }
    for (let i = 0; i < (cols * rows) / 4; i++) {
      const x = rand() * width,
        y = rand() * height
      if (
        towns.some(
          (t, i) =>
            industry[i].outputs.includes('Grain') &&
            Math.hypot(t.x - x, t.y - y) < 150,
        )
      ) {
        rect(x, y, 47, 30, '#d5b359')
        for (let k = 0; k < 10; k++) rect(x + k * 5, y, 2, 30, '#f5d988')
      } else
        for (let j = 0; j < 20; j++) {
          const a = x + rand() * 90 - 45,
            b = y + rand() * 60
          rect(a - 4, b, 12, 4, '#85994c')
          rect(a, b - 12, 3, 14, '#815534')
          for (let k = 0; k < 4; k++) {
            rect(a - k * 2, b - 17 + k * 4, 3 + 4 * k, 5, '#326447')
            rect(a - k * 2, b - 17 + k * 4, 2 + 2 * k, 4, '#649449')
          }
        }
    }
    for (let p = 0; p < cols * rows; p++) {
      if (!hills(p)) continue
      const x = (p % cols) * size + 20 + rand() * 8,
        y = Math.floor(p / cols) * size + rand() * 8 - 6
      for (let k = 0; k < 16; k++) {
        rect(x - k * 2, y + k * 3, 4 * k + 2, 4, k < 4 ? '#f3efd5' : '#756c56')
        rect(x - k * 2, y + k * 3, 2 * k, 4, k < 5 ? '#fffceb' : '#a29b79')
      }
    }
    for (let y = 0; y < height; y += 3) {
      const x = river(y)
      rect(x - 25, y, 50, 4, '#ecd798')
      rect(x - 20, y, 40, 4, '#80c9cd')
      rect(x - 16, y, 32, 4, '#4e9cb0')
      rect(x + rand() * 25 - 15, y, 6, 1, '#ace1de')
    }
    for (const { x, y, rural } of towns) {
      if (rural) {
        // A barn and a shed.
        for (const [a, b, w, h] of [
          [x - 34, y - 30, 24, 18],
          [x + 14, y - 24, 14, 12],
        ]) {
          rect(a, b, w + 2, h + 2, '#5b4330')
          rect(a, b, w, h, '#a9794c')
          rect(a - 2, b - 5, w + 4, 7, '#6d4a34')
          rect(a + w / 2 - 3, b + h - 8, 6, 8, '#3f2c20')
        }
        continue
      }
      for (let i = 0; i < 10; i++) {
        const a = x - 39 + (i % 5) * 17 + rand() * 6,
          b = y - 34 + Math.floor(i / 5) * 23 + rand() * 8
        house(a, b)
      }
    }
  }
  let texture: Phaser.Textures.CanvasTexture
  const land = document.createElement('canvas')
  land.width = width
  land.height = height
  ctx = land.getContext('2d')!
  terrain()
  function create(this: Phaser.Scene) {
    texture = this.textures.createCanvas('valley', width, height)!
    ctx = texture.getContext()
    this.add.image(0, 0, 'valley').setOrigin(0)
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.x >= 0 && p.x < width && p.y >= 0 && p.y < height)
        choose(cell(Math.floor(p.x / size), Math.floor(p.y / size)))
    })
  }
  function rail(
    [a, b]: Edge,
    preview: boolean,
    double = false,
    ties = '#593b28',
    deck = '#805236',
  ) {
    const dx = px(b) - px(a),
      dy = py(b) - py(a),
      len = Math.hypot(dx, dy)
    ctx.save()
    ctx.translate(px(a), py(a))
    ctx.rotate(Math.atan2(dy, dx))
    if (preview) {
      rect(0, -6, len, 12, '#ffe182')
      for (let i = 0; i < len; i += 12) rect(i, -2, 8, 4, '#ac3917')
    } else {
      const wide = double ? 5 : 0
      if (isBridge(a, b)) rect(0, -10 - wide, len, 20 + 2 * wide, deck)
      for (let i = 0; i < len; i += 7)
        rect(i, -7 - wide, 4, 14 + 2 * wide, ties)
      for (const h of double ? [-10, -4, 2, 8] : [-4, 2]) {
        rect(0, h, len, 3, '#272e2e')
        rect(0, h, len, 1, '#fdf4ce')
      }
    }
    ctx.restore()
  }
  function update() {
    ctx.drawImage(land, 0, 0)
    const { points, edges, building } = plan()
    if (building) {
      for (let p = 0; p < cols * rows; p++) {
        if (near(p) >= 0 && !water(p) && state.stations[near(p)] < 0)
          rect(
            px(p) - 20,
            py(p) - 20,
            size,
            size,
            coverage(p, 1, state.sites).sites.length > 1
              ? '#ffae21bb'
              : '#fff09c66',
          )
        // As in the original's survey, each number is the height of its tile.
        if (level(p)) {
          ctx.font = 'bold 13px Georgia'
          ctx.textAlign = 'center'
          ctx.fillStyle = '#28382d'
          ctx.fillText(String(level(p)), px(p), py(p) + 5)
        }
        rect(px(p) - 20, py(p) - 20, size, 1, '#17342e33')
        rect(px(p) - 20, py(p) - 20, 1, size, '#17342e33')
      }
    }
    // One more house for every two steps of growth, in a ring around the first.
    towns.forEach(({ x, y, demand }, i) => {
      for (
        let k = 0;
        k < (state.people[i] - demand) / 2 && k < plots.length;
        k++
      )
        house(x + plots[k][0], y + plots[k][1])
    })
    for (const { p, kind } of state.sites) {
      // The first industry of a town or place stands among its buildings.
      if (towns.some((t) => t.p === p)) continue
      const industry = industryType(kind)
      const a = px(p),
        b = py(p)
      rect(a - 12, b - 12, 24, 24, '#28382d')
      rect(a - 9, b - 9, 18, 18, goods[industry.output].color)
      ctx.font = 'bold 15px Georgia'
      ctx.textAlign = 'center'
      rect(a - 24, b - 36, 48, 20, '#28382d')
      ctx.fillStyle = '#fff4cf'
      ctx.fillText(industry.name, a, b - 21)
    }
    state.rivals.forEach(({ routes }, i) => {
      for (const { edges } of routes)
        for (const edge of edges) rail(edge, false, false, rivalColors[i])
    })
    for (const [a, b, , double, bridge] of state.track) {
      if (!washed(state, a, b)) {
        rail([a, b], false, double, undefined, decks[bridge ?? 'trestle'])
        continue
      }
      // Only the piers are left.
      for (const part of [0.25, 0.5, 0.75])
        rect(
          px(a) + (px(b) - px(a)) * part - 4,
          py(a) + (py(b) - py(a)) * part - 4,
          8,
          8,
          '#5a3a26',
        )
    }
    for (const p of state.towers) {
      rect(px(p) - 7, py(p) - 9, 14, 18, '#28382d')
      rect(px(p) - 5, py(p) - 7, 10, 9, '#fef6d9')
      rect(px(p) - 9, py(p) - 11, 18, 4, '#ad391d')
    }
    for (const edge of edges) rail(edge, true)
    const areas = profiles(state.stations, state.reach, state.sites)
    towns.forEach(({ name, x, y, rural }, i) => {
      const p = state.stations[i],
        built = p >= 0
      if (!built && building) {
        ctx.strokeStyle = '#fff4c3'
        ctx.lineWidth = 2
        ctx.strokeRect(x - 59, y - 59, 118, 118)
      }
      const rival = state.rivals.findIndex(({ stations }) => stations[i] >= 0)
      const q = built ? p : (state.rivals[rival]?.stations[i] ?? -1)
      const a = q >= 0 ? px(q) : x,
        b = q >= 0 ? py(q) : y
      rect(a - 10, b - 10, 20, 20, '#243c34')
      rect(
        a - 7,
        b - 7,
        14,
        14,
        q >= 0
          ? '#fef6d9'
          : rural
            ? goods[industry[i].outputs[0]].color
            : '#e7b74f',
      )
      if (q >= 0) {
        rect(a - 12, b - 12, 24, 6, built ? '#ad391d' : rivalColors[rival])
        rect(a - 3, b, 6, 7, '#623d25')
      }
      ctx.font = rural ? 'bold 14px Georgia' : 'bold 18px Georgia'
      ctx.textAlign = 'center'
      const w = ctx.measureText(name).width + 22
      // As in the original, P marks the pickup and D the destination.
      const { priority } = state
      const letter = priority?.stocked[i] ? 'P' : priority?.to === i ? 'D' : ''
      // Keep the label and its badges on the map.
      const left = w / 2 + (state.wars[i] ? 32 : 4)
      const right = width - w / 2 - (letter ? 32 : 4)
      const mid = Math.max(left, Math.min(right, x))
      const { outputs, buys } = areas[i]
      const wanted = buys.filter((c) => c !== 'Mail')
      const lines = [
        ...(outputs.length ? ['Makes ' + outputs.join(', ')] : []),
        ...(wanted.length ? ['Buys ' + wanted.join(', ')] : []),
      ]
      const top = Math.min(y + 62, height - 28 - 16 * lines.length)
      rect(
        mid - w / 2,
        top,
        w,
        26,
        built ? '#87341a' : (rivalColors[rival] ?? '#243c34'),
      )
      ctx.fillStyle = '#fff4cf'
      ctx.fillText(name, mid, top + 19)
      // What there is to ship, and what sells here.
      ctx.font = 'bold 12px Arial'
      lines.forEach((line, k) => {
        const wide = ctx.measureText(line).width + 12
        const at = Math.max(wide / 2, Math.min(width - wide / 2, mid))
        rect(at - wide / 2, top + 26 + 16 * k, wide, 16, '#fff4cfee')
        ctx.fillStyle = '#28382d'
        ctx.fillText(line, at, top + 38 + 16 * k)
      })
      ctx.font = 'bold 18px Georgia'
      // Half rates, during a rate war.
      if (state.wars[i]) {
        rect(mid - w / 2 - 28, top, 26, 26, rivalColors[rival])
        ctx.fillStyle = '#fff4cf'
        ctx.fillText('½', mid - w / 2 - 15, top + 19)
      }
      if (letter) {
        rect(mid + w / 2 + 2, top, 26, 26, '#f0c04a')
        ctx.fillStyle = '#28382d'
        ctx.fillText(letter, mid + w / 2 + 15, top + 19)
      }
    })
    // A lamp on each side of a signal: green if another train may enter.
    if (state.dispatcher)
      for (const p of [
        ...state.stations.filter((p) => p >= 0),
        ...state.towers,
      ])
        for (const { edges, clear } of blocksAt(state, p))
          for (const [a, b] of edges) {
            if (a !== p && b !== p) continue
            const q = a === p ? b : a
            const far = Math.hypot(px(q) - px(p), py(q) - py(p))
            ctx.beginPath()
            ctx.arc(
              px(p) + ((px(q) - px(p)) * 18) / far,
              py(p) + ((py(q) - py(p)) * 18) / far,
              4,
              0,
              Math.PI * 2,
            )
            const order = orderAt(state, p, q)
            ctx.fillStyle =
              order === 'proceed'
                ? '#f5c933'
                : clear && !order
                  ? '#4fc06a'
                  : '#e0402a'
            ctx.fill()
            // A white ring marks a signal set by hand.
            ctx.strokeStyle = order ? '#ffffff' : '#1c2a24'
            ctx.lineWidth = order ? 3 : 1.5
            ctx.stroke()
          }
    for (const p of points) {
      ctx.beginPath()
      ctx.arc(px(p), py(p), 10, 0, Math.PI * 2)
      ctx.fillStyle = '#b93f19'
      ctx.fill()
      ctx.strokeStyle = '#fff6cf'
      ctx.lineWidth = 3
      ctx.stroke()
    }
    for (const train of state.trains) {
      // Each car follows the track around bends and rolls out of the depot.
      const place = (offset: number) => {
        const pos = position(train, state.time % 1, offset / size)
        if (!pos.visible) return false
        ctx.save()
        ctx.translate(pos.x * size + 20, pos.y * size + 20)
        ctx.rotate(pos.angle)
        return true
      }
      for (let i = train.cars.length - 1; i >= 0; i--) {
        if (!place(18 + i * 19)) continue
        const { cargo, load } = train.cars[i]
        if (cargo === 'Passengers') {
          rect(-9, -6, 18, 12, '#153856')
          for (let w = -7; w < 7; w += 4) rect(w, -3, 3, 6, '#ffe8ae')
          ctx.restore()
          continue
        }
        rect(-9, -6, 18, 12, '#392f21')
        rect(-7, -4, 14, 8, load ? goods[cargo].color : '#958f77')
        if (load) rect(-6, -4, 12, 2, '#ffe7b3')
        ctx.restore()
      }
      if (!place(0)) continue
      rect(-7, -6, 19, 12, '#242827')
      rect(-8, -8, 9, 16, train.engine === 'sparrow' ? '#3e535b' : '#b02d19')
      rect(-6, -5, 5, 10, '#ffcb64')
      rect(7, -4, 5, 8, '#101717')
      rect(11, -2, 3, 4, '#fffdda')
      ctx.restore()
    }
    texture.refresh()
  }
  return new Phaser.Game({
    type: Phaser.CANVAS,
    parent: 'map',
    width,
    height,
    pixelArt: true,
    banner: false,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: { create, update },
  })
}
