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
  // Drupal. Its first site was to be "dorp", a village, and was typed as "drop".
  [
    2001,
    1,
    'Somebody in Antwerp is giving away a message board. It was to be named for a village, but a finger slipped, and it is named for a drop.',
  ],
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
// Wars get a line at each end. The lines about Aboriginal and Pacific Islander
// people and about who was kept out are plain ones, and say who did what. A line
// whose month is not known is printed in December.
const australia: Headline[] = [
  [1914, 8, 'War has begun in Europe, and Australia is part of it.'],
  [1918, 11, 'The war is over.'],
  [1939, 9, 'Australia is at war.'],
  [1945, 8, 'The war is over.'],
  [1861, 6, 'A mob has attacked Chinese miners at Lambing Flat.'],
  [1861, 11, 'The first Melbourne Cup has been run.'],
  [1869, 10, 'The Zig Zag now carries trains down to Lithgow.'],
  [1872, 10, 'The telegraph now links Australia to London.'],
  [1880, 2, 'Frozen Australian meat has reached London.'],
  [1883, 6, 'Rails from Sydney and Melbourne meet at Albury, on two gauges.'],
  [1884, 9, 'A dog named Bob has taken to riding the engines in South Australia.'],
  [1885, 8, 'A company has been formed to mine Broken Hill.'],
  [
    1886,
    12,
    "Coranderrk's Aboriginal residents have petitioned against new controls on their lives.",
  ],
  [1888, 1, 'A tramway now links Broken Hill with the line to Port Pirie.'],
  [1889, 5, 'A bridge now crosses the Hawkesbury River.'],
  [1889, 10, 'At Tenterfield, Henry Parkes has called for one nation.'],
  [1891, 1, 'Shearers in Queensland have gone on strike.'],
  [1893, 5, 'Banks have closed their doors.'],
  [1901, 1, 'Six colonies have become one Commonwealth.'],
  [1901, 12, 'A new law keeps out migrants who are not white.'],
  [1902, 4, 'Drought: the Darling River is drying up at Bourke.'],
  [
    1902,
    12,
    'Women have won the vote for the federal parliament, though most who are not white are still shut out.',
  ],
  [1906, 11, "Pacific Islanders who cut Queensland's cane now face deportation."],
  [1910, 10, 'Ten tunnels have replaced the Lithgow Zig Zag.'],
  [1913, 3, 'The new capital has been named Canberra.'],
  [1925, 7, 'Cars are now built at Geelong.'],
  [1927, 5, 'Parliament has opened in Canberra.'],
  [1930, 11, 'Phar Lap has won the Melbourne Cup.'],
  [1932, 3, 'Trains now cross the Sydney Harbour Bridge.'],
  [1937, 11, 'The Spirit of Progress now runs from Melbourne to Albury.'],
  [1938, 1, 'Aboriginal leaders have held a Day of Mourning in Sydney.'],
  [1939, 2, 'Families have walked off Cummeragunja reserve in protest.'],
  [1948, 11, 'The first Holden car has left the works.'],
  [1949, 10, 'Work has begun on the Snowy Mountains Scheme.'],
  [1956, 11, 'The Olympic Games have opened in Melbourne.'],
  [1962, 4, 'One train now runs all the way from Sydney to Melbourne.'],
  [1965, 2, 'Freedom Riders are touring New South Wales against segregation.'],
  [1966, 2, 'Dollars have replaced pounds.'],
  [1967, 5, 'More than nine voters in ten have voted to count Aboriginal people.'],
  [1969, 3, 'Gas now comes ashore from Bass Strait.'],
  [1970, 2, 'The Indian Pacific has left Sydney for Perth.'],
  [1972, 1, 'A Tent Embassy for land rights stands in Canberra.'],
  [1973, 10, 'The Sydney Opera House has opened.'],
  [1983, 9, "Australia II has won the America's Cup."],
  [1992, 6, "The High Court has found that Eddie Mabo's people held their land all along."],
  [1995, 11, 'One gauge now joins the mainland capitals.'],
  [2000, 9, 'The Olympic Games have opened in Sydney.'],
  [2008, 2, 'Parliament has apologized to the Stolen Generations.'],
]
// Plain lines too. A line whose month is not known is given November, so that it
// is printed in December.
const southAmerica: Headline[] = [
  [1870, 3, 'The war against Paraguay is over. A great part of its people are dead.'],
  [1876, 10, 'The railway has reached Tucumán.'],
  [1877, 11, 'One line now joins Rio de Janeiro and São Paulo.'],
  [1879, 2, 'Chile has taken Antofagasta. War follows with Bolivia and Peru.'],
  [1884, 11, 'Chile and Bolivia have signed a truce.'],
  [1885, 11, 'The line from Buenos Aires has reached Mendoza.'],
  [1888, 5, 'Slavery has been abolished in Brazil.'],
  [1889, 11, 'Brazil has become a republic.'],
  [1890, 11, 'A great London bank is failing on its Argentine loans.'],
  [1906, 2, 'The coffee states will buy up the crop to hold the price.'],
  [1907, 11, 'Soldiers have killed striking nitrate workers and their families in Iquique.'],
  [1910, 11, 'Trains now cross the Andes.'],
  [1919, 1, 'Police, soldiers and armed bands have killed hundreds during a strike in Buenos Aires.'],
  [1929, 10, 'Coffee prices have collapsed.'],
  [1930, 11, 'Armed revolts have changed the government in Argentina and Brazil.'],
  [1932, 11, 'Paraguay and Bolivia are at war in the Chaco.'],
  [1935, 11, 'The war in the Chaco is over.'],
  [1946, 11, 'Argentina is buying its foreign railways.'],
  [1948, 11, 'Uruguay is buying the British railways.'],
  [1957, 11, "Brazil's railways have been joined in one state company."],
  [1964, 4, 'The army has seized power in Brazil.'],
  [1973, 6, 'The army has taken power in Uruguay.'],
  [1973, 9, 'The army has seized power in Chile.'],
  [1976, 3, 'The army has seized power in Argentina. People are disappearing.'],
  [1979, 11, 'The last passenger train has crossed the Andes.'],
  [1984, 11, 'The Andes tunnel is closed to trains.'],
]
// Plain lines, with who ruled and what was done. A line whose month is not known
// is given November, so that it is printed in December. Earthquakes are left out.
const india: Headline[] = [
  [1857, 5, 'Soldiers at Meerut have risen against the East India Company. There is war across the north.'],
  [1858, 11, 'The British Crown now rules India. Fighting goes on in places.'],
  [1870, 3, 'Trains now run from Bombay to Calcutta.'],
  [1877, 11, 'Famine in the Deccan and the south. Millions are dying.'],
  [1881, 7, 'The little railway has reached Darjeeling.'],
  [1889, 11, 'A bridge spans the Indus at Sukkur.'],
  [1899, 11, 'The rains have failed. Famine across the west and the center.'],
  [1905, 10, 'The government has divided Bengal. Many refuse British goods in protest.'],
  [1911, 12, 'The capital is to move from Calcutta to Delhi. Bengal is to be one province again.'],
  [1919, 4, 'British troops have fired on an unarmed crowd in Amritsar. Hundreds are dead.'],
  [1925, 2, 'The first electric train has run out of Bombay.'],
  [1930, 4, 'Gandhi has walked to the sea and made salt, against the salt law.'],
  [1943, 11, 'Famine in Bengal. Well over half a million have died, perhaps far more.'],
  [1947, 8, 'India and Pakistan are independent. The land is divided. Millions are leaving their homes, and very many have been killed.'],
  [1947, 10, 'War has begun over Kashmir.'],
  [1948, 1, 'Mahatma Gandhi has been shot dead in Delhi.'],
  [1950, 1, 'India is a republic.'],
  [1951, 11, "India's railways are joined as one."],
  [1961, 12, 'Indian troops have taken Goa from Portugal.'],
  [1962, 10, 'War with China has begun in the mountains.'],
  [1962, 11, 'The fighting with China has stopped.'],
  [1965, 9, 'India and Pakistan are at war. A ceasefire follows.'],
  [1971, 3, 'The army of Pakistan has turned on the people of East Bengal. Millions are fleeing.'],
  [1971, 12, 'The war is over. Bangladesh is free.'],
  [1975, 4, "India's first satellite is in orbit."],
  [1975, 6, 'A state of emergency has been declared, and opponents jailed.'],
  [1977, 3, 'The emergency has ended.'],
  [1983, 6, 'India has won the cricket World Cup.'],
  [1984, 12, 'Poison gas from a factory in Bhopal has killed thousands.'],
  [1992, 4, 'The narrow and meter lines are to be made broad.'],
  [2002, 12, 'Delhi has its Metro.'],
]
const wires: Record<string, Headline[]> = {
  india,
  england,
  europe,
  japan,
  'south-africa': southAfrica,
  australia,
  'south-america': southAmerica,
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
  australia: european,
  // The rising, the famines, the two world wars, the killing at Amritsar,
  // partition, the later wars and 1984.
  india: [
    [1857, 1859],
    [1876, 1878],
    [1896, 1900],
    [1914, 1919],
    [1939, 1945],
    [1947, 1948],
    [1962, 1962],
    [1965, 1965],
    [1971, 1971],
    [1984, 1984],
  ],
  // War in the south and on the coast, the two years of killing named in the
  // news, the Chaco war and the years of two coups.
  'south-america': [
    [1864, 1870],
    [1879, 1884],
    [1907, 1907],
    [1919, 1919],
    [1932, 1935],
    [1973, 1973],
    [1976, 1976],
  ],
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

const cow = 'A cow boarded the mail train at @. It had no ticket.'
const tales = [
  cow,
  'The stationmaster at @ reports a train that arrived before it left.',
  'Passengers at @ swear that a headlight went by with no engine behind it.',
  'The clock at @ has struck thirteen. The noon train was on time.',
  'A goat at @ has eaten the timetable. Service has improved.',
  'The clerk at @ has cleared the cache. Nobody knows what was in it, but everything works again.',
]

const localTales: Record<string, string[]> = {
  // In memory of all who set out for Oregon by ox team, on a school computer.
  'western-usa': [
    'Half of @ is down with dysentery. The doctor blames the well, and the well blames the doctor.',
    'A wagon has reached @ after trying to ford the river. It lost two oxen, a spare axle and an argument with the ferryman.',
    'A hunter at @ shot far more buffalo than he could carry, and asks what the freight would be.',
  ],
  india: [
    'The stationmaster at @ reports that a monkey has taken his cap and will not discuss terms.',
    'A peacock stood on the line outside @ and showed the driver the whole of its tail. The mail ran late.',
    'The first rain of the year reached @. The guard stepped out to stand in it, and nobody complained.',
    'A lunch box from @ traveled three hundred miles and came home still warm, or so the porter says.',
    'A cricket match beside the line at @ held the train until the over was finished.',
    "The tea seller at @ knows every driver's sugar by heart.",
    'So many mangoes were loaded at @ that the whole train smelled of them for a week.',
  ],
  'south-america': [
    'A rhea raced the train into @ and would not say who won.',
    'Capybaras held up the train to @. They would not be hurried.',
    'A parrot at @ has learned the guard\'s call. Two trains have left early.',
  ],
  australia: [
    'A drop bear warning has been posted at @. Passengers are looking up.',
    'A platypus was seen near @. A visiting expert says somebody stitched it together.',
    'Kangaroos held up the evening train to @. They were in no hurry.',
  ],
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
    // December's news comes out as the next year begins.
    ([y, m]) => y + (m === 12 ? 1 : 0) === year && m % 12 === month,
  )
  if (wire) return wire[2]
  if (solemn(map, year)) return ''
  if (month !== 3 || year % 3 || !served.length) return ''
  const turn = Math.floor(year / 3)
  // The cow of the shared tales stays off the map of India, where no joke is
  // made of a sacred animal.
  const shared = map === 'india' ? tales.filter((tale) => tale !== cow) : tales
  const told = [...shared, ...(localTales[map] ?? [])]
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
  [/oregon trail/i, 'Pack spare axles. Do not ford the river, and do not drink from it.'],
  [/dysentery/i, 'The dining car has closed until further notice.'],
  [/titanic/i, 'The insurers would like a word about the name.'],
  [/drupal/i, 'Come for the railroad, stay for the community. There is a module for the rest.'],
]
export const quip = (name: string) =>
  names.find(([match]) => match.test(name))?.[1] ?? ''
export const rainbow = (name: string) => /rainbow/i.test(name)
// Whether a small blue drop rides on a train: one named for Drupal, or the first
// train of a railroad with that name.
export const dropAboard = (train: string, railroad: string, lead: boolean) =>
  /drupal/i.test(train) || (lead && /drupal/i.test(railroad))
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

// Whether a train that breaks down in the West does so in the old wagon way.
export const ailing = (map: string, train: number, month: number) =>
  map === 'western-usa' && (train * 5 + month) % 6 === 2

// Whether something swims beside a ferry on this trip.
export const serpent = (train: number, trips: number) =>
  (train * 5 + trips) % 13 === 7
