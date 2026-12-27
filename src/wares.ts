// What every place on the map makes and buys, for the Resources switch.
import { industryType } from './growth.ts'
import { townGoods, type Cargo, type Industry } from './market.ts'
import { moderateCity } from './sim/coverage.ts'
import type { Simulation, State } from './sim.ts'

export type Spot = {
  // The square of the industry, the station or the middle of the town.
  p: number
  makes: Cargo[]
  buys: Cargo[]
  // In a basic economy a moderate city buys whatever is made.
  all: boolean
}

// Mail and passengers go everywhere, and so are left out, as are the goods that
// every town buys unless one of them is asked for. An industry's own trade is at
// the industry, and what a town buys beside that is at the town.
export function wares(sim: Simulation, state: State, only: Cargo | null): Spot[] {
  const made = new Set(
    state.sites.flatMap(({ kind }) => industryType(kind).output ?? []),
  )
  const everywhere = [...townGoods, ...(sim.scenario.townBuys ?? [])]
  const spots = new Map<number, Spot>()
  const at = (p: number) => {
    if (!spots.has(p)) spots.set(p, { p, makes: [], buys: [], all: false })
    return spots.get(p)!
  }
  const add = (list: Cargo[], c: Cargo) => {
    if (c !== 'Mail' && (!only || c === only) && !list.includes(c)) list.push(c)
  }
  const own = ({ input, takes = [] }: Industry) =>
    input ? [input, ...takes] : takes
  for (const { p, kind } of state.sites) {
    const industry = industryType(kind)
    if (industry.output) add(at(p).makes, industry.output)
    for (const c of own(industry)) if (made.has(c)) add(at(p).buys, c)
  }
  sim.places(state).forEach(({ hidden, absent, rural }, i) => {
    if (hidden || absent || rural) return
    const built = state.stations[i] >= 0
    const p = built ? state.stations[i] : sim.towns[i].p
    const area = sim.areaOf(state, i)
    const people = sim
      .townsWithin(p, built ? state.reach[i] : 1)
      .reduce((sum, town) => sum + state.people[town], 0)
    const all = !state.complex && people >= moderateCity
    if (all && !only) {
      at(p).all = true
      return
    }
    for (const c of area.buys) {
      if (!made.has(c) || area.sites.some((site) => own(site).includes(c)))
        continue
      if (only || !everywhere.includes(c)) add(at(p).buys, c)
    }
  })
  return [...spots.values()].filter(
    ({ makes, buys, all }) => all || makes.length || buys.length,
  )
}
