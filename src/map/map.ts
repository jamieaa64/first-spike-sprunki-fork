import { waiting, type Board } from './board'
import { industryType } from '../rules/growth.ts'
import { called } from '../rules/iron'
import { goods, makesOf, type Cargo, type Catchment } from '../rules/market'
import { seats } from '../rules/passengers'
import type { Block } from '../rules/signals'
import { isSteam, profile } from '../engines/locomotives'
import Phaser from 'phaser'
import { createMarks } from './resource-marks'
import { drawIndustry, industryColor } from './industry-art'
import { wares } from './wares'
import type { State, Edge, Simulation } from '../sim/sim'
import {
  rainbow,
  rainbowPaint,
  serpent,
  solemn,
  visitor,
} from '../rules/surprises'
import { date } from '../rules/books'

// One color for each rival, in order of founding.
export const rivalColors = ['#31559c', '#7a3a86', '#1f6f63']

const decks = { trestle: '#805236', girder: '#56666f', masonry: '#a89d87' }
// The part of the map on screen, in the map's own pixels, is never larger than
// this. A small map fits at full size.
const largest = { width: 1120, height: 700 }
export const viewSize = ({ cols, rows, size }: Simulation) => ({
  width: Math.min(largest.width, cols * size),
  height: Math.min(largest.height, rows * size),
})
const closest = 2.5
const zoomStep = 1.5
// On a narrow screen the view is shrunk to fit. From this much on, sizes are
// raised to match, so squares can be tapped and names read.
const shrunk = 1.6
// How wide a square must be to tap it, and the widest it gets, on that screen.
const tapped = 28
const widest = 48
// Below this only names, track and trains are drawn, as from a distance.
const farAway = 0.65
// The land of a region is drawn in pieces of this many squares a side, as they
// come into view, and this many are kept.
const piece = 16
const pieces = 48
// From further away one small sheet shows the whole region, at this many pixels
// to a square.
const sheetSize = 8
const sheetZoom = 0.3
export type MapTarget = {
  p: number
  train?: number
  // Every train at this point, the one on top first.
  trains?: number[]
  town?: number
  cargo?: Cargo
}

