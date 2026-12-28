import type { Cargo } from './market.ts'

// The three station sizes of the original, at its prices. Reach is in
// tiles. A station serves the village and city squares in its area, and nothing
// of a town outside it.
export const stationSizes = [
  { name: 'Depot', price: 50000, upkeep: 2000 },
  { name: 'Station', price: 100000, upkeep: 3000 },
  { name: 'Terminal', price: 200000, upkeep: 4000 },
]
export const stationSize = (reach: number) => stationSizes[reach - 1]
// New trains start at an engine shop, which also serves as a maintenance shop.
// The first station comes with one.
export const engineShopPrice = 100000
// A maintenance shop. A train that passes through one in a fiscal period ages
// half as fast in what it costs to keep.
export const shopPrice = 25000
// What riders who arrive spend at a station, whatever they came for. As in the
// original a hotel costs four times as much and takes twice as much.
export const amenities: Record<
  'restaurants' | 'hotels' | 'postoffices' | 'coldstores' | 'pens' | 'warehouses',
  { name: string; price: number; spend: number; keeps?: Cargo[] }
> = {
  restaurants: { name: 'Restaurant', price: 25000, spend: 250 },
  hotels: { name: 'Hotel', price: 100000, spend: 500 },
  // Each keeps some kinds of cargo from going to waste, at the original's
  // prices against a maintenance shop (M 61-62).
  postoffices: { name: 'Post office', price: 50000, spend: 0, keeps: ['Mail'] },
  coldstores: {
    name: 'Cold store',
    price: 25000,
    spend: 0,
    keeps: ['Food', 'Fruit', 'Fish', 'Grapes', 'Wine', 'Beer', 'Sake'],
  },
  pens: {
    name: 'Livestock pens',
    price: 25000,
    spend: 0,
    keeps: ['Livestock'],
  },
  warehouses: {
    name: 'Goods warehouse',
    price: 25000,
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
