<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  depots,
  findDepots,
  stationOrders,
  type Depot,
  type StationSorting,
} from './roster'
import type { Catchment } from './market'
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
const amounts = ({ goods, mail, riders }: Depot) =>
  [
    ...goods.map(({ cargo, loads }) => loads + ' ' + cargo),
    mail && mail + ' Mail',
    riders && riders + (riders === 1 ? ' rider' : ' riders'),
  ]
    .filter(Boolean)
    .join(', ')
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
      <span
        ><b>{{ d.name }}</b> · {{ stationSize(state.reach[d.i])?.name }}<br />{{
          amounts(d) ? 'Waiting: ' + amounts(d) : 'Nothing waiting'
        }}<em v-if="d.troubles.length"
          ><br />{{ d.troubles.join(' · ') }}</em
        ></span
      ><span>{{ d.trains }} {{ d.trains === 1 ? 'train' : 'trains' }}</span>
    </button>
    <button v-if="listed.length > most" @click="most += step">
      Show more · {{ listed.length - most }} left
    </button>
  </div>
</template>
