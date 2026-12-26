// Small surprises that are nobody's business but the player's: news from
// elsewhere when it happened, tall tales in April, and the serpent.

type Headline = [year: number, month: number, text: string]
const america: Headline[] = [
  [
    1872,
    11,
    'A Mr. Fogg of London changed trains here in a great hurry. He is going around the world.',
  ],
  [1869, 5, 'Word by telegraph from Utah: a golden spike joins East and West.'],
  [1883, 11, 'The railroads have put the whole country on standard time.'],
  [1893, 5, 'New York boasts that engine 999 has run at 112 mph.'],
  [
    1900,
    4,
    'Casey Jones stayed at his brake in Mississippi, and every passenger lived.',
  ],
  [
    1947,
    7,
    'A rancher in New Mexico has found something odd in his field. The Army says it was a balloon.',
  ],
  [1934, 5, 'A silver Zephyr has run from Denver to Chicago without a stop.'],
]
const england: Headline[] = [
  [1829, 10, 'Rocket has won the trials at Rainhill.'],
  [1830, 9, 'A railway has opened between Liverpool and Manchester.'],
  [1863, 1, 'London has put a railway under its streets.'],
  [
    1872,
    10,
    'A gentleman of London has bet that he can go around the world in eighty days.',
  ],
  [1938, 7, 'Mallard has reached 126 mph, a record for steam.'],
  [1963, 8, 'Robbers have stopped the night mail and emptied it.'],
]
const europe: Headline[] = [
  [1955, 3, 'Two French electrics have run at about 200 mph.'],
  [1964, 10, 'Japan has opened a railway for trains at 130 mph.'],
  [1977, 5, 'The last through train has left Paris for Istanbul.'],
  [1981, 9, 'The TGV now runs between Paris and Lyon.'],
]
const wires: Record<string, Headline[]> = { england, europe }

const tales = [
  'A cow boarded the mail train at @. It had no ticket.',
  'The stationmaster at @ reports a train that arrived before it left.',
  'Passengers at @ swear that a headlight went by with no engine behind it.',
  'The clock at @ has struck thirteen. The noon train was on time.',
  'A goat at @ has eaten the timetable. Service has improved.',
]

// The news from elsewhere, printed at the start of the next month, or a tale
// about one of the towns with a station, every third April. Months here count
// from 0, and those of the headlines from 1.
export function oddNews(
  map: string,
  year: number,
  month: number,
  served: string[],
) {
  const wire = (wires[map] ?? america).find(
    ([y, m]) => y === year && m === month,
  )
  if (wire) return wire[2]
  if (month !== 3 || year % 3 || !served.length) return ''
  const turn = Math.floor(year / 3)
  return tales[turn % tales.length].replace('@', served[turn % served.length])
}

// What crosses the map this month, if anything. Months count from 0.
export function visitor(map: string, year: number, month: number) {
  if (month === 11 && year % 4 === 0) return 'sleigh'
  if (month === 9 && year % 3 === 1) return 'ghost'
  if (month === 6 && year === 1947 && map === 'western-usa') return 'saucer'
  if (month === 4 && year % 9 === 4) return 'balloon'
  return null
}

// Every seventh June a circus comes to the largest town with a station, and
// three times as many people travel from there.
export const circusCrowd = 3
export function circus(
  year: number,
  month: number,
  people: number[],
  stations: number[],
) {
  if (month !== 5 || year % 7 !== 3) return -1
  let best = -1
  people.forEach((n, i) => {
    if (n && stations[i] >= 0 && (best < 0 || n > people[best])) best = i
  })
  return best
}

// Words for a president who knows what a train, or a railroad, should be called.
const names: [match: RegExp, words: string][] = [
  [
    /casey jones/i,
    'The new Casey Jones will not be late. Please let it brake.',
  ],
  [/old 97/i, 'Old 97 is behind time already. Mind the downgrade.'],
  [/cannonball/i, 'Listen for the Cannonball: a jingle, a rumble and a roar.'],
  [/little engine/i, 'The Little Engine thinks it can.'],
  [/rainbow/i, 'The paint shop has used every color it had.'],
  [/ghost/i, 'Nobody at the depot will work the night shift.'],
  [/iron valley/i, 'That name again. The old hands take off their hats.'],
  [/titanic/i, 'The insurers would like a word about the name.'],
]
export const quip = (name: string) =>
  names.find(([match]) => match.test(name))?.[1] ?? ''
export const rainbow = (name: string) => /rainbow/i.test(name)
export const rainbowPaint = [
  '#c0392b',
  '#d9822b',
  '#e3c12f',
  '#3f9b57',
  '#2f6fae',
  '#6b4a9c',
]

// The auditor's story gets better each time the hidden key is used.
const excuses = [
  'The auditor has gone fishing.',
  'The auditor is back, and has brought everyone a fish.',
  'The auditor has bought a bigger boat.',
  'The auditor now owns the lake.',
  'The auditor is running for the Senate.',
]
export const excuse = (times: number) =>
  excuses[Math.min(times, excuses.length) - 1]

// Whether something swims beside a ferry on this trip.
export const serpent = (train: number, trips: number) =>
  (train * 5 + trips) % 13 === 7
