<script setup lang="ts">
import { useUi } from './ui'
import { computed, onUnmounted, shallowRef, watch } from 'vue'
import { makesOf, options, rawOf, turnsOf, type Catchment } from '../rules/market'
import { carSize, shuttle } from '../rules/trains'
import type { Traffic } from '../rules/pay'
import type { Simulation, State } from '../sim/sim'

const props = defineProps<{
  sim: Simulation
  state: State
  engine: string
  areas: Catchment[]
}>()
const { called } = useUi()
const emit = defineEmits<{ ship: [from: number, to: number, cargo: Traffic] }>()
type Shipment = { from: number; to: number; cargo: Traffic }

// Everything one place makes and another buys. Riders and mail go both ways,
// so each pair of towns is listed once for them.
function listShipments(state: State) {
  const towns = props.sim.places(state)
  const { areas } = props
  const all: Shipment[] = []
  const { stations } = state
  // On a region, only what a station of the player's could send or receive.
  const listed = (a: number, b: number) =>
    !props.sim.scenario.terrain ||
    (stations[a] >= 0 && stations[b] >= 0) ||
    ((stations[a] >= 0 || stations[b] >= 0) &&
      props.sim.distance(towns[a].p, towns[b].p) <= 25)
  for (let from = 0; from < towns.length; from++)
    for (let to = 0; to < towns.length; to++) {
      if (from === to || towns[from].hidden || towns[to].hidden) continue
      if (!listed(from, to)) continue
      if (areas[from].town && areas[to].riders)
        all.push({ from, to, cargo: 'Passengers' })
      for (const cargo of options(areas[from], areas[to]))
        all.push({ from, to, cargo })
    }
  // A line that takes the same both ways is listed once.
  return all.filter((s) => s.from < s.to || !twoWay(s.cargo) || !goesBack(s))
}
// A function, because the first survey runs before the rest of this is set up.
function twoWay(cargo: Traffic) {
  return cargo === 'Passengers' || cargo === 'Mail'
}
// Whether the first place buys what the second one sends in return.
const goesBack = ({ from, to, cargo }: Shipment) =>
  props.areas[to].town &&
  (cargo === 'Passengers'
    ? props.areas[from].riders
    : cargo === 'Mail' && props.areas[from].buys.includes('Mail'))
const run = (s: Shipment) => shuttle(s.from, s.to, s.cargo, 1, goesBack(s))
const connected = (state: State, s: Shipment) =>
  !props.sim.planError(state, run(s)) &&
  !props.sim.idleCars(state, run(s)).flat().length
// Best earners first, for a one-car train that runs back and forth.
const rank = (state: State, list: Shipment[]) =>
  list
    .map((shipment) => {
      const { from, to, cargo } = shipment
      const { legs, changes, loads } = props.sim.forecast(
        state,
        run(shipment),
        props.engine,
      )
      const directions = loads.flatMap((list, i) =>
        list.map((load) => {
          const origin = i ? to : from
          const waiting = props.sim.available(
            state,
            origin,
            load.to,
            cargo,
          )
          return {
            origin,
            waiting,
            full: Math.round(load.pay * carSize(cargo)),
            ready: Math.round(load.pay * Math.min(carSize(cargo), waiting)),
            expires:
              load.multiplier === 1 && props.sim.doubled(state, load.to),
          }
        }),
      )
      // Running, and standing at both ends.
      const seconds = legs[0] + legs[1] + changes[0] + changes[1]
      const trip = directions.reduce((sum, d) => sum + d.ready, 0)
      const worth = trip / seconds
      const waiting = directions[0].waiting
      // A mill or workshop has nothing to send until it is fed.
      const makers = props.areas[from].sites.filter((s) => cargo !== 'Passengers' && makesOf(s).includes(cargo))
      const needs =
        waiting ||
        cargo === 'Passengers' ||
        state.markets[from].stock[cargo] ||
        !makers.length ||
        makers.some((s) => rawOf(s).includes(cargo))
          ? ''
          : turnsOf(makers[0]).find(([, made]) => made === cargo)![0]
      return {
        ...shipment,
        directions,
        trip,
        needs,
        worth,
      }
    })
    .sort((a, b) => b.worth - a.worth)
