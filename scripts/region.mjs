// Draws a region's terrain from public domain map data and writes it to
// src/regions. The downloads are large, so they stay out of the repository.
//
//   node scripts/region.mjs <folder with the downloads>
//
// Natural Earth (public domain), as GeoJSON:
//   ne_50m_land, ne_50m_lakes, ne_10m_rivers_lake_centerlines,
//   ne_10m_rivers_north_america, ne_10m_populated_places_simple
// NOAA ETOPO1 heights, as "latitude,longitude,meters" lines: elev.csv
// United States Historical City Populations, 1790-2010 (public domain), from
// the Census Bureau and Erik Steiner, Spatial History Project, Stanford:
//   https://github.com/cestastanford/historical-us-city-populations
//   as 1790-2010_MASTER.csv
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const folder = process.argv[2]
const json = (name) =>
  JSON.parse(readFileSync(join(folder, name + '.json'), 'utf8')).features

const cols = 256
const rows = 192
const milesPerSquare = 6.25
const center = [-81.5, 38.4]

// Albers equal-area conic with the usual parallels for the United States.
const rad = Math.PI / 180
const [p1, p2] = [29.5 * rad, 45.5 * rad]
const n = (Math.sin(p1) + Math.sin(p2)) / 2
const c = Math.cos(p1) ** 2 + 2 * n * Math.sin(p1)
const rho = (lat) => Math.sqrt(c - 2 * n * Math.sin(lat * rad)) / n
const rho0 = rho(center[1])
const scale = 3959 / milesPerSquare
export function toSquare([lon, lat]) {
  const angle = n * (lon - center[0]) * rad
  return [
    cols / 2 + scale * rho(lat) * Math.sin(angle),
    rows / 2 - scale * (rho0 - rho(lat) * Math.cos(angle)),
  ]
}
function toDegrees(x, y) {
  const a = (x - cols / 2) / scale
  const b = rho0 - (rows / 2 - y) / scale
  const r = Math.hypot(a, b)
  return [
    center[0] + Math.atan2(a, b) / n / rad,
    Math.asin((c - (r * n) ** 2) / (2 * n)) / rad,
  ]
}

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
        ([lon, lat]) => lon > -112 && lon < -50 && lat > 20 && lat < 56,
      )
      if (!near) continue
      const rings = shape.map((ring) =>
        ring.map(([lon, lat]) =>
          // Far away points only need to stay far away.
          toSquare([
            Math.min(-20, Math.max(-140, lon)),
            Math.min(80, Math.max(5, lat)),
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
const land = fill(json('ne_50m_land'))
const lakes = fill(json('ne_50m_lakes'))
const samples = (grid, x, y) => {
  let sum = 0
  for (let j = 0; j < fine; j++)
    for (let i = 0; i < fine; i++)
      sum += grid[(y * fine + j) * cols * fine + x * fine + i]
  return sum
}

// Heights by latitude and longitude, two minutes apart.
const heights = new Map()
for (const line of readFileSync(join(folder, 'elev.csv'), 'utf8').split('\n')) {
  if (!line) continue
  const [lat, lon, meters] = line.split(',').map(Number)
  heights.set(Math.round(lat * 30) * 100000 + Math.round(lon * 30), meters)
}
const meters = (lon, lat) =>
  heights.get(Math.round(lat * 30) * 100000 + Math.round(lon * 30)) ?? 0

const map = Array.from({ length: rows }, () => Array(cols).fill('~'))
for (let y = 0; y < rows; y++)
  for (let x = 0; x < cols; x++) {
    if (samples(land, x, y) < 5 || samples(lakes, x, y) >= 5) continue
    const found = []
    for (const j of [0.1, 0.3, 0.5, 0.7, 0.9])
      for (const i of [0.1, 0.3, 0.5, 0.7, 0.9])
        found.push(Math.max(0, meters(...toDegrees(x + i, y + j))))
    // Between the average and the top, so that ridges stand out.
    const mean = found.reduce((a, b) => a + b, 0) / found.length
    const height = mean + (Math.max(...found) - mean) * 0.35
    map[y][x] = String(Math.min(9, Math.round(height / 140)))
  }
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
const major = [
  'Mississippi', 'Missouri', 'Ohio', 'Tennessee', 'Cumberland', 'Wabash',
  'Illinois', 'Arkansas', 'Red', 'White', 'Hudson', 'Mohawk', 'Connecticut',
  'Delaware', 'Susquehanna', 'W. Branch Susquehanna', 'Potomac', 'James',
  'Allegheny', 'Monongahela', 'Kanawha', 'Roanoke', 'Savannah', 'Altamaha',
  'Cape Fear', 'Great Pee Dee', 'Santee', 'Congaree', 'Chattahoochee',
  'Alabama', 'Tombigbee', 'Pearl', 'St. Lawrence', 'Ottawa', 'Kennebec',
  'Penobscot', 'Merrimack', 'Wisconsin', 'Des Moines', 'Niagara', 'St. Clair',
  'Saint John', 'Minnesota', 'Kentucky', 'Scioto',
]
const rivers = [
  ...json('ne_10m_rivers_lake_centerlines'),
  ...json('ne_10m_rivers_north_america').filter(({ properties }) =>
    ['James', 'Penobscot'].includes(properties.name),
  ),
]
for (const { properties, geometry } of rivers) {
  if (!geometry || !major.includes(properties.name)) continue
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

// The cities, larger ones of 1830 first. The choice is ours. It covers the
// largest places of 1830 that stand far enough apart, and those that grew up
// inland during the century.
const names = [
  'New York', 'Philadelphia', 'Boston', 'Baltimore', 'New Orleans',
  'Cincinnati', 'Charleston', 'Albany', 'Washington,  D.C.', 'Pittsburgh',
  'Richmond', 'Louisville', 'Providence', 'St. Louis', 'Montréal', 'Buffalo',
  'Rochester', 'Savannah', 'Norfolk', 'Hartford', 'New Haven', 'Cleveland',
  'Detroit', 'Nashville', 'Mobile', 'Memphis', 'Lexington', 'Portland',
  'Worcester', 'Syracuse', 'Utica', 'Chicago', 'Toronto', 'Augusta',
  'Columbus', 'Portsmouth', 'Reading', 'Trenton', 'Poughkeepsie', 'Norwich',
  'Petersburg', 'Fredericksburg', 'Frederick', 'Fayetteville', 'New Bern',
  'Indianapolis', 'Milwaukee', 'Springfield', 'Harrisburg', 'Lancaster',
  'Wilmington', 'Raleigh', 'Columbia', 'Charlotte', 'Greensboro', 'Macon',
  'Atlanta', 'Montgomery', 'Birmingham', 'Chattanooga', 'Knoxville',
  'Huntsville', 'Vicksburg', 'Natchez', 'Jackson', 'Baton Rouge',
  'Pensacola', 'Tallahassee', 'Jacksonville', 'Little Rock', 'Lynchburg',
  'Roanoke', 'Charlottesville', 'Wheeling', 'Parkersburg', 'Cumberland',
  'Altoona', 'Scranton', 'Binghamton', 'Elmira', 'Erie', 'Toledo', 'Dayton',
  'Fort Wayne', 'Terre Haute', 'Evansville', 'Peoria', 'Davenport', 'Quincy',
  'Dubuque', 'Des Moines', 'Kansas City', 'Jefferson City', 'Madison',
  'Green Bay', 'Minneapolis', 'La Crosse', 'Grand Rapids', 'Lansing',
  'Saginaw', 'Kingston', 'Burlington', 'Concord', 'Bangor',
  'Cape Girardeau', 'Paducah', 'Bowling Green', 'Asheville', 'Watertown',
]
// The year each of the younger ones was founded, laid out or first made a town.
// The rest were there by 1830.
const founded = {
  Chicago: 1833, Dubuque: 1833, Milwaukee: 1835, Davenport: 1836,
  Madison: 1836, Atlanta: 1837, Toledo: 1837, 'Grand Rapids': 1838,
  Chattanooga: 1839, Scranton: 1840, 'La Crosse': 1842, 'Des Moines': 1843,
  Lansing: 1847, Altoona: 1849, 'Kansas City': 1850, Roanoke: 1852,
  Minneapolis: 1856, Birmingham: 1871,
}
// Natural Earth has this one on the wrong side of the river.
const census = { 'Cape Girardeau': 'Missouri' }
// Canadian counts, which the census table lacks. Statistics Canada for 1861 and
// from 1871 (Canada Year Book 1867 and 1947). The years before are rounded
// figures of the time, and Kingston's is a guess.
const canada = {
  Montréal: { 1830: 27000, 1850: 57000, 1860: 90323, 1870: 129822, 1880: 176263, 1890: 254278, 1900: 325653 },
  Toronto: { 1830: 5000, 1860: 44821, 1870: 59000, 1880: 96196, 1890: 181215, 1900: 218504 },
  Kingston: { 1830: 3500, 1860: 13743, 1870: 12407, 1880: 14091, 1890: 19263, 1900: 17961 },
}
// Where several cities share a name, the state.
const states = {
  Portsmouth: 'New Hampshire', Reading: 'Pennsylvania', Trenton: 'New Jersey',
  Poughkeepsie: 'New York', Norwich: 'Connecticut', Petersburg: 'Virginia',
  Fredericksburg: 'Virginia', Frederick: 'Maryland',
  Fayetteville: 'North Carolina', 'New Bern': 'North Carolina',
  Macon: 'Georgia', Birmingham: 'Alabama', Greensboro: 'North Carolina',
  Cumberland: 'Maryland', Quincy: 'Illinois', Jackson: 'Mississippi',
  Portland: 'Maine', Columbus: 'Ohio', Springfield: 'Illinois',
  Lancaster: 'Pennsylvania', Wilmington: 'North Carolina',
  Jacksonville: 'Florida',
  Kingston: 'Ontario', Burlington: 'Vermont', Charleston: 'South Carolina',
  Augusta: 'Georgia', Albany: 'New York', Rochester: 'New York',
  Columbia: 'South Carolina', Concord: 'New Hampshire', Madison: 'Wisconsin',
  'Kansas City': 'Missouri', 'Bowling Green': 'Kentucky',
  Watertown: 'New York', Lexington: 'Kentucky', Richmond: 'Virginia',
  Huntsville: 'Alabama', Paducah: 'Kentucky',
}
const places = json('ne_10m_populated_places_simple').map((f) => f.properties)
const split = (line) =>
  [...line.matchAll(/(?:"([^"]*)"|([^,]*))(?:,|$)/g)].map((m) => m[1] ?? m[2])
const [head, ...counts] = readFileSync(
  join(folder, '1790-2010_MASTER.csv'),
  'utf8',
)
  .split(/\r\n|\n|\r/)
  .map(split)
const column = (row, name) => row[head.indexOf(name)]
const decades = Array.from({ length: 11 }, (_, i) => 1830 + 10 * i)
const postal = {
  Maine: 'ME', 'New Hampshire': 'NH', Vermont: 'VT', Massachusetts: 'MA',
  'Rhode Island': 'RI', Connecticut: 'CT', 'New York': 'NY',
  'New Jersey': 'NJ', Pennsylvania: 'PA', Maryland: 'MD',
  'District of Columbia': 'DC', Virginia: 'VA', 'West Virginia': 'WV',
  'North Carolina': 'NC', 'South Carolina': 'SC', Georgia: 'GA',
  Florida: 'FL', Alabama: 'AL', Mississippi: 'MS', Louisiana: 'LA',
  Arkansas: 'AR', Tennessee: 'TN', Kentucky: 'KY', Ohio: 'OH', Indiana: 'IN',
  Illinois: 'IL', Michigan: 'MI', Wisconsin: 'WI', Minnesota: 'MN',
  Iowa: 'IA', Missouri: 'MO',
}
// The people counted in each decade. The census lists places of 2,500 or more,
// so a city that is not in it yet counts as a village that grows at an even
// rate up to its first count.
const village = 400
function population(name, state) {
  const known = canada[name] ?? {}
  if (!canada[name]) {
    const [row] = counts
      .filter(
        (r) =>
          column(r, 'City').replace('York City', 'York') === name &&
          column(r, 'ST') === postal[state],
      )
      .sort((a, b) => column(b, '1900') - column(a, '1900'))
    if (!row) throw Error('No counts for ' + name + ', ' + state)
    for (const year of decades)
      if (+column(row, String(year))) known[year] = +column(row, String(year))
  }
  const start = Math.max(1830, founded[name] ?? 0)
  if (!known[start]) known[start] = village
  const years = Object.keys(known).map(Number).filter((y) => y >= start)
  return decades.map((year) => {
    if (year < start) return 0
    const before = years.findLast((y) => y <= year)
    const after = years.find((y) => y >= year) ?? before
    const part = after === before ? 0 : (year - before) / (after - before)
    return known[before] * (known[after] / known[before]) ** part
  })
}
// Riders for every other city in six normal seconds: 9 for New York in 1830,
// 5 for a city of 30,000, 3 for 5,000 and 1 for a village.
const size = (people) =>
  people && Math.min(20, Math.max(1, Math.round(9 * (people / 202589) ** 0.3)))
const cities = names
  .map((name) => {
    const [found] = places
      .filter(
        (q) =>
          q.name === name &&
          ['United States of America', 'Canada'].includes(q.adm0name) &&
          (!states[name] || q.adm1name === states[name]),
      )
      .sort((a, b) => b.pop_max - a.pop_max)
    const short = name.replace(/, .*/, '')
    const row =
      !found &&
      counts.find(
        (r) =>
          column(r, 'City') === name && column(r, 'ST') === postal[states[name]],
      )
    if (!found && !row) throw Error('No city called ' + name)
    const at = toSquare(
      found
        ? [found.longitude, found.latitude]
        : [
            +column(row, 'LON') || +column(row, 'LON_BING'),
            +column(row, 'LAT') || +column(row, 'LAT_BING'),
          ],
    )
    const people = population(short, census[name] ?? found?.adm1name ?? states[name])
    return { name: short, since: founded[short] ?? 0, sizes: people.map(size), at }
  })
  .filter(({ at: [x, y] }) => x > 2 && y > 2 && x < cols - 2 && y < rows - 2)
// Each stands on the nearest dry square, apart from larger cities.
const settled = []
for (const { name, since, sizes, at } of cities) {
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
  else settled.push({ name, since, sizes, x: best[0], y: best[1] })
}
const id = (name) =>
  name.normalize('NFD').replace(/[^A-Za-z ]/g, '').toLowerCase().replaceAll(' ', '-')
console.log(settled.length + ' cities')

const target = new URL('../src/regions/eastern-usa.ts', import.meta.url)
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
// in 1830 and every tenth year after. A size is the riders it sends to every
// other city in six normal seconds.
export const cities: [
  string,
  string,
  number,
  number,
  number,
  number[],
][] = [
${settled.map((t) => `  ['${id(t.name)}', '${t.name}', ${t.x}, ${t.y}, ${t.since}, [${t.sizes}]],`).join('\n')}
]
`,
)
