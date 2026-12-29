// Draws a region's terrain from public domain map data and writes it to
// src/maps/regions. The downloads are large, so they stay out of the repository.
//
//   node scripts/region.mjs <folder with the downloads> <region>
//
// regions.mjs lists the regions.
//
// Natural Earth (public domain), as GeoJSON:
//   ne_50m_land, ne_50m_lakes, ne_10m_rivers_lake_centerlines,
//   ne_10m_rivers_north_america, ne_10m_populated_places_simple
// NOAA ETOPO1 heights, as "latitude,longitude,meters" lines: elev.csv, or the
// file that the region names
// A region may also name its own coast (ne_10m_land) and more rivers
// (ne_10m_rivers_europe), from Natural Earth. It can turn the map (`rotate`),
// keep only some of the land (`islands`), hold a strait open (`straits`), add
// rivers and lakes that Natural Earth lacks (`courses`, `lakes`), leave out a
// class of lake (`skipLakes`), give uneven height steps (`levels`) and list more decades of cities (`decades`).
// United States Historical City Populations, 1790-2010 (public domain), from
// the Census Bureau and Erik Steiner, Spatial History Project, Stanford:
//   https://github.com/cestastanford/historical-us-city-populations
//   as 1790-2010_MASTER.csv
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { regions } from './regions.mjs'
import { projection } from './projection.mjs'
import { census, postal, rounded } from './population.mjs'

const [, , folder, regionId] = process.argv
const region = regions[regionId]
if (!region) throw Error('Choose one of ' + Object.keys(regions).join(', '))
const { center, start, major, names, founded, states } = region
const json = (name) =>
  JSON.parse(readFileSync(join(folder, name + '.json'), 'utf8')).features

const cols = 256
const rows = 192

const { side, toSquare, toDegrees } = projection(region, cols, rows)

// Fills polygons on a finer grid, three samples across each square.
const fine = 3
function fill(features) {
  const grid = new Uint8Array(cols * rows * fine * fine)
  const width = cols * fine
  for (const { geometry } of features) {
    if (!geometry) continue
    const shapes =
      geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
    for (const shape of shapes) {
      const near = shape[0].some(
        ([lon, lat]) => Math.abs(lon - center[0]) < 32 && Math.abs(lat - center[1]) < 18,
      )
      if (!near) continue
      const rings = shape.map((ring) =>
        ring.map(([lon, lat]) =>
          // Far away points only need to stay far away.
          toSquare([
            Math.min(center[0] + 61.5, Math.max(center[0] - 58.5, lon)),
            // Kept to the half of the world the map is in.
            side * Math.min(80, Math.max(5, side * lat)),
          ]),
        ),
      )
      for (let j = 0; j < rows * fine; j++) {
        const y = (j + 0.5) / fine
        const cuts = []
        for (const ring of rings)
          for (let i = 1; i < ring.length; i++) {
            const [[x1, y1], [x2, y2]] = [ring[i - 1], ring[i]]
            if (y1 > y !== y2 > y)
              cuts.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1))
          }
        cuts.sort((a, b) => a - b)
        for (let k = 0; k + 1 < cuts.length; k += 2) {
          const from = Math.max(0, Math.ceil(cuts[k] * fine - 0.5))
          const to = Math.min(width - 1, Math.floor(cuts[k + 1] * fine - 0.5))
          for (let i = from; i <= to; i++) grid[j * width + i] = 1
        }
      }
    }
  }
  return grid
}
// Whether a ring of longitudes and latitudes goes around a point.
const inside = ([lon, lat], ring) => {
  let within = false
  for (let i = 1; i < ring.length; i++) {
    const [[x1, y1], [x2, y2]] = [ring[i - 1], ring[i]]
    if (y1 > lat !== y2 > lat && lon < x1 + ((lat - y1) * (x2 - x1)) / (y2 - y1))
      within = !within
  }
  return within
}
// Only the land around the given points, for a region made of islands. The land
// of its neighbors is left out, and reads as open water.
const kept = (features) =>
  !region.islands
    ? features
    : features.flatMap(({ geometry }) =>
        (geometry.type === 'Polygon'
          ? [geometry.coordinates]
          : geometry.coordinates
        )
          .filter(([ring]) => region.islands.some((at) => inside(at, ring)))
          .map((coordinates) => ({ geometry: { type: 'Polygon', coordinates } })),
      )
// A small country needs a finer coast.
const land = fill(kept(json(region.coast ?? 'ne_50m_land')))
const lakes = fill([
  ...json('ne_50m_lakes').filter(
    ({ properties }) => !region.skipLakes?.includes(properties.featurecla),
  ),
  ...(region.lakes ?? []).map((ring) => ({
    geometry: { type: 'Polygon', coordinates: [ring] },
  })),
])
const samples = (grid, x, y) => {
  let sum = 0
  for (let j = 0; j < fine; j++)
    for (let i = 0; i < fine; i++)
      sum += grid[(y * fine + j) * cols * fine + x * fine + i]
  return sum
}

