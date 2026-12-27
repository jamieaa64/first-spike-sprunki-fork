<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  engineModel,
  forSale,
  lastSaleYear,
  upkeep,
} from './engines'
import { priced } from './prices'
import { shopRate } from './stations'
import { maxCars, type Stop, type Train } from './trains'
import type { Simulation, State } from './sim'
import { isSteam, profile } from './locomotives'
import Locomotive from './Locomotive.vue'
import { mph, unbroken } from './units'

const props = defineProps<{
  sim: Simulation
  state: State
  initial: string
  stops?: Stop[]
  train?: Train
  // Opened from the menu, for every region and apart from any railway.
  regions?: { id: string; title: string }[]
  region?: string
}>()
const emit = defineEmits<{
  close: []
  choose: [id: string]
  region: [id: string]
}>()
const dialog = ref<HTMLDialogElement>()
onMounted(() => dialog.value!.showModal())
const year = props.sim.year(props.state)
const id = ref(props.initial)
const model = computed(() => engineModel(id.value)!)
const info = computed(() => profile(id.value))
const { money, stock } = props.sim
// Starts at the planned train's length. The slider changes it.
const cars = ref(
  props.stops && !props.sim.planError(props.state, props.stops)
    ? props.sim.longest(props.state, props.stops)
    : 2,
)
const grade = ref(0)
const annual = computed(() => 
  priced(props.state, upkeep.train(model.value.price, cars.value, 0)),
)
// An express and a stronger engine that this map's shops sell.
const rivals = [
  ['atlantic', 'mikado'],
  ['stirling', 'webb'],
  ['de-glehn', 'p8'],
  ['c51', 'd51'],
  ['sar-16', 'sar-3'],
  ['nsw-p', 'nsw-d50'],
  ['ps10', 'texas'],
]
  .map((pair) => pair.flatMap((id) => stock.find((m) => m.id === id) ?? []))
  .find((pair) => pair.length === 2)!
const trial = computed(() =>
  stock
    // An express beside a freight engine, whichever the shops sell.
    .filter((m) => rivals.some(({ id }) => id === m.id))
    .map((m) => unbroken(m.name) + ' ' + mph(m, cars.value, grade.value) + ' mph')
    .join(' · '),
)
const availability = computed(() => {
  const m = model.value
  if (props.regions) return `Sold ${m.year}–${lastSaleYear(m)}`
  if (year < m.year) return 'Arrives in ' + m.year
  if (!forSale(m, year)) return 'Out of production'
  return 'In the shop'
})
</script>

