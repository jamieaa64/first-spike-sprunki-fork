<script setup lang="ts">
// The Stations page: the stations and the towns without one, and beside them
// the one chosen, or who makes what.
import { computed } from 'vue'
import { stationSize } from '../rules/stations'
import { useBuild } from './building.ts'
import StationDetail from './StationDetail.vue'
import StationList from './StationList.vue'
import Stepper from './Stepper.vue'
import { useUi } from './ui.ts'
import WhoMakes from './WhoMakes.vue'

defineProps<{
  // The station or town chosen.
  market: number | null
  // The stations by name, and the place of the open one among them.
  stopList: { i: number }[]
  openStop: number
  // Whether the map has too many towns for a button each.
  region: boolean
}>()
defineEmits<{ step: [step: number] }>()
// Whether a phone shows who makes what. Kept while the page is closed.
const makers = defineModel<boolean>('makers', { required: true })
const { sim, state, towns, areas } = useUi()
const { openStation, viewTown, viewSignal, buildFrom } = useUi()
const { points } = useBuild()
// Towns the player has no station in, which the list of stations leaves out.
const unbuilt = computed(() =>
  towns.value
    .map(({ name, hidden }, i) => ({ name, hidden, i }))
    .filter(({ hidden, i }) => !hidden && state.stations[i] < 0)
    .sort((a, b) => a.name.localeCompare(b.name)),
)
</script>

<template>
  <div class="split" :class="{ deep: market !== null }">
    <div class="pane list">
      <StationList
        v-if="stopList.length"
        :sim="sim"
        :state="state"
        :areas="areas"
        :selected="market ?? undefined"
        @view="openStation"
        @locate="viewTown"
      />
      <p v-else>
        You have no stations yet. Build track, then place a station on it.
      </p>
      <template v-if="unbuilt.length">
        <h3>Towns without your station</h3>
        <select
          v-if="region"
          aria-label="Look up a town"
          :value="market !== null && state.stations[market] < 0 ? market : ''"
          @change="openStation(+($event.target as HTMLSelectElement).value)"
        >
          <option value="" disabled>Look up a town</option>
          <option v-for="t in unbuilt" :key="t.i" :value="t.i">
            {{ t.name }}
          </option>
        </select>
        <div v-else class="buyers">
          <button
            v-for="t in unbuilt"
            :key="t.i"
            :class="{ on: t.i === market }"
            :aria-pressed="t.i === market"
            @click="openStation(t.i)"
          >
            {{ t.name }}
          </button>
        </div>
      </template>
      <p class="narrow">
        <button @click="makers = !makers" :aria-expanded="makers">
          Who makes what
        </button>
      </p>
      <WhoMakes v-if="makers" class="narrow" />
    </div>
    <div class="pane detail">
      <template v-if="market !== null">
        <Stepper
          v-if="openStop >= 0"
          what="station"
          :only="stopList.length < 2"
          @step="$emit('step', $event)"
        >
          {{ stationSize(state.reach[market])!.name }} · {{ openStop + 1 }} of
          {{ stopList.length }}
        </Stepper>
        <h2 tabindex="-1">{{ towns[market].name }}</h2>
        <div class="buyers">
          <button class="narrow" @click="openStation(null)">‹ All stations</button>
          <button class="broad" @click="openStation(null)">Who makes what</button>
          <button @click="viewTown(market)">Show on map</button>
          <template v-if="!state.ending">
            <button v-if="!points.length" @click="buildFrom(market)">
              Build from here
            </button>
            <button
              v-if="state.stations[market] >= 0"
              @click="viewSignal(state.stations[market])"
            >
              Signals
            </button>
          </template>
        </div>
        <p v-if="state.stations[market] < 0">
          You have no station here. These are estimates for the middle of
          town.
        </p>
        <StationDetail v-if="!state.ending" :i="market" />
      </template>
      <template v-else>
        <h2 tabindex="-1">Who makes what</h2>
        <WhoMakes />
      </template>
    </div>
  </div>
</template>
