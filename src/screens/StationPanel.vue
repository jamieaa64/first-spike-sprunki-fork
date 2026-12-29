<script setup lang="ts">
// Placing a station, or upgrading the one at the chosen square.
import { stationSize, stationSizes } from '../rules/stations'
import Trade from './Trade.vue'
import { useBuild } from './building.ts'
import { useUi } from './ui.ts'

const { sim, state, money, called, orderly, towns } = useUi()
const {
  stationReach,
  stationSpot,
  stationPlan,
  stationArea,
  upgrading,
  larger,
  squaresIn,
  prospect,
  provoked,
  enlarge,
  placeStation,
} = useBuild()
</script>

<template>
  <template v-if="upgrading >= 0 && stationSpot >= 0">
    <h2>
      {{ towns[upgrading].name }}
      {{ stationSize(state.reach[upgrading]).name.toLowerCase() }}
    </h2>
    <template v-if="larger(upgrading)">
      <p>
        The blue outline shows what a
        {{ larger(upgrading).name.toLowerCase() }} would take in:
        <b>{{ squaresIn(stationSpot, state.reach[upgrading] + 1) }}</b>,
        where it now takes in
        {{ squaresIn(stationSpot, state.reach[upgrading]) }}. Upkeep
        rises from
        {{ money(stationSize(state.reach[upgrading]).upkeep) }} to
        {{ money(larger(upgrading).upkeep) }} a year.
      </p>
      <p v-if="sim.enlargeError(state, upgrading)">
        {{ sim.enlargeError(state, upgrading) }}
      </p>
      <button
        class="buy"
        :disabled="!!sim.enlargeError(state, upgrading)"
        @click="enlarge(upgrading)"
      >
        Upgrade to {{ larger(upgrading).name.toLowerCase() }} ·
        {{ money(larger(upgrading).price) }}
      </button>
    </template>
    <p v-else>This is the largest size.</p>
    <p>
      <button @click="stationSpot = -1">Place another station</button>
    </p>
  </template>
  <template v-else>
    <h2>Place a station</h2>
    <p>
      Choose a size, then any square of your track. The blue outline
      shows what it would take in. Passengers and mail come only from
      the village and city squares inside it. Choose a station you own to
      upgrade it.
    </p>
    <div class="buyers" role="group" aria-label="Station size">
      <button
        v-for="(size, i) in stationSizes"
        :key="size.name"
        :class="{ on: stationReach === i + 1 }"
        :aria-pressed="stationReach === i + 1"
        @click="stationReach = i + 1"
      >
        {{ size.name }} · {{ money(size.price) }}
      </button>
    </div>
    <p>
      Upkeep {{ money(stationSize(stationReach)!.upkeep) }} a year. Larger
      stations draw more passengers and mail. Areas may overlap, but what
      another station already has stays with it.
    </p>
    <template v-if="stationSpot >= 0">
      <p role="status">
        This {{ stationSize(stationReach)!.name.toLowerCase() }} takes in
        <b>{{ squaresIn(stationSpot, stationReach) }}</b>.
      </p>
      <p v-if="stationPlan.town >= 0">
        <b>{{ stationPlan.name }}</b>
        <template v-if="stationPlan.serves.length > 1">
          · Serves
          {{ stationPlan.serves.map((i) => towns[i].name).join(' and ') }}
        </template>
      </p>
      <p v-if="prospect.length && upgrading < 0">
        <b>To pick up each year, in carloads:</b>
        {{ prospect.map(([kind, n]) => `${called(kind)} ${n}`).join(' · ') }}.
      </p>
      <Trade
        v-if="stationPlan.serves.length || stationArea.sites.length"
        :sites="stationArea.sites"
        :buys="stationArea.buys.filter(orderly)"
        :riders="stationArea.riders"
        :town="stationArea.town"
      />
      <p
        v-if="
          !stationPlan.error &&
          !stationPlan.serves.length &&
          !stationArea.sites.length
        "
        class="tip"
      >
        Nothing to pick up here. A larger station may reach a town or an
        industry.
      </p>
      <p v-if="provoked" class="tip">
        This starts a rate war with {{ provoked.name }}.
      </p>
      <p v-if="stationPlan.error">{{ stationPlan.error }}</p>
    </template>
    <button
      class="buy"
      :disabled="stationSpot < 0 || !!stationPlan.error"
      @click="placeStation"
    >
      Build {{ stationSize(stationReach)!.name.toLowerCase() }} ·
      {{ money(stationSize(stationReach)!.price) }}
    </button>
  </template>
</template>
