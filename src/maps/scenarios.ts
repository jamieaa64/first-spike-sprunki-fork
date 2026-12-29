import {
  easternHomes,
  englandHomes,
  europeHomes,
  japanHomes,
  westernHomes,
} from './homes.ts'
import {
  australiaPorts,
  easternPorts,
  englandPorts,
  europePorts,
  indiaPorts,
  japanPorts,
  southAfricaPorts,
  southAmericaPorts,
  westernPorts,
} from './ports.ts'
import type { Cargo, Industry } from '../rules/market.ts'
import type { Stock } from '../engines/engines.ts'
import { historicSize } from '../rules/growth.ts'
import {
  britishCompanies,
  europeanCompanies,
  japaneseCompanies,
  australianCompanies,
  southAmericanCompanies,
  southAfricanCompanies,
  indianCompanies,
} from '../rules/rivals.ts'
import * as east from './regions/eastern-usa.ts'
import * as west from './regions/western-usa.ts'
import * as albion from './regions/england.ts'
import * as centre from './regions/europe.ts'
import * as nippon from './regions/japan.ts'
import * as cape from './regions/south-africa.ts'
import * as austral from './regions/australia.ts'
import * as andes from './regions/south-america.ts'
import * as bharat from './regions/india.ts'

// Every industry of every map. Each map follows the same few trades under other
// names, as the three economies of the original do. A works stands in a town and
// turns what is brought into something else. The rest stand on the land or by the
// water. Prices are the original's, and so is what can be built.
const camp: Industry = { id: 'camp', name: 'Logging camp', output: 'Timber', hills: true, price: 200000 }
const farm: Industry = { id: 'farm', name: 'Farm', output: 'Grain', price: 400000 }
const mine: Industry = { id: 'mine', name: 'Coal mine', output: 'Coal', hills: true, price: 200000 }
const flourmill: Industry = { id: 'flourmill', name: 'Flour mill', input: 'Grain', output: 'Food', price: 400000 }
const papermill: Industry = { id: 'papermill', name: 'Paper mill', input: 'Timber', output: 'Paper', price: 400000 }
const steelworks: Industry = { id: 'steelworks', name: 'Steel mill', input: 'Coal', output: 'Steel', price: 600000 }
const factory: Industry = { id: 'factory', name: 'Factory', input: 'Steel', output: 'Merchandise', price: 800000 }
export const industries: Industry[] = [
  camp, farm, mine, flourmill, papermill, steelworks, factory,
  // Shared by most maps.
  { id: 'ranch', name: 'Cattle ranch', output: 'Livestock', land: 'low', price: 200000 },
  { id: 'packer', name: 'Packing plant', input: 'Livestock', output: 'Food', price: 400000 },
  { id: 'well', name: 'Oil well', output: 'Oil', price: 400000 },
  { id: 'refinery', name: 'Refinery', input: 'Oil', output: 'Merchandise', price: 600000 },
  { id: 'oremine', name: 'Ore mine', output: 'Ore', land: 'high' },
  { id: 'smelter', name: 'Copper works', input: 'Ore', output: 'Merchandise', price: 400000 },
  // The original's American harbors and power plants, by its economy chart. A
  // landing only ships goods away.
  { id: 'seaport', name: 'Harbor', output: 'Merchandise', turns: [['Grain', 'Food'], ['Coal', 'Steel']], land: 'coast' },
  { id: 'landing', name: 'River landing', takes: ['Grain', 'Coal'], land: 'river' },
  { id: 'powerplant', name: 'Power plant', turns: [['Coal', 'Steel'], ['Timber', 'Paper'], ['Oil', 'Merchandise']], price: 1000000 },
  // The same on the maps the original never had, without what they lack.
  { id: 'powerstation', name: 'Power plant', turns: [['Coal', 'Steel']], takes: ['Timber'], price: 1000000 },
  { id: 'coalplant', name: 'Power plant', turns: [['Coal', 'Steel']], price: 1000000 },
  // Europe's own.
  { id: 'sheepfarm', name: 'Sheep farm', output: 'Wool', price: 200000 },
  { id: 'woolmill', name: 'Woolen mill', input: 'Wool', output: 'Textiles', price: 400000 },
  { id: 'vineyard', name: 'Vineyard', output: 'Grapes', land: 'low', price: 400000 },
  { id: 'winery', name: 'Winery', input: 'Grapes', output: 'Wine', price: 400000 },
  { id: 'nitratepit', name: 'Nitrate pit', output: 'Nitrates' },
  { id: 'chemworks', name: 'Chemical works', input: 'Nitrates', output: 'Fertilizer', price: 600000 },
  { id: 'armsworks', name: 'Arms works', input: 'Steel', output: 'Armaments', price: 800000 },
  { id: 'fort', name: 'Fort', takes: ['Armaments'], city: true },
  { id: 'powerhouse', name: 'Power plant', turns: [['Coal', 'Steel'], ['Nitrates', 'Fertilizer']], price: 1000000 },
  { id: 'harbor', name: 'Harbor', output: 'Wool', takes: ['Wine', 'Armaments'], land: 'coast' },
  // England's own. Coal was its chief export.
  { id: 'dock', name: 'Harbor', output: 'Cotton', more: ['Hops'], takes: ['Merchandise', 'Coal'], land: 'coast' },
  { id: 'wharf', name: 'River landing', takes: ['Merchandise', 'Coal'], land: 'river' },
  { id: 'textiles', name: 'Textile mill', input: 'Cotton', output: 'Textiles', price: 400000 },
  { id: 'hopgarden', name: 'Hop garden', output: 'Hops', land: 'low', price: 400000 },
  { id: 'brewery', name: 'Brewery', input: 'Hops', output: 'Beer', price: 400000 },
  { id: 'flock', name: 'Sheep farm', output: 'Livestock', price: 200000 },
  { id: 'saltworks', name: 'Salt mine', output: 'Chemicals', price: 200000 },
  { id: 'chemplant', name: 'Chemical works', input: 'Chemicals', output: 'Merchandise', price: 600000 },
  // Glass and pottery need nothing brought in, and are made in a town.
  { id: 'glassworks', name: 'Glass works', output: 'Merchandise', city: true, price: 400000 },
  // Japan's own.
  { id: 'paddy', name: 'Rice farm', output: 'Rice', land: 'low', price: 400000 },
  { id: 'sakebrewery', name: 'Sake brewery', input: 'Rice', output: 'Sake', price: 400000 },
  { id: 'mulberry', name: 'Silk farm', output: 'Cocoons', land: 'high', price: 400000 },
  { id: 'silkmill', name: 'Silk mill', input: 'Cocoons', output: 'Silk', price: 400000 },
  { id: 'fishery', name: 'Fishing port', output: 'Fish', land: 'coast' },
  { id: 'treatyport', name: 'Harbor', output: 'Merchandise', turns: [['Coal', 'Steel']], takes: ['Silk'], land: 'coast' },
  // South Africa's and Australia's own. A gold mine crushes its own ore, so it
  // sends out bullion.
  { id: 'goldmine', name: 'Gold mine', output: 'Metal', takes: ['Coal', 'Timber'] },
  { id: 'diamondmine', name: 'Diamond mine', output: 'Diamonds', takes: ['Coal', 'Timber'] },
  { id: 'cutter', name: 'Diamond works', input: 'Diamonds', output: 'Merchandise', price: 600000 },
  { id: 'exportharbor', name: 'Harbor', output: 'Merchandise', turns: [['Coal', 'Steel']], takes: ['Wool', 'Metal', 'Diamonds'], land: 'coast' },
  { id: 'woolport', name: 'Harbor', output: 'Merchandise', turns: [['Grain', 'Food'], ['Coal', 'Steel']], takes: ['Wool', 'Metal'], land: 'coast' },
  // South America's own. An ore pit stands on any ground.
  { id: 'coffeeestate', name: 'Coffee estate', output: 'Coffee', price: 400000 },
  { id: 'orepit', name: 'Ore mine', output: 'Ore' },
  { id: 'coffeeport', name: 'Harbor', output: 'Merchandise', turns: [['Grain', 'Food'], ['Coal', 'Steel']], takes: ['Coffee', 'Nitrates', 'Ore'], land: 'coast' },
  // India's own. Its cotton and tea grow on high ground and low.
  { id: 'uplandcotton', name: 'Cotton farm', output: 'Cotton', price: 400000 },
  { id: 'jutefarm', name: 'Jute farm', output: 'Jute', land: 'low', price: 400000 },
  { id: 'jutemill', name: 'Jute mill', input: 'Jute', output: 'Textiles', price: 400000 },
  { id: 'valleyteagarden', name: 'Tea garden', output: 'Tea', price: 400000 },
  { id: 'juteport', name: 'Harbor', output: 'Merchandise', turns: [['Grain', 'Food'], ['Coal', 'Steel']], takes: ['Jute', 'Cotton', 'Tea'], land: 'coast' },
  // Our own, as the original has landings only in America and England.
  { id: 'rhinequay', name: 'River landing', takes: ['Coal', 'Wine'], land: 'river' },
  { id: 'ghat', name: 'River landing', takes: ['Grain', 'Jute', 'Coal'], land: 'river' },
  { id: 'paddlewharf', name: 'River landing', takes: ['Wool', 'Grain'], land: 'river' },
]
// The industries that a map has from its first year.
export const commonKinds = ({ common }: { common: string[] }) =>
  industries.filter(({ id }) => common.includes(id))
