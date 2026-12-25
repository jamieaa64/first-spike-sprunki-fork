// Stock, open orders and train capacity all use carloads.
export const goods = {
  Timber: { car: 'Log flat', color: '#ac693e', rate: 1400 },
  Lumber: { car: 'Stake car', color: '#efbe65', rate: 2400 },
  Grain: { car: 'Hopper', color: '#e59a1c', rate: 1600 },
  Furniture: { car: 'Boxcar', color: '#ad4435', rate: 3200 },
  Ore: { car: 'Gondola', color: '#788488', rate: 1850 },
  Mail: { car: 'Postal van', color: '#4c8299', rate: 650 },
}
export type Cargo = keyof typeof goods
export const cargoNames = Object.keys(goods) as Cargo[]
type Industry = { name: string; output: Cargo; input?: Cargo; buys: Cargo[] }
export const industry: Industry[] = [
  {
    name: 'Logging camp',
    output: 'Timber',
    buys: ['Grain', 'Furniture', 'Mail'],
  },
  {
    name: 'Sawmill',
    output: 'Lumber',
    input: 'Timber',
    buys: ['Timber', 'Grain', 'Mail'],
  },
  { name: 'Farm', output: 'Grain', buys: ['Lumber', 'Furniture', 'Mail'] },
  {
    name: 'Workshop',
    output: 'Furniture',
    input: 'Lumber',
    buys: ['Lumber', 'Ore', 'Grain', 'Mail'],
  },
  {
    name: 'Mine',
    output: 'Ore',
    buys: ['Timber', 'Grain', 'Furniture', 'Mail'],
  },
]
export const capacity = 12
export const maxOrders = 6
export const extraCar = 2400
export function options(a: number, b: number): Cargo[] {
  const source = industry[a],
    buyer = industry[b]
  if (!source || !buyer || a === b) return []
  return buyer.buys.includes(source.output) ? [source.output, 'Mail'] : ['Mail']
}
function ledger(initial: (c: Cargo) => number) {
  return Object.fromEntries(cargoNames.map((c) => [c, initial(c)])) as Record<
    Cargo,
    number
  >
}
export function markets() {
  return industry.map((site) => ({
    stock: ledger((c) =>
      c === 'Mail' ? 4 : c === site.output && !site.input ? 6 : 0,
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
export function production(all: Market[], second: number) {
  all.forEach((m, i) => {
    const site = industry[i]
    if (second % 8 === 0) {
      m.stock.Mail = Math.min(capacity, m.stock.Mail + 1)
      for (const c of site.buys)
        m.orders[c] = Math.min(maxOrders, m.orders[c] + 1)
    }
    if (!site.input && second % 5 === 0)
      m.stock[site.output] = Math.min(capacity, m.stock[site.output] + 1)
    // Local customers keep mills operating even before the next line opens.
    if (site.input && second % 24 === 0 && m.stock[site.output])
      m.stock[site.output]--
  })
}
