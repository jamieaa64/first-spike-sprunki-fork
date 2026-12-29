// Planning and choosing trains: the route being drawn up or changed, the engine
// to pull it, and the orders that buy and change trains. App.vue provides it to
// the Trains page and the card for choosing stops.
import { computed, inject, nextTick, ref, watch, type ComputedRef, type InjectionKey, type Ref } from 'vue'
import { shuttle, type Simulation, type State } from '../sim/sim'
import { catalog, engineModel, type Engine } from '../engines/engines'
import type { Cargo, Catchment } from '../rules/market'
import type { Traffic } from '../rules/pay'
import { copyStops, type Stop, type Train, type TrainType } from '../rules/trains'

export function usePlanning({
  sim,
  state,
  message,
  cargo,
  shop,
  areas,
  connected,
  save,
  show,
  reveal,
  inspectTrain,
  openTrain,
}: {
  sim: Simulation
  state: State
  message: Ref<string>
  // The freight marked on the map.
  cargo: Ref<Cargo | null>
  shop: ComputedRef<Engine[]>
  areas: ComputedRef<Catchment[]>
  connected: (a: number, b: number) => boolean
  save: () => void
  show: (next: 'trains') => void
  reveal: () => void
  inspectTrain: (id: number) => void
  openTrain: (id: number) => void
}) {
  const { service, dispatch, options, replaceEngine } = sim
  // The route on the Trains tab: a new train's, or the one being changed.
  const planType = ref<TrainType>('local')
  const plan = ref<Stop[]>([]),
    editing = ref<number | null>(null),
    // The other trains that will change with it.
    others = ref<number[]>([]),
    engine = ref<string>(catalog(sim.year(state), sim.stock)[0].id)
  const edited = computed(() => state.trains.find((t) => t.id === editing.value))
  const changing = computed(() => {
    const ids = new Set([editing.value, ...others.value])
    return state.trains.filter((t) => ids.has(t.id))
  })
  const offer = computed(() => {
    const train = edited.value
    if (!train) return service(state, plan.value, engine.value, planType.value)
    if (changing.value.length > 1) {
      // Those that cannot change now keep their route.
      const errors = changing.value.map((t) =>
        sim.rerouteError(state, t, plan.value, planType.value),
      )
      return { price: 0, error: errors.every(Boolean) ? errors[0] : '' }
    }
    return {
      price: 0,
      error: sim.rerouteError(state, train, plan.value, planType.value),
    }
  })
  function propose(a: number, b: number, cargo?: Traffic) {
    editing.value = null
    others.value = []
    engine.value = shop.value[0].id
    const goods = (from: number, to: number) =>
      options(
        from,
        to,
        state.stations,
        state.reach,
        state.sites,
        state.people,
        state.complex,
        state.claims,
      )[0]
    // A farm or mine only sends goods, so the train loads there first.
    const back = !cargo && !goods(a, b) && goods(b, a)
    const load = back || cargo || goods(a, b) || 'Mail'
    const [from, to] = back ? [b, a] : [a, b]
    const { riders, buys } = areas.value[from]
    const returns =
      areas.value[to].town &&
      (load === 'Passengers' ? riders : load === 'Mail' && buys.includes('Mail'))
    plan.value = shuttle(from, to, load, 1, returns)
    // New trains are Locals, as in the original, but freight goes to its buyer.
    planType.value =
      load === 'Passengers' || load === 'Mail' ? 'local' : 'limited'
  }
  function proposeFirst() {
    const n = state.stations.length
    for (let a = 0; a < n; a++)
      for (let b = a + 1; b < n; b++) if (connected(a, b)) return propose(a, b)
    editing.value = null
    others.value = []
    plan.value = []
  }
  function trade(a: number, b: number, cargo: Traffic) {
    propose(a, b, cargo)
    planTrain()
  }
  async function ship(a: number, b: number, cargo: Traffic) {
    const chosen = engine.value
    trade(a, b, cargo)
    engine.value = chosen
    await nextTick()
    document.getElementById('dispatch')?.scrollIntoView({ block: 'start' })
  }
  function edit(t: Train, all: number[] = []) {
    editing.value = t.id
    others.value = all.filter((id) => id !== t.id)
    plan.value = copyStops(t.stops)
    planType.value = t.type
    planTrain()
  }
  // On a phone: whether the Trains page shows what was chosen in its list.
  const deep = ref(false)
  // Whether stops for the route are being chosen on the map, with the page away.
  const picking = ref(false)
  // Whether the Trains page plans a train in place of showing one.
  const planning = ref(false)
  const drafting = computed(
    () => planning.value || !!edited.value || !state.trains.length,
  )
  function planTrain() {
    show('trains')
    planning.value = deep.value = true
    reveal()
  }
  function stopPlanning() {
    if (edited.value) proposeFirst()
    else deep.value = false
    planning.value = false
    reveal()
  }
  function pickStops() {
    picking.value = true
    reveal()
  }
  function donePicking() {
    picking.value = false
    reveal()
  }
  function planAnother() {
    proposeFirst()
    planTrain()
    // What to ship comes first.
    deep.value = false
  }
  function changeAll() {
    const all = changing.value.map(({ id }) => id)
    const failed = all.filter((id) => !sim.reroute(state, id, plan.value, planType.value))
    proposeFirst()
    planning.value = false
    message.value =
      all.length -
      failed.length +
      ' trains take their new route from the next station.' +
      (failed.length
        ? ' These could not change: № ' + failed.slice(0, 10).join(', ') + (failed.length > 10 ? ' and others.' : '.')
        : '')
    save()
  }
  function editTrains(ids: number[]) {
    const first = state.trains.find((t) => t.id === ids[0])
    if (first) edit(first, ids)
  }
  // Plans one more train for the same service.
  function another(t: Train) {
    proposeFirst()
    plan.value = copyStops(t.stops)
    planType.value = t.type
    if (shop.value.some(({ id }) => id === t.engine)) engine.value = t.engine
    planTrain()
  }
  function replaceAll(ids: number[], model: string) {
    const done = ids.filter((id) => replaceEngine(state, id, model)).length
    message.value =
      done + (done === 1 ? ' train now has a ' : ' trains now have a ') + engineModel(model)!.name + '.'
    save()
  }
  function buy() {
    const train = edited.value
    if (train) {
      if (changing.value.length > 1) return changeAll()
      if (!sim.reroute(state, train.id, plan.value, planType.value)) return
      proposeFirst()
      openTrain(train.id)
      message.value =
        'Train ' + train.id + ' takes its new route from the next station.'
    } else {
      if (!dispatch(state, plan.value, engine.value, planType.value)) return
      inspectTrain(state.trains.at(-1)!.id)
      cargo.value = null
    }
    save()
  }
  // Drop withdrawn models from the dispatch form.
  watch(shop, (now) => {
    if (!now.some((m) => m.id === engine.value)) engine.value = now[0].id
  })
  return {
    plan,
    planType,
    editing,
    engine,
    edited,
    changing,
    offer,
    propose,
    proposeFirst,
    trade,
    ship,
    planning,
    drafting,
    deep,
    planTrain,
    stopPlanning,
    planAnother,
    picking,
    pickStops,
    donePicking,
    editTrains,
    another,
    replaceAll,
    buy,
  }
}
export const planningKey: InjectionKey<ReturnType<typeof usePlanning>> = Symbol('planning')
export const usePlan = () => inject(planningKey)!
