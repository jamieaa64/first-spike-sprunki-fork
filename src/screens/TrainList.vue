<script lang="ts">
// Kept while the other list is shown.
const search = ref('')
const sorting = ref<Sorting>('number')
const attention = ref(false)
</script>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  net,
  orders,
  roster,
  type Group,
  type Sorting,
} from './roster'
import { engineModel, type Engine } from '../engines/engines'
import type { Simulation, State } from '../sim/sim'
import { trainTypes, type Train } from '../rules/trains'
import Cars from '../engines/Cars.vue'

const props = defineProps<{
  sim: Simulation
  state: State
  groups: Group[]
  shop: Engine[]
  // The train whose page is open beside the list.
  selected?: number
  money: (x: number) => string
  status: (t: Train) => string
  consist: (t: Train) => string
}>()
const emit = defineEmits<{
  view: [id: number]
  // Shows it on the map.
  locate: [id: number]
  edit: [ids: number[]]
  another: [train: Train]
  replace: [ids: number[], engine: string]
}>()

const open = ref(new Set<string>())
const model = ref('')
// Rows at first, and added by each press of the button.
const step = 25
const most = ref(step)
const mostTrains = ref(step)
watch([search, sorting, attention], () => (most.value = step))

const listed = computed(() =>
  roster(props.sim, props.state, props.groups, {
    search: search.value,
    sorting: sorting.value,
    attention: attention.value,
  }),
)
const matching = computed(() =>
  listed.value.reduce((n, { trains }) => n + trains.length, 0),
)
const needy = computed(() =>
  props.groups.reduce((n, { troubles }) => n + troubles.size, 0),
)
const route = (t: Train) =>
  t.stops.map(({ town }) => props.sim.nameOf(props.state, town)).join(' → ') +
  ' · ' +
  trainTypes[t.type].name
const load = (t: Train) =>
  [...new Set(t.stops.flatMap(({ cars }) => cars))].join(', ') || 'No cars'
// Every train that the search and the switch leave in the list.
const shown = computed(() => listed.value.flatMap(({ trains }) => trains))
const fleet = ref('')
const total = (trains: Train[]) => trains.reduce((sum, t) => sum + net(t), 0)
// Such as "3 old engine, 1 paused".
function summary({ trains, troubles }: Group) {
  const counts = new Map<string, number>()
  for (const { id } of trains)
    for (const text of troubles.get(id) ?? [])
      counts.set(text, (counts.get(text) ?? 0) + 1)
  return [...counts].map(([text, n]) => `${text} (${n})`).join(' · ')
}
function toggle(key: string) {
  // One at a time, so that orders never go to a group out of sight.
  open.value = new Set(open.value.has(key) ? [] : [key])
  mostTrains.value = step
  model.value = ''
}
const ids = (trains: Train[]) => trains.map(({ id }) => id)
// An engine of the chosen kind is new enough already if bought this year.
const replaceable = (trains: Train[], engine: string) =>
  trains.filter(
    (t) => t.engine !== engine || props.sim.age(props.state, t) >= 1,
  )
const bill = (trains: Train[], engine: string) =>
  replaceable(trains, engine).length * (engineModel(engine)?.price ?? 0)
function replaceShown() {
  emit('replace', ids(replaceable(shown.value, fleet.value)), fleet.value)
  fleet.value = ''
}
</script>