// A large railway has thousands of pairs, too many to work out again at every
// change. So this looks once a second and when the engine
// or the railway changes.
type Ranked = ReturnType<typeof rank>
const surveyed = shallowRef<{
  ready: Ranked
  rest: Shipment[]
  // Not looked over for the first time yet.
  early?: boolean
}>({
  early: true,
  ready: [],
  rest: [],
})
// Works for a few milliseconds at a time, so that the game runs on meanwhile.
const slice = 6
let turn = 0,
  busy = false
function refresh() {
  const mine = ++turn
  busy = true
  const { state } = props
  const all = listShipments(state)
  const ready: Ranked = [],
    rest: Shipment[] = []
  let i = 0
  const work = () => {
    if (mine !== turn) return
    const until = performance.now() + slice
    while (i < all.length && performance.now() < until) {
      const shipment = all[i++]
      if (connected(state, shipment)) ready.push(...rank(state, [shipment]))
      else rest.push(shipment)
    }
    if (i < all.length) return void setTimeout(work, 20)
    busy = false
    surveyed.value = { ready: ready.sort((a, b) => b.worth - a.worth), rest }
  }
  work()
}
refresh()
watch(
  () => [props.engine, props.areas, props.state.track.length],
  refresh,
)
const timer = setInterval(() => busy || refresh(), 1000)
onUnmounted(() => {
  clearInterval(timer)
  turn++
})
const ready = computed(() => surveyed.value.ready)
const shown = 6
// A large railway could carry thousands of things, so the rest are left out.
const most = 40
const groups = computed(() =>
  [
    { more: false, list: ready.value.slice(0, shown) },
    { more: true, list: ready.value.slice(shown, most) },
  ].filter(({ list }) => list.length),
)
// Freight only, since riders and mail go anywhere.
const later = computed(() =>
  surveyed.value.rest
    .filter((shipment) => !twoWay(shipment.cargo))
    .slice(0, most),
)
const name = (i: number) => props.sim.nameOf(props.state, i)
</script>

<template>
  <h2>What to ship</h2>
  <p v-if="surveyed.early">Your agents are looking over the lines…</p>
  <p v-if="ready.length">
    One car at current queues, best earners first. Estimates
    exclude waits and costs. Choose a route to plan a train.
  </p>
  <component
    :is="group.more ? 'details' : 'div'"
    v-for="group in groups"
    :key="String(group.more)"
  >
    <summary v-if="group.more">{{ group.list.length }} more</summary>
    <button
      v-for="s in group.list"
      :key="s.cargo + s.from + '-' + s.to"
      class="ship"
      @click="emit('ship', s.from, s.to, s.cargo)"
    >
      <b>{{ called(s.cargo) }}</b> {{ name(s.from) }}
      {{ twoWay(s.cargo) ? '↔' : '→' }}
      {{ name(s.to) }}<br />
      <strong
        >{{ sim.money(s.trip) }} a round trip</strong
      >
      <span v-for="d in s.directions" :key="d.origin">
        {{ name(d.origin) }} · {{ d.waiting }}
        {{
          s.cargo === 'Passengers'
            ? 'riders'
            : d.waiting === 1
              ? 'load'
              : 'loads'
        }}
        · {{ sim.money(d.full) }} full
        <b v-if="d.expires"> · bonus expires</b>
      </span>
      <span v-if="s.needs"
        >Bring {{ called(s.needs) }} to {{ name(s.from) }} first.</span
      >
    </button>
  </component>
  <details v-if="later.length">
    <summary>Freight you could carry with more track</summary>
    <p v-for="s in later" :key="s.cargo + s.from + '-' + s.to">
      <b>{{ called(s.cargo) }}</b> {{ name(s.from) }} → {{ name(s.to) }}
    </p>
  </details>
</template>

<style scoped>
.ship {
  display: block;
  width: 100%;
  margin: 0 0 6px;
  text-align: left;
  font-weight: normal;
}
.ship strong {
  font-size: 16px;
  margin: 4px 0;
}
.ship span {
  display: block;
  font-size: 12px;
  line-height: 1.5;
}
details p {
  margin: 4px 0;
}
</style>
