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
export type Industry = {
  name: string
  output: Cargo
  input?: Cargo
  buys: Cargo[]
}
export const capacity = 12
export const maxOrders = 6
export const extraCar = 2400
export type Catchment = ReturnType<typeof catchment>
export function catchment(sites: Industry[]) {
  const buys = Array.from(
    new Set<Cargo>(['Mail', ...sites.flatMap((site) => site.buys)]),
  )
  const outputs = Array.from(new Set(sites.map((site) => site.output)))
  return { sites, buys, outputs }
}
export function options(source: Catchment, buyer: Catchment): Cargo[] {
  return [...source.outputs.filter((c) => buyer.buys.includes(c)), 'Mail']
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
        ? 4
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
) {
  all.forEach((m, i) => {
    const site = industry[i]
    if (second % 8 === 0) {
      m.stock.Mail = Math.min(capacity, m.stock.Mail + 1)
      for (const c of site.buys)
        m.orders[c] = Math.min(maxOrders, m.orders[c] + 1)
    }
    for (const factory of site.sites) {
      if (!factory.input && second % 5 === 0)
        m.stock[factory.output] = Math.min(
          capacity,
          m.stock[factory.output] + 1,
        )
      // Local customers keep mills operating even before the next line opens.
      if (factory.input && second % 24 === 0 && m.stock[factory.output])
        m.stock[factory.output]--
    }
  })
}
