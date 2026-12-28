// What the pages and the cards beside the map share. App.vue provides it, so
// that each of them need not be handed a dozen properties.
import { inject, type InjectionKey, type Ref } from 'vue'
import type { Simulation, State } from '../sim/sim'
import type { Cargo, Catchment, Industry } from '../rules/market'
import type { Traffic } from '../rules/pay'
import type { Engine } from '../engines/engines'
import type { Group } from './roster'
import type { Train } from '../rules/trains'

type Read<T> = Readonly<Ref<T>>
export type Ui = {
  sim: Simulation
  state: State
  // Words and figures.
  money: (n: number) => string
  perShare: (price: number) => string
  trackMiles: (lines: readonly (readonly [number, number, ...unknown[]])[]) => string
  wayTo: (p: number, q: number) => string
  names: (list: { name: string }[], word?: string) => string
  a: (text: string) => string
  // The name of a cargo or an industry in this year.
  called: (text: string) => string
  status: (t: Train) => string
  carrying: (t: Train) => string
  whereabouts: (t: Train) => string
  consist: (t: Train) => string
  bound: (t: Train) => string
  routeTrouble: (t: Train) => string
  lookFor: (c: Cargo) => string
  madeBy: (c: Cargo) => Industry[]
  madeFrom: (c: Cargo) => string
  orderly: (c: Cargo) => boolean
  // Worked out from the railway.
  towns: Read<ReturnType<Simulation['places']>>
  settled: Read<{ name: string; i: number }[]>
  areas: Read<Catchment[]>
  groups: Read<Group[]>
  shop: Read<Engine[]>
  traded: Read<Cargo[]>
  economy: Read<string>
  periodEnd: Read<string>
  jam: Read<{ block: { edges: unknown } } | null>
  connected: (a: number, b: number) => boolean
  // Orders to the railway are followed by one of these.
  save: () => void
  say: (text: string) => void
  deal: (done: boolean, text: string) => void
  // The station a train is going to or calls at next, and orders to go
  // somewhere else out of turn, at once or once chosen on the map.
  heading: (t: Train) => number
  sendTrain: (id: number, town: number) => void
  pickTarget: (id: number) => void
  // Ways to another screen.
  viewTrain: (id: number) => void
  openTrain: (id: number) => void
  viewTown: (i: number) => void
  openStation: (i: number | null) => void
  viewCargo: (c: Cargo) => void
  viewSignal: (p: number) => void
  buildFrom: (i: number) => void
  planTrade: (a: number, b: number, cargo: Traffic) => void
  planLike: (t: Train) => void
  compareEngines: (t: Train) => void
}
export const uiKey: InjectionKey<Ui> = Symbol('ui')
export const useUi = () => inject(uiKey)!
