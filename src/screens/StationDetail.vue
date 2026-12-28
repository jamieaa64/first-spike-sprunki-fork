<script setup lang="ts">
// One station or town in full: what it supplies and buys, its shops, trains to
// start and industries to pay for.
import { computed, ref, watch } from 'vue'
import Chain from '../Chain.vue'
import Supply from '../Supply.vue'
import TrainStrip from '../TrainStrip.vue'
import { industryType, siteRadius } from '../growth.ts'
import type { Cargo } from '../market'
import {
  amenities,
  amenityKinds,
  engineShopPrice,
  shopPrice,
  stationSize,
  type Amenity,
} from '../stations'
import type { State } from '../sim'
import { useUi } from '../ui'
import { useCallers, warShare } from './station'

const props = defineProps<{ i: number }>()
const ui = useUi()
const { sim, state, money, towns, areas, groups, bound, status, orderly } = ui
const { periodEnd, connected, save, say } = ui
const { openTrain, openStation, viewCargo, planTrade } = ui
const area = computed(() => areas.value[props.i])
const callers = useCallers(ui, () => props.i)
const region = !!sim.scenario.terrain
// On a region: whether all destinations are shown.
const everywhere = ref(false)
watch(
  () => props.i,
  () => (everywhere.value = false),
)

const larger = (town: number) => stationSize(state.reach[town] + 1)
const ventures = (town: number) =>
  sim
    .kinds(state)
    .filter(({ price, input }) => price && !(input && towns.value[town].rural))
    .map((type) => ({ ...type, quote: sim.investQuote(state, town, type.id) }))
const inReach = (town: number, p: number) => sim.inReach(state, town, p)
function invest(town: number, kind: string) {
  if (!sim.invest(state, town, kind)) return
  say(`${industryType(kind).name} built near ${towns.value[town].name}.`)
  save()
}
function improve(
  town: number,
  add: (s: State, town: number) => boolean,
  what: string,
) {
  if (!add(state, town)) return
  say(towns.value[town].name + ' now has ' + what + '.')
  save()
}
// What a store keeps of the goods here.
const keptAt = (i: number, kind: Amenity) =>
  (amenities[kind].keeps ?? [])
    .filter((c) => c === 'Mail' || areas.value[i].outputs.includes(c))
    .join(' and ')
    .toLowerCase() || 'goods'
// Where passengers or a cargo from one place can go. On a large railway those
// with the most waiting come first, then the nearest, and only a few are shown.
const few = 10
const listed = (i: number, j: number) =>
  !region ||
  state.stations[j] >= 0 ||
  sim.distance(towns.value[i].p, towns.value[j].p) <= 25
function destinations(i: number, cargo?: Cargo) {
  const all = towns.value
    .map(({ name, hidden, p }, j) => ({ name, hidden, p, j }))
    .filter(
      ({ hidden, j }) =>
        i !== j &&
        !hidden &&
        listed(i, j) &&
        (cargo ? areas.value[j].buys.includes(cargo) : areas.value[j].riders),
    )
  if (!region) return all
  const { p } = towns.value[i]
  return all.sort(
    (a, b) =>
      +connected(i, b.j) - +connected(i, a.j) ||
      (cargo ? 0 : state.people[b.j] - state.people[a.j]) ||
      sim.distance(p, a.p) - sim.distance(p, b.p),
  )
}
const shownOf = <T,>(all: T[]) =>
  region && !everywhere.value ? all.slice(0, few) : all
</script>