// Heights by latitude and longitude, two minutes apart unless the region says.
const per = 60 / (region.minutes ?? 2)
const heights = new Map()
for (const line of readFileSync(join(folder, region.heights ?? 'elev.csv'), 'utf8').split('\n')) {
  if (!line) continue
  const [lat, lon, meters] = line.split(',').map(Number)
  if (!Number.isFinite(meters)) continue
  heights.set(Math.round(lat * per) * 100000 + Math.round(lon * per), meters)
}
// A map wider than its file of heights can take the last column of it for what
// lies beyond (`sides`, the first and last longitude in the file).
const beside = (lon) =>
  region.sides
    ? Math.min(region.sides[1], Math.max(region.sides[0], lon))
    : lon
const meters = (lon, lat) =>
  heights.get(Math.round(lat * per) * 100000 + Math.round(beside(lon) * per)) ??
  0

const map = Array.from({ length: rows }, () => Array(cols).fill('~'))
const raised = map.map((row) => row.map(() => null))
for (let y = 0; y < rows; y++)
  for (let x = 0; x < cols; x++) {
    if (samples(land, x, y) < 5 || samples(lakes, x, y) >= 5) continue
    // A strait narrower than a square would close by itself.
    if (region.straits?.some(([i, j]) => i === x && j === y)) continue
    const found = []
    for (const j of [0.1, 0.3, 0.5, 0.7, 0.9])
      for (const i of [0.1, 0.3, 0.5, 0.7, 0.9])
        found.push(Math.max(0, meters(...toDegrees(x + i, y + j))))
    // Between the average and the top, so that ridges stand out.
    const mean = found.reduce((a, b) => a + b, 0) / found.length
    const height = mean + (Math.max(...found) - mean) * 0.35
    raised[y][x] = { mean, height }
  }
// The low ground around a square, evened out so that it has no steps.
const window = (x, y, reach, of) => {
  const found = []
  for (let j = Math.max(0, y - reach); j <= Math.min(rows - 1, y + reach); j++)
    for (let i = Math.max(0, x - reach); i <= Math.min(cols - 1, x + reach); i++)
      if (of[j][i] !== null) found.push(of[j][i])
  return found
}
const means = raised.map((row) => row.map((square) => square && square.mean))
const lows = means.map((row, y) =>
  row.map((mean, x) =>
    mean === null ? null : Math.min(...window(x, y, 5, means)),
  ),
)
raised.forEach((row, y) =>
  row.forEach((square, x) => {
    if (!square) return
    const near = region.relief ? window(x, y, 5, lows) : [0]
    const base = near.reduce((a, b) => a + b, 0) / near.length
    map[y][x] = String(
      region.levels
        ? // Heights that each step begins at, for a map whose mountains would
          // all come out as 9 with even steps.
          region.levels.filter((from) => square.height >= from).length
        : Math.min(
            9,
            Math.max(0, Math.round((square.height - base) / (region.step ?? 140))),
          ),
    )
  }),
)
// Ponds and islets are only noise at this scale.
const around = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
]
const seen = new Set()
for (let start = 0; start < cols * rows; start++) {
  if (seen.has(start)) continue
  const wet = map[Math.floor(start / cols)][start % cols] === '~'
  const body = [start]
  seen.add(start)
  for (const p of body)
    for (const [i, j] of around) {
      const [x, y] = [(p % cols) + i, Math.floor(p / cols) + j]
      const q = y * cols + x
      if (x < 0 || y < 0 || x >= cols || y >= rows || seen.has(q)) continue
      if ((map[y][x] === '~') !== wet) continue
      seen.add(q)
      body.push(q)
    }
  if (body.length < (wet ? 4 : 6))
    for (const p of body)
      map[Math.floor(p / cols)][p % cols] = wet ? '0' : '~'
}

// Rivers run from square to square by their sides, so that a line can only
// cross one on a bridge.
const rivers = [
  ...json('ne_10m_rivers_lake_centerlines'),
  ...json('ne_10m_rivers_north_america').filter(({ properties }) =>
    ['James', 'Penobscot'].includes(properties.name),
  ),
  ...(region.moreRivers ?? []).flatMap((name) => json(name)),
  ...Object.entries(region.courses ?? {}).map(([name, coordinates]) => ({
    properties: { name },
    geometry: { type: 'LineString', coordinates },
  })),
]
for (const { properties, geometry } of rivers) {
  if (!geometry) continue
  if (!major.includes(properties.name) && !region.courses?.[properties.name])
    continue
  const lines =
    geometry.type === 'LineString' ? [geometry.coordinates] : geometry.coordinates
  for (const line of lines) {
    let last = null
    const points = line.map(toSquare)
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]]
      const steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 4) + 1
      for (let k = 0; k <= steps; k++) {
        const x = Math.floor(a[0] + ((b[0] - a[0]) * k) / steps)
        const y = Math.floor(a[1] + ((b[1] - a[1]) * k) / steps)
        if (x < 0 || y < 0 || x >= cols || y >= rows) {
          last = null
          continue
        }
        const mark = (x, y) => {
          if (map[y][x] !== '~') map[y][x] = '='
        }
        if (last && last[0] !== x && last[1] !== y) mark(x, last[1])
        mark(x, y)
        last = [x, y]
      }
    }
  }
}