<template>
  <div class="trains">
    <div class="finder">
      <input
        v-model="search"
        type="search"
        aria-label="Find trains"
        placeholder="Town, cargo, engine, name or number"
      />
      <select v-model="sorting" aria-label="Order of trains">
        <option v-for="(text, id) in orders" :value="id">{{ text }}</option>
      </select>
      <button
        :class="{ on: attention }"
        :aria-pressed="attention"
        @click="attention = !attention"
      >
        Needs attention · {{ needy }}
      </button>
    </div>
    <p v-if="!matching">
      {{
        attention && !search
          ? 'Every train is doing fine.'
          : 'No train matches.'
      }}
    </p>
    <p v-else-if="matching < state.trains.length">
      {{ matching }} of {{ state.trains.length }} trains
    </p>
    <details v-if="shown.length > 1 && !state.ending" class="fleet">
      <summary>New engines for these {{ shown.length }} trains</summary>
      <p>Search for a town, a cargo or an engine first to choose fewer trains.</p>
      <div class="orders">
        <select v-model="fleet" aria-label="New engine for every train shown">
          <option value="">Replace engines with…</option>
          <option v-for="m in shop" :value="m.id">
            {{ m.name }} · {{ money(m.price) }} each
          </option>
        </select>
        <button
          v-if="fleet"
          :disabled="
            !replaceable(shown, fleet).length ||
            bill(shown, fleet) > state.cash
          "
          @click="replaceShown"
        >
          Replace {{ replaceable(shown, fleet).length }} ·
          {{ money(bill(shown, fleet)) }}
        </button>
      </div>
      <p v-if="fleet && !replaceable(shown, fleet).length">
        These engines are all of that kind and new.
      </p>
      <p v-else-if="fleet && bill(shown, fleet) > state.cash">
        That costs more than your cash.
      </p>
    </details>
    <template v-for="g in listed.slice(0, most)" :key="g.key">
      <div
        v-if="g.trains.length === 1"
        class="entry"
        :class="{ on: g.trains[0].id === selected }"
      >
        <button
          class="row line"
          :aria-current="g.trains[0].id === selected || undefined"
          @click="emit('view', g.trains[0].id)"
        >
          <b class="number"
            >{{ g.trains[0].id }}<i v-if="g.troubles.has(g.trains[0].id)"> !</i></b
          ><Cars :cars="g.trains[0].cars" /><span class="about"
            ><b>{{ g.trains[0].name ? g.trains[0].name + ' · ' : '' }}{{ route(g.trains[0]) }}</b
            ><br />{{ consist(g.trains[0]) }} · {{ status(g.trains[0])
            }}<b v-if="g.trains[0].priority"> · Priority aboard</b
            ><em v-if="g.troubles.has(g.trains[0].id)"
              ><br />{{ g.troubles.get(g.trains[0].id)!.join(' · ') }}</em
            ></span
          ><span class="net">{{ money(net(g.trains[0])) }}</span>
        </button>
        <button
          class="locate"
          :aria-label="'Show train ' + g.trains[0].id + ' on the map'"
          @click="emit('locate', g.trains[0].id)"
        >
          Show on map
        </button>
      </div>
      <template v-else>
        <button
          class="row line"
          :aria-expanded="open.has(g.key)"
          @click="toggle(g.key)"
        >
          <span
            ><b
              >{{ open.has(g.key) ? '▾' : '▸' }} {{ route(g.trains[0]) }} ·
              {{ g.trains.length }} trains</b
            ><br />{{ load(g.trains[0])
            }}<em v-if="summary(g)"><br />{{ summary(g) }}</em></span
          ><span>{{ money(total(g.trains)) }}</span>
        </button>
        <div v-if="open.has(g.key)" class="group">
          <p v-if="g.error" class="tip">
            <b>Change this route.</b> {{ g.error }}
          </p>
          <div v-if="!state.ending" class="orders">
            <button @click="emit('another', g.trains[0])">Add a train</button>
            <button @click="emit('edit', ids(g.trains))">
              Change route of all {{ g.trains.length }}
            </button>
            <select v-model="model" aria-label="New engine for these trains">
              <option value="">Replace engines with…</option>
              <option v-for="m in shop" :value="m.id">
                {{ m.name }} · {{ money(m.price) }} each
              </option>
            </select>
            <button
              v-if="model"
              :disabled="
                !replaceable(g.trains, model).length || bill(g.trains, model) > state.cash
              "
              @click="emit('replace', ids(replaceable(g.trains, model)), model)"
            >
              Replace {{ replaceable(g.trains, model).length }} ·
              {{ money(bill(g.trains, model)) }}
            </button>
          </div>
          <div
            v-for="t in g.trains.slice(0, mostTrains)"
            :key="t.id"
            class="entry"
            :class="{ on: t.id === selected }"
          >
            <button
              class="row line"
              :aria-current="t.id === selected || undefined"
              @click="emit('view', t.id)"
            >
              <b class="number"
                >{{ t.id }}<i v-if="g.troubles.has(t.id)"> !</i></b
              ><Cars :cars="t.cars" /><span class="about"
                ><b v-if="t.name">{{ t.name }} · </b>{{ engineModel(t.engine)!.name }} ·
                {{ status(t) }}<b v-if="t.priority"> · Priority aboard</b
                ><em v-if="g.troubles.has(t.id)"
                  ><br />{{ g.troubles.get(t.id)!.join(' · ') }}</em
                ></span
              ><span class="net">{{ money(net(t)) }}</span>
            </button>
            <button
              class="locate"
              :aria-label="'Show train ' + t.id + ' on the map'"
              @click="emit('locate', t.id)"
            >
              Show on map
            </button>
          </div>
          <button
            v-if="g.trains.length > mostTrains"
            @click="mostTrains += step"
          >
            Show more of these trains
          </button>
        </div>
      </template>
    </template>
    <button v-if="listed.length > most" @click="most += step">
      Show more · {{ listed.length - most }} left
    </button>
    <p v-if="matching">
      Amounts are receipts less train upkeep, this year and last.
    </p>
  </div>
</template>

<style>
.finder {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0;
}
.finder input {
  flex: 1 1 200px;
  min-width: 0;
  padding: 9px;
  border: 1px solid #b4ad94;
  background: #fffdf3;
  color: inherit;
  font: 15px Arial;
}
.finder select,
.orders select {
  width: auto;
  max-width: 100%;
  margin: 0;
}
.line {
  font-weight: normal;
  line-height: 1.5;
}
.line em {
  color: #a83e1d;
}
.line:hover em,
.on > .line em,
.line:hover i,
.on > .line i {
  color: inherit;
}
.line > * {
  flex: none;
}
.line > .about,
.line > span:first-child {
  flex: 1;
  min-width: 0;
}
.line .number {
  min-width: 34px;
}
.line .number i {
  color: #a83e1d;
}
.line .cars {
  min-width: 62px;
}
.line .net {
  font-variant-numeric: tabular-nums;
}
/* A line of a list, and beside it the way to the map. */
.entry {
  display: flex;
  align-items: center;
  gap: 8px;
  border-bottom: 1px solid #dacdae;
}
.entry .row {
  flex: 1;
  min-width: 0;
  padding: 8px 7px;
  border: 0;
}
.locate {
  flex: none;
  padding: 5px 8px;
  font-size: 12px;
}
.entry.on .locate {
  border-color: #bfa872;
}
.group {
  border-left: 4px solid #c9b48e;
  padding-left: 12px;
}
.orders {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 0;
}
</style>
