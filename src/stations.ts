import type { Cargo } from './market.ts'

// The three station sizes of the original, with its cost ratios. Reach is in
// tiles, and larger stations draw passengers from farther away.
export const stationSizes = [
  { name: 'Depot', price: 850, upkeep: 40, riders: 1 },
  { name: 'Station', price: 1700, upkeep: 80, riders: 1.5 },
  { name: 'Terminal', price: 3400, upkeep: 160, riders: 2 },
]
export const stationSize = (reach: number) => stationSizes[reach - 1]
// New trains start at an engine shop, which also serves as a maintenance shop.
// The first station comes with one.
export const engineShopPrice = 1700
// A maintenance shop, and the part of a train's upkeep left to pay in any fiscal
// period in which it passes through one. The original's shops also save 75%.
export const shopPrice = 400
export const shopRate = 0.25
// What riders who arrive spend at a station, whatever they came for. As in the
// original a hotel costs four times as much and takes twice as much.
export const amenities: Record<
  'restaurants' | 'hotels' | 'postoffices' | 'coldstores' | 'pens' | 'warehouses',
  { name: string; price: number; spend: number; keeps?: Cargo[] }
> = {
  restaurants: { name: 'Restaurant', price: 400, spend: 1 },
  hotels: { name: 'Hotel', price: 1600, spend: 2 },
  // Each keeps some kinds of cargo from going to waste, at the original's
  // prices against a maintenance shop (M 61-62).
  postoffices: { name: 'Post office', price: 1600, spend: 0, keeps: ['Mail'] },
  coldstores: {
    name: 'Cold store',
    price: 400,
    spend: 0,
    keeps: ['Food', 'Fruit', 'Fish', 'Grapes', 'Wine', 'Beer', 'Sake'],
  },
  pens: {
    name: 'Livestock pens',
    price: 400,
    spend: 0,
    keeps: ['Livestock'],
  },
  warehouses: {
    name: 'Goods warehouse',
    price: 400,
    spend: 0,
    keeps: [
      'Merchandise',
      'Furniture',
      'Textiles',
      'Automobiles',
      'Paper',
      'Armaments',
      'Silk',
      'Tea',
      'Diamonds',
      'Coffee',
    ],
  },
}
export type Amenity = keyof typeof amenities
export const amenityKinds = Object.keys(amenities) as Amenity[]
// The original game's limit, kept on all maps but the regions.
export const maxStations = 32
export const depot = stationSize(1).price
