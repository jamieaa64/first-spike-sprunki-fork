// Small surprises that are nobody's business but the player's: news from
// elsewhere when it happened, tall tales in April, and the serpent.

type Headline = [year: number, month: number, text: string]
// The start and end of a war get one plain line each, with no jokes between.
const america: Headline[] = [
  [1861, 4, 'War has begun between North and South.'],
  [1865, 4, 'The war between North and South is ending.'],
  [1865, 12, 'Slavery has been abolished throughout the United States.'],
  [1917, 4, 'The United States has entered the war in Europe.'],
  [1918, 11, 'The war is over.'],
  [1941, 12, 'The United States is at war.'],
  [1945, 8, 'The war is over.'],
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
  [1914, 8, 'Britain is at war.'],
  [1918, 11, 'The war is over.'],
  [1939, 9, 'Britain is at war.'],
  [1945, 5, 'The war in Europe is over.'],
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
  [1914, 8, 'War has begun in Europe.'],
  [1918, 11, 'The war is over.'],
  [1939, 9, 'War has begun in Europe.'],
  [1945, 5, 'The war in Europe is over.'],
  [1955, 3, 'Two French electrics have run at about 200 mph.'],
  [1964, 10, 'Japan has opened a railway for trains at 130 mph.'],
  [1977, 5, 'The last through train has left Paris for Istanbul.'],
  [1981, 9, 'The TGV now runs between Paris and Lyon.'],
]
// Disasters are left out: they are not for this column.
const japan: Headline[] = [
  [1937, 7, 'War has begun with China.'],
  [1945, 8, 'The war is over.'],
  [1872, 10, 'Trains now run between Shimbashi and Yokohama.'],
  [1889, 7, 'The Tokaido line now runs all the way from Tokyo to Kobe.'],
  [1914, 12, 'Tokyo Station has opened its doors.'],
  [1927, 12, 'Tokyo has opened a railway under its streets.'],
  [1930, 10, 'The price of silk has collapsed, and mills are closing.'],
  [1934, 12, 'The Tanna Tunnel is open. Trains no longer go around by Gotemba.'],
  [1958, 11, 'The Kodama can take you from Tokyo to Osaka and back in a day.'],
  [
    1964,
    10,
    'Trains now run from Tokyo to Osaka at 130 mph. The Olympic Games have opened too.',
  ],
  [1970, 3, 'The World Expo has opened in Osaka. Bring good shoes.'],
  [1975, 12, 'The last regular steam trains have run, in Hokkaido.'],
  [1988, 3, 'Trains now run under the Tsugaru Strait.'],
]
// Railways, a few plain facts, and the laws and votes that changed the country.
const southAfrica: Headline[] = [
  [1899, 10, 'War has begun between Britain and the Boer republics.'],
  [1902, 5, 'The war is over.'],
  [1914, 8, 'War has begun in Europe, and South Africa is part of it.'],
  [1918, 11, 'The war is over.'],
  [1939, 9, 'South Africa is at war.'],
  [1945, 5, 'The war in Europe is over.'],
  [1885, 11, 'The railway from Cape Town has reached Kimberley.'],
  [1886, 9, 'A great reef of gold has been found on the Witwatersrand.'],
  [
    1888,
    3,
    'Jack, a baboon, works the signals at Uitenhage beside signalman James Wide.',
  ],
  [1892, 9, 'The first train from the Cape has reached Johannesburg.'],
  [1894, 11, 'A railway now runs from Pretoria to the sea at Delagoa Bay.'],
  [1905, 1, 'The largest diamond ever found has come from a mine near Pretoria.'],
  [1910, 5, 'Four colonies have become the Union of South Africa.'],
  [
    1913,
    6,
    'A new law stops Black South Africans from buying land in most of the country.',
  ],
  [
    1938,
    12,
    'A trawler from East London has caught a coelacanth, a fish thought long extinct.',
  ],
  [
    1948,
    5,
    'The National Party has won the election. It will make racial separation, called apartheid, the law.',
  ],
  [1960, 3, 'Police have killed 69 people at a protest in Sharpeville.'],
  [1961, 5, 'South Africa has become a republic.'],
  [1967, 12, 'Surgeons in Cape Town have transplanted a human heart.'],
  [1976, 6, 'Police have shot and killed schoolchildren at a march in Soweto.'],
  [1990, 2, 'Nelson Mandela is free after 27 years in prison.'],
  [
    1994,
    4,
    'South Africans of every race have voted together for the first time.',
  ],
  [1995, 6, 'South Africa has won the Rugby World Cup in Johannesburg.'],
  [2010, 6, 'A fast train now links Johannesburg with its airport.'],
]
const wires: Record<string, Headline[]> = {
  england,
  europe,
  japan,
  'south-africa': southAfrica,
}

// Years without any fun on a map: those of its great wars, and in Japan 1954,
// when a railway ferry was lost with most of those aboard.
const american: [from: number, to: number][] = [
  [1861, 1865],
  [1917, 1918],
  [1941, 1945],
]
const european: [from: number, to: number][] = [
  [1914, 1918],
  [1939, 1945],
]
const quiet: Record<string, [from: number, to: number][]> = {
  england: european,
  europe: european,
  japan: [
    [1937, 1945],
    [1954, 1954],
  ],
  // Also the years of the Sharpeville and Soweto killings.
  'south-africa': [
    [1899, 1902],
    [1914, 1918],
    [1939, 1945],
    [1960, 1960],
    [1976, 1976],
  ],
}
export const solemn = (map: string, year: number) =>
  (quiet[map] ?? american).some(([from, to]) => year >= from && year <= to)

const tales = [
  'A cow boarded the mail train at @. It had no ticket.',
  'The stationmaster at @ reports a train that arrived before it left.',
  'Passengers at @ swear that a headlight went by with no engine behind it.',
  'The clock at @ has struck thirteen. The noon train was on time.',
  'A goat at @ has eaten the timetable. Service has improved.',
]

const localTales: Record<string, string[]> = {
  'south-africa': [
    'An ostrich raced the train into @ and won by a neck.',
    'Springbok held up the train to @. The driver says he enjoyed the view.',
  ],
}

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
  if (solemn(map, year)) return ''
  if (month !== 3 || year % 3 || !served.length) return ''
  const turn = Math.floor(year / 3)
  const told = [...tales, ...(localTales[map] ?? [])]
  return told[turn % told.length].replace('@', served[turn % served.length])
}

// What crosses the map this month, if anything. Months count from 0.
export function visitor(map: string, year: number, month: number) {
  if (solemn(map, year)) return null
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
