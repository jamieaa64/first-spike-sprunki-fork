<script setup lang="ts">
// The key under the map: the square under the cursor, and the size of the line.
import { useBuild } from './building.ts'
import { useUi } from './ui.ts'

defineProps<{
  // The square the map cursor is on, or -1, and what is there.
  square: number
  description: string
  stations: number
}>()
const { sim, state, money, trackMiles } = useUi()
const { laying, doubling, points, quote, second } = useBuild()
</script>

<template>
  <div id="square-key">
    <span class="square" aria-live="polite">
      <template v-if="square >= 0"
        ><b>Square {{ sim.x(square) }}, {{ sim.y(square) }}</b>
        {{ description }}</template
      >
      <template v-else>
        Point to a square or use the arrow keys to explore.
      </template>
      <span v-if="laying && points.length > 1">
        · <b>Line so far {{ money(quote.cost) }}</b
        ><b v-if="quote.steep.length">
          · Steep grade, {{ quote.steepest.toFixed(1) }}%</b
        ></span
      >
      <span v-if="doubling && points.length > 1">
        · <b>Second track so far {{ money(second.cost) }}</b></span
      >
    </span>
    <span class="totals">
      <b v-if="state.ending">Game over</b>
      <span
        >{{ stations }}
        {{ stations === 1 ? 'station' : 'stations' }} ·
        {{ trackMiles(state.track) }} of track</span
      >
    </span>
  </div>
</template>
