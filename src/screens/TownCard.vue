<script setup lang="ts">
// The chosen town or station in short, beside the map. Its page has the rest.
import { computed } from 'vue'
import CityFacts from './CityFacts.vue'
import Loads from './Loads.vue'
import Trade from './Trade.vue'
import TrainStrip from './TrainStrip.vue'
import { waiting } from '../map/board'
import { goods, type Cargo } from '../rules/market'
import { seats } from '../rules/passengers'
import { stationSize } from '../rules/stations'
import { placeKind } from '../rules/supply'
import { useUi } from './ui'
import { useCallers, warShare } from './station'

const props = defineProps<{ i: number; cargo: Cargo | null; surveying: boolean }>()
const ui = useUi()
const { sim, state, towns, areas, groups, bound, status, orderly, periodEnd } = ui
const { viewTrain, openStation, buildFrom, viewSignal } = ui
const area = computed(() => areas.value[props.i])
const built = computed(() => state.stations[props.i] >= 0)
const kind = computed(() => {
  const size = state.people[props.i]
  return [
    area.value.town && size ? placeKind(size) : '',
    built.value ? stationSize(state.reach[props.i])!.name : 'No station yet',
  ]
    .filter(Boolean)
    .join(' · ')
})
const piles = computed(() => {
  const { goods: freight, mail, riders } = waiting(state, props.i, area.value)
  return [
    ...(riders === null
      ? []
      : [
          {
            name: 'Passengers',
            text: riders + (riders === 1 ? ' rider' : ' riders'),
            loads: riders / seats,
            color: '#243f5a',
          },
        ]),
    ...[
      ...(mail === null ? [] : [{ cargo: 'Mail' as const, loads: mail }]),
      ...freight,
    ].map(({ cargo, loads }) => ({
      name: cargo,
      text: String(loads),
      loads,
      color: goods[cargo].color,
    })),
  ]
})
const callers = useCallers(ui, () => props.i)
</script>

<template>
  <h2 tabindex="-1">{{ towns[i].name }}</h2>
  <p class="kind"><b>{{ kind }}</b></p>
  <CityFacts :i="i" />
  <p v-if="state.wars[i]" class="tip">
    <b>Rate war.</b> Deliveries here pay half. {{ warShare(ui, i) }}
  </p>
  <p v-else-if="sim.doubled(state, i)" class="tip">
    <b>Double rates.</b> Deliveries here pay double through {{ periodEnd }}.
  </p>
  <template v-if="built">
    <p v-if="!piles.length">Nothing to pick up here.</p>
    <template v-else>
      <p class="waits-here">Waiting here</p>
      <div v-for="w in piles" :key="w.name" class="fact">
        {{ w.name }} <Loads :loads="Math.min(w.loads, 8)" :color="w.color" />
        <b>{{ w.text }}</b>
      </div>
    </template>
  </template>
  <Trade
    :sites="area.sites"
    :buys="area.buys.filter(orderly)"
    :riders="area.riders"
    :town="area.town"
  />
  <p v-if="cargo">
    Gold marks suppliers of {{ ui.called(cargo) }} and blue marks buyers.
  </p>
  <p v-if="built && !callers.length" class="tip">No trains call here.</p>
  <TrainStrip
    v-if="built && callers.length"
    name="callers"
    title="Trains that call here"
    :rows="3"
    :trains="callers"
    :groups="groups"
    :bound="bound"
    :status="status"
    @view="viewTrain"
  />
  <div class="buyers">
    <button v-if="!surveying" @click="buildFrom(i)">Build from here</button>
    <button v-if="built" @click="viewSignal(state.stations[i])">Signals</button>
  </div>
  <button class="buy open" @click="openStation(i)">
    Open {{ towns[i].name }}
  </button>
</template>

<style scoped>
.kind {
  margin-top: 0;
}
.waits-here {
  margin-bottom: 0;
}
.fact .loads {
  margin-left: auto;
}
</style>