// All that a map has in a given year.
export const kindsIn = (
  { common, later }: { common: string[]; later: Record<string, number> },
  year: number,
) => industries.filter(({ id }) => common.includes(id) || later[id] <= year)
export type History = { founded: number; since: number; sizes: number[]; people: number[] }
const town = (
  id: string,
  name: string,
  col: number,
  row: number,
  demand: number,
  // On a region: the year it was founded if after the start, and its size in
  // history from the year `since` and every tenth year after, with its people.
  history?: History,
) => ({
  id,
  name,
  col,
  row,
  demand,
  history,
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

// The rules of a map whose railways are meant to run east and west: pay by
// direction, cheaper bonds, and a bonus for one line that joins any two towns of
// these lists, by ID.
export type Frontier = { east: string[]; west: string[]; bonus: number }

export type Scenario = {
  id: string
  title: string
  hint: string
  cols: number
  rows: number
  seed: number
  cash: number
  year: number
  // The years a new game can begin in, on a region. The first is `year`.
  starts?: number[]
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
  // The other industries of this map, by ID, and the year each arrives. Those of
  // the first year or before are there from the start.
  later: Record<string, number>
  // Industries whose trade shrinks, by ID, and the last good year. The last of a
  // kind stays.
  fades?: Record<string, number>
  // The industries that are there from the start, by ID.
  common: string[]
  // What the people of the towns buy, beside mail and passengers.
  wants: Cargo[]
  // Industries keep to land that has a town on it, be it one island or several.
  mainland?: true
  // Industries that keep to one part of the map: the kind, and the IDs of the
  // towns it stands around, once they are founded.
  homes?: Record<string, string[]>
  contract?: { cargo: Cargo; loads: number }
  // A real region, square by square, in place of the river, hills and knolls.
  // Its industries are dealt out by resources.ts. See regions/.
  terrain?: string[]
  frontier?: Frontier
  // Whose engines the shops sell, and the sign for money. American ones and
  // dollars if not given.
  stock?: Stock
  currency?: string
  // Another sign for a game that begins in this year or later. It never changes
  // during a game.
  newCurrency?: [year: number, sign: string]
  // The railroads that can compete here. The American ones if not given.
  companies?: { id: string; name: string; president: string }[]
  // How long a square reads on screen. Two miles if not given.
  milesPerSquare?: number
}

export const valley: Scenario = {
  id: 'iron-valley',
  title: 'Iron Valley',
  common: ['farm', 'flourmill', 'camp', 'mine', 'papermill', 'steelworks', 'factory'],
  later: {},
  wants: ['Food', 'Paper', 'Merchandise'],
  cols: 22,
  rows: 14,
  seed: 723,
  cash: 1000000,
  year: 1872,
  secondsPerMonth: 20,
  rivals: 1,
  hint: 'Start with timber from Pine Ridge to Mill Creek. Kingsport buys the paper made from it.',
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
    site(9, 7, papermill),
    site(5, 11, farm),
    site(8, 7, flourmill),
    site(18, 10, flourmill),
    site(16, 3, mine),
    site(5, 3, farm),
    site(18, 11, steelworks),
    site(5, 12, factory),
  ],
}

export const bend: Scenario = {
  id: 'cedar-bend',
  title: 'Cedar Bend',
  common: ['farm', 'flourmill', 'camp', 'mine', 'papermill', 'steelworks', 'factory'],
  later: { ranch: 1874, packer: 1874 },
  wants: ['Food', 'Paper', 'Merchandise'],
  cols: 28,
  rows: 17,
  seed: 3841,
  cash: 1000000,
  year: 1872,
  secondsPerMonth: 20,
  rivals: 2,
  hint: 'Haul timber from Greenbank to Alder Mill. Bridge the river to sell the paper in Easton.',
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
  contract: { cargo: 'Paper', loads: 10 },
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
    site(10, 6, papermill),
    site(9, 14, farm),
    site(18, 9, flourmill),
    site(20, 3, camp),
    site(25, 6, farm),
    site(23, 14, mine),
    site(20, 9, mine),
    site(25, 7, steelworks),
    site(10, 14, factory),
  ],
}
// The large map. A western range and an eastern one each leave a way around.
export const territory: Scenario = {
  id: 'great-divide',
  title: 'Great Divide',
  common: ['farm', 'flourmill', 'camp', 'mine', 'papermill', 'steelworks', 'factory'],
  later: { ranch: 1874, packer: 1874 },
  wants: ['Food', 'Paper', 'Merchandise'],
  cols: 64,
  rows: 40,
  seed: 5077,
  cash: 1000000,
  year: 1872,
  secondsPerMonth: 20,
  rivals: 2,
  hint: 'Start with timber from Harrow to Stillwater. Take the paper on to Marlow.',
  river: (h) => 1180 + 150 * Math.sin(h / 230) + 30 * Math.cos(h / 70),
  hills: (col, row) =>
    (row < 13 && Math.abs(col - 18 + 0.3 * row) < 1.8) ||
    (row > 17 &&
      row !== 27 &&
      row !== 28 &&
      Math.abs(col - 49 - 0.2 * (row - 28)) < 1.8),
  knolls: [
    [8, 20, 3, 1.8],
    [19, 30, 3.4, 2],
    [27, 10, 2.6, 1.4],
    [18, 18.5, 2.4, 1.4],
    [43, 11, 3.6, 2],
    [42, 30, 3, 1.8],
    [53, 25, 2.6, 1.6],
    [52, 6, 3, 1.8],
    [61, 15, 3.2, 1.8],
    [30, 37, 2.4, 1.3],
  ],
  towns: [
    town('harrow', 'Harrow', 6, 5, 5),
    town('stillwater', 'Stillwater', 10, 11, 4),
    town('colby', 'Colby', 4, 16, 3),
    town('marlow', 'Marlow', 13, 18, 8),
    town('redfield', 'Redfield', 6, 24, 3),
    town('ashford', 'Ashford', 14, 27, 4),
    town('port-lomas', 'Port Lomas', 23, 33, 9),
    town('cutler', 'Cutler', 8, 34, 3),
    town('norwood', 'Norwood', 24, 5, 4),
    town('brandt', 'Brandt', 23, 14, 5),
    town('linden', 'Linden', 22, 23, 3),
    town('eastmoor', 'Eastmoor', 37, 8, 5),
    town('halloway', 'Halloway', 38, 17, 10),
    town('dunmore', 'Dunmore', 36, 26, 4),
    town('vesper', 'Vesper', 40, 34, 3),
    town('quarry-bend', 'Quarry Bend', 47, 5, 3),
    town('sable-creek', 'Sable Creek', 47, 13, 4),
    town('union-fork', 'Union Fork', 57, 10, 6),
    town('garrison', 'Garrison', 58, 21, 4),
    town('cape-orchard', 'Cape Orchard', 56, 32, 7),
  ],
  places: [
    place('pike-camp', 'Pike Camp', 11, 3, camp),
    place('upper-pit', 'Upper Pit', 20, 9, mine),
    place('long-acre', 'Long Acre', 17, 22, farm),
    place('fen-camp', 'Fen Camp', 33, 21, camp),
    place('gray-pit', 'Gray Pit', 43, 23, mine),
    place('prairie-farm', 'Prairie Farm', 52, 16, farm),
    place('tall-pines', 'Tall Pines', 61, 27, camp),
    place('low-meadow', 'Low Meadow', 33, 35, farm),
  ],
  sites: [
    site(6, 5, camp),
    site(10, 11, papermill),
    site(4, 16, farm),
    site(13, 18, flourmill),
    site(6, 24, camp),
    site(14, 27, papermill),
    site(23, 33, flourmill),
    site(8, 34, farm),
    site(24, 5, camp),
    site(23, 14, papermill),
    site(22, 23, mine),
    site(37, 8, farm),
    site(38, 17, flourmill),
    site(36, 26, camp),
    site(40, 34, mine),
    site(47, 5, mine),
    site(47, 13, papermill),
    site(57, 10, farm),
    site(58, 21, camp),
    site(56, 32, flourmill),
    site(25, 33, farm),
    site(40, 17, mine),
    site(24, 14, steelworks),
    site(58, 10, steelworks),
    site(14, 18, factory),
    site(38, 8, factory),
  ],
}
// A city's size in a year. It is 0 until the city is founded.
const sizeIn = (
  { founded, since, sizes }: { founded: number; since: number; sizes: number[] },
  year: number,
) =>
  founded > year
    ? 0
    : Math.max(1, Math.round(historicSize(sizes, year - since)))
