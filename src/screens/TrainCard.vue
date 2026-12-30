<script setup lang="ts">
// The chosen train in short, beside the map. Its page has the rest.
import ExportRoute from './ExportRoute.vue'
import { engineModel } from '../engines/engines'
import type { Train } from '../rules/trains'
import { unbroken } from '../rules/units'
import { useUi } from './ui'

const props = defineProps<{
  train: Train
  // The trains that shared the spot where the map was clicked.
  stack: number[]
}>()
defineEmits<{ pick: [id: number] }>()
const { sim, state, towns, money, whereabouts, carrying, routeTrouble, say } = useUi()
const { openTrain, sendTrain } = useUi()
const why = (town: number) => sim.sendError(state, props.train, town)
function go(town: number) {
  if (why(town)) say(why(town))
  else sendTrain(props.train.id, town)
}
</script>

<template>
  <template v-if="stack.length > 1">
    <p>{{ stack.length }} trains stand here:</p>
    <div class="buyers stack">
      <button
        v-for="id in stack"
        :key="id"
        :class="{ on: id === train.id }"
        :aria-pressed="id === train.id"
        @click="$emit('pick', id)"
      >
        № {{ id }}
      </button>
    </div>
  </template>
  <h2 tabindex="-1">
    {{ train.name || unbroken(engineModel(train.engine)!.name) }}
  </h2>
  <p>
    <b>{{ whereabouts(train) }}</b
    ><br />{{ carrying(train) }}
  </p>
  <p v-if="routeTrouble(train)" class="tip">{{ routeTrouble(train) }}</p>
  <p v-if="train.held !== null && !train.paused" class="tip">
    Held here. Check the signal and track capacity.
  </p>
  <p v-if="train.sent >= 0" class="tip" role="status">
    <b>Sent to {{ sim.nameOf(state, train.sent) }}.</b> Then back to its route.
  </p>
  <div class="stops">
    <button
      v-for="(stop, i) in train.stops"
      :key="i"
      :aria-disabled="!!why(stop.town)"
      :title="why(stop.town) || `Send the train to ${towns[stop.town].name} now`"
      @click="go(stop.town)"
    >
      {{ i + 1 }} · {{ towns[stop.town].name }}
    </button>
  </div>
  <div class="fact">
    Net, year to date <b>{{ money(train.receipts[0] - train.upkeep[0]) }}</b>
  </div>
  <button class="buy open" @click="openTrain(train.id)">
    Open train {{ train.id }}
  </button>
  <ExportRoute :train="train" />
</template>

<style scoped>
.stops {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin: 6px 0;
}
.stops button {
  padding: 7px 9px;
  font-size: 13px;
}
.fact {
  margin-bottom: 8px;
}
</style>
