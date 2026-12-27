// The three kinds of river bridge. The prices are the original's
// (M 52), where a crossing is two segments.
export type BridgeKind = 'trestle' | 'girder' | 'masonry'
type BridgeType = {
  id: BridgeKind
  name: string
  // Dollars for each segment over the river, on top of the track itself.
  price: number
  // First year on sale.
  year: number
  // Whether it can carry a second track.
  double: boolean
  // The chance each year that a flood washes it out.
  risk: number
}
export const bridgeTypes: BridgeType[] = [
  {
    id: 'trestle',
    name: 'Wooden trestle',
    price: 25000,
    year: 0,
    double: false,
    risk: 1 / 8,
  },
  {
    id: 'girder',
    name: 'Steel girder bridge',
    price: 100000,
    year: 1880,
    double: true,
    risk: 1 / 32,
  },
  {
    id: 'masonry',
    name: 'Stone arch bridge',
    price: 200000,
    year: 0,
    double: true,
    risk: 1 / 64,
  },
]
export const bridgeType = (id: BridgeKind) =>
  bridgeTypes.find((type) => type.id === id)!
// No floods in the first years of a game.
export const floodGrace = 5
