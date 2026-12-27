<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  depots,
  findDepots,
  stationOrders,
  type Depot,
  type StationSorting,
} from './roster'
import Loads from './Loads.vue'
import { goods, townGoods, type Cargo, type Catchment } from './market'
import { seats } from './passengers'
import { stationSize } from './stations'
import type { Simulation, State } from './sim'

const props = defineProps<{
  sim: Simulation
  state: State
  areas: Catchment[]
}>()
const emit = defineEmits<{ view: [i: number] }>()

const search = ref('')
const sorting = ref<StationSorting>('name')
const attention = ref(false)
const step = 25
const most = ref(step)
watch([search, sorting, attention], () => (most.value = step))

const all = computed(() => depots(props.sim, props.state, props.areas))
const listed = computed(() =>
  findDepots(all.value, {
    search: search.value,
    sorting: sorting.value,
    attention: attention.value,
  }),
)
const needy = computed(
  () => all.value.filter(({ troubles }) => troubles.length).length,
)
const waitingAt = ({ goods: freight, mail, riders }: Depot) => [
  ...(riders
    ? [{ name: 'Passengers', text: riders + (riders === 1 ? ' rider' : ' riders'), loads: riders / seats, color: '#243f5a' }]
    : []),
  ...[...(mail ? [{ cargo: 'Mail' as const, loads: mail }] : []), ...freight].map(
    ({ cargo, loads }) => ({
      name: cargo,
      text: loads + ' ' + cargo,
      loads,
      color: goods[cargo].color,
    }),
  ),
]
// Every town takes mail and the town goods, so only the rest is worth a line.
const everyday = new Set<string>([
  'Mail',
  ...townGoods,
  ...(props.sim.scenario.townBuys ?? []),
])
const buys = (d: Depot) =>
  d.buys.filter((c) => !everyday.has(c)).join(', ')
</script>

<template>
  <div class="stations">
    <div class="finder">
      <input
        v-model="search"
        type="search"
        aria-label="Find stations"
        placeholder="Name or cargo"
      />
      <select v-model="sorting" aria-label="Order of stations">
        <option v-for="(text, id) in stationOrders" :value="id">
          {{ text }}
        </option>
      </select>
      <button
        :class="{ on: attention }"
        :aria-pressed="attention"
        @click="attention = !attention"
      >
        Needs attention · {{ needy }}
      </button>
    </div>
    <p v-if="!listed.length">
      {{
        attention && !search
          ? 'Every station is doing fine.'
          : 'No station matches.'
      }}
    </p>
    <p v-else-if="listed.length < all.length">
      {{ listed.length }} of {{ all.length }} stations
    </p>
    <button
      v-for="d in listed.slice(0, most)"
      :key="d.i"
      class="row line"
      @click="emit('view', d.i)"
    >
      <span class="depot"
        ><span
          ><b>{{ d.name }}</b> · {{ stationSize(state.reach[d.i])?.name }}</span
        ><span v-if="!waitingAt(d).length">Nothing waiting</span
        ><span v-else class="board"
          ><span v-for="w in waitingAt(d)" :key="w.name" class="pile"
            ><Loads :loads="w.loads" :color="w.color" /> {{ w.text }}</span
          ></span
        ><span v-if="buys(d)">Buys {{ buys(d) }}</span
        ><em v-if="d.troubles.length">{{ d.troubles.join(' · ') }}</em></span
      ><span>{{ d.trains }} {{ d.trains === 1 ? 'train' : 'trains' }}</span>
    </button>
    <button v-if="listed.length > most" @click="most += step">
      Show more · {{ listed.length - most }} left
    </button>
  </div>
</template>

<style scoped>
.depot {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.board {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 16px;
}
.pile {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
</style>
