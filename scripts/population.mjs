// The people of each city of a region in history, from the census table and from
// what the regions list themselves. region.mjs draws the cities by them, and
// people.mjs puts them in maps that are already drawn.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// Natural Earth has this one on the wrong side of the river.
const elsewhere = { 'Cape Girardeau': 'Missouri' }
// Canadian counts, which the census table lacks. Statistics Canada for 1861 and
// from 1871 (Canada Year Book 1867 and 1947). The years before are rounded
// figures of the time, and Kingston's is a guess.
const canada = {
  Montréal: { 1830: 27000, 1850: 57000, 1860: 90323, 1870: 129822, 1880: 176263, 1890: 254278, 1900: 325653 },
  Toronto: { 1830: 5000, 1860: 44821, 1870: 59000, 1880: 96196, 1890: 181215, 1900: 218504 },
  Kingston: { 1830: 3500, 1860: 13743, 1870: 12407, 1880: 14091, 1890: 19263, 1900: 17961 },
}
export const postal = {
  Maine: 'ME', 'New Hampshire': 'NH', Vermont: 'VT', Massachusetts: 'MA',
  'Rhode Island': 'RI', Connecticut: 'CT', 'New York': 'NY',
  'New Jersey': 'NJ', Pennsylvania: 'PA', Maryland: 'MD',
  'District of Columbia': 'DC', Virginia: 'VA', 'West Virginia': 'WV',
  'North Carolina': 'NC', 'South Carolina': 'SC', Georgia: 'GA',
  Florida: 'FL', Alabama: 'AL', Mississippi: 'MS', Louisiana: 'LA',
  Arkansas: 'AR', Tennessee: 'TN', Kentucky: 'KY', Ohio: 'OH', Indiana: 'IN',
  Illinois: 'IL', Michigan: 'MI', Wisconsin: 'WI', Minnesota: 'MN',
  Iowa: 'IA', Missouri: 'MO', Texas: 'TX', Oklahoma: 'OK', Kansas: 'KS',
  Nebraska: 'NE', 'South Dakota': 'SD', 'North Dakota': 'ND', Montana: 'MT',
  Wyoming: 'WY', Colorado: 'CO', 'New Mexico': 'NM', Arizona: 'AZ',
  Utah: 'UT', Nevada: 'NV', Idaho: 'ID', Washington: 'WA', Oregon: 'OR',
  California: 'CA',
}

// `folder` has the downloads that region.mjs lists. Only the two American maps
// need them here.
export function census(folder, region) {
  const { start, founded } = region
  const places = JSON.parse(
    readFileSync(join(folder, 'ne_10m_populated_places_simple.json'), 'utf8'),
  ).features.map((f) => f.properties)
  const split = (line) =>
    [...line.matchAll(/(?:"([^"]*)"|([^,]*))(?:,|$)/g)].map((m) => m[1] ?? m[2])
  const [head, ...counts] = readFileSync(
    join(folder, '1790-2010_MASTER.csv'),
    'utf8',
  )
    .split(/\r\n|\n|\r/)
    .map(split)
  const column = (row, name) => row[head.indexOf(name)]
  const decades = Array.from({ length: region.decades ?? 11 }, (_, i) => start + 10 * i)
  // The census table runs to 2010, past the sizes of the American maps.
  const last = 2010
  const longer = region.counts
    ? decades
    : Array.from({ length: Math.floor((last - start) / 10) + 1 }, (_, i) => start + 10 * i)
  // The counts that bear on those years.
  const counted = Array.from({ length: 12 }, (_, i) => 10 * Math.floor(start / 10) + 10 * i)
    .filter((year) => year < start + 110 - (start % 10 ? 0 : 9))
  // The people counted in each decade. The census lists places of 2,500 or more,
  // so a city whose first count is much later is a village that grows at an even
  // rate up to it.
  const village = 400
  // One that was there at the start, and was first counted within ten years of it,
  // grew before that count as it did after it. Rio de Janeiro was no village in
  // 1870 because its count is of 1872.
  const earlier = (known, one, two, year) =>
    one - year > 10 || !two
      ? Math.min(village, known[one])
      : Math.min(
          known[one],
          Math.max(village, known[one] * (known[one] / known[two]) ** ((one - year) / (two - one))),
        )
  // `full` takes every count there is, for the people shown and not the sizes.
  function population(name, state, full = false) {
    // A region outside the census lists its own counts.
    const listed = region.counts?.[name] ?? canada[name]
    const known = { ...listed }
    if (!listed) {
      if (region.counts) throw Error('No counts for ' + name)
      const [row] = counts
        .filter(
          (r) =>
            column(r, 'City').replace('York City', 'York') === name &&
            column(r, 'ST') === postal[state],
        )
        .sort((a, b) => column(b, '1900') - column(a, '1900'))
      if (!row) throw Error('No counts for ' + name + ', ' + state)
      for (const year of full ? longer.map((y) => 10 * Math.ceil(y / 10)).concat(counted).sort() : counted)
        if (+column(row, String(year))) known[year] = +column(row, String(year))
    }
    const first = Math.max(start, founded[name] ?? 0)
    // A city that was there before the start may have an earlier count.
    if (founded[name])
      for (const y of Object.keys(known)) if (y < first) delete known[y]
    const [one, two] = Object.keys(known).map(Number)
    if (one > first) known[first] = founded[name] ? village : earlier(known, one, two, first)
    const years = Object.keys(known).map(Number)
    return (full ? longer : decades).map((year) => {
      if (year < first) return 0
      const before = years.findLast((y) => y <= year)
      const after = years.find((y) => y >= year)
      if (!after) return known[before] * (full ? drift ** (year - before) : 1)
      const part = after === before ? 0 : (year - before) / (after - before)
      return known[before] * (known[after] / known[before]) ** part
    })
  }
  // Riders for every other city in six normal seconds: 9 for New York in 1830,
  // 5 for a city of 30,000, 3 for 5,000 and 1 for a village. A region can set how
  // many people send nine.
  const size = (people) =>
    people &&
    Math.min(
      20,
      Math.max(
        1,
        Math.round(9 * (people / (region.ninePeople ?? 202589)) ** 0.3),
      ),
    )
  // The state, for the few whose place on the map is in another list.
  const peopleOf = (name, found, full) =>
    population(
      name.replace(/, .*/, ''),
      elsewhere[name] ?? found?.adm1name ?? region.states[name],
      full,
    )
  return { places, counts, column, peopleOf, size }
}
// How a city grows each year after its last count. Ours, as in src/rules/population.ts.
const drift = 1.005
// Three figures are as exact as the counts between two censuses can be.
export const rounded = (people) => people && Number(people.toPrecision(3))
