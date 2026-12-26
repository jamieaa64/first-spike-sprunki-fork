// Small surprises that are nobody's business but the player's: news from
// elsewhere when it happened, tall tales in April, and the serpent.

type Headline = [year: number, month: number, text: string];
const america: Headline[] = [
  [1869, 5, "Word by telegraph from Utah: a golden spike joins East and West."],
  [1883, 11, "The railroads have put the whole country on standard time."],
  [1893, 5, "New York boasts that engine 999 has run at 112 mph."],
  [
    1900,
    4,
    "Casey Jones stayed at his brake in Mississippi, and every passenger lived.",
  ],
  [1934, 5, "A silver Zephyr has run from Denver to Chicago without a stop."],
];
const england: Headline[] = [
  [1829, 10, "Rocket has won the trials at Rainhill."],
  [1830, 9, "A railway has opened between Liverpool and Manchester."],
  [1863, 1, "London has put a railway under its streets."],
  [1938, 7, "Mallard has reached 126 mph, a record for steam."],
  [1963, 8, "Robbers have stopped the night mail and emptied it."],
];
const europe: Headline[] = [
  [1955, 3, "Two French electrics have run at about 200 mph."],
  [1964, 10, "Japan has opened a railway for trains at 130 mph."],
  [1977, 5, "The last through train has left Paris for Istanbul."],
  [1981, 9, "The TGV now runs between Paris and Lyon."],
];
const wires: Record<string, Headline[]> = { england, europe };

const tales = [
  "A cow boarded the mail train at @. It had no ticket.",
  "The stationmaster at @ reports a train that arrived before it left.",
  "Passengers at @ swear that a headlight went by with no engine behind it.",
  "The clock at @ has struck thirteen. The noon train was on time.",
  "A goat at @ has eaten the timetable. Service has improved.",
];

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
  );
  if (wire) return wire[2];
  if (month !== 3 || year % 3 || !served.length) return "";
  const turn = Math.floor(year / 3);
  return tales[turn % tales.length].replace("@", served[turn % served.length]);
}

// Whether something swims beside a ferry on this trip.
export const serpent = (train: number, trips: number) =>
  (train * 5 + trips) % 13 === 7;
