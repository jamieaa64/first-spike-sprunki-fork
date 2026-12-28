<script setup lang="ts">
import { useUi } from './ui'
import { computed, ref } from 'vue'
import type { Simulation, State } from '../sim/sim'
import { goods } from '../rules/market'
import { payClass, type Traffic } from '../rules/pay'
import { maxStops, trainTypes, type Stop, type Train, type TrainType } from '../rules/trains'

const props = defineProps<{
  sim: Simulation
  state: State
  engine: string
  train?: Train
  // What a car can carry on this map.
  cargos: Traffic[]
  // Shows a stop's choices of cars only when asked, for a train's own page.
  compact?: boolean
}>()
const { called } = useUi()
const opened = ref(-1)
// The parent owns the list. Every change replaces it.
const stops = defineModel<Stop[]>({ required: true })
const type = defineModel<TrainType>('type', { required: true })

const towns = computed(() =>
  props.sim
    .places(props.state)
    .map((town, i) => ({ name: town.name, i }))
    .filter(({ i }) => props.state.stations[i] >= 0)
    // A region has too many to look through in any other order.
    .sort((a, b) =>
      props.sim.scenario.terrain ? a.name.localeCompare(b.name) : a.i - b.i,
    ),
)
const forecast = computed(() =>
  props.sim.planError(props.state, stops.value, type.value)
    ? null
    : props.sim.forecast(
        props.state,
        stops.value,
        props.engine,
        props.train,
        type.value,
      ),
)
// Every stop on a lap, with the stations where this type calls.
const calls = computed(() =>
  props.sim.callsOn(props.state, stops.value, type.value),
)
const between = (i: number) =>
  calls.value
    .filter(({ at, via }) => via && at === i)
    .map(({ town }) => props.sim.nameOf(props.state, town))
    .join(', ')
const carName = (cargo: Traffic) =>
  cargo === 'Passengers' ? 'Coach' : goods[cargo].car + ' · ' + called(cargo)
const money = (n: number) =>
  (props.sim.scenario.currency ?? '$') +
  n.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
  })
// What this stop supplies, whether or not a later stop buys it yet.
const choices = (i: number) => props.sim.supplies(props.state, stops.value[i].town)
const others = (i: number) => {
  const useful = choices(i)
  return props.cargos.filter((cargo) => !useful.includes(cargo))
}
// A car added to a train stays on it all the way round, so every other stop that
// lists its cars gets it too. A stop that keeps the same cars has it anyway, and
// one that leaves with no cars was meant to.
function couple(i: number, cargo: Traffic) {
  const bare = stops.value.every((stop) => stop.drop)
  const joins = stops.value[i].cars.length > 0
  stops.value = stops.value.map((stop, j) => {
    if (i === j) return { ...stop, cars: [...stop.cars, cargo], drop: false }
    if (bare) return { ...stop, drop: false }
    return joins && stop.cars.length
      ? { ...stop, cars: [...stop.cars, cargo] }
      : stop
  })
}
// The train leaves every stop with no empty cars. Loaded cars stay until
// they are delivered.
const dropAll = () =>
  (stops.value = stops.value.map((stop) => ({
    ...stop,
    cars: [],
    drop: true,
  })))
function coupleOther(i: number, select: HTMLSelectElement) {
  couple(i, select.value as Traffic)
  select.value = ''
}
const idle = computed(() =>
  stops.value.length > 1
    ? props.sim.idleCars(props.state, stops.value, type.value)
    : [],
)
function change(i: number, stop: Partial<Stop>) {
  stops.value = stops.value.map((old, j) =>
    i === j ? { ...old, ...stop } : old,
  )
}
function move(i: number, town: number) {
  change(i, { town })
}
// The cars of the stop before, or null if this one has them.
function same(i: number) {
  const cars = stops.value[i - 1]?.cars
  return cars?.length && cars.join() !== stops.value[i].cars.join() ? cars : null
}
// Neither end of the list, since a train cannot call twice running.
const further = computed(() =>
  towns.value.filter(
    ({ i }) => i !== stops.value.at(-1)?.town && i !== stops.value[0]?.town,
  ),
)
function addTown(select: HTMLSelectElement) {
  stops.value = [...stops.value, { town: +select.value, cars: [], wait: 'none' }]
  select.value = ''
}
function add() {
  const last = stops.value.at(-1)?.town
  const first = stops.value[0]?.town
  const town =
    towns.value.find(({ i }) => i !== last && i !== first) ??
    towns.value.find(({ i }) => i !== last)
  if (town)
    stops.value = [...stops.value, { town: town.i, cars: [], wait: 'none' }]
}
const remove = (i: number) =>
  (stops.value = stops.value.filter((_, j) => j !== i))
const uncouple = (i: number, k: number) =>
  change(i, { cars: stops.value[i].cars.filter((_, j) => j !== k) })
</script>

