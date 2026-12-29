<script lang="ts">
import { useUi } from './ui'
import { ref } from 'vue'
// Kept while the other list is shown.
const search = ref('')
const sorting = ref<StationSorting>('name')
const attention = ref(false)
</script>

<script setup lang="ts">
import { computed, watch } from 'vue'
import {
  depots,
  findDepots,
  stationOrders,
  type Depot,
  type StationSorting,
} from './roster'
import Loads from './Loads.vue'
import { cargoNames, goods, type Cargo, type Catchment } from '../rules/market'
import { seats } from '../rules/passengers'
import { stationSize } from '../rules/stations'
import type { Simulation, State } from '../sim/sim'

const props = defineProps<{
  sim: Simulation
  state: State
  areas: Catchment[]
  // The station whose page is open beside the list.
  selected?: number
}>()
const { called } = useUi()
const emit = defineEmits<{ view: [i: number]; locate: [i: number] }>()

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
// What waits at any station, or could.
const kinds = computed(() => {
  const made = new Set([
    ...props.areas.flatMap(({ outputs }, i) =>
      props.state.stations[i] >= 0 ? outputs : [],
    ),
    ...all.value.flatMap((d) => d.goods.map(({ cargo }) => cargo)),
  ])
  return ['Passengers', 'Mail', ...cargoNames.filter((c) => c !== 'Mail' && made.has(c))]
})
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
// On a small map every town takes the town goods, so only the rest is worth a
// line. On a large one it matters which towns do.
const everyday = new Set<string>([
  'Mail',
  ...props.sim.scenario.wants,
])
const buys = (d: Depot) =>
  [
    ...(region && props.areas[d.i].town ? ['Passengers'] : []),
    ...(region && d.buys.includes('Mail') ? ['Mail'] : []),
    ...(region && props.areas[d.i].goods ? ['town goods'] : []),
    ...d.buys.filter((c) => !everyday.has(c)),
  ].join(', ')
const region = !!props.sim.scenario.terrain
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
        <optgroup label="Most waiting of one kind">
          <option v-for="c in kinds" :value="c">Most {{ called(c) }}</option>
        </optgroup>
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
    <div
      v-for="d in listed.slice(0, most)"
      :key="d.i"
      class="entry"
      :class="{ on: d.i === selected }"
    >
    <button
      class="row line"
      :aria-current="d.i === selected || undefined"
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
        ><span v-if="d.wasted.length"
          >Wasted in a year:
          {{ d.wasted.map((w) => w.loads + ' ' + called(w.cargo)).join(', ') }}</span
        ><em v-if="d.troubles.length">{{ d.troubles.join(' · ') }}</em></span
      ><span>{{ d.trains }} {{ d.trains === 1 ? 'train' : 'trains' }}</span>
    </button>
    <button
      class="locate"
      :aria-label="'Show ' + d.name + ' on the map'"
      @click="emit('locate', d.i)"
    >
      Show on map
    </button>
    </div>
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
