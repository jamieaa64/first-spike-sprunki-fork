// A train's current run between calls, independent of the company save.
import { board } from '../map/board.ts'
import { engineModel } from '../engines/engines.ts'
import { isSteam } from '../engines/locomotives.ts'
import type { Train } from '../rules/trains.ts'
import type { Simulation, State } from '../sim/sim.ts'

function nextPath(sim: Simulation, state: State, train: Train) {
  if (train.moving) return train.path
  const here = sim.here(train)
  if (train.sent >= 0) {
    const path = sim.route(state, here, state.stations[train.sent])
    if (path.length > 1) return path
  }
  const { calls, i } = sim.itinerary(state, train)
  const next = train.at < 0 ? train.stops[0] : calls[(i + 1) % calls.length]
  return sim.route(state, here, state.stations[next.town])
}

export function railRoute(sim: Simulation, state: State, train: Train) {
  const path = nextPath(sim, state, train)
  if (path.length < 2) throw Error('There is no connected run to export.')
  const tiles = board(sim, state)
  const lines = new Map(state.track.map(t => [sim.key(t[0], t[1]), t]))
  const id = (p: number) => 'p' + p
  const nodes = [...new Set(path)].map(p => {
    const station = state.stations.indexOf(p)
    return {
      id: id(p),
      // Local metres, east, north, up. One level per square is a 1% grade.
      at: [sim.x(p) * 100, -sim.y(p) * 100, sim.height(p)],
      station: station < 0 ? undefined : sim.nameOf(state, station),
    }
  })
  function landscape(x: number, y: number) {
    if (x < 0 || x >= sim.cols || y < 0 || y >= sim.rows) return 'meadow'
    const tile = tiles[sim.cell(x, y)]
    if (tile.town || tile.block) return 'city'
    return tile.ground.toLowerCase()
  }
  let left = train.moving ? sim.covered(state, train, train.elapsed / train.duration) : 0
  let index = 0
  const tracks = path.slice(1).map((q, i) => {
    const p = path[i]
    const line = lines.get(sim.key(p, q))
    if (!line) throw Error('A section of this run is missing.')
    const works = line[4]
    if (works === 'ferry') throw Error('This run includes a ferry. Choose a rail-only run.')
    const length = sim.distance(p, q)
    if (i === index && left >= length && i < path.length - 2) {
      left -= length
      index++
    }
    const x = sim.x(p), y = sim.y(p)
    const dx = Math.sign(sim.x(q) - x), dy = Math.sign(sim.y(q) - y)
    const middle = landscape(x, y)
    const side = (s: number) => {
      const near = landscape(x + s * dy, y - s * dx)
      return near === 'meadow' || near === 'plain' ? middle : near
    }
    return {
      id: 't' + i, from: id(p), to: id(q),
      left: side(1), right: side(-1),
      structure: works === 'tunnel' ? 'tunnel' : works ? 'bridge' : undefined,
    }
  })
  const fraction = Math.min(1, left / sim.distance(path[index], path[index + 1]))
  return {
    format: 'rail-route', version: '0.1', seed: sim.scenario.seed,
    name: sim.scenario.title + ' · ' + (train.name || 'Train ' + train.id),
    nodes, tracks,
    journey: {
      tracks: tracks.map(t => t.id), index, fraction,
      moving: train.moving && train.held === null && !train.broken && !train.aside,
      engine: engineModel(train.engine)!.name,
      traction: isSteam(train.engine) ? 'steam' : 'modern',
      cars: train.cars.length,
    },
  }
}