<template>
  <p v-if="!stops.every((stop) => stop.drop)" class="drop-all">
    <button
      type="button"
      title="Empty cars go at the next stop. Loaded cars stay until delivered."
      @click="dropAll"
    >
      Remove all cars
    </button>
  </p>
  <label class="kind"
    >Type of train<select v-model="type">
      <option v-for="(t, id) in trainTypes" :value="id">
        {{ t.name }} · {{ t.about }}
      </option>
    </select></label
  >
  <fieldset v-for="(stop, i) in stops" :key="i" :class="{ compact }">
    <legend>Stop {{ i + 1 }}</legend>
    <select
      :aria-label="'Town for stop ' + (i + 1)"
      :value="stop.town"
      @change="move(i, +($event.target as HTMLSelectElement).value)"
    >
      <option v-for="t in towns" :value="t.i">{{ t.name }}</option>
    </select>
    <p v-if="stop.drop || !compact || !stop.cars.length">
      {{
        stop.drop
          ? 'Leaves with no cars'
          : stop.cars.length
            ? 'Leaves with'
            : 'Leaves with the same cars'
      }}
    </p>
    <div class="buyers">
      <button
        v-for="(cargo, k) in stop.cars"
        class="on"
        :aria-label="'Remove ' + carName(cargo) + ' from stop ' + (i + 1)"
        @click="uncouple(i, k)"
      >
        {{ carName(cargo) }} ×
      </button>
      <button
        v-if="stop.drop"
        :aria-label="'Keep the same cars at stop ' + (i + 1)"
        @click="change(i, { drop: false })"
      >
        Keep the same cars
      </button>
      <button
        v-else
        :aria-label="'Leave stop ' + (i + 1) + ' with no cars'"
        @click="change(i, { cars: [], drop: true })"
      >
        No cars
      </button>
      <button
        v-if="compact"
        :aria-expanded="opened === i"
        :aria-label="'Cars to add at stop ' + (i + 1)"
        @click="opened = opened === i ? -1 : i"
      >
        {{ opened === i ? 'Done' : '+ Car' }}
      </button>
    </div>
    <template v-if="!compact || opened === i">
    <p>
      {{
        stop.cars.length || stop.drop
          ? 'Add a car'
          : 'Or change to these cars instead'
      }}
    </p>
    <div class="buyers">
      <button
        v-if="compact && same(i)"
        @click="change(i, { cars: [...same(i)!] })"
      >
        Same as stop {{ i }}
      </button>
      <button
        v-for="cargo in choices(i)"
        :aria-label="'Add ' + carName(cargo) + ' at stop ' + (i + 1)"
        @click="couple(i, cargo)"
      >
        + {{ carName(cargo) }}
      </button>
    </div>
    <select
      v-if="others(i).length"
      class="other"
      :aria-label="'Add any other car at stop ' + (i + 1)"
      @change="coupleOther(i, $event.target as HTMLSelectElement)"
    >
      <option value="">Any other car</option>
      <option v-for="cargo in others(i)" :value="cargo">
        {{ carName(cargo) }}
      </option>
    </select>
    </template>
    <p v-for="text in idle[i]" class="tip">{{ text }} The car runs empty.</p>
    <label
      ><span :class="{ unseen: compact }">Leave</span
      ><select
        :value="stop.wait"
        @change="
          change(i, {
            wait: ($event.target as HTMLSelectElement).value as Stop['wait'],
          })
        "
      >
        <option value="none">At once, even if empty</option>
        <option value="any">With at least one load</option>
        <option value="full">When every car is full</option>
      </select></label
    >
    <p
      v-for="load in !compact || opened === i ? forecast?.loads[i] : []"
      class="tip"
    >
      {{ called(load.cargo) }} to {{ sim.nameOf(state, load.to) }} ·
      {{ money(load.pay) }}
      {{ load.cargo === 'Passengers' ? 'a rider' : 'a car' }} ·
      <template v-if="load.cargo !== payClass(load.cargo)"
        >{{ payClass(load.cargo) }} ·
      </template>
      <template v-if="load.multiplier === 0.5">half rate · </template>
      <template v-else-if="load.multiplier === 2">double rate · </template>
      <template v-else-if="sim.doubled(state, load.to)"
        >bonus ends before delivery ·
      </template>
      {{ sim.available(state, stop.town, load.to, load.cargo) }} ready
    </p>
    <p v-if="between(i)" class="between">Then calls at {{ between(i) }}</p>
    <button v-if="stops.length > 2" @click="remove(i)">Remove stop</button>
  </fieldset>
  <p>
    <select
      v-if="compact && stops.length < maxStops && further.length"
      aria-label="Add a stop"
      @change="addTown($event.target as HTMLSelectElement)"
    >
      <option value="">Add a stop at…</option>
      <option v-for="t in further" :value="t.i">{{ t.name }}</option>
    </select>
    <button v-else-if="!compact && stops.length < maxStops" @click="add">
      Add a stop
    </button>
  </p>
  <p v-if="forecast && !compact">
    Pay falls while a load waits or travels, and rises with the distance.
    {{
      {
        local: 'New stations on the line join by themselves.',
        through: 'New stations on the line join by themselves, except depots.',
        express: 'New terminals on the line join by themselves.',
        limited: 'Loads go all the way to a stop on the list.',
      }[type]
    }}
  </p>
</template>

<style scoped>
fieldset {
  border: 1px solid #c9b48e;
  margin: 0 0 12px;
  padding: 10px;
  min-width: 0;
}
legend {
  font: bold 15px Georgia;
}
select {
  margin-bottom: 8px;
  max-width: 100%;
}
.kind {
  margin: 0 0 12px;
}
.other {
  margin-top: 8px;
}
.compact {
  padding: 4px 10px 6px;
  margin-bottom: 8px;
}
.compact select {
  margin: 0;
  padding-block: 6px;
}
.compact p {
  margin: 6px 0;
}
.compact .buyers {
  margin: 6px 0;
}
.compact label {
  margin-top: 6px;
}
.unseen {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.between {
  margin: 10px 0;
}
label {
  display: block;
  margin-top: 10px;
}
</style>
