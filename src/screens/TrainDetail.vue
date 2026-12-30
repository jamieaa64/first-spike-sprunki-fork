<script setup lang="ts">
// One train in full: its route and cars, its ledger and its engine.
import { computed, ref, watch } from 'vue'
import ExportRoute from './ExportRoute.vue'
import TrainRoute from './TrainRoute.vue'
import TrainScene from '../engines/TrainScene.vue'
import { engineModel } from '../engines/engines'
import { profile } from '../engines/locomotives'
import { turnsOf } from '../rules/market'
import type { Traffic } from '../rules/pay'
import type { Train } from '../rules/trains'
import { copyStops } from '../rules/trains'
import { fullCars } from './roster'
import { speeds, unbroken } from '../rules/units'
import { useUi } from './ui'
import NameTrain from './NameTrain.vue'
import SendTrain from './SendTrain.vue'

const props = defineProps<{ train: Train; time: number }>()
const emit = defineEmits<{ retired: [id: number] }>()
const ui = useUi()
const { sim, state, money, towns, areas, shop, traded, save, say } = ui
const { status, consist, routeTrouble, lookFor, compareEngines } = ui
const { openTrain, viewTrain, viewCargo, viewSignal, planLike } = ui
const { age, yearlyUpkeep } = sim
const cargos = computed<Traffic[]>(() => ['Passengers', 'Mail', ...traded.value])

const yearSeconds = 12 * state.calendar.secondsPerMonth
const shareOfYear = (seconds: number) =>
  Math.round((100 * seconds) / yearSeconds) + '%'
// One more train just like this one, unless its engine is no longer sold.
const twin = computed(() => {
  const t = props.train
  return shop.value.some(({ id }) => id === t.engine)
    ? sim.service(state, t.stops, t.engine, t.type)
    : null
})
function buyTwin(t: Train) {
  if (!sim.dispatch(state, copyStops(t.stops), t.engine, t.type)) return
  const bought = state.trains.at(-1)!.id
  openTrain(bought)
  say('Train ' + bought + ' is a copy of train ' + t.id + '.')
  save()
}
const newEngine = ref('')
watch(
  () => props.train.id,
  () => (newEngine.value = ''),
)
function swap(id: number) {
  const model = newEngine.value
  say(
    model && sim.replaceEngine(state, id, model)
      ? 'Train ' + id + ' now has a ' + engineModel(model)!.name + '.'
      : 'That engine is too expensive or no longer for sale.',
  )
  newEngine.value = ''
  save()
}
function scrap(id: number) {
  if (!confirm('Retire train ' + id + '? Anything aboard is lost.')) return
  sim.retire(state, id)
  emit('retired', id)
  say('Train ' + id + ' retired.')
  save()
}
</script>

<template>
  <h2 tabindex="-1">{{ train.name || unbroken(engineModel(train.engine)!.name) }}</h2>
  <p v-if="train.name">{{ unbroken(engineModel(train.engine)!.name) }}</p>
  <NameTrain v-if="train.nameable" :key="train.id" :train="train" />
  <TrainScene :region="sim.scenario.id" :key="train.id" :train="train" :time="time" />
  <p>
    <b>{{ status(train) }}</b><br />{{ consist(train) }}
  </p>
  <p v-if="routeTrouble(train)" class="tip">
    {{ routeTrouble(train) }}
  </p>
  <h3>Where it goes now</h3>
  <SendTrain :key="train.id" :train="train" />
  <h3>Route and cars</h3>
  <ExportRoute :train="train" />
  <TrainRoute
    :key="train.id"
    :sim="sim"
    :state="state"
    :train="train"
    :cargos="cargos"
    @changed="save"
  />
  <button class="guide-link" @click="compareEngines(train)">
    {{ profile(train.engine).role }} · Compare locomotives
  </button>
  <p>
    <button v-if="twin" :disabled="!!twin.error" @click="buyTwin(train)">
      Buy another like this · {{ money(twin.price) }}
    </button>
    <button v-else @click="planLike(train)">
      Plan one like this with a newer engine
    </button>
  </p>
  <p v-if="twin?.error">{{ twin.error }}</p>
  <table class="ledger">
    <thead>
      <tr>
        <th>Train № {{ train.id }}</th>
        <th>Year to date</th>
        <th>Last year</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th>Receipts</th>
        <td v-for="n in train.receipts">{{ money(n) }}</td>
      </tr>
      <tr>
        <th>Upkeep</th>
        <td v-for="n in train.upkeep">{{ money(-n) }}</td>
      </tr>
      <tr class="total">
        <th>Net</th>
        <td v-for="(n, i) in train.receipts">
          {{ money(n - train.upkeep[i]) }}
        </td>
      </tr>
      <tr>
        <th>Full cars, on average</th>
        <td v-for="(n, i) in train.run">
          {{ fullCars(train.loaded[i], n, train.cars.length) }}
        </td>
      </tr>
      <tr>
        <th>Share of year held at signals</th>
        <td v-for="n in train.waits">{{ shareOfYear(n) }}</td>
      </tr>
    </tbody>
  </table>
  <p>Net excludes shared track, stations and financing.</p>
  <p>
    <button @click="sim.pause(state, train.id, !train.paused)">
      {{ train.paused ? 'Resume' : 'Pause at next signal' }}
    </button>
    <button @click="viewSignal(train.last)">Signals</button>
    <button @click="viewTrain(train.id)">Show on map</button>
  </p>
  <p v-if="train.held !== null && !train.paused" class="tip">
    Held here. Check the signal and track capacity.
  </p>
  <h3>Engine</h3>
  <p>
    {{ age(state, train) }}
    {{ age(state, train) === 1 ? 'year' : 'years' }} old · Upkeep
    {{ money(yearlyUpkeep(state, train)) }} a year{{
      sim.serviced(state, train) ? ', serviced' : ''
    }}
  </p>
  <label for="swap">Replace engine</label>
  <select id="swap" v-model="newEngine">
    <option value="" disabled>Choose an engine</option>
    <option
      v-for="m in shop"
      :value="m.id"
      :disabled="m.price > state.cash"
    >
      {{ m.name }} · {{ money(m.price) }} · {{ speeds(m) }}
    </option>
  </select>
  <p>
    <button :disabled="!newEngine" @click="swap(train.id)">
      Replace
    </button>
    <button @click="scrap(train.id)">Retire train</button>
  </p>
  <template v-for="i in new Set(
      sim
        .callsOn(state, train.stops, train.type)
        .map((s) => s.town),
    )">
    <template v-for="made in new Set(areas[i].sites.flatMap(turnsOf).map(([, c]) => c))">
      <p
        v-if="state.markets[i].stock[made]"
        class="tip"
      >
        {{ towns[i].name }} has
        {{ state.markets[i].stock[made] }}
        {{
          state.markets[i].stock[made] === 1 ? 'load' : 'loads'
        }}
        of {{ ui.called(made) }}. {{ lookFor(made) }}
        <button @click="viewCargo(made)">
          Show buyers on the map
        </button>
      </p>
    </template>
  </template>
</template>