// Thins each river to one square, so that one bridge crosses it. A square can go
// if the water around it stays joined without it.
const wet = (x, y) => '~='.includes(map[y]?.[x] ?? '.')
for (let again = true; again; ) {
  again = false
  for (let y = 1; y < rows - 1; y++)
    for (let x = 1; x < cols - 1; x++) {
      if (map[y][x] !== '=') continue
      const beside = around.filter(([i, j]) => wet(x + i, y + j))
      if (beside.length < 2) continue
      const joined = [beside[0]]
      for (const [a, b] of joined)
        for (const [i, j] of around) {
          const [u, v] = [a + i, b + j]
          if (Math.max(Math.abs(u), Math.abs(v)) > 1 || (!u && !v)) continue
          if (!wet(x + u, y + v)) continue
          if (!joined.some(([c, d]) => c === u && d === v)) joined.push([u, v])
        }
      if (!beside.every(([i, j]) => joined.some(([c, d]) => c === i && d === j)))
        continue
      const land = []
      for (const j of [-1, 0, 1])
        for (const i of [-1, 0, 1])
          if (!wet(x + i, y + j)) land.push(Number(map[y + j][x + i]))
      map[y][x] = String(land.length ? Math.min(...land) : 0)
      again = true
    }
}

const { places, counts, column, peopleOf, size } = census(folder, region)
const cities = names
  .map((name) => {
    // A region may give the longitude and latitude of its cities itself.
    const given = region.at?.[name]
    const [found] = (given ? [] : places)
      .filter(
        (q) =>
          q.name === (region.aka?.[name] ?? name) &&
          (region.countries ?? ['United States of America', 'Canada']).includes(
            q.adm0name,
          ) &&
          (!states[name] || q.adm1name === states[name]),
      )
      .sort((a, b) => b.pop_max - a.pop_max)
    const short = name.replace(/, .*/, '')
    const row =
      !given &&
      !found &&
      !region.counts &&
      counts.find(
        (r) =>
          column(r, 'City') === name && column(r, 'ST') === postal[states[name]],
      )
    if (!given && !found && !row) throw Error('No city called ' + name)
    const at = toSquare(
      given ??
      (found
        ? [found.longitude, found.latitude]
        : [
            +column(row, 'LON') || +column(row, 'LON_BING'),
            +column(row, 'LAT') || +column(row, 'LAT_BING'),
          ]),
    )
    const people = peopleOf(name, found)
    return {
      name: short,
      since: founded[short] ?? 0,
      sizes: people.map(size),
      people: peopleOf(name, found, true).map(rounded),
      at,
    }
  })
  .filter(({ at: [x, y] }) => x > 2 && y > 2 && x < cols - 2 && y < rows - 2)
// Each stands on the nearest dry square, apart from larger cities.
const settled = []
for (const { name, since, sizes, people, at } of cities) {
  const best = Array.from({ length: 25 }, (_, i) => [
    Math.floor(at[0]) + (i % 5) - 2,
    Math.floor(at[1]) + Math.floor(i / 5) - 2,
  ])
    .filter(
      ([x, y]) =>
        x > 0 && y > 0 && x < cols - 1 && y < rows - 1 &&
        !'~='.includes(map[y][x]) &&
        settled.every((o) => Math.max(Math.abs(o.x - x), Math.abs(o.y - y)) > 2),
    )
    .sort(
      (a, b) =>
        Math.hypot(a[0] + 0.5 - at[0], a[1] + 0.5 - at[1]) -
        Math.hypot(b[0] + 0.5 - at[0], b[1] + 0.5 - at[1]),
    )[0]
  if (!best) console.log('No room for ' + name)
  else settled.push({ name, since, sizes, people, x: best[0], y: best[1] })
}
const id = (name) =>
  name.normalize('NFD').replace(/[^A-Za-z ]/g, '').toLowerCase().replaceAll(' ', '-')
console.log(settled.length + ' cities')

const target = new URL(`../src/maps/regions/${regionId}.ts`, import.meta.url)
writeFileSync(
  target,
  `// Written by scripts/region.mjs from Natural Earth and NOAA ETOPO1, which are
// in the public domain. Do not edit by hand.
//
// One character for each square: a height from 0 to 9, = for a river and ~ for
// the sea or a lake.
export const terrain = [
${map.map((row) => "  '" + row.join('') + "',").join('\n')}
]
// ID, name, column, row, the year it was founded if after the start, and its size
// in ${start} and every tenth year after. A size is the riders it sends to every
// other city in six normal seconds. Then the people it had in those years.
export const cities: [
  string,
  string,
  number,
  number,
  number,
  number[],
  number[],
][] = [
${settled.map((t) => `  ['${id(t.name)}', '${t.name.replace("'", "\\'")}', ${t.x}, ${t.y}, ${t.since}, [${t.sizes}], [${t.people}]],`).join('\n')}
]
`,
)
