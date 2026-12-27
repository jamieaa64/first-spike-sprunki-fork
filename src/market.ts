// Stock, open orders and train capacity all use carloads.
export const goods = {
  Timber: { car: 'Log flat', color: '#ac693e' },
  Lumber: { car: 'Stake car', color: '#efbe65' },
  Grain: { car: 'Hopper', color: '#e59a1c' },
  Furniture: { car: 'Boxcar', color: '#ad4435' },
  Coal: { car: 'Gondola', color: '#5b6468' },
  Steel: { car: 'Mill gondola', color: '#8fa9bd' },
  Merchandise: { car: 'Merchandise car', color: '#8d62a3' },
  Livestock: { car: 'Stock car', color: '#c4886a' },
  Food: { car: 'Refrigerator car', color: '#83a84f' },
  Cotton: { car: 'Cotton car', color: '#d9d3c0' },
  Textiles: { car: 'Dry goods car', color: '#3f8f86' },
  Paper: { car: 'Paper car', color: '#b9a58a' },
  Automobiles: { car: 'Automobile car', color: '#c23b3b' },
  Ore: { car: 'Ore car', color: '#a0522d' },
  Metal: { car: 'Bullion car', color: '#d08a4e' },
  Fruit: { car: 'Fruit car', color: '#e8842a' },
  Oil: { car: 'Oil tank car', color: '#4a3f5c' },
  Fuel: { car: 'Fuel tank car', color: '#d0608f' },
  Mail: { car: 'Postal van', color: '#4c8299' },
  // Europe's own.
  Wool: { car: 'Wool car', color: '#b7a684' },
  Grapes: { car: 'Grape car', color: '#6d4a8f' },
  Wine: { car: 'Wine car', color: '#80233f' },
  Nitrates: { car: 'Nitrate car', color: '#d8d2a0' },
  Fertilizer: { car: 'Fertilizer car', color: '#6e7b35' },
  Armaments: { car: 'Arms car', color: '#47573f' },
  // England's own.
  Hops: { car: 'Hop wagon', color: '#8aa63c' },
  Beer: { car: 'Beer van', color: '#a8641e' },
  Chemicals: { car: 'Salt wagon', color: '#e8e4ee' },
  // Japan's own.
  Rice: { car: 'Rice van', color: '#e6d9a2' },
  Sake: { car: 'Sake van', color: '#7d9bb5' },
  Cocoons: { car: 'Cocoon van', color: '#f1ead6' },
  Silk: { car: 'Silk van', color: '#c9789a' },
  Tea: { car: 'Tea van', color: '#4f7f4a' },
  Fish: { car: 'Fish van', color: '#5aa3b8' },
  // South Africa's own. Australia grows cane too.
  Cane: { car: 'Cane truck', color: '#9cb04a' },
  Sugar: { car: 'Sugar van', color: '#f3efe6' },
  Diamonds: { car: 'Strongroom van', color: '#9fd3e6' },
  // South America's own.
  Coffee: { car: 'Coffee van', color: '#8a5a36' },
  Yerba: { car: 'Yerba van', color: '#6f8f3f' },
  // India's own.
  Jute: { car: 'Jute van', color: '#a9925a' },
}
export type Cargo = keyof typeof goods
export const cargoNames = Object.keys(goods) as Cargo[]
// Every town that buys goods buys these, once somebody makes them.
export const townGoods: Cargo[] = [
  'Food',
  'Merchandise',
  'Fuel',
  'Textiles',
  'Paper',
  'Automobiles',
  'Metal',
  'Fruit',
]
export type Industry = {
  id: string
  name: string
  buys: Cargo[]
  // What a railroad pays to have one built, if it can.
  price?: number
  // Only on the maps that list it, from the year they give.
  late?: true
  // One without an input that a region puts on high ground, only on low ground,
  // by the sea or by a river.
  land?: 'high' | 'low' | 'coast' | 'river'
  // It stands in a city all the same, one with such land.
  city?: true
  // What it buys for itself, even with no town in reach.
  takes?: Cargo[]
} & ( // A works turns its input into its output. Others make something from
  // nothing, or only buy.
  { input: Cargo; output: Cargo } | { input?: undefined; output?: Cargo }
)
export const capacity = 12
export const maxOrders = 6
export type Catchment = ReturnType<typeof catchment>
// Without a town in reach nobody travels, writes or keeps a shop. A works still
// takes the material it uses. So does one in a town too small to buy anything else.
export function catchment(
  sites: Industry[],
  rural = false,
  // What the towns of one map buy, beside the town goods.
  local: Cargo[] = [],
  // Whether the towns are large enough to buy passengers, and mail and goods.
  { riders, goods } = { riders: true, goods: true },
) {
  const outputs = Array.from(new Set(sites.flatMap(({ output }) => output ?? [])))
  const buys = Array.from(
    new Set<Cargo>(
      rural || !goods
        ? sites.flatMap(({ input, takes = [] }) =>
          input ? [input, ...takes] : takes,
        )
        : [
            'Mail',
            ...sites.flatMap((site) => site.buys),
            // Also what is made here. A harbor city buys goods from another.
            ...townGoods,
            ...local,
          ],
    ),
  )
  // Every town sends passengers and mail.
  return { sites, buys, outputs, town: !rural, riders: !rural && riders }
}
export function options(source: Catchment, buyer: Catchment): Cargo[] {
  const mail = source.town && buyer.buys.includes('Mail')
  return [
    ...source.outputs.filter((c) => buyer.buys.includes(c)),
    ...(mail ? (['Mail'] as const) : []),
  ]
}
function ledger(initial: (c: Cargo) => number) {
  return Object.fromEntries(cargoNames.map((c) => [c, initial(c)])) as Record<
    Cargo,
    number
  >
}
export function markets(industry: Catchment[]) {
  return industry.map((site) => ({
    stock: ledger((c) =>
      c === 'Mail'
        ? site.town
          ? 1
          : 0
        : site.sites.some((f) => f.output === c && !f.input)
          ? 1
          : 0,
    ),
    orders: ledger((c) => (site.buys.includes(c) ? maxOrders : 0)),
    delivered: ledger(() => 0),
  }))
}
export type Market = ReturnType<typeof markets>[number]
export function validMarket(m: Market) {
  return cargoNames.every(
    (c) =>
      [m.stock[c], m.orders[c], m.delivered[c]].every(
        (n) => Number.isSafeInteger(n) && n >= 0,
      ) &&
      m.stock[c] <= capacity &&
      m.orders[c] <= maxOrders,
  )
}
// Buyers' orders open again. Mail demand is all or nothing, so a town that takes
// it never runs short.
export function reorder(industry: Catchment[], all: Market[]) {
  all.forEach((m, i) => {
    for (const c of industry[i].buys)
      m.orders[c] =
        c === 'Mail' ? maxOrders : Math.min(maxOrders, m.orders[c] + 1)
  })
}
