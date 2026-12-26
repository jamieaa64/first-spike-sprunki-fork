<script setup lang="ts">
import { computed } from 'vue'
import { options, type Catchment } from './market'
import { carSize, shuttle } from './trains'
import type { Traffic } from './pay'
import type { Simulation, State } from './sim'

const props = defineProps<{
  sim: Simulation
  state: State
  engine: string
  areas: Catchment[]
}>()
const emit = defineEmits<{ ship: [from: number, to: number, cargo: Traffic] }>()
type Shipment = { from: number; to: number; cargo: Traffic }

// Everything one place makes and another buys. Riders and mail go both ways,
// so each pair of towns is listed once for them.
const shipments = computed(() => {
  const towns = props.sim.places(props.state)
  const { areas } = props
  const all: Shipment[] = []
  for (let from = 0; from < towns.length; from++)
    for (let to = 0; to < towns.length; to++) {
      if (from === to || towns[from].hidden || towns[to].hidden) continue
      if (from < to && !towns[from].rural && !towns[to].rural)
        all.push({ from, to, cargo: 'Passengers' })
      for (const cargo of options(areas[from], areas[to]))
        if (cargo !== 'Mail' || from < to) all.push({ from, to, cargo })
    }
  return all
})
const connected = ({ from, to, cargo }: Shipment) =>
  !props.sim.planError(props.state, shuttle(from, to, cargo))
// Best earners first, for a one-car train that runs back and forth.
const ready = computed(() =>
  shipments.value
    .filter(connected)
    .map((shipment) => {
      const { from, to, cargo } = shipment
      const { legs, loads } = props.sim.forecast(
        props.state,
        shuttle(from, to, cargo),
        props.engine,
      )
      const directions = loads.flatMap((list, i) =>
        list.map((load) => {
          const origin = i ? to : from
          const waiting = props.sim.available(
            props.state,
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
              load.multiplier === 1 && props.sim.doubled(props.state, load.to),
          }
        }),
      )
      const seconds = legs[0] + legs[1]
      const trip = directions.reduce((sum, d) => sum + d.ready, 0)
      const worth = trip / seconds
      const waiting = directions[0].waiting
      // A mill or workshop has nothing to send until it is fed.
      const makers = props.areas[from].sites.filter((s) => s.output === cargo)
      const needs =
        waiting ||
        cargo === 'Passengers' ||
        props.state.markets[from].stock[cargo] ||
        !makers.length ||
        makers.some((s) => !s.input)
          ? ''
          : makers[0].input
      return {
        ...shipment,
        directions,
        trip,
        needs,
        worth,
      }
    })
    .sort((a, b) => b.worth - a.worth),
)
const shown = 6
const groups = computed(() =>
  [
    { more: false, list: ready.value.slice(0, shown) },
    { more: true, list: ready.value.slice(shown) },
  ].filter(({ list }) => list.length),
)
// Freight only, since riders and mail go anywhere.
const later = computed(() =>
  shipments.value.filter(
    (shipment) => !twoWay(shipment.cargo) && !connected(shipment),
  ),
)
const twoWay = (cargo: Traffic) => cargo === 'Passengers' || cargo === 'Mail'
const name = (i: number) => props.sim.places(props.state)[i].name
</script>

<template>
  <h2>What to ship</h2>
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
      <b>{{ s.cargo }}</b> {{ name(s.from) }}
      {{ twoWay(s.cargo) ? '↔' : '→' }}
      {{ name(s.to) }}<br />
      <strong
        >${{ s.trip.toLocaleString('en-US') }} a round trip</strong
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
        · ${{ d.full.toLocaleString('en-US') }} full
        <b v-if="d.expires"> · bonus expires</b>
      </span>
      <span v-if="s.needs"
        >Bring {{ s.needs }} to {{ name(s.from) }} first.</span
      >
    </button>
  </component>
  <details v-if="later.length">
    <summary>Freight you could carry with more track</summary>
    <p v-for="s in later" :key="s.cargo + s.from + '-' + s.to">
      <b>{{ s.cargo }}</b> {{ name(s.from) }} → {{ name(s.to) }}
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
