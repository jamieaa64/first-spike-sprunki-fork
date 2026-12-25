// Names and figures are ours. The spread follows the original game: fast engines
// for mail and passengers, strong ones for long freight trains, better every
// few decades. Speed is tiles per second. Drag is the time each extra car adds.
export const engines = [
  engine('sparrow', 'Sparrow', 1848, 1600, 1, 0.12),
  engine('red-swift', 'Red Swift', 1868, 2900, 1.6, 0.12),
  engine('drover', 'Drover', 1877, 2400, 1.2, 0.04),
  engine('meteor', 'Meteor', 1892, 4200, 2.1, 0.1),
  engine('ox', 'Ox', 1903, 3800, 1.7, 0.03),
  engine('blue-arrow', 'Blue Arrow', 1937, 5500, 2.7, 0.06),
  engine('titan', 'Titan', 1950, 5600, 2.4, 0.02),
  engine('white-comet', 'White Comet', 1964, 8000, 3.5, 0.06),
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
  station: 40,
  segment: 4,
  car: 15,
  train: (price: number, cars: number, age: number) =>
    Math.round(price * (0.04 + 0.0075 * age)) + upkeep.car * cars,
}
// A maintenance shop, and the part of a train's upkeep left to pay in any fiscal
// period in which it passes through one. The original's shops also save 75%.
export const shopPrice = 400
export const shopRate = 0.25
// Charged each December on cash below zero, as in the original.
export const overdraftRate = 0.12
