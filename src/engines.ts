// Names and figures are ours. The spread follows the original game: fast engines
// for mail and passengers, strong ones for long freight trains, better every
// few decades. Speed is tiles per second. Drag is the time each extra car adds.
export const engines = [
  engine('sparrow', 'Sparrow', 1848, 16000, 1, 0.12),
  engine('red-swift', 'Red Swift', 1868, 29000, 1.6, 0.12),
  engine('drover', 'Drover', 1877, 24000, 1.2, 0.04),
  engine('meteor', 'Meteor', 1892, 42000, 2.1, 0.1),
  engine('ox', 'Ox', 1903, 38000, 1.7, 0.03),
  engine('blue-arrow', 'Blue Arrow', 1937, 55000, 2.7, 0.06),
  engine('titan', 'Titan', 1950, 56000, 2.4, 0.02),
  engine('white-comet', 'White Comet', 1964, 80000, 3.5, 0.06),
]
function engine(
  id: string,
  name: string,
  year: number,
  price: number,
  speed: number,
  drag: number,
) {
  return { id, name, year, price, speed, drag }
}
export type Engine = (typeof engines)[number]
export const engineModel = (id: string) => engines.find((e) => e.id === id)
// Models stay in the shop for fifty years. Trains can run them for longer.
export const forSale = (model: Engine, year: number) =>
  model.year <= year && year < model.year + 50
export const catalog = (year: number) => engines.filter((e) => forSale(e, year))

// Dollars per year. An engine costs more to keep as it ages.
export const upkeep = {
  station: 400,
  segment: 40,
  car: 150,
  train: (price: number, cars: number, age: number) =>
    Math.round(price * (0.04 + 0.0075 * age)) + upkeep.car * cars,
}
// Charged each December on cash below zero, as in the original.
export const overdraftRate = 0.12
