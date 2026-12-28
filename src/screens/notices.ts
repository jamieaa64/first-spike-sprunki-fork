// The notices that wait for an answer: new locomotives, a train that has earned
// a name, a priority shipment, and the list of all that show over the map.
import { computed, inject, ref, watch, type ComputedRef, type InjectionKey, type Ref } from 'vue'
import type { Simulation, State } from '../sim/sim'
import type { Engine } from '../engines/engines'
import { cargoNames, type Cargo } from '../rules/market'
import { payClass, type Traffic } from '../rules/pay'
import type { PeriodNews } from '../rules/periodcard'

export function useNotices({
  sim,
  state,
  year,
  shop,
  towns,
  money,
  message,
  carName,
  orderly,
  carried,
  periodCard,
  jam,
  save,
  showEngine,
}: {
  sim: Simulation
  state: State
  year: ComputedRef<number>
  shop: ComputedRef<Engine[]>
  towns: ComputedRef<ReturnType<Simulation['places']>>
  money: (n: number) => string
  message: Ref<string>
  carName: (cargo: Traffic) => string
  orderly: (cargo: Cargo) => boolean
  // When the railway was sent to another device, or ''.
  carried: Ref<string>
  periodCard: Ref<PeriodNews | null>
  // The worst hold-up on the line, and where it is.
  jam: ComputedRef<
    | (ReturnType<Simulation['jams']>[number] & { others: number; place: string; way: string })
    | null
  >
  save: () => void
  showEngine: (id: string) => void
}) {
  // Locomotives that came on sale and that the player has not looked at yet. A
  // reload brings back those of this year and the last.
  const met = ref<string[]>([])
  const meet = (all = false) =>
    (met.value = shop.value
      .filter((e) => all || e.year < year.value - 1 || e.year <= sim.scenario.year)
      .map(({ id }) => id))
  meet()
  const novelties = computed(() =>
    shop.value.filter(({ id }) => !met.value.includes(id)),
  )
  function seeNovelty(id: string) {
    showEngine(id)
    meet(true)
  }
  // The latest train that has earned a name and has none yet.
  const famous = computed(() => state.trains.filter((t) => t.nameable).at(-1))
  function christen(id: number, name: string) {
    sim.nameTrain(state, id, name)
    save()
  }
  // A priority shipment asks for a class of cargo. These cars can carry it.
  const priorityCars = computed(() =>
    (['Passengers', ...cargoNames.filter(orderly)] as Traffic[])
      .filter((cargo) => payClass(cargo) === state.priority?.kind)
      .map(carName)
      .join(' or '),
  )
  watch(
    () => state.priority,
    (now, before) => {
      if (now)
        message.value =
          'Priority shipment from ' +
          towns.value[now.from].name +
          ' to ' +
          towns.value[now.to].name +
          '.'
      else if (before && state.time)
        message.value = state.lastFee
          ? 'Priority shipment delivered for ' + money(state.lastFee) + '.'
          : 'The priority shipment was withdrawn.'
    },
  )
  const noticed = computed(() =>
    [
      carried.value && !state.ending && 'carried',
      state.news && 'news',
      periodCard.value && !state.ending && 'period',
      novelties.value.length && !state.ending && 'novelty',
      famous.value && !state.ending && 'famous',
      state.priority && 'priority',
      jam.value && 'jam',
    ].filter((item): item is string => !!item),
  )
  return { meet, novelties, seeNovelty, famous, christen, priorityCars, noticed, jam }
}
export const noticesKey: InjectionKey<ReturnType<typeof useNotices>> = Symbol('notices')
export const useNoticeList = () => inject(noticesKey)!
