import {
  easternHomes,
  englandHomes,
  europeHomes,
  japanHomes,
  westernHomes,
} from './homes.ts'
import type { Cargo, Industry } from './market.ts'
import type { Stock } from './engines.ts'
import { historicSize } from './growth.ts'
import {
  britishCompanies,
  europeanCompanies,
  japaneseCompanies,
  australianCompanies,
  southAmericanCompanies,
  southAfricanCompanies,
  indianCompanies,
} from './rivals.ts'
import * as east from './regions/eastern-usa.ts'
import * as west from './regions/western-usa.ts'
import * as albion from './regions/england.ts'
import * as centre from './regions/europe.ts'
import * as nippon from './regions/japan.ts'
import * as cape from './regions/south-africa.ts'
import * as austral from './regions/australia.ts'
import * as andes from './regions/south-america.ts'
import * as bharat from './regions/india.ts'

const camp: Industry = {
  id: 'camp',
  price: 200000,
  name: 'Logging camp',
  output: 'Timber',
  buys: ['Grain', 'Furniture', 'Mail'],
}
const sawmill: Industry = {
  id: 'sawmill',
  price: 200000,
  name: 'Sawmill',
  output: 'Lumber',
  input: 'Timber',
  buys: ['Timber', 'Grain', 'Mail'],
}
const farm: Industry = {
  id: 'farm',
  price: 200000,
  name: 'Farm',
  output: 'Grain',
  buys: ['Lumber', 'Furniture', 'Mail'],
}
const workshop: Industry = {
  id: 'workshop',
  price: 600000,
  name: 'Workshop',
  output: 'Furniture',
  input: 'Lumber',
  buys: ['Lumber', 'Coal', 'Grain', 'Mail'],
}
const mine: Industry = {
  id: 'mine',
  name: 'Coal mine',
  output: 'Coal',
  buys: ['Timber', 'Grain', 'Furniture', 'Mail'],
}
// Only the maps that list these have them. The years they give are ours, close to
// real events. See docs/research.md.
const oremine: Industry = {
  id: 'oremine',
  late: true,
  land: 'high',
  name: 'Ore mine',
  output: 'Ore',
  buys: ['Timber', 'Grain', 'Furniture', 'Mail'],
}
const smelter: Industry = {
  id: 'smelter',
  late: true,
  price: 400000,
  name: 'Smelter',
  output: 'Metal',
  input: 'Ore',
  buys: ['Ore', 'Coal', 'Grain', 'Mail'],
}
const orchard: Industry = {
  id: 'orchard',
  late: true,
  land: 'low',
  price: 200000,
  name: 'Orchard',
  output: 'Fruit',
  buys: ['Lumber', 'Grain', 'Furniture', 'Mail'],
}
const plantation: Industry = {
  id: 'plantation',
  late: true,
  land: 'low',
  price: 200000,
  name: 'Cotton farm',
  output: 'Cotton',
  buys: ['Grain', 'Lumber', 'Furniture', 'Mail'],
}
const textiles: Industry = {
  id: 'textiles',
  late: true,
  price: 400000,
  name: 'Textile mill',
  output: 'Textiles',
  input: 'Cotton',
  buys: ['Cotton', 'Coal', 'Grain', 'Mail'],
}
const papermill: Industry = {
  id: 'papermill',
  late: true,
  price: 400000,
  name: 'Paper mill',
  output: 'Paper',
  input: 'Timber',
  buys: ['Timber', 'Coal', 'Grain', 'Mail'],
}
const autos: Industry = {
  id: 'autos',
  late: true,
  price: 1000000,
  name: 'Automobile plant',
  output: 'Automobiles',
  input: 'Steel',
  buys: ['Steel', 'Coal', 'Lumber', 'Mail'],
}
const well: Industry = {
  id: 'well',
  late: true,
  name: 'Oil well',
  output: 'Oil',
  buys: ['Timber', 'Grain', 'Furniture', 'Mail'],
}
const refinery: Industry = {
  id: 'refinery',
  late: true,
  price: 600000,
  name: 'Refinery',
  output: 'Fuel',
  input: 'Oil',
  buys: ['Oil', 'Coal', 'Grain', 'Mail'],
}
const ranch: Industry = {
  id: 'ranch',
  late: true,
  land: 'low',
  price: 200000,
  name: 'Cattle ranch',
  output: 'Livestock',
  buys: ['Grain', 'Lumber', 'Furniture', 'Mail'],
}
const packer: Industry = {
  id: 'packer',
  late: true,
  price: 400000,
  name: 'Packing plant',
  output: 'Food',
  input: 'Livestock',
  buys: ['Livestock', 'Grain', 'Coal', 'Mail'],
}
const steelworks: Industry = {
  id: 'steelworks',
  late: true,
  price: 600000,
  name: 'Steel mill',
  output: 'Steel',
  input: 'Coal',
  buys: ['Coal', 'Grain', 'Furniture', 'Mail'],
}
const factory: Industry = {
  id: 'factory',
  late: true,
  price: 600000,
  name: 'Factory',
  output: 'Merchandise',
  input: 'Steel',
  buys: ['Steel', 'Coal', 'Grain', 'Mail'],
}
// Harbors and river landings ship grain and coal away, and harbors bring goods
// in. A power plant burns what it can get.
const seaport: Industry = {
  id: 'seaport',
  late: true,
  land: 'coast',
  price: 400000,
  name: 'Harbor',
  output: 'Merchandise',
  buys: ['Grain', 'Coal', 'Mail'],
  takes: ['Grain', 'Coal'],
}
const landing: Industry = {
  id: 'landing',
  late: true,
  land: 'river',
  name: 'River landing',
  buys: ['Grain', 'Coal', 'Mail'],
  takes: ['Grain', 'Coal'],
}
const powerplant: Industry = {
  id: 'powerplant',
  late: true,
  price: 1000000,
  name: 'Power plant',
  buys: ['Coal', 'Oil', 'Timber', 'Mail'],
  takes: ['Coal', 'Oil', 'Timber'],
}
// The economy of Europe. Coal and steel are shared with the other maps, but
// Europe's steel goes to arms, and its cloth is woven from wool.
const sheepfarm: Industry = {
  id: 'sheepfarm',
  late: true,
  price: 200000,
  name: 'Sheep farm',
  output: 'Wool',
  buys: ['Fertilizer', 'Mail'],
}
const woolmill: Industry = {
  id: 'woolmill',
  late: true,
  price: 400000,
  name: 'Woolen mill',
  output: 'Textiles',
  input: 'Wool',
  buys: ['Wool', 'Coal', 'Mail'],
}
const vineyard: Industry = {
  id: 'vineyard',
  late: true,
  land: 'low',
  price: 200000,
  name: 'Vineyard',
  output: 'Grapes',
  buys: ['Fertilizer', 'Mail'],
}
const winery: Industry = {
  id: 'winery',
  late: true,
  price: 200000,
  name: 'Winery',
  output: 'Wine',
  input: 'Grapes',
  buys: ['Grapes', 'Mail'],
}
const nitratepit: Industry = {
  id: 'nitratepit',
  late: true,
  name: 'Nitrate pit',
  output: 'Nitrates',
  buys: ['Mail'],
}
const chemworks: Industry = {
  id: 'chemworks',
  late: true,
  price: 400000,
  name: 'Chemical works',
  output: 'Fertilizer',
  input: 'Nitrates',
  buys: ['Nitrates', 'Coal', 'Mail'],
}
const armsworks: Industry = {
  id: 'armsworks',
  late: true,
  price: 600000,
  name: 'Arms works',
  output: 'Armaments',
  input: 'Steel',
  buys: ['Steel', 'Coal', 'Mail'],
}
// Wool comes ashore here, and wine and arms go abroad.
const harbor: Industry = {
  id: 'harbor',
  late: true,
  land: 'coast',
  price: 400000,
  name: 'Harbor',
  output: 'Wool',
  buys: ['Wine', 'Armaments', 'Mail'],
  takes: ['Wine', 'Armaments'],
}
// England's own industries. The original also brings hops in by sea, but ours grow
// at home. The harbor brings cotton and takes goods for export.
const dock: Industry = {
  id: 'dock',
  late: true,
  land: 'coast',
  name: 'Harbor',
  output: 'Cotton',
  buys: ['Merchandise', 'Textiles', 'Coal', 'Mail'],
  takes: ['Merchandise', 'Textiles', 'Coal'],
}
const hopgarden: Industry = {
  id: 'hopgarden',
  late: true,
  land: 'low',
  price: 200000,
  name: 'Hop garden',
  output: 'Hops',
  buys: ['Mail'],
}
const brewery: Industry = {
  id: 'brewery',
  late: true,
  price: 400000,
  name: 'Brewery',
  output: 'Beer',
  input: 'Hops',
  buys: ['Hops', 'Coal', 'Mail'],
}
const flock: Industry = {
  id: 'flock',
  late: true,
  price: 200000,
  name: 'Sheep farm',
  output: 'Livestock',
  buys: ['Mail'],
}
const saltworks: Industry = {
  id: 'saltworks',
  late: true,
  name: 'Salt mine',
  output: 'Chemicals',
  buys: ['Mail'],
}
const chemplant: Industry = {
  id: 'chemplant',
  late: true,
  price: 600000,
  name: 'Chemical works',
  output: 'Merchandise',
  input: 'Chemicals',
  buys: ['Chemicals', 'Coal', 'Mail'],
}
// Glass and pottery need nothing brought in.
const glassworks: Industry = {
  id: 'glassworks',
  late: true,
  price: 400000,
  name: 'Glass works',
  output: 'Merchandise',
  buys: ['Mail'],
  // It stands in a town, though nothing has to be brought to it.
  city: true,
}
// Japan's own industries. Coal, timber, copper, oil and steel are shared with the
// other maps.
const paddy: Industry = {
  id: 'paddy',
  late: true,
  land: 'low',
  price: 200000,
  name: 'Rice farm',
  output: 'Rice',
  buys: ['Fish', 'Mail'],
}
const sakebrewery: Industry = {
  id: 'sakebrewery',
  late: true,
  price: 200000,
  name: 'Sake brewery',
  output: 'Sake',
  input: 'Rice',
  buys: ['Rice', 'Coal', 'Mail'],
}
const mulberry: Industry = {
  id: 'mulberry',
  late: true,
  land: 'high',
  price: 200000,
  name: 'Silk farm',
  output: 'Cocoons',
  buys: ['Rice', 'Mail'],
}
const silkmill: Industry = {
  id: 'silkmill',
  late: true,
  price: 400000,
  name: 'Silk mill',
  output: 'Silk',
  input: 'Cocoons',
  buys: ['Cocoons', 'Coal', 'Mail'],
}
const weaver: Industry = {
  id: 'weaver',
  late: true,
  price: 400000,
  name: 'Silk weaver',
  output: 'Textiles',
  input: 'Silk',
  buys: ['Silk', 'Mail'],
}
const teagarden: Industry = {
  id: 'teagarden',
  late: true,
  land: 'high',
  price: 200000,
  name: 'Tea garden',
  output: 'Tea',
  buys: ['Rice', 'Mail'],
}
const fishery: Industry = {
  id: 'fishery',
  late: true,
  land: 'coast',
  price: 200000,
  name: 'Fishing port',
  output: 'Fish',
  buys: ['Rice', 'Timber', 'Mail'],
}
// It brings cotton in and sends silk, tea and coal abroad.
const treatyport: Industry = {
  id: 'treatyport',
  late: true,
  land: 'coast',
  name: 'Harbor',
  output: 'Cotton',
  buys: ['Silk', 'Tea', 'Coal', 'Mail'],
  takes: ['Silk', 'Tea', 'Coal'],
}
const shipyard: Industry = {
  id: 'shipyard',
  late: true,
  land: 'coast',
  city: true,
  price: 600000,
  name: 'Shipyard',
  buys: ['Steel', 'Timber', 'Coal', 'Mail'],
  takes: ['Steel', 'Timber'],
}
// Crude oil from abroad, for the refineries.
const oilport: Industry = {
  id: 'oilport',
  late: true,
  land: 'coast',
  city: true,
  name: 'Oil terminal',
  output: 'Oil',
  buys: ['Mail'],
}
const electronics: Industry = {
  id: 'electronics',
  late: true,
  price: 1000000,
  name: 'Electronics works',
  output: 'Merchandise',
  input: 'Metal',
  buys: ['Metal', 'Mail'],
}
// South Africa's own industries. Timber, coal, steel, wool, wine, fish and the rest
// are shared with the other maps. A gold mine crushes its own ore, so it sends out
// bullion, and it needs coal, timber and machinery from the first day.
const goldmine: Industry = {
  id: 'goldmine',
  late: true,
  name: 'Gold mine',
  output: 'Metal',
  buys: ['Coal', 'Timber', 'Merchandise', 'Grain', 'Mail'],
  takes: ['Coal', 'Timber', 'Merchandise'],
}
const diamondmine: Industry = {
  id: 'diamondmine',
  late: true,
  name: 'Diamond mine',
  output: 'Diamonds',
  buys: ['Coal', 'Timber', 'Merchandise', 'Grain', 'Mail'],
  takes: ['Coal', 'Timber', 'Merchandise'],
}
const cutter: Industry = {
  id: 'cutter',
  late: true,
  price: 600000,
  name: 'Diamond works',
  output: 'Merchandise',
  input: 'Diamonds',
  buys: ['Diamonds', 'Mail'],
}
const canefield: Industry = {
  id: 'canefield',
  late: true,
  land: 'low',
  price: 200000,
  name: 'Sugar farm',
  output: 'Cane',
  buys: ['Grain', 'Mail'],
}
const sugarmill: Industry = {
  id: 'sugarmill',
  late: true,
  price: 400000,
  name: 'Sugar mill',
  output: 'Sugar',
  input: 'Cane',
  buys: ['Cane', 'Coal', 'Mail'],
}
const jamworks: Industry = {
  id: 'jamworks',
  late: true,
  price: 400000,
  name: 'Jam factory',
  output: 'Food',
  input: 'Sugar',
  buys: ['Sugar', 'Fruit', 'Coal', 'Mail'],
}
const flourmill: Industry = {
  id: 'flourmill',
  late: true,
  price: 200000,
  name: 'Flour mill',
  output: 'Food',
  input: 'Grain',
  buys: ['Grain', 'Coal', 'Mail'],
}
const wagonworks: Industry = {
  id: 'wagonworks',
  late: true,
  price: 400000,
  name: 'Wagon works',
  output: 'Merchandise',
  input: 'Lumber',
  buys: ['Lumber', 'Coal', 'Mail'],
}
// It stands on any ground, unlike the ore mine of the other maps.
const orepit: Industry = {
  id: 'orepit',
  late: true,
  name: 'Ore mine',
  output: 'Ore',
  buys: ['Coal', 'Timber', 'Grain', 'Mail'],
}
const coalfuel: Industry = {
  id: 'coalfuel',
  late: true,
  price: 1000000,
  name: 'Coal fuel plant',
  output: 'Fuel',
  input: 'Coal',
  buys: ['Coal', 'Mail'],
}
// It brings goods in and sends the country's wool, sugar and minerals abroad.
const exportharbor: Industry = {
  id: 'exportharbor',
  late: true,
  land: 'coast',
  name: 'Harbor',
  output: 'Merchandise',
  buys: [
    'Wool',
    'Wine',
    'Sugar',
    'Diamonds',
    'Metal',
    'Ore',
    'Coal',
    'Grain',
    'Fruit',
    'Mail',
  ],
  takes: [
    'Wool',
    'Wine',
    'Sugar',
    'Diamonds',
    'Metal',
    'Ore',
    'Coal',
    'Grain',
    'Fruit',
  ],
}
// Australia's harbor. It buys what that country sends abroad.
const woolport: Industry = {
  id: 'woolport',
  late: true,
  land: 'coast',
  name: 'Harbor',
  output: 'Merchandise',
  buys: [
    'Wool',
    'Wine',
    'Sugar',
    'Metal',
    'Ore',
    'Coal',
    'Grain',
    'Fruit',
    'Mail',
  ],
  takes: ['Wool', 'Wine', 'Sugar', 'Metal', 'Ore', 'Coal', 'Grain', 'Fruit'],
}
// South America's own. Everything else is shared with the other maps.
const coffeeestate: Industry = {
  id: 'coffeeestate',
  late: true,
  price: 200000,
  name: 'Coffee estate',
  output: 'Coffee',
  buys: ['Grain', 'Lumber', 'Mail'],
}
const yerbagrove: Industry = {
  id: 'yerbagrove',
  late: true,
  price: 200000,
  name: 'Yerba grove',
  output: 'Yerba',
  buys: ['Grain', 'Mail'],
}
// Cuyo and central Chile grow vines on high ground, where the other maps' vineyard
// cannot stand.
const hillvineyard: Industry = { ...vineyard, id: 'hillvineyard', land: undefined }
// South America's harbor. It buys what those countries send abroad.
const coffeeport: Industry = {
  id: 'coffeeport',
  late: true,
  land: 'coast',
  name: 'Harbor',
  output: 'Merchandise',
  buys: [
    'Coffee',
    'Wool',
    'Wine',
    'Sugar',
    'Nitrates',
    'Metal',
    'Ore',
    'Grain',
    'Yerba',
    'Mail',
  ],
  takes: [
    'Coffee',
    'Wool',
    'Wine',
    'Sugar',
    'Nitrates',
    'Metal',
    'Ore',
    'Grain',
    'Yerba',
  ],
}
// India's own.
const jutefarm: Industry = {
  id: 'jutefarm',
  late: true,
  land: 'low',
  price: 200000,
  name: 'Jute farm',
  output: 'Jute',
  buys: ['Grain', 'Lumber', 'Mail'],
}
const jutemill: Industry = {
  id: 'jutemill',
  late: true,
  price: 400000,
  name: 'Jute mill',
  output: 'Textiles',
  input: 'Jute',
  buys: ['Jute', 'Coal', 'Grain', 'Mail'],
}
// Assam grows its tea in a valley, where the other maps' tea garden cannot stand.
const valleyteagarden: Industry = {
  ...teagarden,
  id: 'valleyteagarden',
  land: undefined,
}
// India grows its cotton on high ground as well as low.
const uplandcotton: Industry = {
  ...plantation,
  id: 'uplandcotton',
  land: undefined,
}
// India's harbor. It buys what the country sends abroad.
const juteport: Industry = {
  id: 'juteport',
  late: true,
  land: 'coast',
  name: 'Harbor',
  output: 'Merchandise',
  buys: [
    'Jute',
    'Cotton',
    'Tea',
    'Coffee',
    'Grain',
    'Rice',
    'Sugar',
    'Ore',
    'Mail',
  ],
  takes: [
    'Jute',
    'Cotton',
    'Tea',
    'Coffee',
    'Grain',
    'Rice',
    'Sugar',
    'Ore',
  ],
}
export const industries = [
  camp,
  sawmill,
  farm,
  workshop,
  mine,
  plantation,
  textiles,
  well,
  refinery,
  ranch,
  packer,
  papermill,
  steelworks,
  factory,
  autos,
  oremine,
  smelter,
  orchard,
  seaport,
  landing,
  powerplant,
  sheepfarm,
  woolmill,
  vineyard,
  winery,
  nitratepit,
  chemworks,
  armsworks,
  harbor,
  dock,
  hopgarden,
  brewery,
  flock,
  saltworks,
  chemplant,
  glassworks,
  paddy,
  sakebrewery,
  mulberry,
  silkmill,
  weaver,
  teagarden,
  fishery,
  treatyport,
  shipyard,
  oilport,
  electronics,
  goldmine,
  diamondmine,
  cutter,
  canefield,
  sugarmill,
  jamworks,
  flourmill,
  wagonworks,
  orepit,
  coalfuel,
  exportharbor,
  woolport,
  coffeeestate,
  yerbagrove,
  coffeeport,
  hillvineyard,
  jutefarm,
  jutemill,
  valleyteagarden,
  uplandcotton,
  juteport,
]
// The everyday industries of a map.
export const commonKinds = ({ common }: { common?: string[] }) =>
  industries.filter(({ id, late }) => (common ? common.includes(id) : !late))
