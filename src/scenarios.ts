import type { Cargo, Industry } from './market.ts'

const camp: Industry = {
  id: 'camp',
  price: 1700,
  name: 'Logging camp',
  output: 'Timber',
  buys: ['Grain', 'Furniture', 'Mail'],
}
const sawmill: Industry = {
  id: 'sawmill',
  price: 3400,
  name: 'Sawmill',
  output: 'Lumber',
  input: 'Timber',
  buys: ['Timber', 'Grain', 'Mail'],
}
const farm: Industry = {
  id: 'farm',
  price: 3400,
  name: 'Farm',
  output: 'Grain',
  buys: ['Lumber', 'Furniture', 'Mail'],
}
const workshop: Industry = {
  id: 'workshop',
  price: 6800,
  name: 'Workshop',
  output: 'Furniture',
  input: 'Lumber',
  buys: ['Lumber', 'Ore', 'Grain', 'Mail'],
}
const mine: Industry = {
  id: 'mine',
  name: 'Mine',
  output: 'Ore',
  buys: ['Timber', 'Grain', 'Furniture', 'Mail'],
}
export const industries = [camp, sawmill, farm, workshop, mine]
const town = (
  id: string,
  name: string,
  col: number,
  row: number,
  demand: number,
) => ({
  id,
  name,
  col,
  row,
  demand,
})
// A farm, camp or mine away from any town. A station there only sends its raw
// goods. Keep it at least four tiles from every town.
const place = (
  id: string,
  name: string,
  col: number,
  row: number,
  industry: Industry,
) => ({ id, name, col, row, industry })
const site = (col: number, row: number, industry: Industry) => ({
  col,
  row,
  industry,
})

export type Scenario = {
  id: string
  title: string
  hint: string
  cols: number
  rows: number
  seed: number
  cash: number
  year: number
  secondsPerMonth: number
  // The most rivals that can appear.
  rivals: number
  river: (pixelY: number) => number
  // Mountains, which cost more to lay track in.
  hills: (col: number, row: number) => boolean
  // Lower hills: column, row, height and radius of each.
  knolls: [col: number, row: number, height: number, radius: number][]
  towns: ReturnType<typeof town>[]
  places: ReturnType<typeof place>[]
  // Industries in and beside the towns.
  sites: ReturnType<typeof site>[]
  contract?: { cargo: Cargo; loads: number }
}

export const valley: Scenario = {
  id: 'iron-valley',
  title: 'Iron Valley',
  cols: 22,
  rows: 14,
  seed: 723,
  cash: 8500,
  year: 1872,
  secondsPerMonth: 20,
  rivals: 1,
  hint: 'Start with timber from Pine Ridge to Mill Creek. Take lumber to Kingsport to make furniture.',
  river: (h) => 510 + 36 * Math.sin(h / 61) + 14 * Math.cos(h / 26),
  hills: (col, row) => col >= 14 && row < 3,
  knolls: [
    [3.8, 7.3, 2.6, 1.2],
    [7, 9, 2.2, 1.3],
    [15, 9, 2.6, 1.4],
    [17, 6.5, 3.6, 1.6],
  ],
  towns: [
    town('pine-ridge', 'Pine Ridge', 3, 3, 6),
    town('mill-creek', 'Mill Creek', 9, 7, 4),
    town('fairfield', 'Fairfield', 5, 11, 3),
    town('kingsport', 'Kingsport', 18, 10, 9),
    town('iron-hill', 'Iron Hill', 16, 3, 2),
  ],
  places: [
    place('birch-camp', 'Birch Camp', 8, 2, camp),
    place('meadow-farm', 'Meadow Farm', 20, 6, farm),
    place('west-pit', 'West Pit', 1, 7, mine),
  ],
  sites: [
    site(3, 3, camp),
    site(9, 7, sawmill),
    site(5, 11, farm),
    site(18, 10, workshop),
    site(16, 3, mine),
    site(5, 3, farm),
  ],
}

export const bend: Scenario = {
  id: 'cedar-bend',
  title: 'Cedar Bend',
  cols: 28,
  rows: 17,
  seed: 3841,
  cash: 9500,
  year: 1872,
  secondsPerMonth: 20,
  rivals: 2,
  hint: 'Haul timber from Greenbank to Alder Mill. Bridge the river to supply Easton with lumber, then sell furniture to a farm or mine.',
  river: (h) => 560 + 70 * Math.sin(h / 90) - 24 * Math.cos(h / 35),
  hills: (col, row) => (col < 7 && row < 4) || (col >= 22 && row >= 13),
  knolls: [
    [7, 7.5, 2.3, 1.2],
    [9.6, 10, 3.4, 1.6],
    [6.5, 11.5, 2.4, 1.3],
    [19, 6, 3.5, 1.5],
    [21.7, 7.5, 2.6, 1.2],
    [20.6, 11.6, 3.2, 1.5],
  ],
  contract: { cargo: 'Furniture', loads: 10 },
  towns: [
    town('westfield', 'Westfield', 3, 3, 3),
    town('greenbank', 'Greenbank', 4, 9, 5),
    town('alder-mill', 'Alder Mill', 10, 6, 4),
    town('dale', 'Dale', 9, 14, 2),
    town('easton', 'Easton', 18, 9, 10),
    town('larch', 'Larch', 20, 3, 3),
    town('granary', 'Granary', 25, 6, 5),
    town('coal-bluff', 'Coal Bluff', 23, 14, 2),
  ],
  places: [
    place('spruce-camp', 'Spruce Camp', 8, 2, camp),
    place('south-farm', 'South Farm', 17, 14, farm),
    place('hollow-mine', 'Hollow Mine', 3, 14, mine),
  ],
  sites: [
    site(3, 3, mine),
    site(4, 9, camp),
    site(10, 6, sawmill),
    site(9, 14, farm),
    site(18, 9, workshop),
    site(20, 3, camp),
    site(25, 6, farm),
    site(23, 14, mine),
    site(20, 9, mine),
  ],
}
export const scenarios = [valley, bend]