<template>
  <dialog ref="dialog" aria-labelledby="guide-title" @close="emit('close')">
    <div class="mast">
      <div>
        <small v-if="regions">Prices of {{ year }}</small>
        <small v-else>{{ state.name || 'New railroad' }} · {{ year }} · Paused</small>
        <h2 id="guide-title">Locomotive guide</h2>
      </div>
      <select
        v-if="regions"
        :value="region"
        aria-label="Region"
        autofocus
        @change="emit('region', ($event.target as HTMLSelectElement).value)"
      >
        <option v-for="r in regions" :key="r.id" :value="r.id">
          {{ r.title }}
        </option>
      </select>
      <button @click="dialog?.close()">Close</button>
    </div>
    <div class="spread">
      <div class="index">
        <div class="compare">
          <label for="cars"
            >Speed with {{ cars }} {{ cars === 1 ? 'car' : 'cars' }}</label
          >
          <input
            id="cars"
            type="range"
            min="1"
            :max="maxCars"
            v-model.number="cars"
          />
          <label for="grade">Track</label>
          <select id="grade" v-model.number="grade">
            <option :value="0">Level</option>
            <option v-for="n in 4" :key="n" :value="n">{{ n }}% climb</option>
          </select>
        </div>
        <div class="column">
          <span>Model · shop years</span><span>Speed</span>
        </div>
        <button
          v-for="m in stock"
          :key="m.id"
          class="entry"
          :aria-pressed="m.id === id"
          @click="id = m.id"
        >
          <Locomotive :id="m.id" />
          <span
            ><b>{{ unbroken(m.name) }}</b
            ><br />{{ m.year }}–{{ lastSaleYear(m) }}
            <i v-if="!regions && forSale(m, year)">Available</i></span
          >
          <b>{{ mph(m, cars, grade) }} mph</b>
        </button>
        <div class="trial">
          <b>Short train or long?</b>
          <p>
            The {{ unbroken(rivals[0].name) }} is quicker with a few cars. The
            {{ unbroken(rivals[1].name) }} catches up as the train grows.
          </p>
          <button @click="cars = 2">2 cars</button>
          <button @click="cars = 6">6 cars</button>
          <output>{{ trial }}</output>
        </div>
      </div>
      <div class="detail">
        <label for="mobile-model" class="mobile"
          >Locomotive · speed · shop years</label
        >
        <select
          class="mobile"
          id="mobile-model"
          aria-label="Locomotive model"
          v-model="id"
        >
          <option v-for="m in stock" :value="m.id">
            {{ m.name }} · {{ mph(m, cars, grade) }} mph · {{ m.year }}–{{ lastSaleYear(m) }}
          </option>
        </select>
        <div class="title" aria-live="polite">
          <h3>{{ unbroken(model.name) }}</h3>
          <span>{{ availability }}</span>
        </div>
        <div class="plate">
          <small
            >{{ isSteam(id) ? 'Steam' : info.electric ? 'Electric' : 'Diesel' }} ·
            {{ info.role }}</small
          >
          <Locomotive :id="id" />
          <div class="track"></div>
        </div>
        <p class="caption">{{ info.look }}</p>
        <p>{{ info.use }}</p>
        <dl>
          <div>
            <dt>Engine price</dt>
            <dd>{{ money(priced(state, model.price)) }}</dd>
          </div>
          <div>
            <dt>Speed · 1 car</dt>
            <dd>{{ mph(model) }} mph</dd>
          </div>
          <div>
            <dt>Speed · {{ maxCars }} cars</dt>
            <dd>{{ mph(model, maxCars) }} mph</dd>
          </div>
          <div>
            <dt>2% climb · {{ maxCars }} cars</dt>
            <dd>{{ mph(model, maxCars, 2) }} mph</dd>
          </div>
        </dl>
        <p>
          All engines pull up to {{ maxCars }} cars. Extra cars slow the
          train, even when empty, and more so on a climb. Strong freight engines
          lose the least there.
        </p>
        <p>
          <b>New engine upkeep · {{ cars }} {{ cars === 1 ? 'car' : 'cars' }}</b
          ><br />
          {{ money(annual) }} a year, or
          {{ money(Math.round(annual * shopRate)) }} while serviced. Upkeep
          rises with age. Old engines also break down on the line, less often
          while serviced.
          <template v-if="train"
            >Train № {{ train.id }} currently costs
            {{ money(sim.yearlyUpkeep(state, train)) }} a year{{
              sim.serviced(state, train) ? ' with service' : ''
            }}.</template
          >
        </p>
        <button
          v-if="stops && !train && forSale(model, year)"
          class="buy"
          @click="emit('choose', id)"
        >
          Use {{ model.name }} in plan
        </button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
