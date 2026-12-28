<script setup lang="ts">
// The nearest places for the next step of a chain: where the material of an
// industry comes from, and where what it makes is bought.
import { computed } from 'vue'
import type { Cargo, Catchment, Industry } from '../rules/market.ts'
import type { Simulation, State } from '../sim/sim'
import { miles } from '../rules/units.ts'

const props = defineProps<{
  sim: Simulation
  state: State
  site: Industry
  // The square to measure from, and the place that is already open, if any.
  from: number
  here?: number
  areas: Catchment[]
}>()
const emit = defineEmits<{ view: [i: number] }>()

const most = 3
function nearest(trades: (area: Catchment) => boolean) {
  const { sim, state, from, here } = props
  return sim
    .places(state)
    .map(({ name, p, hidden, absent }, i) => ({ name, p, i, gone: hidden || absent }))
    .filter(({ i, gone }) => i !== here && !gone && props.areas[i] && trades(props.areas[i]))
    .map(({ name, p, i }) => ({ name, i, far: sim.distance(from, p) }))
    .sort((a, b) => a.far - b.far)
    .slice(0, most)
}
const steps = computed(() => {
  const { input, output } = props.site
  const step = (text: string, c: Cargo, trades: (area: Catchment) => boolean) => ({
    text,
    cargo: c,
    towns: nearest(trades),
  })
  return [
    ...(input ? [step('Get ' + input + ' from', input, (a) => a.outputs.includes(input))] : []),
    ...(output ? [step('Take ' + output + ' to', output, (a) => a.buys.includes(output))] : []),
  ]
})
</script>

<template>
  <div v-for="step in steps" :key="step.text">
    <p>{{ step.text }}{{ step.towns.length ? '' : ': nobody yet' }}</p>
    <div class="buyers">
      <button v-for="t in step.towns" :key="t.i" @click="emit('view', t.i)">
        {{ t.name }} · {{ miles(t.far, sim.scenario.milesPerSquare)
        }}{{ state.stations[t.i] >= 0 ? ' · yours' : '' }}
      </button>
    </div>
  </div>
</template>
