// Types that ran in the United States, from the year each one appeared unless
// docs/research.md says otherwise. Prices, speeds and last years are ours. Fast
// engines suit mail and passengers, strong ones long freight trains. Speed is
// tiles per second. Drag is the time each extra car adds.
const america = [
  engine('best-friend', 'Best Friend', 1830, 900, 0.6, 0.3, 1840),
  engine('grasshopper', 'Grasshopper', 1832, 1000, 0.5, 0.12, 1850),
  engine('norris', 'Norris 4-2-0', 1836, 1250, 0.8, 0.18, 1860),
  engine('american', 'American 4-4-0', 1845, 1600, 1, 0.12, 1897),
  engine('camel', 'Camel 0-8-0', 1848, 1900, 0.8, 0.04, 1873),
  engine('mogul', 'Mogul 2-6-0', 1860, 2000, 1.1, 0.08, 1909),
  engine('consolidation', 'Consolidation 2-8-0', 1866, 2400, 1.15, 0.035, 1915),
  engine('ten-wheeler', 'Ten-Wheeler 4-6-0', 1868, 2900, 1.6, 0.12, 1917),
  engine('atlantic', 'Atlantic 4-4-2', 1894, 4200, 2.1, 0.1, 1930),
  engine('pacific', 'Pacific 4-6-2', 1902, 4700, 2.2, 0.08, 1945),
  engine('mikado', 'Mikado 2-8-2', 1904, 3800, 1.7, 0.03, 1949),
  engine('berkshire', 'Berkshire 2-8-4', 1925, 4900, 2, 0.025, 1949),
  engine('hudson', 'Hudson 4-6-4', 1927, 5200, 2.5, 0.07, 1949),
  engine('e-unit', 'E-unit', 1937, 5500, 2.7, 0.06, 1966),
  engine('f-unit', 'F-unit', 1939, 5300, 2.2, 0.02, 1960),
  engine('gp7', 'GP7', 1949, 5600, 2.4, 0.02, 1975),
  engine('sd40', 'SD40', 1966, 6800, 2.6, 0.012),
  engine('fp45', 'FP45', 1967, 8000, 3.2, 0.05),
]
// Types that ran in Britain, sold from the year docs/research.md gives.
const britain = [
  engine('royal-george', 'Royal George 0-6-0', 1828, 2550, 0.45, 0.12, 1857),
  engine('planet', 'Planet 2-2-0', 1830, 3450, 0.7, 0.22, 1845),
  engine('patentee', 'Patentee 2-2-2', 1834, 4200, 0.85, 0.16, 1860),
  engine('iron-duke', 'Iron Duke 4-2-2', 1847, 6600, 1.4, 0.15, 1880),
  engine('dx-goods', 'DX Goods 0-6-0', 1858, 6300, 1, 0.045, 1905),
  engine('stirling', 'Stirling Single 4-2-2', 1870, 9000, 1.75, 0.14, 1915),
  engine('midland-spinner', 'Midland Spinner 4-2-2', 1887, 10200, 2.05, 0.17, 1920),
  engine('webb', 'Webb Compound 0-8-0', 1893, 8100, 1.2, 0.022, 1945),
  engine('claud-hamilton', 'Claud Hamilton 4-4-0', 1900, 11400, 2, 0.1, 1940),
  engine('gresley-a1', 'Gresley A1 4-6-2', 1922, 15000, 2.4, 0.065, 1952),
  engine('stanier-8f', 'Stanier 8F 2-8-0', 1935, 13200, 1.8, 0.025, 1966),
  engine('a4', 'A4 4-6-2', 1935, 16800, 2.75, 0.06, 1966),
  engine('class-47', 'Class 47', 1962, 19800, 2.6, 0.015),
]
// What the shops of each part of the world sell.
export const stocks = { america, britain }
export type Stock = keyof typeof stocks
// Every type once, though two parts of the world can share one.
export const engines = [...new Set(Object.values(stocks).flat())]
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
export type Engine = (typeof stocks)[Stock][number]
export const engineModel = (id: string) => engines.find((e) => e.id === id)
// Models stay in the shop for fifty years unless given a last year. Trains can
// run them for longer.
export const lastSaleYear = (model: Engine) => model.last
export const forSale = (model: Engine, year: number) =>
  model.year <= year && year < lastSaleYear(model) + 1
export const catalog = (year: number, stock: readonly Engine[] = america) =>
  stock.filter((e) => forSale(e, year))

// How hard a climb is for this train, next to an American with three cars. An
// engine that feels each extra car little on the level climbs well too.
export const strain = (model: Engine, cars: number) =>
  (2.5 * model.drag * (cars + 1)) / (1 + model.drag * Math.max(0, cars - 1))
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
// Old engines break down on the line. The chance each year grows from the
// tenth year on, up to a limit. A serviced engine runs a quarter of it.
export const soundYears = 10
export const breakdownChance = (age: number, serviced: boolean) =>
  Math.min(0.6, 0.03 * Math.max(0, age - soundYears)) * (serviced ? 0.25 : 1)
// Seconds a broken engine stands before it runs again.
export const repairTime = 10
// Charged each December on cash below zero, as in the original.
export const overdraftRate = 0.12
