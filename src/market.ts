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
}
export type Cargo = keyof typeof goods
export const cargoNames = Object.keys(goods) as Cargo[]
// Every town buys these, once somebody makes them.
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
// A town of this many passengers per destination, with a depot, sends one load
// of mail in each normal interval.
export const mailTown = 5
export type Catchment = ReturnType<typeof catchment>
// Without a town in reach nobody travels, writes or keeps a shop. A works still
// takes the material it uses.
export function catchment(
  sites: Industry[],
  rural = false,
  // What the towns of one map buy, beside the town goods.
  local: Cargo[] = [],
) {
  const outputs = Array.from(new Set(sites.flatMap(({ output }) => output ?? [])))
  const buys = Array.from(
    new Set<Cargo>(
      rural
        ? sites.flatMap(({ input, takes = [] }) =>
          input ? [input, ...takes] : takes,
        )
        : [
            'Mail',
            ...sites.flatMap((site) => site.buys),
            ...[...townGoods, ...local].filter((c) => !outputs.includes(c)),
          ],
    ),
  )
  return { sites, buys, outputs }
}
export function options(source: Catchment, buyer: Catchment): Cargo[] {
  const mail = [source, buyer].every(({ buys }) => buys.includes('Mail'))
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
        ? site.buys.includes('Mail')
          ? 4
          : 0
        : site.sites.some((f) => f.output === c && !f.input)
          ? 6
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
export function production(
  industry: Catchment[],
  all: Market[],
  second: number,
  // How fast goods appear against normal times. Orders keep their own pace.
  pace = 1,
  // Loads of mail each town sends in a normal interval. One if not given.
  mail: number[] = [],
) {
  // Carloads each place lost to a full warehouse or to local customers.
  const lost = all.map(() => 0)
  // So many in each normal interval, spread evenly over whole seconds.
  const due = (interval: number, rate = 1) =>
    second % interval
      ? 0
      : Math.floor((second / interval) * rate * pace) -
        Math.floor((second / interval - 1) * rate * pace)
  all.forEach((m, i) => {
    const site = industry[i]
    const add = (c: Cargo, n: number) => {
      const room = capacity - m.stock[c]
      m.stock[c] += Math.min(room, n)
      lost[i] += Math.max(0, n - room)
    }
    if (second % 8 === 0) {
      if (site.buys.includes('Mail'))
        add('Mail', due(8, mail[i]))
      // Mail demand is all or nothing, so a town that takes it never runs short.
      for (const c of site.buys)
        m.orders[c] =
          c === 'Mail' ? maxOrders : Math.min(maxOrders, m.orders[c] + 1)
    }
    for (const factory of site.sites) {
      if (!factory.input && factory.output && second % 5 === 0)
        add(factory.output, due(5))
      // Local customers keep mills operating even before the next line opens.
      if (factory.input && second % 24 === 0 && m.stock[factory.output]) {
        m.stock[factory.output]--
        lost[i]++
      }
    }
  })
  return lost
}
