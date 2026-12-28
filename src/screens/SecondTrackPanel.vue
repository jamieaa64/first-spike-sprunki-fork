<script setup lang="ts">
// Doubling a line along track already built.
import { useBuild } from './building.ts'
import { useUi } from './ui.ts'

const { money, trackMiles } = useUi()
const { points, second, undo, clearSurvey, layDouble } = useBuild()
</script>

<template>
  <h2>Lay a second track</h2>
  <p v-if="!points.length">Start anywhere on your own track.</p>
  <p v-else>
    Drag along your track from the end of the line, or tap the next
    square. Go back over the line to take it up. Drag anywhere else to
    move the map.
  </p>
  <p>
    <button :disabled="!points.length" @click="undo">Undo</button>
    <button :disabled="!points.length" @click="clearSurvey">Clear</button>
  </p>
  <div class="row">
    Second track · {{ trackMiles(second.lines) }}<b>{{ money(second.cost) }}</b>
  </div>
  <p>
    Wooden bridges, tunnels, ferries and right angle turns keep one track. Trains can meet
    or pass where there are two, and wait for each other where the
    second one ends.
  </p>
  <p v-if="points.length > 1 && second.error">{{ second.error }}</p>
  <button
    class="buy"
    :disabled="points.length < 2 || !!second.error"
    @click="layDouble"
  >
    Build second track
  </button>
</template>
