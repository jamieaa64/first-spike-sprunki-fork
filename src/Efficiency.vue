<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Simulation, State } from './sim'
import type { Train } from './trains'
import { periods, receipts } from './books'
import { milesPerSquare as usual } from './units'

const props = defineProps<{ sim: Simulation; state: State }>()
const milesPerSquare = props.sim.scenario.milesPerSquare ?? usual
const emit = defineEmits<{ train: [id: number] }>()

// The open period, then the one before it once there is one.
const columns = computed(() =>
  periods(props.state.calendar, props.state.books)
    .slice(-2)
    .reverse()
    .map((period, i) => {
      const { carried, lost, run, loaded } = props.state.work[i]
      const count = (n: number) => Math.round(n).toLocaleString('en-US')
      const miles = loaded * milesPerSquare
      return {
        heading: i
          ? period.year + '–' + String((period.year + 1) % 100).padStart(2, '0')
          : 'So far',
        rows: {
          'Carloads available': count(carried + lost),
          'Carloads delivered': count(carried),
          'Share delivered': percent(carried, carried + lost),
          'Miles run by all cars': count(run * milesPerSquare),
          'Miles run with a load': count(miles),
          'Share of cars filled': percent(loaded, run),
          'Revenue for each loaded car-mile': miles
            ? (props.sim.scenario.currency ?? '$') +
              (receipts(period) / miles).toFixed(2)
            : '–',
        },
      }
    }),
)
const highlights = ['Share delivered', 'Share of cars filled']
function percent(part: number, whole: number) {
  return whole ? Math.round((100 * part) / whole) + '%' : '–'
}
const { money } = props.sim
const sum = ([now, before]: [number, number]) => now + before
const net = (t: Train) => sum(t.receipts) - sum(t.upkeep)
const trains = computed(() =>
  [...props.state.trains].sort((a, b) => net(b) - net(a)),
)
const most = ref(20)
</script>

<template>
  <h2>Efficiency</h2>
  <table>
    <thead>
      <tr>
        <td></td>
        <th v-for="{ heading } in columns" scope="col">{{ heading }}</th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="(_, name) in columns[0].rows"
        :class="{ total: highlights.includes(name) }"
      >
        <th scope="row">{{ name }}</th>
        <td v-for="{ rows } in columns">{{ rows[name] }}</td>
      </tr>
    </tbody>
  </table>
  <p>
    Available counts what you delivered and what went to waste at your stations
    because nobody came for it. If the share delivered is low, run more trains or
    longer ones. If few cars are filled, look for a load back or take off cars.
  </p>
  <template v-if="trains.length">
    <h3>Trains, this year and last</h3>
    <table>
      <thead>
        <tr>
          <th scope="col">Train</th>
          <th scope="col">Cars filled</th>
          <th scope="col">Net</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="t in trains.slice(0, most)" :key="t.id">
          <th scope="row">
            <button @click="emit('train', t.id)">{{ t.name || '№ ' + t.id }}</button>
            {{ t.stops.map(({ town }) => sim.nameOf(state, town)).join(' → ') }}
          </th>
          <td>{{ percent(sum(t.loaded), sum(t.run)) }}</td>
          <td>{{ money(net(t)) }}</td>
        </tr>
      </tbody>
    </table>
    <button v-if="trains.length > most" @click="most = 2 * most">
      Show more · {{ trains.length - most }} left
    </button>
    <p>Net is receipts less the train’s own upkeep.</p>
  </template>
</template>