const town = (
  id: string,
  name: string,
  col: number,
  row: number,
  demand: number,
  // On a region: the year it was founded if after the start, and its size in
  // history from the year `since` and every tenth year after.
  history?: { founded: number; since: number; sizes: number[] },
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
  // The industries that are there from the start and make up most of the map, by
  // ID. Those without `late` if not given.
  common?: string[]
  // What the towns here buy beside the town goods.
  townBuys?: Cargo[]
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
  later: { steelworks: 1875, factory: 1875 },
  cols: 22,
  rows: 14,
  seed: 723,
  cash: 1000000,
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
  later: { ranch: 1874, packer: 1874 },
  cols: 28,
  rows: 17,
  seed: 3841,
  cash: 1000000,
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
// The large map. A western range and an eastern one each leave a way around.
export const territory: Scenario = {
  id: 'great-divide',
  title: 'Great Divide',
  later: { ranch: 1874, packer: 1874, steelworks: 1875, factory: 1875 },
  cols: 64,
  rows: 40,
  seed: 5077,
  cash: 1000000,
  year: 1872,
  secondsPerMonth: 20,
  rivals: 2,
  hint: 'Start with timber from Harrow to Stillwater. Take the lumber on to Marlow to make furniture.',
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
    site(10, 11, sawmill),
    site(4, 16, farm),
    site(13, 18, workshop),
    site(6, 24, camp),
    site(14, 27, sawmill),
    site(23, 33, workshop),
    site(8, 34, farm),
    site(24, 5, camp),
    site(23, 14, sawmill),
    site(22, 23, mine),
    site(37, 8, farm),
    site(38, 17, workshop),
    site(36, 26, camp),
    site(40, 34, mine),
    site(47, 5, mine),
    site(47, 13, sawmill),
    site(57, 10, farm),
    site(58, 21, camp),
    site(56, 32, workshop),
    site(25, 33, farm),
    site(40, 17, mine),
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
  cities.map(([id, name, col, row, founded, sizes]) => {
    const history = { founded, since, sizes }
    return town(id, name, col, row, sizeIn(history, year), history)
  })
// The eastern half of North America, from real terrain and real cities.
export const eastern: Scenario = {
  id: 'eastern-usa',
  title: 'Eastern USA',
  starts: [1830, 1870, 1900, 1930],
  later: {
    seaport: 1830,
    landing: 1830,
    plantation: 1840,
    textiles: 1840,
    well: 1860,
    refinery: 1860,
    ranch: 1865,
    packer: 1865,
    papermill: 1870,
    steelworks: 1875,
    factory: 1875,
    powerplant: 1882,
    autos: 1908,
  },
  homes: easternHomes,
  cols: 256,
  rows: 192,
  seed: 1830,
  cash: 1000000,
  year: 1830,
  secondsPerMonth: 20,
  rivals: 3,
  hint: 'Join two cities a short way apart, or take timber to a sawmill nearby.',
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
  later: {
    ranch: 1866,
    packer: 1866,
    oremine: 1866,
    smelter: 1866,
    seaport: 1866,
    landing: 1866,
    plantation: 1875,
    textiles: 1875,
    steelworks: 1881,
    factory: 1881,
    orchard: 1888,
    papermill: 1890,
    powerplant: 1892,
    well: 1895,
    refinery: 1895,
    autos: 1915,
  },
  homes: westernHomes,
  cols: 256,
  rows: 192,
  seed: 1866,
  cash: 1000000,
  year: 1866,
  secondsPerMonth: 20,
  rivals: 3,
  hint: 'Join two cities a short way apart, or take timber to a sawmill nearby.',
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
  common: [
    'mine',
    'steelworks',
    'factory',
    'dock',
    'textiles',
    'hopgarden',
    'brewery',
    'flock',
    'glassworks',
  ],
  later: { saltworks: 1840, chemplant: 1840, autos: 1905 },
  townBuys: ['Beer', 'Livestock'],
  stock: 'britain',
  companies: britishCompanies,
  currency: '£',
  homes: englandHomes,
  cols: 256,
  rows: 192,
  seed: 1828,
  cash: 1000000,
  year: 1828,
  secondsPerMonth: 20,
  rivals: 3,
  hint: 'Join two towns a short way apart, or take coal to a steel mill nearby.',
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
  townBuys: ['Wine', 'Armaments'],
  mainland: true,
  starts: [1900, 1925, 1950],
  common: [
    'mine',
    'steelworks',
    'armsworks',
    'sheepfarm',
    'woolmill',
    'vineyard',
    'winery',
    'nitratepit',
    'chemworks',
    'harbor',
  ],
  later: { well: 1910, refinery: 1910, autos: 1920, factory: 1950 },
  homes: europeHomes,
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
  common: [
    'camp',
    'mine',
    'paddy',
    'sakebrewery',
    'mulberry',
    'silkmill',
    'weaver',
    'teagarden',
    'fishery',
    'treatyport',
    'textiles',
  ],
  later: {
    oremine: 1877,
    smelter: 1877,
    papermill: 1889,
    powerplant: 1895,
    steelworks: 1901,
    shipyard: 1901,
    factory: 1915,
    oilport: 1950,
    refinery: 1950,
    autos: 1952,
    electronics: 1958,
  },
  // The price of silk collapsed in the Depression, and nylon followed.
  fades: { mulberry: 1930, silkmill: 1930, weaver: 1930 },
  townBuys: ['Rice', 'Sake', 'Tea', 'Fish', 'Silk'],
  mainland: true,
  stock: 'japan',
  companies: japaneseCompanies,
  currency: '¥',
  homes: japanHomes,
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
  common: [
    'camp',
    'sawmill',
    'wagonworks',
    'sheepfarm',
    'farm',
    'flourmill',
    'canefield',
    'sugarmill',
    'jamworks',
    'vineyard',
    'winery',
    'exportharbor',
  ],
  later: {
    diamondmine: 1870,
    orepit: 1870,
    mine: 1880,
    goldmine: 1886,
    woolmill: 1891,
    orchard: 1892,
    ranch: 1899,
    packer: 1899,
    fishery: 1902,
    powerplant: 1909,
    smelter: 1920,
    cutter: 1928,
    steelworks: 1934,
    factory: 1936,
    papermill: 1938,
    autos: 1939,
    oilport: 1954,
    refinery: 1954,
    coalfuel: 1955,
  },
  homes: {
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
    canefield: [
      'durban', 'stanger', 'port-shepstone', 'empangeni', 'komatipoort',
    ],
    sugarmill: [
      'durban', 'stanger', 'port-shepstone', 'empangeni', 'komatipoort',
      'pietermaritzburg',
    ],
    jamworks: [
      'durban', 'pietermaritzburg', 'stanger', 'port-shepstone', 'empangeni',
      'cape-town', 'paarl', 'stellenbosch', 'worcester', 'port-elizabeth',
      'grahamstown', 'johannesburg', 'nelspruit',
    ],
    vineyard: [
      'cape-town', 'stellenbosch', 'paarl', 'worcester', 'malmesbury',
      'swellendam', 'oudtshoorn', 'upington',
    ],
    winery: [
      'cape-town', 'stellenbosch', 'paarl', 'worcester', 'malmesbury',
      'swellendam', 'oudtshoorn', 'upington',
    ],
    diamondmine: ['kimberley', 'barkly-west', 'jagersfontein', 'cullinan'],
    orepit: [
      'springbok', 'messina', 'postmasburg', 'sishen', 'rustenburg',
      'thabazimbi', 'phalaborwa',
    ],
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
    orchard: [
      'paarl', 'ceres', 'worcester', 'stellenbosch', 'george', 'uitenhage',
      'grahamstown', 'nelspruit', 'tzaneen', 'rustenburg',
    ],
    fishery: [
      'saldanha', 'cape-town', 'mossel-bay', 'port-nolloth', 'luderitz',
      'port-elizabeth',
    ],
    steelworks: ['pretoria', 'vereeniging', 'newcastle', 'witbank', 'saldanha'],
    autos: ['port-elizabeth', 'uitenhage', 'east-london', 'durban', 'pretoria'],
    coalfuel: ['sasolburg', 'secunda'],
  },
  townBuys: ['Wine', 'Sugar', 'Fish'],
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
  hint: 'Join two towns a short way apart, or take timber to a sawmill nearby.',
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
  common: [
    'sheepfarm',
    'farm',
    'flourmill',
    'camp',
    'sawmill',
    'wagonworks',
    'goldmine',
    'mine',
    'vineyard',
    'winery',
    'woolport',
  ],
  later: {
    orepit: 1855,
    smelter: 1861,
    canefield: 1867,
    sugarmill: 1867,
    woolmill: 1868,
    ranch: 1880,
    packer: 1880,
    orchard: 1887,
    jamworks: 1890,
    // A factory needs steel, so it waits for the steelworks.
    factory: 1915,
    steelworks: 1915,
    powerplant: 1921,
    autos: 1925,
    papermill: 1936,
    oilport: 1954,
    refinery: 1954,
  },
  // Gold mines and woolen mills dwindle after these years.
  fades: { goldmine: 1918, woolmill: 1975 },
  homes: {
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
    orepit: [
      'burra', 'wallaroo', 'cobar', 'broken-hill', 'queenstown', 'zeehan',
      'whyalla',
    ],
    smelter: [
      'port-pirie', 'wallaroo', 'newcastle', 'wollongong', 'cobar',
      'queenstown', 'hobart',
    ],
    steelworks: ['newcastle', 'wollongong', 'lithgow', 'whyalla'],
    canefield: [
      'bundaberg', 'maryborough-qld', 'nambour', 'lismore', 'grafton', 'casino',
    ],
    sugarmill: [
      'bundaberg', 'maryborough-qld', 'nambour', 'lismore', 'grafton',
      'brisbane', 'sydney', 'melbourne',
    ],
    vineyard: [
      'gawler', 'clare', 'cessnock', 'albury', 'griffith', 'mildura', 'renmark',
      'adelaide',
    ],
    orchard: [
      'mildura', 'renmark', 'shepparton', 'griffith', 'hobart', 'launceston',
      'devonport', 'orange', 'stanthorpe', 'nambour',
    ],
    papermill: ['burnie', 'traralgon', 'new-norfolk', 'nowra'],
    powerplant: [
      'moe', 'traralgon', 'lithgow', 'newcastle', 'muswellbrook',
      'port-augusta', 'ipswich',
    ],
    autos: ['geelong', 'melbourne', 'adelaide', 'sydney', 'brisbane'],
    woolmill: [
      'geelong', 'ballarat', 'wangaratta', 'launceston', 'melbourne', 'sydney',
      'ipswich',
    ],
  },
  townBuys: ['Sugar', 'Wine'],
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
  hint: 'Join two towns a short way apart, or take timber to a sawmill nearby.',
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
  common: [
    'coffeeestate',
    'ranch',
    'sheepfarm',
    'farm',
    'camp',
    'sawmill',
    'wagonworks',
    'hillvineyard',
    'winery',
    'mine',
    'coffeeport',
  ],
  later: {
    nitratepit: 1870,
    orepit: 1870,
    smelter: 1870,
    yerbagrove: 1870,
    landing: 1870,
    canefield: 1877,
    sugarmill: 1877,
    flourmill: 1878,
    packer: 1883,
    woolmill: 1885,
    plantation: 1885,
    textiles: 1885,
    well: 1918,
    refinery: 1925,
    // Cars need steel, so both wait for the mill at Volta Redonda.
    steelworks: 1946,
    factory: 1946,
    autos: 1946,
  },
  // Nitrate pits close after the synthetic kind, and coffee estates after the
  // price fell.
  fades: { nitratepit: 1920, coffeeestate: 1929 },
  homes: {
    coffeeestate: [
      'vassouras', 'volta-redonda', 'taubate', 'campinas', 'ribeirao-preto',
      'araraquara', 'bauru', 'botucatu', 'londrina', 'presidente-prudente',
    ],
    yerbagrove: [
      'villarrica', 'villa-concepcion', 'encarnacion', 'posadas',
      'ponta-grossa', 'passo-fundo', 'lages',
    ],
    ranch: [
      'azul', 'olavarria', 'tandil', 'dolores', 'santa-rosa', 'general-pico',
      'bage', 'uruguaiana', 'salto', 'paysandu', 'melo', 'concordia',
      'corrientes', 'santa-maria', 'villarrica',
    ],
    sheepfarm: [
      'azul', 'tandil', 'dolores', 'tres-arroyos', 'pehuajo', 'bahia-blanca',
      'salto', 'paysandu', 'melo', 'concordia', 'bage', 'neuquen', 'san-rafael',
    ],
    farm: [
      'pergamino', 'junin', 'venado-tuerto', 'rafaela', 'san-francisco',
      'villa-maria', 'rio-cuarto', 'santa-fe', 'parana', 'tres-arroyos',
      'pehuajo', 'passo-fundo', 'talca', 'chillan', 'los-angeles', 'temuco',
    ],
    camp: [
      'resistencia', 'reconquista', 'formosa', 'santiago-del-estero', 'posadas',
      'encarnacion', 'ponta-grossa', 'lages', 'passo-fundo', 'joinville',
      'temuco', 'valdivia', 'angol',
    ],
    hillvineyard: [
      'mendoza', 'san-juan', 'san-rafael', 'talca', 'curico', 'rancagua',
      'chillan', 'caxias-do-sul',
    ],
    winery: [
      'mendoza', 'san-juan', 'san-rafael', 'santiago', 'talca', 'curico',
      'caxias-do-sul',
    ],
    canefield: ['tucuman', 'salta', 'jujuy', 'ribeirao-preto', 'campinas'],
    sugarmill: ['tucuman', 'salta', 'jujuy', 'ribeirao-preto', 'campinas'],
    nitratepit: ['iquique', 'antofagasta', 'taltal', 'tocopilla'],
    orepit: [
      'calama', 'copiapo', 'vallenar', 'ovalle', 'coquimbo', 'rancagua',
      'los-andes', 'la-rioja',
    ],
    smelter: [
      'antofagasta', 'calama', 'copiapo', 'coquimbo', 'rancagua', 'los-andes',
    ],
    mine: ['lota', 'concepcion', 'criciuma'],
    packer: [
      'fray-bentos', 'montevideo', 'buenos-aires', 'rosario', 'zarate',
      'bahia-blanca', 'pelotas',
    ],
    woolmill: ['buenos-aires', 'montevideo', 'caxias-do-sul', 'pelotas'],
    plantation: [
      'resistencia', 'reconquista', 'santiago-del-estero', 'sorocaba',
      'londrina', 'presidente-prudente',
    ],
    textiles: [
      'sao-paulo', 'sorocaba', 'rio-de-janeiro', 'petropolis', 'joinville',
      'buenos-aires',
    ],
    well: ['neuquen', 'salta', 'mendoza'],
    refinery: ['la-plata', 'buenos-aires', 'santos', 'mendoza', 'salta'],
    steelworks: ['volta-redonda', 'concepcion', 'san-nicolas'],
    autos: ['sao-paulo', 'cordoba', 'buenos-aires'],
  },
  townBuys: ['Coffee', 'Wine', 'Sugar', 'Yerba'],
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
  hint: 'Join two towns a short way apart, or take timber to a sawmill nearby.',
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
  common: [
    'uplandcotton',
    'jutefarm',
    'paddy',
    'farm',
    'flourmill',
    'camp',
    'sawmill',
    'wagonworks',
    'valleyteagarden',
    'coffeeestate',
    'mine',
    'juteport',
  ],
  // Cane comes with its mills, and oil with its refineries, so that nothing is
  // grown or drilled without a buyer.
  later: {
    jutemill: 1856,
    textiles: 1856,
    goldmine: 1880,
    canefield: 1881,
    sugarmill: 1881,
    well: 1901,
    refinery: 1901,
    orepit: 1911,
    steelworks: 1912,
    factory: 1912,
    autos: 1951,
  },
  homes: {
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
    coffeeestate: [
      'mysore', 'bangalore', 'mangalore', 'coimbatore', 'calicut', 'salem',
    ],
    paddy: [
      'dacca', 'mymensingh', 'barisal', 'comilla', 'calcutta', 'patna',
      'cuttack', 'bezwada', 'rajahmundry', 'nellore', 'trichinopoly',
      'madura', 'mangalore', 'quilon', 'cochin', 'chittagong',
    ],
    canefield: [
      'saharanpur', 'meerut', 'bareilly', 'gorakhpur', 'muzaffarpur', 'patna',
      'poona', 'kolhapur',
    ],
    sugarmill: [
      'saharanpur', 'meerut', 'bareilly', 'gorakhpur', 'muzaffarpur', 'patna',
      'poona', 'kolhapur', 'cawnpore',
    ],
    mine: ['asansol', 'dhanbad', 'ranchi', 'bilaspur', 'nagpur', 'warangal'],
    orepit: [
      'ranchi', 'bilaspur', 'raipur', 'nagpur', 'cuttack', 'bellary',
      'marmagao', 'vizagapatam',
    ],
    goldmine: ['kolar-gold-fields'],
    well: ['dibrugarh', 'baroda', 'surat', 'ahmedabad'],
    refinery: [
      'dibrugarh', 'bombay', 'cochin', 'vizagapatam', 'madras', 'baroda',
    ],
    steelworks: ['jamshedpur', 'bhilai', 'rourkela', 'durgapur', 'asansol'],
    factory: [
      'calcutta', 'bombay', 'madras', 'cawnpore', 'jamshedpur', 'bangalore',
      'lahore', 'karachi',
    ],
    autos: ['calcutta', 'bombay', 'madras'],
    camp: [
      'dehra-dun', 'gorakhpur', 'siliguri', 'gauhati', 'dibrugarh', 'silchar',
      'chittagong', 'jubbulpore', 'bilaspur', 'raipur', 'ranchi', 'mangalore',
      'calicut', 'belgaum', 'hubli', 'nasik', 'jammu',
    ],
    juteport: [
      'bombay', 'calcutta', 'madras', 'karachi', 'cochin', 'vizagapatam',
      'chittagong',
    ],
  },
  townBuys: ['Tea', 'Sugar', 'Rice'],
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