<template>
  <div :id="'market-' + i">
  <Supply :sim="sim" :state="state" :i="i" :area="area" :buys="area.buys.filter(orderly)" />
  <p v-if="state.stations[i] >= 0 && !callers.length" class="tip">
    No trains call here.
  </p>
  <TrainStrip
    v-if="callers.length"
    name="callers"
    title="Trains that call here"
    :rows="6"
    :trains="callers"
    :groups="groups"
    :bound="bound"
    :status="status"
    @view="openTrain"
  />
  <p v-if="state.wars[i]">
    <b>Rate war.</b> Deliveries here pay half, and no shops can be
    built. {{ warShare(ui, i) }}
  </p>
  <p v-else-if="sim.doubled(state, i)">
    <b>Double rates.</b> Deliveries here pay double through
    {{ periodEnd }}.
  </p>
  <p v-if="state.engineShops[i] || state.shops[i]">
    {{ state.engineShops[i] ? 'Engine shop.' : 'Maintenance shop.' }}
    Trains that pass through cost less to keep as they age, through
    {{ periodEnd }}.
  </p>
  <p v-if="amenityKinds.some((kind) => state[kind][i])">
    {{
      amenityKinds
        .filter((kind) => state[kind][i])
        .map((kind) => amenities[kind].name + '.')
        .join(' ')
    }}
    <template v-if="state.restaurants[i] || state.hotels[i]">
      Every rider who arrives here spends a little more.
    </template>
    <template
      v-for="kind in amenityKinds.filter(
        (k) => state[k][i] && amenities[k].keeps,
      )"
    >
      The {{ amenities[kind].name.toLowerCase() }} keeps
      {{ keptAt(i, kind) }} from wasting away.
    </template>
  </p>
  <div v-if="state.stations[i] >= 0" class="buyers">
    <button
      v-if="larger(i)"
      :disabled="!!sim.enlargeError(state, i)"
      :title="sim.enlargeError(state, i)"
      @click="
        improve(i, sim.enlarge, 'a ' + larger(i).name.toLowerCase())
      "
    >
      Upgrade to {{ larger(i).name.toLowerCase() }} ·
      {{ money(larger(i).price) }}
    </button>
    <button
      v-if="!state.engineShops[i]"
      :disabled="!!state.wars[i] || state.cash < engineShopPrice"
      @click="improve(i, sim.buildEngineShop, 'an engine shop')"
    >
      Engine shop · {{ money(engineShopPrice) }}
    </button>
    <button
      v-if="!state.engineShops[i] && !state.shops[i]"
      :disabled="!!state.wars[i] || state.cash < shopPrice"
      @click="improve(i, sim.buildShop, 'a maintenance shop')"
    >
      Maintenance shop · {{ money(shopPrice) }}
    </button>
    <template v-if="state.stations[i] >= 0">
      <button
        v-for="kind in amenityKinds.filter(
          (k) => !state[k][i] && sim.amenitySuits(state, i, k),
        )"
        :key="kind"
        :disabled="
          !!state.wars[i] ||
          state.cash < amenities[kind].price
        "
        @click="
          improve(
            i,
            (s, town) => sim.buildAmenity(s, town, kind),
            'a ' + amenities[kind].name.toLowerCase(),
          )
        "
      >
        {{ amenities[kind].name }} ·
        {{ money(amenities[kind].price) }}
      </button>
    </template>
  </div>
  <p
    v-if="larger(i) && sim.enlargeError(state, i).includes('overlap')"
  >
    No room for a larger station here.
  </p>
  <p v-if="towns[i].rural">
    No town in reach, so no passengers or mail.
  </p>
  <details v-else>
    <summary>Start a passenger train</summary>
  <div class="buyers">
    <button
      v-for="{ name, j } in shownOf(destinations(i))"
      :key="j"
      :disabled="!connected(i, j)"
      @click="planTrade(i, j, 'Passengers')"
    >
      {{ name }}
    </button>
  </div>
  </details>
  <template v-for="site in new Set(area.sites)">
    <p>
      {{ site.name }}
      {{
        area.sites.filter((other) => other === site).length > 1
          ? '× ' + area.sites.filter((other) => other === site).length
          : ''
      }}
      ·
      <span v-if="site.input">{{ site.input }} → </span
      >{{ site.output ?? 'Buys ' + site.takes?.join(', ') }}
    </p>
    <Chain
      :sim="sim"
      :state="state"
      :site="site"
      :from="state.stations[i] >= 0 ? state.stations[i] : towns[i].p"
      :here="i"
      :areas="areas"
      @view="openStation"
    />
    <div v-if="site.output" class="buyers">
      <button @click="viewCargo(site.output)">
        Show buyers on the map
      </button>
      <button v-if="site.input" @click="viewCargo(site.input)">
        Find {{ site.input }}
      </button>
      <button
        v-for="{ name, j } in shownOf(
          destinations(i, site.output).filter(({ j }) =>
            connected(i, j),
          ),
        )"
        :key="j"
        @click="planTrade(i, j, site.output!)"
      >
        Start a train to {{ name }}
      </button>
    </div>
  </template>
  <button
    v-if="region && !everywhere"
    @click="everywhere = true"
  >
    Show every destination
  </button>
  <details
    v-if="state.stations[i] >= 0"
  >
    <summary>Pay for a new industry</summary>
    <p>
      Your engineers pick a site within {{ siteRadius }} squares. Like
      any other, it can close or change later.
    </p>
    <template
      v-for="{ id, name, input, output, takes, quote } in ventures(i)"
    >
      <button :disabled="!!quote.error" @click="invest(i, id)">
        {{ name }} · {{ money(quote.price) }}
      </button>
      <p>
        {{ input ? input + ' → ' : '' }}{{ output ?? 'Buys ' + takes?.join(', ') }}.
        {{
          quote.error ||
          (inReach(i, quote.p)
            ? ''
            : 'The site is outside this station’s area.')
        }}
      </p>
    </template>
  </details>
  </div>
</template>