export function launch(
  sim: Simulation,
  state: State,
  plan: () => {
    // Squares a lesson points to.
    marks: number[]
    grid: boolean
    // Whether to draw what waits at every station.
    loads: boolean
    // Whether to mark what every place makes and buys.
    resources: boolean
    tiles: Board
    square: number
    points: number[]
    edges: Edge[]
    // The squares of each tunnel being planned.
    tunnels: number[][]
    // The steep pieces of the line being planned, uphill.
    steep: { from: number; to: number; percent: number }[]
    building: boolean
    laying: boolean
    // Laying a second track beside the first.
    doubling: boolean
    // Choosing track to take up. The edges are what would go.
    removing: boolean
    // A station or an industry being placed: whether it is a station, where, and
    // how far around it to outline.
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
  // The size of the view, if it is not the usual one.
  sized?: { width: number; height: number },
) {
  const {
    towns,
    position,
    isBridge,
    isTunnel,
    inTunnel,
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
    areasOf,
    traffic,
    jams,
    networks,
    places,
    inReach,
    distance,
  } = sim
  const centers = new Set(towns.map(({ p }) => p))
  const width = cols * size,
    height = rows * size
  const view = sized ?? viewSize(sim)
  const fitted = () => Math.min(view.width / width, view.height / height)
  let farthest = fitted()
  // The upper left corner of the view and the scale. Neither is saved.
  const camera = { x: 0, y: 0, zoom: farthest }
  // How many pixels of the view go into one of a narrow screen, and 1 elsewhere.
  let narrow = 1
  const nearest = () => Math.max(closest, (widest / size) * narrow)
  const closeUp = () => Math.max(1, narrow > 1 ? (tapped / size) * narrow : 0)
  function clampCamera() {
    camera.zoom = Math.min(nearest(), Math.max(farthest, camera.zoom))
    // A map smaller than the view stays in the middle.
    const clamp = (at: number, shown: number, all: number) =>
      shown >= all
        ? (all - shown) / 2
        : Math.min(all - shown, Math.max(0, at))
    camera.x = clamp(camera.x, view.width / camera.zoom, width)
    camera.y = clamp(camera.y, view.height / camera.zoom, height)
  }
  clampCamera()
  // Keeps the point of the map under a point of the view where it is.
  function zoomTo(zoom: number, a = view.width / 2, b = view.height / 2) {
    const before = camera.zoom
    const at = { x: camera.x + a / before, y: camera.y + b / before }
    camera.zoom = Math.min(nearest(), Math.max(farthest, zoom))
    camera.x = at.x - a / camera.zoom
    camera.y = at.y - b / camera.zoom
    clampCamera()
    return camera.zoom !== before
  }
  const wholeMap = () => camera.zoom < farthest * 1.01
  // A view of another shape than the map has a margin, with no squares.
  const onMap = ({ x, y }: { x: number; y: number }) =>
    x >= 0 && y >= 0 && x < width && y < height
  const inMap = (a: number, b: number) => ({
    x: camera.x + a / camera.zoom,
    y: camera.y + b / camera.zoom,
  })
  // Whether any of a square, and a margin for what is drawn around it, shows.
  const seen = (a: number, b: number, margin = 60) =>
    a > camera.x - margin &&
    b > camera.y - margin &&
    a < camera.x + view.width / camera.zoom + margin &&
    b < camera.y + view.height / camera.zoom + margin
  // Where the square of an industry in the middle of a town goes: a side with no
  // track, away from the name below.
  function beside(p: number) {
    const i = towns.findIndex((town) => town.p === p)
    if (towns[i].rural && state.stations[i] !== p) return null
    const [a, b] = [px(p), py(p)]
    const taken = state.track.flatMap(([from, to]) =>
      from === p ? [to] : to === p ? [from] : [],
    )
    const free = [
      [1, 0],
      [-1, 0],
      [1, -1],
      [-1, -1],
      [0, -1],
    ].filter(([u, v]) => !taken.some((q) => x(q) - x(p) === u && y(q) - y(p) === v))
    const open = ([u, v]: number[]) => {
      const q = cell(x(p) + u, y(p) + v)
      return !water(q) && !state.sites.some((site) => site.p === q)
    }
    const [u, v] = free.find(open) ?? free[0] ?? [1, 0]
    return { a: a + 32 * u, b: b + 30 * v }
  }
  // Whether any of a path could be in sight. A path never changes.
  const bounds = new WeakMap<number[], [number, number, number, number]>()
  function onScreen(path: number[]) {
    let box = bounds.get(path)
    if (!box) {
      const across = path.map(px),
        down = path.map(py)
      box = [
        Math.min(...across),
        Math.min(...down),
        Math.max(...across),
        Math.max(...down),
      ]
      bounds.set(path, box)
    }
    const [left, top, right, bottom] = box
    const margin = size
    return (
      right > camera.x - margin &&
      bottom > camera.y - margin &&
      left < camera.x + view.width / camera.zoom + margin &&
      top < camera.y + view.height / camera.zoom + margin
    )
  }
  // The small overview, away from the edge of the map so it never hides one.
  function overview() {
    const w = Math.min(224, view.width * 0.2),
      h = (w * height) / width
    const right = camera.x + view.width / camera.zoom < width - 1
    return { x: right ? view.width - w - 10 : 10, y: 10, w, h }
  }
  const inOverview = (a: number, b: number) => {
    const { x, y, w, h } = overview()
    return !wholeMap() && a >= x && b >= y && a < x + w && b < y + h
  }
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
  // A village square is two cottages in the open. A city square is paved and
  // full of buildings, so a town's size shows from any distance.
  function village() {
    house(4, 11)
    house(21, 22)
  }
  function city() {
    rect(0, 0, size, size, '#ebe5d6')
    rect(0, 19, size, 3, '#8b8a86')
    rect(19, 0, 3, size, '#8b8a86')
    const walls = ['#8f2f22', '#3f4f63', '#b5652e']
    const lots = [
      [1, 4, 8, 14], [10, 1, 8, 17], [23, 2, 8, 16], [32, 6, 7, 12],
      [1, 25, 8, 14], [10, 28, 8, 11], [23, 24, 8, 15], [32, 27, 7, 12],
    ]
    lots.forEach(([a, b, w, h], i) => {
      const wall = walls[i % 3]
      rect(a, b, w, h, wall)
      rect(a, b, w, 2, '#33302b')
      for (let y = b + 4; y < b + h - 2; y += 4)
        for (let x = a + 1; x < a + w - 1; x += 3)
          rect(x, y, 2, 2, '#ffe9ae')
    })
  }
  // Cache the illustrated board until a town grows or industry changes.
  let painted: Board | undefined
  // Draws the squares from `left` and `top`, `wide` across and `tall` down.
  // A strip of sand where open water meets the land.
  function shore(p: number) {
    const [a, b] = [x(p), y(p)]
    const dry = (i: number, j: number) =>
      a + i >= 0 &&
      b + j >= 0 &&
      a + i < cols &&
      b + j < rows &&
      !sim.sea(cell(a + i, b + j))
    // Shelves of shallow water with broken surf along the sand.
    const start = 9 + (p % 11)
    for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      if (!dry(i, j)) continue
      for (const [depth, color] of [[9, '#56abae'], [6, '#9ad4bd'], [4, '#efd38c']] as const) {
        if (i) rect(i < 0 ? 0 : size - depth, 0, depth, size, color)
        else rect(0, j < 0 ? 0 : size - depth, size, depth, color)
      }
      if (i) rect(i < 0 ? 6 : size - 7, start, 1, 10, '#dcf2d0')
      else rect(start, j < 0 ? 6 : size - 7, 10, 1, '#dcf2d0')
    }
  }
  // A river square of a region runs to the middle of each water square beside it.
  function stream(p: number) {
    const [a, b] = [x(p), y(p)]
    const arms = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ].filter(
      ([i, j]) =>
        a + i >= 0 &&
        b + j >= 0 &&
        a + i < cols &&
        b + j < rows &&
        water(cell(a + i, b + j)),
    )
    for (const [wide, color] of [
      [32, '#efd38c'],
      [28, '#82ccca'],
      [22, '#428da9'],
    ] as const) {
      const half = wide / 2
      rect(px(p) - half, py(p) - half, wide, wide, color)
      for (const [i, j] of arms)
        rect(
          px(p) + Math.min(0, i * 20) - (i ? 0 : half),
          py(p) + Math.min(0, j * 20) - (j ? 0 : half),
          i ? 20 : wide,
          j ? 20 : wide,
          color,
        )
    }
  }
  function terrain(
    tiles: Board,
    left = 0,
    top = 0,
    wide = cols,
    tall = rows,
  ) {
    let seed = 1
    const rand = (n: number) =>
      Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n)
    const squares = Array.from(
      { length: wide * tall },
      (_, i) => cell(left + (i % wide), top + Math.floor(i / wide)),
    )
    for (const p of squares) {
      const { ground, level, block, site } = tiles[p]
      // Each square scatters its details the same way in every drawing.
      seed = ((scenario.seed + p * 7919) % 2147483646) + 1
      rand(1)
      ctx.save()
      ctx.translate(x(p) * size, y(p) * size)
      const colors = {
        River: '#b6c77b',
        'Open water': '#428da9',
        Mountain: '#aca36c',
        Hill: '#9eaf60',
        Cropland: '#bc9246',
        Woodland: '#8fa95f',
        Meadow: ['#bdcb81', '#b6c77b', '#c2cc85'][rand(3)],
        Plain: '#c7bf80',
      }
      rect(0, 0, size, size, colors[ground])
      if (ground === 'Open water') {
        for (let j = 0; j < 2; j++)
          rect(rand(30), rand(38), 6, 1, '#82ccca66')
        shore(p)
        ctx.restore()
        continue
      }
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
      if (block === 'village') village()
      if (block === 'city') city()
      if (site) {
        // Packed earth beneath the building. The sprite is drawn over the grid.
        rect(5, 26, 31, 8, '#988356')
        rect(3, 25, 31, 6, '#e4c68c')
        rect(7, 31, 4, 1, '#70543a')
        rect(25, 32, 7, 1, '#70543a')
      }
      ctx.restore()
    }
    if (scenario.terrain) {
      for (const p of squares) if (water(p) && !sim.sea(p)) stream(p)
      return
    }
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
  // A small map is drawn once in full. A region would need far too much memory,
  // so this is only its small sheet, and pieces are drawn when they are needed.
  const region = !!scenario.terrain
  land.width = region ? cols * sheetSize : width
  land.height = region ? rows * sheetSize : height
  const paper = land.getContext('2d')!
  const drawn = new Map<number, { sheet: HTMLCanvasElement; tiles: Board }>()
  // Whether a piece still shows what is on the land.
  const current = (before: Board, tiles: Board, squares: number[]) =>
    before === tiles ||
    squares.every(
      (p) =>
        before[p].ground === tiles[p].ground &&
        before[p].block === tiles[p].block &&
        before[p].site === tiles[p].site,
    )
  function sketch(tiles: Board) {
    const colors = {
      'Open water': '#428da9',
      River: '#5aa9c0',
      Mountain: '#8d8160',
      Hill: '#a3a764',
      Cropland: '#cfab55',
      Woodland: '#7f9f58',
      Meadow: '#b6c77b',
      Plain: '#c7bf80',
    }
    ctx.setTransform(sheetSize, 0, 0, sheetSize, 0, 0)
    tiles.forEach(({ ground, block }, p) => {
      rect(x(p), y(p), 1, 1, colors[ground])
      if (block === 'village') rect(x(p) + 0.25, y(p) + 0.25, 0.5, 0.5, '#b5502c')
      if (block === 'city') {
        rect(x(p), y(p), 1, 1, '#ebe5d6')
        rect(x(p) + 0.125, y(p) + 0.125, 0.75, 0.75, '#8f2f22')
      }
      if (ground !== 'Mountain') return
      rect(x(p) + 0.25, y(p) + 0.35, 0.5, 0.5, '#6b6048')
      rect(x(p) + 0.375, y(p) + 0.2, 0.25, 0.3, '#e4dbc0')
    })
    ctx.setTransform(1, 0, 0, 1, 0, 0)
  }
  function layLand(tiles: Board) {
    if (!region || camera.zoom < sheetZoom)
      return ctx.drawImage(land, 0, 0, width, height)
    const last = (at: number, shown: number, all: number) =>
      Math.min(Math.ceil(all / piece), Math.ceil((at + shown) / size / piece))
    const right = last(camera.x, view.width / camera.zoom, cols)
    const bottom = last(camera.y, view.height / camera.zoom, rows)
    const screen = ctx
    for (let j = Math.floor(camera.y / size / piece); j < bottom; j++)
      for (let i = Math.floor(camera.x / size / piece); i < right; i++) {
        const id = j * cols + i
        const [left, top] = [i * piece, j * piece]
        const wide = Math.min(piece, cols - left)
        const tall = Math.min(piece, rows - top)
        let known = drawn.get(id)
        const squares = () =>
          Array.from({ length: wide * tall }, (_, n) =>
            cell(left + (n % wide), top + Math.floor(n / wide)),
          )
        if (known && current(known.tiles, tiles, squares())) known.tiles = tiles
        else {
          const sheet = known?.sheet ?? document.createElement('canvas')
          sheet.width = wide * size
          sheet.height = tall * size
          ctx = sheet.getContext('2d')!
          ctx.translate(-left * size, -top * size)
          terrain(tiles, left, top, wide, tall)
          ctx = screen
          known = { sheet, tiles }
        }
        // The pieces used last are kept.
        drawn.delete(id)
        drawn.set(id, known)
        ctx.drawImage(known.sheet, left * size, top * size)
      }
    for (const id of drawn.keys()) {
      if (drawn.size <= pieces) break
      drawn.delete(id)
    }
  }
  // Hit areas use the same logical coordinates and draw order as the canvas.
  const hits: {
    x: number
    y: number
    w: number
    h: number
    target: MapTarget
    // What shows, where the area to tap is larger.
    drawn?: { x: number; y: number; w: number; h: number }
  }[] = []
  const hit = (x: number, y: number, w: number, h: number, target: MapTarget) =>
    hits.push({ x, y, w, h, target })
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const marks = createMarks(sim, state)
  const earnings = new WeakMap<
    State['trains'][number],
    { total: number; time: number; amount: number; x: number; y: number }
  >()
  // Where the pointer was last while it lays track.
  let dragged: { x: number; y: number } | null = null
  // A press that may turn into moving the map, and where it last was.
  let press: {
    x: number
    y: number
    moved: boolean
    // On the overview.
    small: boolean
    // The square where a drag would lay track.
    lay: number | null
    // How far down the window a finger is.
    finger: number | null
  } | null = null
  // The distance between two fingers.
  let pinch = 0
  const lookFrom = (a: number, b: number) => {
    const { x, y, w, h } = overview()
    camera.x = ((a - x) / w) * width - view.width / camera.zoom / 2
    camera.y = ((b - y) / h) * height - view.height / camera.zoom / 2
    clampCamera()
  }
  function select({ x: a, y: b }: { x: number; y: number }) {
    const tile = { p: cell(Math.floor(a / size), Math.floor(b / size)) }
    const here = hits
      .filter((h) => a >= h.x && b >= h.y && a < h.x + h.w && b < h.y + h.h)
      .map(({ target }) => target)
      .reverse()
    const trains = [...new Set(here.flatMap(({ train }) => train ?? []))]
    if (plan().inspecting && here.length) choose({ ...here[0], trains })
    else choose(trains.length ? { ...tile, train: trains[0], trains } : tile)
  }
  // Whether a drag from this square lays track. It goes on from the end of the
  // line, or starts one at a town or on the player's track. With the whole map
  // in view there is nowhere to move to, so a line can start anywhere, but not
  // under a finger, which may be scrolling the page.
  function lays(p: number, touch: boolean) {
    const { laying, doubling, points } = plan()
    if (!laying && !doubling) return false
    if (points.length) return points.at(-1) === p
    if (doubling) return state.track.some(([a, b]) => a === p || b === p)
    return (
      (wholeMap() && !region && !touch) ||
      near(p) >= 0 ||
      state.track.some(([a, b]) => a === p || b === p)
    )
  }
  const finger = ({ event }: Phaser.Input.Pointer) =>
    'touches' in event ? (event.touches[0]?.clientY ?? null) : null
  function create(this: Phaser.Scene) {
    // It may have been resized while the game started.
    this.scale.setGameSize(view.width, view.height)
    texture = this.textures.createCanvas('valley', view.width, view.height)!
    this.input.addPointer(1)
    // A turn of the wheel belongs to the part of the page it began over, even if
    // the page slides or the pointer strays before it ends. So the map does not
    // zoom in the middle of scrolling something else.
    let turn: { at: number; over: 'map' | 'panel' | 'page' } | null = null
    const settle = (event: WheelEvent) => {
      const { target } = event
      const over =
        target === this.game.canvas
          ? 'map'
          : target instanceof Element && target.closest('aside')
            ? 'panel'
            : 'page'
      const same = turn && event.timeStamp - turn.at < 250
      turn = { at: event.timeStamp, over: same ? turn!.over : over }
    }
    addEventListener('wheel', settle, { capture: true, passive: true })
    this.game.events.once('destroy', () =>
      removeEventListener('wheel', settle, { capture: true }),
    )
    this.game.canvas.addEventListener(
      'wheel',
      (event) => {
        // The page goes on scrolling under the pointer. Over the map the wheel
        // never starts to scroll it.
        if (turn?.over === 'page' && !event.ctrlKey) return
        event.preventDefault()
        if (turn?.over === 'panel' && !event.ctrlKey) return
        const box = this.game.canvas.getBoundingClientRect()
        const lines = event.deltaMode === 1 ? 20 : 1
        zoomTo(
          camera.zoom * Math.exp(-event.deltaY * lines * 0.002),
          ((event.clientX - box.left) / box.width) * view.width,
          ((event.clientY - box.top) / box.height) * view.height,
        )
      },
      { passive: false },
    )
    ctx = texture.getContext()
    this.add.image(0, 0, 'valley').setOrigin(0)
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      const { pointer1, pointer2 } = this.input
      if (pointer1.isDown && pointer2.isDown) {
        const apart = Math.hypot(
          pointer1.x - pointer2.x,
          pointer1.y - pointer2.y,
        )
        if (pinch)
          zoomTo(
            (camera.zoom * apart) / pinch,
            (pointer1.x + pointer2.x) / 2,
            (pointer1.y + pointer2.y) / 2,
          )
        pinch = apart
        press = dragged = null
        return
      }
      pinch = 0
      if (!p.isDown) press = dragged = null
      if (press) {
        const [a, b] = [p.x - press.x, p.y - press.y]
        if (press.small) return lookFrom(p.x, p.y)
        // A shaky click is still a click.
        if (!press.moved && Math.hypot(a, b) < 8 * narrow) return
        if (press.lay !== null) {
          // Only now, since a second finger would have meant zooming.
          const start = inMap(press.x, press.y)
          const tile = press.lay
          press = null
          choose({ p: tile })
          if (plan().points.at(-1) !== tile) return
          dragged = start
        }
      }
      if (press) {
        const [a, b] = [p.x - press.x, p.y - press.y]
        // The whole map cannot move, so a finger scrolls the page instead.
        const now = finger(p)
        if (wholeMap() && now !== null && press.finger !== null)
          window.scrollBy(0, press.finger - now)
        press = { ...press, x: p.x, y: p.y, moved: true, finger: now }
        camera.x -= a / camera.zoom
        camera.y -= b / camera.zoom
        clampCamera()
        return
      }
      if (p.x < 0 || p.x >= view.width || p.y < 0 || p.y >= view.height) return
      if (inOverview(p.x, p.y) && !dragged) return
      const at = inMap(p.x, p.y)
      if (!onMap(at)) return
      point(cell(Math.floor(at.x / size), Math.floor(at.y / size)))
      if (!dragged) return
      // Visit every square on the way, since a quick drag can skip some.
      const steps = Math.ceil(
        Math.hypot(at.x - dragged.x, at.y - dragged.y) / (size / 4),
      )
      for (let i = 1; i <= steps; i++)
        drag(
          cell(
            Math.floor((dragged.x + ((at.x - dragged.x) * i) / steps) / size),
            Math.floor((dragged.y + ((at.y - dragged.y) * i) / steps) / size),
          ),
        )
      dragged = at
    })
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.x < 0 || p.x >= view.width || p.y < 0 || p.y >= view.height) return
      if (this.input.pointer1.isDown && this.input.pointer2.isDown) return
      dragged = null
      const small = inOverview(p.x, p.y)
      let lay = null
      if (small) lookFrom(p.x, p.y)
      else {
        const at = inMap(p.x, p.y)
        const tile = cell(Math.floor(at.x / size), Math.floor(at.y / size))
        if (onMap(at)) {
          point(tile)
          if (lays(tile, p.wasTouch)) lay = tile
        }
      }
      press = { x: p.x, y: p.y, moved: small, small, lay, finger: finger(p) }
    })
    // Choosing waits for the release, since a drag moves the map.
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      const clicked = press && !press.moved
      press = dragged = null
      if (!clicked || !onMap(inMap(p.x, p.y))) return
      // From far away a square is too small to choose for building, so the
      // first click comes closer.
      if (
        (plan().building || plan().doubling || plan().removing) &&
        (narrow > 1
          ? camera.zoom < farAway * narrow
          : region && camera.zoom < sheetZoom)
      )
        zoomTo(closeUp(), p.x, p.y)
      else select(inMap(p.x, p.y))
    })
  }
  function rail(
    [a, b]: Edge,
    preview: boolean,
    double = false,
    ties = '#593b28',
    deck = '#805236',
    // How much of the segment to draw, from its first end.
    part = 1,
  ) {
    if (!seen(px(a), py(a))) return
    const dx = px(b) - px(a),
      dy = py(b) - py(a),
      len = Math.hypot(dx, dy) * part
    ctx.save()
    ctx.translate(px(a), py(a))
    ctx.rotate(Math.atan2(dy, dx))
    if (!preview && camera.zoom < farAway) {
      // Thicker on a region, to stay visible from furthest away.
      const wide = (double ? 9 : 5) * (region ? Math.max(1, 0.3 / camera.zoom) : 1)
      rect(0, -wide - 2, len, 2 * wide + 4, isBridge(a, b) ? deck : ties)
      rect(0, -wide + 2, len, 2 * wide - 4, '#fdf4ce')
      if (double) rect(0, -2, len, 4, ties)
    } else if (preview) {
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
  // A ferry leaves a dashed white wake. Rails run down to the shore, which lies
  // halfway between a square of land and one of water.
  function ferry([a, b]: Edge) {
    if (!seen(px(a), py(a))) return
    const shore = [sim.sea(a), sim.sea(b)]
    if (!shore[0]) rail([a, b], false, false, undefined, undefined, 0.5)
    if (!shore[1]) rail([b, a], false, false, undefined, undefined, 0.5)
    const at = (part: number): [number, number] => [
      px(a) + (px(b) - px(a)) * part,
      py(a) + (py(b) - py(a)) * part,
    ]
    const wide = camera.zoom < farAway ? 3 / camera.zoom : 4
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(...at(shore[0] ? 0 : 0.5))
    ctx.lineTo(...at(shore[1] ? 1 : 0.5))
    ctx.setLineDash([size / 4, size / 5])
    ctx.lineWidth = wide
    ctx.strokeStyle = '#eaf6f7'
    ctx.stroke()
    ctx.restore()
  }
  // Who is about this month, and how much of it has gone.
  function visiting() {
    const { epoch, secondsPerMonth } = state.calendar
    const { year, month } = date(state.calendar, state.time)
    return {
      who: visitor(sim.scenario.id, year, month),
      part: ((state.time - epoch) % secondsPerMonth) / secondsPerMonth,
    }
  }
  // A pale train that runs a real one's way, the wrong way around.
  function haunt() {
    const { who, part } = visiting()
    const way = state.trains.find((t) => t.path.length > 3)?.path
    if (who !== 'ghost' || !way) return
    const ends = [...way].reverse()
    ctx.save()
    ctx.globalAlpha = 0.65 * Math.sin(part * Math.PI)
    for (let i = 4; i >= 0; i--) {
      const at = part * (ends.length - 1) - i * 0.45
      if (at < 0) continue
      const n = Math.min(Math.floor(at), ends.length - 2)
      const [a, b] = [ends[n], ends[n + 1]]
      const x = px(a) + (px(b) - px(a)) * (at - n)
      const y = py(a) + (py(b) - py(a)) * (at - n)
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(Math.atan2(py(b) - py(a), px(b) - px(a)))
      rect(-8, -5, 16, 10, '#e4f4f2')
      rect(-5, -2, 10, 4, i ? '#9fc6c4' : '#fffbe0')
      ctx.restore()
    }
    ctx.restore()
  }
  // Things that pass over the whole map, at any distance.
  function sky() {
    const { who, part } = visiting()
    if (!who || who === 'ghost') return
    ctx.save()
    const from = -80 + part * (view.width + 160)
    if (who === 'sleigh') {
      ctx.translate(from, view.height * (0.32 - 0.14 * Math.sin(part * Math.PI)))
      for (const x of [22, 40, 58]) {
        rect(x, 0, 11, 5, '#5b3a26')
        rect(x + 9, -5, 5, 6, '#5b3a26')
        rect(x + 1, 5, 2, 5, '#5b3a26')
        rect(x + 8, 5, 2, 5, '#5b3a26')
      }
      rect(71, -3, 3, 3, '#ff4b33')
      rect(4, 3, 60, 1, '#f3e6b8')
      rect(-16, -2, 22, 9, '#a3150d')
      rect(-20, 9, 28, 2, '#ffe087')
      rect(-6, -10, 7, 8, '#c92a1d')
      rect(-6, -13, 7, 3, '#ffffff')
      rect(-16, -9, 9, 8, '#7a5a34')
    } else if (who === 'saucer') {
      ctx.translate(
        view.width - from,
        view.height * 0.4 + 26 * Math.sin(part * 40),
      )
      rect(-8, -12, 16, 7, '#bfe6ea')
      rect(-24, -5, 48, 7, '#9aa5a8')
      rect(-14, 2, 28, 4, '#6f7b7e')
      for (const [i, x] of [-18, -6, 6, 16].entries())
        rect(
          x,
          -3,
          4,
          3,
          (Math.floor(part * 60) + i) % 2 ? '#ffe087' : '#5ed08a',
        )
    } else {
      ctx.translate(from, view.height * 0.3 + 10 * Math.sin(part * 12))
      for (const [i, w] of [16, 26, 32, 32, 26, 16].entries())
        rect(-w / 2, -40 + i * 7, w, 7, i % 2 ? '#fff4cf' : '#b8442f')
      rect(-7, 2, 1, 9, '#392f21')
      rect(6, 2, 1, 9, '#392f21')
      rect(-7, 11, 14, 8, '#7a5a34')
    }
    ctx.restore()
  }
  // The serpent keeps to open water two squares from a ferry, and stays away
  // where there is none.
  function surface(x: number, y: number) {
    const open = (c: number, d: number) =>
      [c - 1, c, c + 1].every(
        (n) => n >= 0 && n < cols && d >= 0 && d < rows && sim.sea(cell(n, d)),
      )
    const [c, d] = [Math.round(x), Math.round(y)]
    const spot = [
      [c + 2, d],
      [c - 2, d],
      [c, d + 2],
      [c, d - 2],
    ].find(([a, b]) => open(a, b))
    if (!spot) return
    ctx.save()
    ctx.translate(spot[0] * size + 20, spot[1] * size + 32)
    for (const [x, w, h] of [
      [-44, 14, 9],
      [-22, 18, 16],
      [2, 14, 11],
    ]) {
      rect(x, -h, w, h, '#1f5a45')
      rect(x + 3, -h, w - 6, 3, '#79b58a')
      rect(x - 3, 0, w + 6, 2, '#d8eef0')
    }
    rect(24, -28, 8, 28, '#1f5a45')
    rect(24, -34, 20, 10, '#1f5a45')
    rect(36, -32, 3, 3, '#ffe087')
    rect(21, 0, 14, 2, '#d8eef0')
    ctx.restore()
  }
  // How many trains run over each piece of track, and where they are stuck. A
  // large railway takes a while to look through, so it is done twice a second.
  let flowing = { at: -Infinity, lines: [] as [Edge, string, number][] }
  const lineColors = {
    'No trains': '#6d6a5c',
    'Some trains': '#fdf4ce',
    'Many trains': '#ffb638',
    'Trains stuck': '#e02f1f',
  }
  const many = 6
  function measureFlow() {
    const name = (a: number, b: number) => Math.min(a, b) + ',' + Math.max(a, b)
    const trains = new Map<string, number>()
    for (const { path } of state.trains)
      for (let i = 1; i < path.length; i++) {
        const edge = name(path[i - 1], path[i])
        trains.set(edge, (trains.get(edge) ?? 0) + 1)
      }
    const stuck = new Set(
      jams(state).flatMap(({ block }) => block.edges.map(([a, b]) => name(a, b))),
    )
    return state.track.map(([a, b]): [Edge, string, number] => {
      const n = trains.get(name(a, b)) ?? 0
      const kind = stuck.has(name(a, b))
        ? 'Trains stuck'
        : n >= many
          ? 'Many trains'
          : n
            ? 'Some trains'
            : 'No trains'
      return [[a, b], lineColors[kind], n >= many || stuck.has(name(a, b)) ? 4 : 2.5]
    })
  }
  function flow() {
    const now = performance.now()
    if (now - flowing.at > 500) flowing = { at: now, lines: measureFlow() }
    const scale = Math.max(1, narrow / 2)
    for (const under of [true, false])
      for (const [[a, b], color, wide] of flowing.lines) {
        ctx.beginPath()
        ctx.moveTo(px(a), py(a))
        ctx.lineTo(px(b), py(b))
        ctx.strokeStyle = under ? '#2b2420' : color
        ctx.lineWidth = ((wide + (under ? 2 : 0)) * scale) / camera.zoom
        // Dashes tell stuck track from busy track without the color.
        const stuck = !under && color === lineColors['Trains stuck']
        ctx.lineCap = stuck ? 'butt' : 'round'
        ctx.setLineDash(
          stuck ? [6, 4].map((n) => (n * scale) / camera.zoom) : [],
        )
        ctx.stroke()
      }
    ctx.setLineDash([])
    ctx.lineCap = 'butt'
  }
  // What the colors mean, in the lower left corner of the view.
  function key() {
    const scale = Math.max(1, 0.65 * narrow)
    ctx.setTransform(scale, 0, 0, scale, 10, view.height - 10 - 88 * scale)
    rect(0, 0, 122, 88, '#203f36e6')
    ctx.font = 'bold 13px Arial'
    ctx.textAlign = 'left'
    Object.entries(lineColors).forEach(([text, color], i) => {
      if (text === 'Trains stuck')
        for (const x of [8, 15, 22]) rect(x, 13 + 20 * i, 5, 5, color)
      else rect(8, 13 + 20 * i, 20, 5, color)
      ctx.fillStyle = '#fff6db'
      ctx.fillText(text, 36, 20 + 20 * i)
    })
  }
  // A segment of a tunnel. The one at a mouth runs in the open to the portal,
  // and the rest is a dashed line over the hill.
  function bore([a, b]: Edge, preview = false) {
    if (!seen(px(a), py(a))) return
    if (inTunnel(state, a) && !inTunnel(state, b)) [a, b] = [b, a]
    const open = !preview && !inTunnel(state, a)
    if (open) rail([a, b], false, false, undefined, undefined, 0.5)
    const len = Math.hypot(px(b) - px(a), py(b) - py(a))
    const from = open ? len / 2 : 0
    ctx.save()
    ctx.translate(px(a), py(a))
    ctx.rotate(Math.atan2(py(b) - py(a), px(b) - px(a)))
    ctx.beginPath()
    ctx.moveTo(from, 0)
    ctx.lineTo(len, 0)
    ctx.setLineDash([6, 6])
    ctx.strokeStyle = '#2b2420'
    ctx.lineWidth = camera.zoom < farAway ? 8 : 4
    ctx.stroke()
    if (open) {
      rect(from - 4, -13, 12, 26, '#8b8478')
      rect(from - 2, -8, 10, 16, '#1b1714')
    }
    ctx.restore()
  }
  const row = 11
  // What waits at a station, in carloads. Only one cargo if one is given.
  function pilesAt(i: number, area: Catchment, only: Cargo | null) {
    const { goods: freight, mail, riders } = waiting(state, i, area)
    return [
      ...(only ? [] : [{ cargo: null, amount: (riders ?? 0) / seats }]),
      { cargo: 'Mail' as const, amount: mail ?? 0 },
      ...freight.map(({ cargo, loads }) => ({ cargo, amount: loads })),
    ]
      .filter(({ cargo, amount }) => amount && (!only || cargo === only))
      .map(({ cargo, amount }) => ({
        amount,
        color: cargo ? goods[cargo].color : '#243f5a',
      }))
  }
  // Whether a spot between two squares is past a tunnel's portal.
  function underground(from: number, to: number, a: number, b: number) {
    if (!isTunnel(state, from, to)) return false
    const mouth = [from, to].find((p) => !inTunnel(state, p))
    return (
      mouth === undefined ||
      Math.hypot(a - px(mouth), b - py(mouth)) > (distance(from, to) * size) / 2
    )
  }
  function update() {
    const {
      grid,
      loads: everyLoad,
      resources,
      tiles,
      square,
      points,
      edges,
      tunnels,
      steep,
      building,
      removing,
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
      if (region) sketch(tiles)
      else terrain(tiles)
      ctx = texture.getContext()
      painted = tiles
    }
    const shrink = game.scale.displayScale.x
    narrow = shrink > shrunk ? shrink : 1
    const { zoom } = camera
    const far = zoom < farAway * narrow
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.fillStyle = '#203f36'
    ctx.fillRect(0, 0, view.width, view.height)
    ctx.setTransform(zoom, 0, 0, zoom, -camera.x * zoom, -camera.y * zoom)
    ctx.imageSmoothingEnabled = zoom < 1
    layLand(tiles)
    // The scenery fades so that the marks stand out.
    if (resources) rect(0, 0, width, height, '#e8e0c499')
    // Names and amounts keep their size on screen when the map shrinks.
    const letters = Math.max(1, Math.max(1, 0.7 * narrow) / zoom)
    // The small print under a name grows a little more than the name.
    const print = narrow > 1 ? Math.max(1, (0.92 * narrow) / (letters * zoom)) : 1
    hits.length = 0
    const shown: number[] = []
    if (building) {
      const [left, top] = [camera.x, camera.y].map((at) =>
        Math.max(0, Math.floor(at / size)),
      )
      const right = Math.min(cols, (camera.x + view.width / zoom) / size)
      const bottom = Math.min(rows, (camera.y + view.height / zoom) / size)
      for (let j = top; j < bottom; j++)
        for (let i = left; i < right; i++) shown.push(cell(i, j))
    }
    if (building) {
      for (const p of shown) {
        // As in the original's survey, each number is the height of its tile.
        // Low ground on a region is close to level, so it goes without.
        if (level(p) > (region ? 2 : 0) && !far) {
          ctx.font = 'bold 13px Georgia'
          ctx.textAlign = 'center'
          rect(px(p) - 7, py(p) - 8, 14, 16, '#fff4cfdb')
          ctx.fillStyle = '#28382d'
          ctx.fillText(String(level(p)), px(p), py(p) + 5)
        }
      }
    }
    if (grid && !(region && zoom < sheetZoom)) {
      for (let a = size; a < width; a += size)
        rect(a, 0, 1, height, '#1e352f55')
      for (let b = size; b < height; b += size)
        rect(0, b, width, 1, '#1e352f55')
    }
    // Where a chosen freight is made or taken, so that each industry in the
    // country gets its own ring. Towns and stations get theirs as names are drawn.
    const traced = cargo
      ? new Map(wares(sim, state, cargo).map((spot) => [spot.p, spot]))
      : null
    const siteRings: { a: number; b: number; made: boolean }[] = []
    for (const { p, kind } of state.sites) {
      if (!seen(px(p), py(p)) || (region && zoom < sheetZoom && !cargo))
        continue
      const industry = industryType(kind)
      // The first industry of a town stands among its buildings, where the
      // town's marker hides it. Its square goes beside the marker, without a
      // name. The marker of a place in the country is an industry's already.
      if (centers.has(p)) {
        const at = beside(p)
        if (!at) continue
        if (far || resources) {
          rect(at.a - 9, at.b - 9, 18, 18, '#28382d')
          rect(at.a - 6, at.b - 5, 12, 11, industryColor(industry))
        } else {
          drawIndustry(ctx, industry, at.a, at.b, reduced.matches ? null : state.time)
        }
        hit(at.a - 11, at.b - 11, 22, 22, { p, cargo: makesOf(industry)[0] })
        continue
      }
      const a = px(p),
        b = py(p)
      const tracedHere = traced?.get(p)
      if (tracedHere)
        siteRings.push({ a, b, made: !!tracedHere.makes.length })
      // Pale under a mark, since a dark edge would look like the frame of what
      // is bought.
      if (resources) rect(a - 12, b - 12, 24, 24, '#f4ead0')
      else if (far) {
        rect(a - 12, b - 12, 24, 24, '#28382d')
        rect(a - 9, b - 9, 18, 18, industryColor(industry))
      } else drawIndustry(ctx, industry, a, b, reduced.matches ? null : state.time)
      ctx.font = 'bold 15px Georgia'
      ctx.textAlign = 'center'
      const name = called(industry.name, sim.year(state))
      const labelWidth = ctx.measureText(name).width + 10
      hit(a - 14, b - 14, 28, 28, { p, cargo: makesOf(industry)[0] })
      // The marks say what it trades, and need the room.
      if (far || resources) continue
      rect(a - labelWidth / 2, b - 36, labelWidth, 20, '#28382d')
      hit(a - labelWidth / 2, b - 36, labelWidth, 20, {
        p,
        cargo: makesOf(industry)[0],
      })
      ctx.fillStyle = '#fff4cf'
      ctx.fillText(name, a, b - 21)
    }
    state.rivals.forEach(({ routes }, i) => {
      for (const { edges } of routes)
        for (const edge of edges) rail(edge, false, false, rivalColors[i])
    })
    // From far away a line shows how much it carries instead of its trains.
    const distant = region && zoom < sheetZoom * Math.max(1, narrow / 2)
    if (distant) flow()
    for (const [a, b, , double, bridge] of distant ? [] : state.track) {
      if (bridge === 'tunnel') {
        bore([a, b])
        continue
      }
      if (bridge === 'ferry') {
        ferry([a, b])
        continue
      }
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
    for (const p of distant ? [] : state.towers) {
      rect(px(p) - 7, py(p) - 9, 14, 18, '#28382d')
      rect(px(p) - 5, py(p) - 7, 10, 9, '#fef6d9')
      rect(px(p) - 9, py(p) - 11, 18, 4, '#ad391d')
    }
    if (removing) {
      ctx.beginPath()
      for (const [a, b] of edges) {
        ctx.moveTo(px(a), py(a))
        ctx.lineTo(px(b), py(b))
      }
      ctx.strokeStyle = '#e0241a'
      ctx.lineWidth = Math.max(12, 6 / zoom)
      ctx.stroke()
    } else for (const edge of edges) rail(edge, true)
    for (const squares of tunnels)
      for (let i = 1; i < squares.length; i++)
        bore([squares[i - 1], squares[i]], true)
    const areas = areasOf(state)
    const network = networks(state)
    // From a distance the names of a region's cities would cover each other. Those
    // with a railway come first, then the largest.
    const all = places(state).map((place, i) => ({ ...place, i }))
    const weight = (i: number) =>
      (state.stations[i] >= 0 && !all[i].rural ? 100 : 0) +
      (state.people[i] ?? 0)
    const ranked = region
      ? [...all].sort((a, b) => weight(b.i) - weight(a.i))
      : all
    const names: { left: number; top: number; w: number; h: number }[] = []
    // The markers first, so that none covers a name.
    const marked = ranked.flatMap((place) => {
      const { x, y, p: center, rural, hidden, absent, i } = place
      if (absent || !seen(x, y, 200)) return []
      const p = state.stations[i],
        built = p >= 0
      const rival = state.rivals.findIndex(({ stations }) => stations[i] >= 0)
      const q = built ? p : (state.rivals[rival]?.stations[i] ?? -1)
      const a = q >= 0 ? px(q) : x,
        b = q >= 0 ? py(q) : y
      const target = { p: built ? p : center, town: i }
      const spot = Math.max(
        15,
        region ? 9 * letters : 0,
        narrow > 1 ? (12 * narrow) / zoom : 0,
      )
      hit(a - spot, b - spot, 2 * spot, 2 * spot, target)
      // The marker stays visible from a distance.
      const grow = region
        ? Math.max(1, (rural || hidden ? 0.2 : 0.4) * letters)
        : 1
      const half = 12 * grow
      hits.at(-1)!.drawn = { x: a - half, y: b - half, w: 2 * half, h: 2 * half }
      ctx.save()
      ctx.translate(a * (1 - grow), b * (1 - grow))
      ctx.scale(grow, grow)
      const site = rural && q < 0 && !far && !resources && tiles[center]?.site
      if (site) drawIndustry(ctx, site, a, b, null)
      else {
        rect(a - 10, b - 10, 20, 20, '#243c34')
        const paint = q >= 0 ? '#fef6d9' : rural ? goods[industry[i].outputs[0]].color : '#e7b74f'
        rect(a - 7, b - 7, 14, 14, paint)
      }
      if (q >= 0) {
        rect(a - 12, b - 12, 24, 6, built ? '#ad391d' : rivalColors[rival])
        rect(a - 3, b, 6, 7, '#623d25')
      }
      ctx.restore()
      // Stations in open country are too many to name from far away.
      return region && far && rural ? [] : [{ ...place, a, b, built, rival, target }]
    })
    marked.forEach((place) => {
      const { name, x, y, rural, hidden, i, a, b, built, rival, target } = place
      ctx.save()
      ctx.scale(letters, letters)
      const tag: typeof hit = (x, y, w, h, target) =>
        hit(x * letters, y * letters, w * letters, h * letters, target)
      ctx.font = rural ? 'bold 14px Georgia' : 'bold 18px Georgia'
      ctx.textAlign = 'center'
      const w = ctx.measureText(name).width + 22
      // As in the original, P marks the pickup and D the destination.
      const { priority } = state
      const letter = priority?.stocked[i] ? 'P' : priority?.to === i ? 'D' : ''
      // Keep the label and its badges on the map.
      const left = w / 2 + (state.wars[i] ? 32 : 4)
      const right = width / letters - w / 2 - (letter ? 32 : 4)
      const mid = Math.max(left, Math.min(right, x / letters))
      const { outputs, buys } = areas[i]
      // Only the freight the player asked for. The rest is in the list of
      // stations and in Markets.
      const made = !!cargo && outputs.includes(cargo)
      const wanted = !!cargo && buys.includes(cargo)
      // A row for each cargo that waits at a station, with a box for each
      // carload, four at most, as in the original.
      const piles = built && (everyLoad || cargo) ? pilesAt(i, areas[i], everyLoad ? null : cargo) : []
      const wide = 13 * Math.max(1, ...piles.map(({ amount }) => Math.min(4, Math.ceil(amount)))) + 5
      const lines =
        far || hidden
          ? []
          : [
              made && !built && { text: called('Makes ' + cargo, sim.year(state)), color: '#ffdc65' },
              wanted && { text: called('Buys ' + cargo, sim.year(state)), color: '#b8f5ff' },
            ].filter((line) => !!line)
      if (made || wanted) {
        ctx.strokeStyle = made ? '#ffdc65' : '#b8f5ff'
        ctx.lineWidth = 5
        ctx.beginPath()
        ctx.arc(a / letters, b / letters, 17, 0, 2 * Math.PI)
        ctx.stroke()
      }
      const top = Math.min(
        (region || narrow > 1) && far ? y / letters + 9 : (y + (far ? 30 : 62)) / letters,
        height / letters - 28 - 16 * print * lines.length - row * piles.length,
      )
      if ((region || narrow > 1) && far) {
        const boxes = [
          { left: mid - w / 2, top, w, h: 26 },
          ...(piles.length
            ? [{ left: mid - wide / 2, top: top + 26, w: wide, h: row * piles.length }]
            : []),
        ]
        const covers = names.some((other) =>
          boxes.some(
            (box) =>
              other.left < box.left + box.w &&
              box.left < other.left + other.w &&
              box.top < other.top + other.h &&
              other.top < box.top + box.h,
          ),
        )
        if (covers) return ctx.restore()
        names.push(...boxes)
      }
      tag(mid - w / 2, top, w, 26, target)
      rect(
        mid - w / 2,
        top,
        w,
        26,
        built || hidden ? '#87341a' : (rivalColors[rival] ?? '#243c34'),
      )
      ctx.fillStyle = '#fff4cf'
      ctx.fillText(name, mid, top + 19)
      if (piles.length) {
        const left = mid - wide / 2
        const under = top + 26
        tag(left, under, wide, row * piles.length + 2, target)
        // The edge tells of double rates, or of half rates in a rate war.
        rect(
          left - 2,
          under,
          wide + 4,
          row * piles.length + 4,
          state.wars[i] ? '#a3150d' : sim.doubled(state, i) ? '#f0c04a' : '#28382d',
        )
        rect(left, under, wide, row * piles.length + 2, '#fffaf0')
        piles.forEach(({ color, amount }, k) => {
          for (let n = 0; n < Math.min(4, Math.ceil(amount)); n++) {
            const [a, b] = [left + 3 + 13 * n, under + 2 + row * k]
            rect(a, b, 12, 9, '#28382d')
            rect(a + 1, b + 1, 10, 7, '#fffaf0')
            rect(a + 1, b + 1, 10 * Math.min(1, amount - n), 7, color)
          }
        })
      }
      // What there is to ship, and what sells here.
      ctx.font = `bold ${12 * print}px Arial`
      lines.forEach(({ text, color }, k) => {
        const wide = ctx.measureText(text).width + 12
        const at = Math.max(
          wide / 2,
          Math.min(width / letters - wide / 2, mid),
        )
        const y = top + 26 + (piles.length ? row * piles.length + 4 : 0) + 16 * print * k
        tag(at - wide / 2, y, wide, 16 * print, { ...target, cargo: cargo! })
        rect(at - wide / 2, y, wide, 16 * print, color)
        ctx.fillStyle = '#28382d'
        ctx.fillText(text, at, y + 12 * print)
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
      ctx.restore()
    })
    // A lamp on each side of a signal: green if another train may enter.
    if (state.dispatcher && !distant) {
      const { around, free } = traffic(state)
      for (const p of sim.signalled(state))
        for (const block of seen(px(p), py(p)) ? around(p) : [])
          for (const [a, b] of block.edges) {
            if (a !== p && b !== p) continue
            const q = a === p ? b : a
            const far = Math.hypot(px(q) - px(p), py(q) - py(p))
            ctx.beginPath()
            const at = {
              x: px(p) + ((px(q) - px(p)) * 18) / far,
              y: py(p) + ((py(q) - py(p)) * 18) / far,
            }
            ctx.arc(at.x, at.y, 4, 0, Math.PI * 2)
            const order = orderAt(state, p, q)
            const stop = order !== 'proceed' && (!free(block) || !!order)
            ctx.fillStyle =
              order === 'proceed'
                ? '#f5c933'
                : stop
                  ? '#e0402a'
                  : '#4fc06a'
            ctx.fill()
            // A white ring marks a signal set by hand.
            ctx.strokeStyle = order ? '#ffffff' : '#1c2a24'
            ctx.lineWidth = order ? 3 : 1.5
            ctx.stroke()
            // A bar tells red from green without the color.
            if (stop) rect(at.x - 3, at.y - 1, 6, 2, '#ffffff')
          }
    }
    if (siting) {
      // The player's own track, where a station can stand, and those built.
      ctx.strokeStyle = '#fff6cf'
      ctx.lineWidth = 2
      for (const p of new Set(state.track.flatMap(([a, b]) => [a, b])))
        if (
          !water(p) &&
          (state.stations.includes(p) ||
            !state.stations.some((_, i) => inReach(state, i, p)))
        )
          ctx.strokeRect(x(p) * size + 5, y(p) * size + 5, size - 10, size - 10)
    }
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
    // The squares the next piece of track can go to.
    if (building && points.length) {
      const end = points.at(-1)!
      ctx.strokeStyle = '#fff6cf'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 4])
      for (const p of shown)
        if (!points.includes(p) && distance(end, p) < 1.5)
          ctx.strokeRect(x(p) * size + 4, y(p) * size + 4, size - 8, size - 8)
      ctx.setLineDash([])
    }
    for (const { from, to } of steep) {
      ctx.beginPath()
      ctx.moveTo(px(from), py(from))
      ctx.lineTo(px(to), py(to))
      ctx.strokeStyle = '#e0241a'
      ctx.lineWidth = Math.max(9, 5 / zoom)
      ctx.stroke()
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
    // A gold ring for each industry that makes the chosen freight, a blue one
    // for each that takes it.
    for (const { a, b, made } of siteRings) {
      ctx.beginPath()
      ctx.arc(a, b, 17 * letters, 0, 2 * Math.PI)
      ctx.strokeStyle = made ? '#ffdc65' : '#b8f5ff'
      ctx.lineWidth = 5 * letters
      ctx.stroke()
    }
    // A ring around each square a lesson speaks of.
    for (const p of plan().marks)
      for (const [color, thick] of [
        ['#28382d', 7],
        ['#ffd15c', 4],
      ] as const) {
        ctx.beginPath()
        ctx.arc(px(p), py(p), Math.max(26, 18 / zoom), 0, Math.PI * 2)
        ctx.strokeStyle = color
        ctx.lineWidth = Math.max(thick, thick / 2 / zoom)
        ctx.stroke()
      }
    // How steep, on the middle of each piece, while there is room to read it.
    if (!far)
      for (const { from, to, percent } of steep) {
        const [a, b] = [(px(from) + px(to)) / 2, (py(from) + py(to)) / 2]
        const label = percent.toFixed(1) + '%'
        ctx.font = 'bold 12px Arial'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        const width = ctx.measureText(label).width + 8
        ctx.fillStyle = '#a3150d'
        ctx.fillRect(a - width / 2, b - 8, width, 16)
        ctx.fillStyle = '#ffffff'
        ctx.fillText(label, a, b)
      }
    if (resources) {
      // Names, squares and boxes so far, the overview and the key.
      const corner = (a: number, b: number, w: number, h: number) => ({
        ...inMap(a, b),
        w: w / zoom,
        h: h / zoom,
      })
      const small = overview()
      const scale = Math.max(1, 0.65 * narrow)
      marks({
        ctx,
        zoom,
        camera,
        view,
        shrink,
        // A small map never crowds.
        far: region && far,
        cargo,
        taken: [
          ...hits.map((h) => (h.drawn ? { ...h.drawn, target: h.target } : h)),
          ...(wholeMap() ? [] : [corner(small.x, small.y, small.w, small.h)]),
          ...(distant && state.track.length
            ? [corner(10, view.height - 10 - 88 * scale, 122 * scale, 88 * scale)]
            : []),
        ],
      })
    }
    if (!distant && !reduced.matches) haunt()
    for (const train of state.trains) {
      // Most trains of a large railway are out of sight.
      if (!onScreen(train.path)) continue
      if (distant) {
        if (train.id !== selected) continue
        const { x: a, y: b } = position(state, train, state.time % 1, 0)
        ctx.beginPath()
        ctx.arc(a * size + 20, b * size + 20, 8 * letters, 0, 2 * Math.PI)
        ctx.strokeStyle = '#173b32'
        ctx.lineWidth = 6 * letters
        ctx.stroke()
        ctx.strokeStyle = '#ffe087'
        ctx.lineWidth = 3 * letters
        ctx.stroke()
        continue
      }
      if (
        serpent(train.id, train.trips) &&
        !solemn(sim.scenario.id, date(state.calendar, state.time).year)
      ) {
        const { x: a, y: b } = position(state, train, state.time % 1, 0)
        if (sim.sea(cell(Math.round(a), Math.round(b)))) surface(a, b)
      }
      // Each car follows the track around bends and rolls out of the depot.
      const place = (offset: number) => {
        const pos = position(state, train, state.time % 1, offset / size)
        if (!pos.visible) return false
        if (!offset && isBridge(pos.from, pos.to))
          crossing(train, pos.from, pos.to)
        const a = pos.x * size + 20,
          b = pos.y * size + 20
        if (underground(pos.from, pos.to, a, b)) return false
        // Easy to hit from farther away too.
        const r = Math.max(14, 12 / camera.zoom)
        hit(a - r, b - r, 2 * r, 2 * r, { p: train.last, train: train.id })
        ctx.save()
        ctx.translate(a, b)
        ctx.rotate(pos.angle)
        if (sim.sea(cell(Math.round(pos.x), Math.round(pos.y)))) {
          // The deck of the ferry it rides on.
          rect(-12, -13, 24, 26, '#5b3a26')
          rect(-12, -10, 24, 20, '#b98a56')
        }
        return true
      }
      for (let i = train.cars.length - 1; i >= 0; i--) {
        if (!place(18 + i * 19)) continue
        const { cargo, load } = train.cars[i]
        if (cargo === 'Passengers') {
          rect(
            -9,
            -6,
            18,
            12,
            rainbow(train.name)
              ? rainbowPaint[i % 6]
              : (profile(train.engine).coaches?.[0] ?? '#153856'),
          )
          // A trainset's coaches have a stripe of its color down each side.
          const stripe = profile(train.engine).coaches?.[2]
          if (stripe && !rainbow(train.name)) {
            rect(-9, -5, 18, 1, stripe)
            rect(-9, 4, 18, 1, stripe)
          }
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
      const { x: a, y: b } = inMap(ctx.getTransform().e, ctx.getTransform().f)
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
      const steam = isSteam(train.engine)
      rect(-7, -6, 19, 12, '#242827')
      if (steam && !far) {
        rect(1, -5, 9, 10, profile(train.engine).paint)
        rect(1, -4, 9, 2, '#f8e5ae')
        rect(3, -5, 1, 10, '#d89648')
        rect(1, 3, 9, 2, '#121621')
      }
      // A high-speed set has a long nose.
      if (profile(train.engine).shape === 'highspeed') {
        rect(-9, -6, 24, 12, profile(train.engine).paint)
        rect(15, -3, 4, 6, '#f7f4ea')
      }
      rect(-8, -8, 9, 16, profile(train.engine).paint)
      rect(-6, -5, 5, 10, '#ffcb64')
      rect(7, -4, 5, 8, '#101717')
      rect(11, -2, 3, 4, '#fffdda')
      const chimney = ctx.getTransform().transformPoint({ x: 8, y: 0 })
      const stack = inMap(chimney.x, chimney.y)
      ctx.restore()
      if (reduced.matches) continue
      if (
        train.moving &&
        train.held === null &&
        !train.broken &&
        !train.aside &&
        steam
      ) {
        for (let i = 0; i < 4; i++) {
          const age = (state.time * 1.35 + i / 4) % 1
          const x = Math.round(stack.x - age * 15)
          const y = Math.round(stack.y - age * 26)
          const r = 2 + Math.floor(age * 5)
          ctx.globalAlpha = 0.9 * (1 - age)
          rect(x - r, y - 1, r * 2, r, '#b6a2a0')
          rect(x - r, y - r + 2, r * 2, r, '#efdbc3')
          rect(x - r + 1, y - r, r, 2, '#fffade')
        }
        ctx.globalAlpha = 1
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
        const label = '+' + sim.money(last.amount)
        const w = ctx.measureText(label).width + 14
        ctx.scale(letters, letters)
        const left = Math.min(
          width / letters - w,
          Math.max(0, last.x / letters - w / 2),
        )
        const top = Math.max(0, last.y / letters - 42 - age * 30)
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
    if (!wholeMap()) {
      const { x, y, w, h } = overview()
      const scale = w / width
      ctx.setTransform(1, 0, 0, 1, x, y)
      ctx.imageSmoothingEnabled = true
      rect(-3, -3, w + 6, h + 6, '#203f36')
      ctx.drawImage(land, 0, 0, w, h)
      for (const [lines, color] of [
        ...state.rivals.map(({ routes }, i): [Edge[], string] => [
          routes.flatMap(({ edges }) => edges),
          rivalColors[i],
        ]),
        [state.track.map(([a, b]): Edge => [a, b]), '#1b1b1b'] as const,
      ]) {
        ctx.beginPath()
        for (const [a, b] of lines) {
          ctx.moveTo(px(a) * scale, py(a) * scale)
          ctx.lineTo(px(b) * scale, py(b) * scale)
        }
        ctx.strokeStyle = color
        ctx.lineWidth = 2
        ctx.stroke()
      }
      for (const [i, { p, rural }] of towns.entries())
        if (!rural && sim.settled(state, i))
          rect(
            px(p) * scale - 3,
            py(p) * scale - 3,
            6,
            6,
            state.stations[i] >= 0 ? '#ad391d' : '#fff4cf',
          )
      ctx.strokeStyle = '#fff6cf'
      ctx.lineWidth = 2
      ctx.strokeRect(
        camera.x * scale,
        camera.y * scale,
        (view.width / zoom) * scale,
        (view.height / zoom) * scale,
      )
    }
    if (distant && state.track.length) key()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    if (!reduced.matches) sky()
    texture.refresh()
  }
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent: 'map',
    ...view,
    pixelArt: true,
    banner: false,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: { create, update },
  })
  return {
    game,
    zoomIn: () => zoomTo(camera.zoom * zoomStep),
    zoomOut: () => zoomTo(camera.zoom / zoomStep),
    showAll: () => zoomTo(farthest),
    // From the whole map, closes in on the player's line until nothing of the
    // view is empty, or closer if asked.
    fill(zoom = 0) {
      if (!wholeMap()) return
      const track = state.track
      const middle = (at: (p: number) => number, none: number) =>
        track.length
          ? track.reduce((sum, [p]) => sum + at(p), 0) / track.length
          : none
      const x = middle(px, width / 2)
      const y = middle(py, height / 2)
      camera.zoom = Math.max(zoom, view.width / width, view.height / height)
      camera.x = x - view.width / camera.zoom / 2
      camera.y = y - view.height / camera.zoom / 2
      clampCamera()
    },
    // Draws at a new size of view, about the same middle. The whole map stays
    // whole.
    resize(wide: number, tall: number) {
      if (wide !== view.width || tall !== view.height) {
        const whole = wholeMap()
        const a = camera.x + view.width / camera.zoom / 2
        const b = camera.y + view.height / camera.zoom / 2
        view.width = wide
        view.height = tall
        farthest = fitted()
        if (whole) camera.zoom = farthest
        camera.zoom = Math.min(nearest(), Math.max(farthest, camera.zoom))
        camera.x = a - view.width / camera.zoom / 2
        camera.y = b - view.height / camera.zoom / 2
        clampCamera()
        // Before the game starts, the new size is simply what it starts at.
        if (texture) {
          texture.setSize(wide, tall)
          game.scale.setGameSize(wide, tall)
        }
      }
      // The page around it may have moved or changed shape.
      if (game.isBooted) {
        game.scale.getParentBounds()
        game.scale.refresh()
      }
    },
    // How far down the view the overview reaches when it is in the upper right
    // corner, as a share of the height, and 0 when it is not there.
    underOverview() {
      const { x, y, h } = overview()
      return !wholeMap() && x > view.width / 2 ? (y + h + 8) / view.height : 0
    },
    // Moves the map to a square that is out of sight or near the edge. Closer
    // work also brings the map up to full size.
    look(p: number, close = false) {
      if (close && camera.zoom < closeUp()) zoomTo(closeUp())
      if (seen(px(p), py(p), -80) || wholeMap()) return
      camera.x = px(p) - view.width / camera.zoom / 2
      camera.y = py(p) - view.height / camera.zoom / 2
      clampCamera()
    },
  }
}