// Their figures begin in `since`, which may be before the map's first year.
const settlements = (
  cities: typeof east.cities,
  since: number,
  year = since,
) =>
  cities.map(([id, name, col, row, founded, sizes, people]) => {
    const history = { founded, since, sizes, people }
    return town(id, name, col, row, sizeIn(history, year), history)
  })
// The eastern half of North America, from real terrain and real cities.
export const eastern: Scenario = {
  id: 'eastern-usa',
  title: 'Eastern USA',
  starts: [1830, 1870, 1900, 1930],
  common: ['farm', 'flourmill', 'ranch', 'packer', 'camp', 'papermill', 'mine', 'steelworks', 'factory', 'seaport', 'landing'],
  later: { well: 1860, refinery: 1860, powerplant: 1882 },
  wants: ['Food', 'Paper', 'Merchandise'],
  homes: { ...easternHomes, ...easternPorts },
  cols: 256,
  rows: 192,
  seed: 1830,
  cash: 1000000,
  year: 1830,
  secondsPerMonth: 20,
  rivals: 3,
  hint: 'Join two cities a short way apart, or take grain to a flour mill nearby.',
  terrain: east.terrain,
  milesPerSquare: 6.25,
  river: () => -1,
  hills: () => false,
  knolls: [],
  // One that is not founded yet has nobody.
  towns: settlements(east.cities, 1830),
  places: [],
  sites: [],
}
// From the Mississippi to the Pacific. Mines, smelters and ranches are there from
// the start, and most towns of the plains and mountains are not.
export const western: Scenario = {
  id: 'western-usa',
  title: 'Western USA',
  starts: [1866, 1890, 1920],
  common: ['farm', 'flourmill', 'ranch', 'packer', 'camp', 'papermill', 'mine', 'steelworks', 'factory', 'well', 'refinery', 'seaport', 'landing'],
  later: { powerplant: 1882 },
  wants: ['Food', 'Paper', 'Merchandise'],
  homes: { ...westernHomes, ...westernPorts },
  cols: 256,
  rows: 192,
  seed: 1866,
  cash: 1000000,
  year: 1866,
  secondsPerMonth: 20,
  rivals: 3,
  hint: 'Join two cities a short way apart, or take cattle to a packing plant nearby.',
  terrain: west.terrain,
  // The eastern ones stand on the far bank of the Mississippi.
  frontier: {
    east: [
      'chicago',
      'milwaukee',
      'green-bay',
      'la-crosse',
      'peoria',
      'quincy',
      'memphis',
      'vicksburg',
      'baton-rouge',
      'new-orleans',
    ],
    west: [
      'seattle',
      'tacoma',
      'san-francisco',
      'santa-barbara',
      'los-angeles',
      'san-diego',
    ],
    bonus: 1000000,
  },
  milesPerSquare: 8,
  river: () => -1,
  hills: () => false,
  knolls: [],
  towns: settlements(west.cities, 1866),
  places: [],
  sites: [],
}
// England, Wales and the south of Scotland.
export const england: Scenario = {
  id: 'england',
  title: 'England',
  starts: [1828, 1870, 1900, 1930],
  common: ['mine', 'steelworks', 'factory', 'saltworks', 'chemplant', 'dock', 'wharf', 'textiles', 'hopgarden', 'brewery', 'flock', 'glassworks'],
  later: {},
  wants: ['Beer', 'Livestock', 'Textiles'],
  stock: 'britain',
  companies: britishCompanies,
  currency: '£',
  homes: { ...englandHomes, ...englandPorts },
  cols: 256,
  rows: 192,
  seed: 1828,
  cash: 1000000,
  year: 1828,
  secondsPerMonth: 20,
  rivals: 3,
  hint: 'Join two towns a short way apart, or take hops to a brewery nearby.',
  terrain: albion.terrain,
  mainland: true,
  milesPerSquare: 2.35,
  river: () => -1,
  hills: () => false,
  knolls: [],
  towns: settlements(albion.cities, 1828),
  places: [],
  sites: [],
}
// From Brittany to Hungary and from Jutland to central Italy. The world wars
// are not modeled.
export const europe: Scenario = {
  id: 'europe',
  title: 'Central Europe',
  mainland: true,
  starts: [1900, 1925, 1950],
  common: ['mine', 'steelworks', 'armsworks', 'fort', 'sheepfarm', 'woolmill', 'vineyard', 'winery', 'nitratepit', 'chemworks', 'harbor', 'rhinequay', 'powerhouse'],
  later: {},
  wants: ['Wine', 'Textiles', 'Fertilizer'],
  homes: { ...europeHomes, ...europePorts },
  cols: 256,
  rows: 192,
  seed: 1900,
  cash: 1000000,
  year: 1900,
  secondsPerMonth: 20,
  rivals: 3,
  hint: 'Join two cities a short way apart, or take coal to a steel mill nearby.',
  terrain: centre.terrain,
  milesPerSquare: 5.5,
  stock: 'europe',
  currency: '£',
  companies: europeanCompanies,
  river: () => -1,
  hills: () => false,
  knolls: [],
  towns: settlements(centre.cities, 1900),
  places: [],
  sites: [],
}
// Honshu, Hokkaido, Shikoku and Kyushu. The wars are not modeled, and no game
// begins between 1937 and 1950.
export const japan: Scenario = {
  id: 'japan',
  title: 'Japan',
  starts: [1872, 1910, 1930, 1955],
  common: ['mine', 'paddy', 'sakebrewery', 'mulberry', 'silkmill', 'fishery', 'oremine', 'smelter', 'steelworks', 'factory', 'treatyport'],
  later: { coalplant: 1882 },
  wants: ['Sake', 'Fish', 'Silk', 'Merchandise'],
  // The price of silk collapsed in the Depression, and nylon followed.
  fades: { mulberry: 1930, silkmill: 1930 },
  mainland: true,
  stock: 'japan',
  companies: japaneseCompanies,
  currency: '¥',
  homes: { ...japanHomes, ...japanPorts },
  cols: 256,
  rows: 192,
  seed: 1872,
  cash: 1000000,
  year: 1872,
  secondsPerMonth: 20,
  rivals: 3,
  hint: 'Join two cities a short way apart, or take rice to a sake brewery nearby.',
  terrain: nippon.terrain,
  milesPerSquare: 4.35,
  river: () => -1,
  hills: () => false,
  knolls: [],
  towns: settlements(nippon.cities, 1872),
  places: [],
  sites: [],
}
// From the Cape to the Limpopo, with Lesotho, Eswatini and the towns of the
// neighbors that lie within the frame. The wars are not modeled.
export const southAfrica: Scenario = {
  id: 'south-africa',
  title: 'South Africa',
  starts: [1870, 1886, 1925, 1975],
  common: ['farm', 'flourmill', 'camp', 'sheepfarm', 'mine', 'steelworks', 'factory', 'exportharbor'],
  later: { diamondmine: 1870, cutter: 1870, powerstation: 1882, goldmine: 1886 },
  wants: ['Food', 'Merchandise'],
  homes: {
    ...southAfricaPorts,
    camp: [
      'george', 'knysna', 'pietermaritzburg', 'estcourt', 'port-shepstone',
      'kokstad', 'umtata', 'king-williams-town', 'butterworth', 'grahamstown',
      'lydenburg', 'barberton', 'nelspruit', 'piet-retief', 'mbabane', 'manzini',
      'vryheid', 'pretoria', 'rustenburg', 'potgietersrus', 'pietersburg',
      'tzaneen', 'louis-trichardt', 'thohoyandou', 'lourenco-marques', 'xaixai',
      'paarl', 'swellendam',
    ],
    farm: [
      'malmesbury', 'swellendam', 'ceres', 'mossel-bay', 'queenstown',
      'king-williams-town', 'butterworth', 'umtata', 'aliwal-north', 'maseru',
      'mafeteng', 'hlotse', 'bloemfontein', 'thaba-nchu', 'bethlehem',
      'harrismith', 'kroonstad', 'welkom', 'klerksdorp', 'potchefstroom',
      'lichtenburg', 'mafeking', 'zeerust', 'rustenburg', 'johannesburg',
      'bethal', 'standerton', 'middelburg', 'ladysmith', 'pietermaritzburg',
      'manzini', 'xaixai', 'serowe', 'molepolole', 'kanye', 'mochudi',
      'thohoyandou', 'jagersfontein', 'barkly-west',
    ],
    diamondmine: ['kimberley', 'barkly-west', 'jagersfontein', 'cullinan'],
    mine: [
      'newcastle', 'dundee', 'vryheid', 'queenstown', 'vereeniging', 'springs',
      'witbank', 'middelburg', 'ermelo', 'bethal', 'secunda', 'sasolburg',
      'ellisras',
    ],
    goldmine: [
      'johannesburg', 'krugersdorp', 'springs', 'klerksdorp', 'barberton',
      'welkom',
    ],
    cutter: ['johannesburg', 'kimberley', 'cape-town'],
    steelworks: ['pretoria', 'vereeniging', 'newcastle', 'witbank', 'saldanha'],
  },
  mainland: true,
  stock: 'africa',
  companies: southAfricanCompanies,
  currency: '£',
  newCurrency: [1961, 'R'],
  cols: 256,
  rows: 192,
  seed: 1870,
  cash: 1000000,
  // Hardly any line between two towns pays in 1870. See docs/balance.md.
  year: 1886,
  secondsPerMonth: 20,
  rivals: 3,
  hint: 'Join two towns a short way apart, or take grain to a flour mill nearby.',
  terrain: cape.terrain,
  milesPerSquare: 4.75,
  river: () => -1,
  hills: () => false,
  knolls: [],
  towns: settlements(cape.cities, 1870, 1886),
  places: [],
  sites: [],
}
// South-eastern Australia with Tasmania, turned so that north is up and to the
// right. The wars are not modeled, and the gauges of the colonies are left out.
export const australia: Scenario = {
  id: 'australia',
  title: 'Australia',
  starts: [1855, 1885, 1925, 1955],
  common: ['farm', 'flourmill', 'camp', 'sheepfarm', 'goldmine', 'mine', 'woolmill', 'steelworks', 'factory', 'woolport', 'paddlewharf'],
  later: { powerstation: 1882 },
  wants: ['Food', 'Textiles', 'Merchandise'],
  // Gold mines and woolen mills dwindle after these years.
  fades: { goldmine: 1918, woolmill: 1975 },
  homes: {
    ...australiaPorts,
    goldmine: [
      'ballarat', 'bendigo', 'castlemaine', 'maryborough', 'ararat', 'stawell',
      'beechworth', 'bathurst', 'orange', 'mudgee', 'forbes', 'young', 'gympie',
    ],
    sheepfarm: [
      'goulburn', 'yass', 'cooma', 'bathurst', 'dubbo', 'coonamble', 'bourke',
      'wilcannia', 'hay', 'deniliquin', 'wagga-wagga', 'albury', 'armidale',
      'tamworth', 'moree', 'hamilton', 'geelong', 'colac', 'warwick', 'dalby',
      'goondiwindi', 'burra', 'naracoorte', 'campbell-town',
    ],
    farm: [
      'adelaide', 'gawler', 'clare', 'port-pirie', 'wallaroo', 'horsham',
      'swan-hill', 'echuca', 'shepparton', 'benalla', 'wagga-wagga', 'temora',
      'west-wyalong', 'parkes', 'dubbo', 'gunnedah', 'narrabri', 'moree',
      'toowoomba', 'dalby',
    ],
    mine: [
      'newcastle', 'maitland', 'cessnock', 'singleton', 'muswellbrook',
      'wollongong', 'lithgow', 'gunnedah', 'ipswich', 'wonthaggi', 'moe',
      'traralgon',
    ],
    steelworks: ['newcastle', 'wollongong', 'lithgow', 'whyalla'],
    powerstation: [
      'moe', 'traralgon', 'lithgow', 'newcastle', 'muswellbrook',
      'port-augusta', 'ipswich',
    ],
    woolmill: [
      'geelong', 'ballarat', 'wangaratta', 'launceston', 'melbourne', 'sydney',
      'ipswich',
    ],
  },
  mainland: true,
  stock: 'australia',
  companies: australianCompanies,
  currency: '£',
  newCurrency: [1966, '$'],
  cols: 256,
  rows: 192,
  seed: 1855,
  cash: 1000000,
  year: 1855,
  secondsPerMonth: 20,
  rivals: 3,
  hint: 'Join two towns a short way apart, or take grain to a flour mill nearby.',
  terrain: austral.terrain,
  milesPerSquare: 5.2,
  river: () => -1,
  hills: () => false,
  knolls: [],
  towns: settlements(austral.cities, 1855),
  places: [],
  sites: [],
}
// Southern South America from Iquique to Rio de Janeiro, north up. The wars are
// not modeled, and the gauges are left out.
export const southAmerica: Scenario = {
  id: 'south-america',
  title: 'South America',
  starts: [1870, 1890, 1910, 1950],
  common: ['coffeeestate', 'ranch', 'farm', 'flourmill', 'mine', 'steelworks', 'factory', 'coffeeport'],
  later: { packer: 1870, nitratepit: 1870, orepit: 1870, landing: 1870, coalplant: 1882 },
  wants: ['Coffee', 'Food', 'Merchandise'],
  // Nitrate pits close after the synthetic kind, and coffee estates after the
  // price fell.
  fades: { nitratepit: 1920, coffeeestate: 1929 },
  homes: {
    ...southAmericaPorts,
    coffeeestate: [
      'vassouras', 'volta-redonda', 'taubate', 'campinas', 'ribeirao-preto',
      'araraquara', 'bauru', 'botucatu', 'londrina', 'presidente-prudente',
    ],
    ranch: [
      'azul', 'olavarria', 'tandil', 'dolores', 'santa-rosa', 'general-pico',
      'bage', 'uruguaiana', 'salto', 'paysandu', 'melo', 'concordia',
      'corrientes', 'santa-maria', 'villarrica',
    ],
    farm: [
      'pergamino', 'junin', 'venado-tuerto', 'rafaela', 'san-francisco',
      'villa-maria', 'rio-cuarto', 'santa-fe', 'parana', 'tres-arroyos',
      'pehuajo', 'passo-fundo', 'talca', 'chillan', 'los-angeles', 'temuco',
    ],
    nitratepit: ['iquique', 'antofagasta', 'taltal', 'tocopilla'],
    orepit: [
      'calama', 'copiapo', 'vallenar', 'ovalle', 'coquimbo', 'rancagua',
      'los-andes', 'la-rioja',
    ],
    mine: ['lota', 'concepcion', 'criciuma'],
    packer: [
      'fray-bentos', 'montevideo', 'buenos-aires', 'rosario', 'zarate',
      'bahia-blanca', 'pelotas',
    ],
    steelworks: ['volta-redonda', 'concepcion', 'san-nicolas', 'rosario', 'buenos-aires', 'sao-paulo'],
  },
  mainland: true,
  stock: 'southamerica',
  companies: southAmericanCompanies,
  cols: 256,
  rows: 192,
  seed: 1870,
  cash: 1000000,
  year: 1870,
  secondsPerMonth: 20,
  rivals: 3,
  hint: 'Join two towns a short way apart, or take cattle to a packing plant nearby.',
  terrain: andes.terrain,
  milesPerSquare: 7.45,
  river: () => -1,
  hills: () => false,
  knolls: [],
  towns: settlements(andes.cities, 1870),
  places: [],
  sites: [],
}
// The whole subcontinent but Ceylon, north up, with no frontiers. The wars are
// not modeled, and the gauges are left out.
export const india: Scenario = {
  id: 'india',
  title: 'India',
  starts: [1856, 1881, 1911, 1951],
  // Cane comes with its mills, and oil with its refineries, so that nothing is
  // grown or drilled without a buyer.
  common: ['uplandcotton', 'jutefarm', 'farm', 'flourmill', 'valleyteagarden', 'mine', 'steelworks', 'factory', 'juteport', 'ghat'],
  later: { jutemill: 1856, textiles: 1856, coalplant: 1882 },
  wants: ['Food', 'Textiles', 'Tea', 'Merchandise'],
  homes: {
    ...indiaPorts,
    jutefarm: [
      'dacca', 'mymensingh', 'comilla', 'sylhet', 'barisal', 'rangpur',
      'siliguri', 'gauhati',
    ],
    jutemill: ['calcutta'],
    uplandcotton: [
      'ahmedabad', 'baroda', 'surat', 'bhavnagar', 'rajkot', 'bhusawal',
      'aurangabad', 'nagpur', 'indore', 'sholapur', 'bellary', 'coimbatore',
      'lyallpur', 'sargodha', 'multan',
    ],
    textiles: [
      'bombay', 'ahmedabad', 'cawnpore', 'nagpur', 'coimbatore', 'sholapur',
      'baroda', 'madura',
    ],
    valleyteagarden: [
      'dibrugarh', 'gauhati', 'silchar', 'sylhet', 'darjeeling', 'siliguri',
      'chittagong', 'coimbatore', 'calicut',
    ],
    mine: ['asansol', 'dhanbad', 'ranchi', 'bilaspur', 'nagpur', 'warangal'],
    steelworks: ['jamshedpur', 'bhilai', 'rourkela', 'durgapur', 'asansol'],
    factory: [
      'calcutta', 'bombay', 'madras', 'cawnpore', 'jamshedpur', 'bangalore',
      'lahore', 'karachi',
    ],
  },
  mainland: true,
  stock: 'india',
  companies: indianCompanies,
  currency: 'Rs',
  cols: 256,
  rows: 192,
  seed: 1856,
  cash: 1000000,
  year: 1856,
  secondsPerMonth: 20,
  rivals: 3,
  hint: 'Join two towns a short way apart, or take jute to a jute mill nearby.',
  terrain: bharat.terrain,
  milesPerSquare: 10,
  river: () => -1,
  hills: () => false,
  knolls: [],
  towns: settlements(bharat.cities, 1856),
  places: [],
  sites: [],
}
// The same map in another of its first years. Its cities have the size they had by then.
// Prices never change, so the opening cash is the same.
export function startingIn(scenario: Scenario, year: number): Scenario {
  if (year === scenario.year || !scenario.starts?.includes(year)) return scenario
  return {
    ...scenario,
    year,
    currency:
      scenario.newCurrency && year >= scenario.newCurrency[0]
        ? scenario.newCurrency[1]
        : scenario.currency,
    towns: scenario.towns.map((t) => ({
      ...t,
      demand: t.history ? sizeIn(t.history, year) : 0,
    })),
  }
}
// The first one opens when the address names none.
export const scenarios = [
  eastern,
  western,
  england,
  europe,
  japan,
  southAfrica,
  australia,
  southAmerica,
  india,
  territory,
  valley,
  bend,
]
