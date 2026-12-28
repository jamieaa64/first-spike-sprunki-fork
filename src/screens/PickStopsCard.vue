<script setup lang="ts">
// The card beside the map while stops for a route are chosen on it.
import { maxStops } from '../rules/trains'
import { usePlan } from './planning.ts'
import { useUi } from './ui.ts'

const { towns } = useUi()
const { plan, donePicking } = usePlan()
</script>

<template>
  <h2 tabindex="-1">Choose stops on the map</h2>
  <p>
    Choose one of your stations to add it at the end of the route. A
    route has {{ maxStops }} stops at most.
  </p>
  <div v-for="(stop, i) in plan" :key="i" class="fact">
    {{ i + 1 }} · {{ towns[stop.town].name }}
    <button
      :aria-label="'Remove stop ' + (i + 1)"
      @click="plan = plan.filter((_, k) => k !== i)"
    >
      ×
    </button>
  </div>
  <button class="buy" @click="donePicking">Done</button>
</template>
