// Names and figures are ours. The spread follows the original game: fast engines
// for mail and passengers, strong ones for long freight trains, better every
// few decades. Speed is tiles per second. Drag is the time each extra car adds.
export const engines = [
  engine('cricket', 'Cricket', 1828, 900, 0.6, 0.3, 1850),
  engine('heron', 'Heron', 1836, 1250, 0.8, 0.18, 1865),
  engine('sparrow', 'Sparrow', 1848, 1600, 1, 0.12),
  engine('red-swift', 'Red Swift', 1868, 2900, 1.6, 0.12),
  engine('drover', 'Drover', 1877, 2400, 1.2, 0.04),
  engine('meteor', 'Meteor', 1892, 4200, 2.1, 0.1),
  engine('ox', 'Ox', 1903, 3800, 1.7, 0.03),
  engine('blue-arrow', 'Blue Arrow', 1937, 5500, 2.7, 0.06),
  engine('titan', 'Titan', 1950, 5600, 2.4, 0.02),
  engine('white-comet', 'White Comet', 1964, 8000, 3.5, 0.06),
]
function engine<Id extends string>(
  id: Id,
  name: string,
  year: number,
  price: number,
  speed: number,
  drag: number,
  last = year + 49,
) {
  return { id, name, year, price, speed, drag, last }
}
export type Engine = (typeof engines)[number]
export const engineModel = (id: string) => engines.find((e) => e.id === id)
// Models stay in the shop for fifty years unless given a last year. Trains can
// run them for longer.
export const lastSaleYear = (model: Engine) => model.last
export const forSale = (model: Engine, year: number) =>
  model.year <= year && year < lastSaleYear(model) + 1
export const catalog = (year: number) => engines.filter((e) => forSale(e, year))

// Effort is the level distance in tiles plus the cost of climbing.
export const travelSeconds = (effort: number, model: Engine, cars: number) =>
  Math.ceil((effort * (1 + model.drag * Math.max(0, cars - 1))) / model.speed)

// Dollars per year. An engine costs more to keep as it ages.
export const upkeep = {
  segment: 4,
  car: 15,
  train: (price: number, cars: number, age: number) =>
    Math.round(price * (0.04 + 0.0075 * age)) + upkeep.car * cars,
}
// Charged each December on cash below zero, as in the original.
export const overdraftRate = 0.12
