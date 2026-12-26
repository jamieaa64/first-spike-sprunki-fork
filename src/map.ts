import { waiting, type Board } from './board'
import { industryType } from './growth.ts'
import { goods, type Cargo } from './market'
import type { Block } from './signals'
import { profile } from './locomotives'
import Phaser from 'phaser'
import type { State, Edge, Simulation } from './sim'

// One color for each rival, in order of founding.
export const rivalColors = ['#31559c', '#7a3a86']

const decks = { trestle: '#805236', girder: '#56666f', masonry: '#a89d87' }
export type MapTarget = {
  p: number
  train?: number
  town?: number
  cargo?: Cargo
}

export function launch(
  sim: Simulation,
  state: State,
  plan: () => {
    grid: boolean
    tiles: Board
    square: number
    points: number[]
    edges: Edge[]
    building: boolean
    // A station being placed: whether one is, where, and how far it reaches.
    siting: boolean
    site: number
    reach: number
    inspecting: boolean
    selected?: number
    cargo: Cargo | null
    jam: Block['edges']
    freightPaths: number[][]
  },
  choose: (target: MapTarget) => void,
  point: (p: number) => void,
  drag: (p: number) => void,
  crossing: (train: State['trains'][number], a: number, b: number) => void,
) {
  const {
    towns,
    position,
    isBridge,
    washed,
    orderAt,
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
    networks,
    distance,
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
  // Cache the illustrated board until a town grows or industry changes.
  let painted: Board | undefined
  function terrain(tiles: Board) {
    let seed = scenario.seed
    const rand = (n: number) =>
      Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n)
    tiles.forEach(({ ground, level, houses, site }, p) => {
      ctx.save()
      ctx.translate(x(p) * size, y(p) * size)
      const colors = {
        River: '#b6c77b',
        Mountain: '#aca36c',
        Hill: '#9eaf60',
        Cropland: '#bc9246',
        Woodland: '#8fa95f',
        Meadow: ['#bdcb81', '#b6c77b', '#c2cc85'][rand(3)],
        Plain: '#c7bf80',
      }
      rect(0, 0, size, size, colors[ground])
      for (let i = 0; i < 10; i++)
        rect(rand(35), rand(38), 4, 2, i % 2 ? '#f7ecab44' : '#526e382a')
      if (ground === 'Mountain') {
        const peak = (a: number, b: number, h: number) => {
          for (let k = 0; k < h; k++) {
            rect(a - k, b + k * 2, k * 2 + 2, 2, k < 4 ? '#e4dbc0' : '#675f50')
            rect(a - k, b + k * 2, k + 1, 2, k < 5 ? '#fff9df' : '#aa9a7a')
          }
        }
        peak(11, 10, 11)
        peak(24, 4, 14)
        rect(5, 32, 31, 3, '#887d58')
      } else if (ground === 'Hill') {
        for (const [a, b, h] of [
          [23, 25, 10 + Math.min(level, 4) * 2],
          [14, 32, 10],
        ]) {
          for (let k = 0; k < h; k++) {
            const w = Math.round(13 * Math.sqrt(1 - (k / h) ** 2))
            rect(a - w, b - k, w * 2, 1, k < 4 ? '#798c4f' : '#95a951')
            rect(a - w, b - k, w, 1, k < 4 ? '#a0af58' : '#d0d184')
          }
        }
      } else if (ground === 'Woodland') {
        for (const [a, b] of [
          [12, 20],
          [26, 21],
          [7, 31],
          [19, 37],
          [31, 33],
        ]) {
          rect(a - 5, b - 2, 11, 3, '#607c44')
          rect(a - 1, b - 6, 3, 6, '#6d4d33')
          for (let k = 0; k < 4; k++) {
            rect(a - k * 2 - 1, b - 19 + 4 * k, k * 4 + 2, 4, '#285943')
            rect(a - k * 2 - 1, b - 19 + 4 * k, k * 2 + 1, 4, '#589049')
          }
        }
      } else if (ground === 'Cropland') {
        rect(2, 2, 36, 36, '#dbb45a')
        for (let i = 0; i < 7; i++) {
          rect(4 + i * 5, 4, 2, 32, '#f9df87')
          rect(6 + i * 5, 4, 1, 32, '#b99142')
        }
      } else if (ground === 'Meadow') {
        for (let j = 0; j < 3; j++) {
          const a = 3 + rand(30),
            b = 5 + rand(30)
          rect(a, b, 5, 1, '#8da554')
          rect(a + 1, b - 2, 1, 2, '#739449')
          rect(a + 4, b - 3, 1, 3, '#91aa50')
          if (j === 0) rect(a + 3, b - 4, 2, 2, '#fff6ba')
        }
      }
      if (houses) house(4, 11)
      if (houses > 1) house(21, 22)
      if (site) {
        // A workshop, grain barn, mine or timber yard behind the town marker.
        rect(4, 12, 32, 18, '#72533c')
        rect(5, 13, 30, 14, goods[site.output].color)
        rect(2, 8, 36, 5, '#573b30')
        if (site.input) rect(28, 2, 5, 11, '#433d34')
        else rect(7, 5, 26, 4, '#9d472c')
        rect(6, 16, 4, 5, '#ffdb89')
        rect(30, 16, 4, 5, '#ffdb89')
      }
      ctx.restore()
    })
    // Join adjacent water squares at their centers, including diagonal bends.
    const centers = Array.from(
      { length: rows },
      (_, i) =>
        Math.floor(sim.river(i * size + size / 2) / size) * size + size / 2,
    )
    for (let b = 0; b < height; b += 2) {
      const row = (b - size / 2) / size
      const i = Math.floor(row)
      const u = centers[Math.max(i, 0)],
        v = centers[Math.min(i + 1, rows - 1)]
      const a = Math.round(u + (v - u) * (row - i) + 2 * Math.sin(b / 7))
      rect(a - 16, b, 32, 2, '#efd38c')
      rect(a - 14, b, 28, 2, '#82ccca')
      rect(a - 11, b, 22, 2, '#428da9')
      if (b % 6 === 0) rect(a + rand(16) - 10, b, 5, 1, '#b4e6e0')
    }
  }
  let texture: Phaser.Textures.CanvasTexture
  const land = document.createElement('canvas')
  land.width = width
  land.height = height
  const paper = land.getContext('2d')!
  // Hit areas use the same logical coordinates and draw order as the canvas.
  const hits: {
    x: number
    y: number
    w: number
    h: number
    target: MapTarget
  }[] = []
  const hit = (x: number, y: number, w: number, h: number, target: MapTarget) =>
    hits.push({ x, y, w, h, target })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const earnings = new WeakMap<
    State['trains'][number],
    { total: number; time: number; amount: number; x: number; y: number }
  >()
  // Where the pointer was last while it lays track.
  let dragged: { x: number; y: number } | null = null
  function create(this: Phaser.Scene) {
    texture = this.textures.createCanvas('valley', width, height)!
    ctx = texture.getContext()
    this.add.image(0, 0, 'valley').setOrigin(0)
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (p.x < 0 || p.x >= width || p.y < 0 || p.y >= height) return
      point(cell(Math.floor(p.x / size), Math.floor(p.y / size)))
      if (!p.isDown) dragged = null
      if (!dragged) return
      // Visit every square on the way, since a quick drag can skip some.
      const steps = Math.ceil(
        Math.hypot(p.x - dragged.x, p.y - dragged.y) / (size / 4),
      )
      for (let i = 1; i <= steps; i++)
        drag(
          cell(
            Math.floor((dragged.x + ((p.x - dragged.x) * i) / steps) / size),
            Math.floor((dragged.y + ((p.y - dragged.y) * i) / steps) / size),
          ),
        )
      dragged = { x: p.x, y: p.y }
    })
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.x < 0 || p.x >= width || p.y < 0 || p.y >= height) return
      const tile = { p: cell(Math.floor(p.x / size), Math.floor(p.y / size)) }
      point(tile.p)
      if (plan().inspecting) {
        for (let i = hits.length - 1; i >= 0; i--) {
          const h = hits[i]
          if (p.x >= h.x && p.y >= h.y && p.x < h.x + h.w && p.y < h.y + h.h)
            return choose(h.target)
        }
      }
      choose(tile)
      // Drag on from the end of the line, or from a line just begun.
      const { building, points } = plan()
      dragged =
        building && points.at(-1) === tile.p
          ? { x: p.x, y: p.y }
          : null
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
    const {
      grid,
      tiles,
      square,
      points,
      edges,
      building,
      siting,
      site,
      reach,
      selected,
      cargo,
      jam,
      freightPaths,
    } = plan()
    if (painted !== tiles) {
      ctx = paper
      terrain(tiles)
      ctx = texture.getContext()
      painted = tiles
    }
    ctx.drawImage(land, 0, 0)
    hits.length = 0
    if (building) {
      for (let p = 0; p < cols * rows; p++) {
        if (near(p) >= 0 && !water(p) && state.stations[near(p)] < 0)
          rect(
            px(p) - 20,
            py(p) - 20,
            size,
            size,
            coverage(p, siting ? reach : 1, state.sites).sites.length > 1
              ? '#ffae21bb'
              : '#fff09c66',
          )
        // As in the original's survey, each number is the height of its tile.
        if (level(p)) {
          ctx.font = 'bold 13px Georgia'
          ctx.textAlign = 'center'
          rect(px(p) - 7, py(p) - 8, 14, 16, '#fff4cfdb')
          ctx.fillStyle = '#28382d'
          ctx.fillText(String(level(p)), px(p), py(p) + 5)
        }
      }
    }
    if (grid) {
      for (let a = size; a < width; a += size)
        rect(a, 0, 1, height, '#1e352f55')
      for (let b = size; b < height; b += size)
        rect(0, b, width, 1, '#1e352f55')
    }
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
      const labelWidth = ctx.measureText(industry.name).width + 10
      rect(a - labelWidth / 2, b - 36, labelWidth, 20, '#28382d')
      hit(a - labelWidth / 2, b - 36, labelWidth, 20, {
        p,
        cargo: industry.output,
      })
      hit(a - 14, b - 14, 28, 28, { p, cargo: industry.output })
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
    for (const path of freightPaths) {
      ctx.beginPath()
      ctx.moveTo(px(path[0]), py(path[0]))
      for (const p of path.slice(1)) ctx.lineTo(px(p), py(p))
      ctx.strokeStyle = '#ffcf4a'
      ctx.lineWidth = 4
      ctx.stroke()
    }
    // Mark congestion without hiding the sleepers or the signal lamps.
    for (const [a, b] of jam) {
      ctx.beginPath()
      ctx.moveTo(px(a), py(a))
      ctx.lineTo(px(b), py(b))
      ctx.lineWidth = 15
      ctx.strokeStyle = '#e7471688'
      ctx.stroke()
    }
    for (const p of state.towers) {
      rect(px(p) - 7, py(p) - 9, 14, 18, '#28382d')
      rect(px(p) - 5, py(p) - 7, 10, 9, '#fef6d9')
      rect(px(p) - 9, py(p) - 11, 18, 4, '#ad391d')
    }
    for (const edge of edges) rail(edge, true)
    const areas = profiles(state.stations, state.reach, state.sites)
    const network = networks(state)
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
      const target = { p: built ? p : towns[i].p, town: i }
      hit(a - 15, b - 15, 30, 30, target)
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
      // At the player's stations, what is ready to load replaces what is made.
      const ready = built ? waiting(state, i, areas[i], network) : null
      const lines = [
        {
          label: ready ? 'Waiting' : 'Makes',
          products: ready ? ready.goods.map(({ cargo }) => cargo) : outputs,
        },
        { label: 'Buys', products: wanted },
      ]
        .map(({ label, products }) => ({
          label,
          products: cargo ? products.filter((c) => c === cargo) : products,
        }))
        .filter(({ products }) => products.length)
        .map(({ label, products }) => ({
          label,
          products: products as (Cargo | null)[],
          words: products.map((c) =>
            label === 'Waiting'
              ? ready!.goods.find(({ cargo }) => cargo === c)!.loads + ' ' + c
              : c,
          ) as string[],
        }))
      // Mail and riders open the town's page, like its name.
      if (ready && !cargo && ready.mail !== null)
        lines.unshift({
          label: 'Waiting',
          products: [null],
          words: [ready.mail + ' Mail, ' + (ready.riders ?? 0) + ' riders'],
        })
      if (cargo && lines.length) {
        ctx.strokeStyle = outputs.includes(cargo) ? '#ffdc65' : '#b8f5ff'
        ctx.lineWidth = 5
        ctx.beginPath()
        ctx.arc(a, b, 17, 0, 2 * Math.PI)
        ctx.stroke()
      }
      const top = Math.min(y + 62, height - 28 - 16 * lines.length)
      hit(mid - w / 2, top, w, 26, target)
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
      lines.forEach(({ label, products, words }, k) => {
        const line = label + ' ' + words.join(', ')
        const wide = ctx.measureText(line).width + 12
        const at = Math.max(wide / 2, Math.min(width - wide / 2, mid))
        const makes = label !== 'Buys'
        let left = at - wide / 2
        for (const [j, product] of products.entries()) {
          const end =
            j === products.length - 1
              ? at + wide / 2
              : at -
                wide / 2 +
                6 +
                ctx.measureText(
                  (label + ' ' + words.slice(0, j + 1).join(', ')) + ', ',
                ).width
          hit(left, top + 26 + 16 * k, end - left, 16, {
            ...target,
            cargo: product ?? undefined,
          })
          left = end
        }
        rect(
          at - wide / 2,
          top + 26 + 16 * k,
          wide,
          16,
          cargo ? (makes ? '#ffdc65' : '#b8f5ff') : '#fff4cfee',
        )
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
    if (siting) {
      // The player's own track, where a station can stand, and those built.
      ctx.strokeStyle = '#fff6cf'
      ctx.lineWidth = 2
      for (const p of new Set(state.track.flatMap(([a, b]) => [a, b])))
        if (
          near(p) >= 0 &&
          !water(p) &&
          (state.stations[near(p)] < 0 || state.stations[near(p)] === p)
        )
          ctx.strokeRect(x(p) * size + 5, y(p) * size + 5, size - 10, size - 10)
      if (site >= 0) {
        const left = Math.max(0, x(site) - reach),
          top = Math.max(0, y(site) - reach),
          right = Math.min(cols, x(site) + reach + 1),
          bottom = Math.min(rows, y(site) + reach + 1)
        const area = [left, top, right - left, bottom - top].map(
          (n) => n * size,
        ) as [number, number, number, number]
        ctx.fillStyle = '#2f6fb538'
        ctx.fillRect(...area)
        ctx.strokeStyle = '#1f5fa8'
        ctx.lineWidth = 4
        ctx.strokeRect(...area)
        ctx.beginPath()
        ctx.arc(px(site), py(site), 11, 0, Math.PI * 2)
        ctx.fillStyle = '#1f5fa8'
        ctx.fill()
        ctx.strokeStyle = '#fff6cf'
        ctx.lineWidth = 3
        ctx.stroke()
      }
    }
    // The squares the next piece of track can go to.
    if (building && points.length) {
      const end = points.at(-1)!
      ctx.strokeStyle = '#fff6cf'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 4])
      for (let p = 0; p < rows * cols; p++)
        if (!points.includes(p) && distance(end, p) < 1.5)
          ctx.strokeRect(x(p) * size + 4, y(p) * size + 4, size - 8, size - 8)
      ctx.setLineDash([])
    }
    for (const [i, p] of points.entries()) {
      ctx.beginPath()
      const end = i === 0 || i === points.length - 1
      ctx.arc(px(p), py(p), end ? 10 : 4, 0, Math.PI * 2)
      ctx.fillStyle = '#b93f19'
      ctx.fill()
      ctx.strokeStyle = '#fff6cf'
      ctx.lineWidth = end ? 3 : 1.5
      ctx.stroke()
    }
    for (const train of state.trains) {
      // Each car follows the track around bends and rolls out of the depot.
      const place = (offset: number) => {
        const pos = position(train, state.time % 1, offset / size)
        if (!pos.visible) return false
        if (!offset && isBridge(pos.from, pos.to))
          crossing(train, pos.from, pos.to)
        const a = pos.x * size + 20,
          b = pos.y * size + 20
        hit(a - 14, b - 14, 28, 28, { p: train.last, train: train.id })
        ctx.save()
        ctx.translate(a, b)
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
      const { e: a, f: b } = ctx.getTransform()
      if (selected === train.id) {
        ctx.beginPath()
        ctx.arc(0, 0, 17, 0, 2 * Math.PI)
        ctx.strokeStyle = '#173b32'
        ctx.lineWidth = 5
        ctx.stroke()
        ctx.strokeStyle = '#ffe087'
        ctx.lineWidth = 3
        ctx.stroke()
      }
      rect(-7, -6, 19, 12, '#242827')
      rect(-8, -8, 9, 16, profile(train.engine).paint)
      rect(-6, -5, 5, 10, '#ffcb64')
      rect(7, -4, 5, 8, '#101717')
      rect(11, -2, 3, 4, '#fffdda')
      const stack = ctx.getTransform().transformPoint({ x: 8, y: 0 })
      ctx.restore()
      if (reduced.matches) continue
      if (
        train.moving &&
        train.held === null &&
        'wheels' in profile(train.engine)
      ) {
        for (let i = 0; i < 4; i++) {
          const age = (state.time * 1.35 + i / 4) % 1
          ctx.beginPath()
          ctx.arc(
            stack.x - age * 15,
            stack.y - 26 * age,
            2 + age * 5,
            0,
            2 * Math.PI,
          )
          ctx.fillStyle = `rgba(255,250,224,${0.84 * (1 - age)})`
          ctx.fill()
        }
      }
      let last = earnings.get(train)
      if (!last || last.total !== train.revenue) {
        last = {
          total: train.revenue,
          amount: train.revenue - (last?.total ?? train.revenue),
          time: state.time,
          x: a,
          y: b,
        }
        earnings.set(train, last)
      }
      const age = (state.time - last.time) / 2
      if (age < 1 && last.amount > 0) {
        ctx.save()
        ctx.globalAlpha = Math.min(1, 3 * (1 - age))
        ctx.font = 'bold 16px Georgia'
        ctx.textAlign = 'center'
        const label = '+$' + last.amount.toLocaleString('en-US')
        const w = ctx.measureText(label).width + 14
        const left = Math.min(width - w, Math.max(0, last.x - w / 2))
        const top = Math.max(0, last.y - 42 - age * 30)
        rect(left, top, w, 23, '#173b32')
        ctx.fillStyle = '#ffe49b'
        ctx.fillText(label, left + w / 2, top + 17)
        ctx.restore()
      }
    }
    if (square >= 0) {
      ctx.strokeStyle = '#1b392f'
      ctx.lineWidth = 3
      ctx.strokeRect(px(square) - 18, py(square) - 18, 36, 36)
      ctx.strokeStyle = '#fff5af'
      ctx.lineWidth = 2
      ctx.strokeRect(px(square) - 16, py(square) - 16, 32, 32)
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