dialog {
  width: min(940px, 96vw);
  max-height: 94dvh;
  padding: 0;
  border: 2px solid #173b32;
  color: #203c33;
  background: #fff9e7;
  overscroll-behavior: contain;
}
dialog::backdrop {
  background: #102721aa;
}
.mast,
.column,
.title,
.entry,
dl {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.mast {
  position: sticky;
  top: 0;
  z-index: 1;
  background: #173b32;
  color: #fff4cf;
  padding: 14px 22px;
  border-bottom: 3px solid #bc8648;
}
.mast small {
  color: #eabc73;
}
.mast {
  gap: 10px;
  flex-wrap: wrap;
}
.mast select {
  width: auto;
  margin: 0 0 0 auto;
  color: #163b32;
}
.mast button {
  border-color: #bfa872;
}
h2 {
  margin: 3px 0 0;
  font-size: 26px;
}
.spread {
  display: grid;
  grid-template-columns: 36% 1fr;
}
.index {
  background: #f2ead3;
  border-right: 1px solid #cbb98d;
  padding: 18px;
}
.detail {
  padding: 18px 24px;
}
.compare label {
  font: bold 17px Georgia;
}
input {
  display: block;
  width: 100%;
  margin: 12px 0;
  accent-color: #963d20;
}
.column {
  font: 12px Arial;
  color: #705635;
  padding: 7px 4px;
}
.entry {
  width: 100%;
  text-align: left;
  gap: 10px;
  padding: 6px;
  border: 0;
  border-top: 1px solid #cbb98d;
  font: 12px Arial;
}
.entry[aria-pressed='true'] {
  background: #ffdda1;
  box-shadow: inset 4px 0 #a34322;
  color: #412f21;
}
.entry svg {
  width: 74px;
}
.entry span {
  flex: 1;
}
.entry b {
  font: bold 17px Georgia;
}
.entry i {
  display: inline-block;
  font: bold 11px Arial;
}
h3 {
  font: bold 32px Georgia;
  margin: 0;
}
.title {
  margin-bottom: 10px;
  gap: 6px;
  flex-wrap: wrap;
}
.title span {
  font: bold 13px Arial;
  color: #964722;
}
.plate {
  background:
    repeating-linear-gradient(#f3e6c6 0 1px, transparent 1px 16px), #fbf1d8;
  border: 1px solid #d7c49d;
  padding: 12px 15px 9px;
}
.plate svg {
  display: block;
  width: min(100%, 330px);
  margin: -6px auto 0;
}
.track {
  border-top: 3px solid #483a2a;
  background: repeating-linear-gradient(
    100deg,
    #847150 0 6px,
    transparent 6px 13px
  );
  height: 7px;
  margin-top: -6px;
}
p {
  font-size: 14px;
  line-height: 1.4;
  margin: 9px 0;
}
.caption {
  font: italic 15px Georgia;
  color: #6e4e32;
}
dl {
  gap: 5px;
  margin: 12px 0;
  padding: 10px 0;
  border-block: 1px solid #cab993;
}
dt {
  font-size: 13px;
}
dd {
  font: bold 22px Georgia;
  margin: 4px 0 0;
}
.trial {
  border-top: 1px solid #cbb98d;
  padding-top: 12px;
  font: bold 16px Georgia;
}
.trial p {
  font-size: 13px;
  margin: 6px 0;
}
.trial button {
  padding: 4px 9px;
  font-size: 13px;
  margin-right: 6px;
}
.trial output {
  display: block;
  margin-top: 6px;
  font: bold 14px Georgia;
}
.mobile {
  display: none;
}
@media (max-width: 840px) {
  .spread {
    grid-template-columns: 1fr;
  }
  .mast {
    padding: 10px 12px;
  }
  .mast small {
    font-size: 10px;
    letter-spacing: 0.5px;
  }
  h2 {
    font-size: 21px;
  }
  .detail,
  .index {
    padding: 12px;
  }
  .entry,
  .column {
    display: none;
  }
  .trial {
    padding-top: 8px;
  }
  .trial output {
    display: inline-block;
  }
  .compare input {
    margin: 6px 0;
  }
  .index {
    border: 0;
  }
  .mobile {
    display: block;
    margin-top: 0;
  }
  .plate svg {
    margin: 2px auto 0;
  }
  .plate small {
    letter-spacing: 1px;
  }
  .track {
    margin-top: -4px;
  }
  h3 {
    font-size: 26px;
  }
  .title span {
    font-size: 12px;
  }
}
</style>
