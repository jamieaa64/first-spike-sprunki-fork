// Draws the marks of the Resources switch: what is made and bought, place by
// place, without covering names or each other.
import { wares, type Spot } from './wares.ts'
import { framed, icon, plain, type Picture } from './cargo-icons.ts'
import type { Cargo } from '../rules/market.ts'
import type { Simulation, State } from '../sim/sim.ts'

export type Box = { x: number; y: number; w: number; h: number }
// A box a mark must keep off, and the square it stands for.
export type Taken = Box & { target?: { p: number } }
type Mark = Box & { picture: Picture; frame: boolean }
export type Scene = {
  ctx: CanvasRenderingContext2D
  zoom: number
  camera: { x: number; y: number }
  view: { width: number; height: number }
  // How many pixels of the view go into one of the screen.
  shrink: number
  // From a distance, only what industries make, unless a freight is chosen.
  far: boolean
  cargo: Cargo | null
  taken: Taken[]
}
const inRow = 4

export const meet = (a: Box, b: Box) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

export function createMarks(sim: Simulation, state: State) {
  let known = { key: '', sites: state.sites, marks: [] as Mark[] }

  // The icons of one place, in rows, and the size of the whole, in map pixels.
  function group(makes: Picture[], buys: Picture[], unit: number) {
    const marks: Mark[] = []
    let top = 0,
      width = 0
    for (const [list, frame] of [
      [makes, false],
      [buys, true],
    ] as const) {
      const side = (frame ? framed : plain) * unit
      list.forEach((picture, i) =>
        marks.push({
          picture,
          frame,
          x: (i % inRow) * side,
          y: top + Math.floor(i / inRow) * side,
          w: side,
          h: side,
        }),
      )
      width = Math.max(width, Math.min(inRow, list.length) * side)
      top += Math.ceil(list.length / inRow) * side
    }
    return { marks, w: width, h: top }
  }

  function arrange(scene: Scene) {
    const { zoom, camera, view, shrink, far, cargo } = scene
    // Screen pixels to one square of a drawing, larger close up. A narrow
    // screen shrinks the view, so there they are drawn larger to match.
    const unit =
      ((zoom < 0.3 ? 1.25 : far || zoom < 1.2 ? 1.5 : 2) *
        Math.max(1, shrink)) /
      zoom
    const spots = wares(sim, state, cargo)
    const taken: Taken[] = [...scene.taken]
    const shown: Mark[] = []
    const stations = new Set(state.stations)
    // The middle of a town and a station have markers that must stay in sight.
    const markers = new Set([...stations, ...sim.towns.map(({ p }) => p)])
    // Stations first, then industries, so that theirs are never the ones left out.
    const rank = ({ p, makes }: Spot) =>
      stations.has(p) ? 0 : makes.length ? 1 : 2
    for (const spot of spots.sort((a, b) => rank(a) - rank(b) || a.p - b.p)) {
      const x = sim.x(spot.p) * sim.size + 20,
        y = sim.y(spot.p) * sim.size + 20
      const margin = 80
      if (
        x < camera.x - margin ||
        y < camera.y - margin ||
        x > camera.x + view.width / zoom + margin ||
        y > camera.y + view.height / zoom + margin
      )
        continue
      const buys: Picture[] = spot.all ? ['all'] : far && !cargo ? [] : spot.buys
      // Where not all fits, what is made is shown without what is bought.
      const tries = [group(spot.makes, buys, unit)]
      if (spot.makes.length && buys.length)
        tries.push(group(spot.makes, [], unit))
      placing: for (const { marks, w, h } of tries) {
        if (!marks.length) continue
        const [left, mid] = [x - w / 2, y - h / 2]
        const beside = 13 + 1 / zoom
        const places = [
          // An industry by itself has its drawing on its own square.
          ...(markers.has(spot.p) ? [] : [[left, mid]]),
          [left, y + beside],
          [x + beside, mid],
          [x - beside - w, mid],
          [left, y - beside - h],
          [x + beside, y + beside],
          [x - beside - w, y + beside],
          [left, y + beside + h],
          // Under the name of a town.
          [left, y + 90],
        ]
        for (const [a, b] of places) {
          const box = { x: a, y: b, w, h }
          const centered = a === left && b === mid
          if (
            taken.some(
              (other) =>
                meet(box, other) &&
                // Its own square may lie under it.
                !(centered && other.w <= 40 && other.target?.p === spot.p),
            )
          )
            continue
          taken.push(box)
          shown.push(
            ...marks.map((mark) => ({ ...mark, x: a + mark.x, y: b + mark.y })),
          )
          break placing
        }
      }
    }
    return shown
  }

  return function draw(scene: Scene) {
    const { ctx, zoom, camera, shrink, far, cargo, taken } = scene
    // Laid out again only when the view or what is on the map has changed.
    const key = [
      zoom,
      camera.x,
      camera.y,
      shrink,
      far,
      cargo,
      state.complex,
      state.stations,
      state.reach,
      sim.year(state),
      taken.reduce((n, { x, y, w }) => (n * 31 + x + 7 * y + 13 * w) % 1e9, 0),
    ].join()
    if (key !== known.key || state.sites !== known.sites)
      known = { key, sites: state.sites, marks: arrange(scene) }
    ctx.save()
    // Sharp where each square of a drawing is a whole number of pixels.
    ctx.imageSmoothingEnabled = true
    for (const { picture, frame, x, y, w, h } of known.marks) {
      ctx.imageSmoothingEnabled = (w * zoom) % (frame ? framed : plain) > 0.01
      ctx.drawImage(icon(picture, frame), x, y, w, h)
    }
    ctx.restore()
  }
}
