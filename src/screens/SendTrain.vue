<script setup lang="ts">
// Where a train goes next, and orders to go somewhere else out of turn.
import { computed } from 'vue'
import type { Train } from '../rules/trains'
import { useUi } from './ui'

const props = defineProps<{ train: Train }>()
const { sim, state, towns, heading, sendTrain, pickTarget, viewTown } = useUi()
const next = computed(() =>
  props.train.sent >= 0 ? props.train.sent : heading(props.train),
)
const why = (town: number) => sim.sendError(state, props.train, town)
const elsewhere = computed(() => {
  const route = new Set(props.train.stops.map(({ town }) => town))
  return towns.value
    .map(({ name }, i) => ({ name, i }))
    .filter(({ i }) => state.stations[i] >= 0 && !route.has(i))
    .map((t) => ({ ...t, error: why(t.i) }))
    .sort((a, b) => a.name.localeCompare(b.name))
})
function choose(select: HTMLSelectElement) {
  const { value } = select
  select.value = ''
  if (value === 'map') pickTarget(props.train.id)
  else if (value) sendTrain(props.train.id, +value)
}
</script>

<template>
  <div class="send">
    <p v-if="train.sent >= 0" class="tip" role="status">
      <b>Sent to {{ sim.nameOf(state, train.sent) }}.</b> Then back to its route.
    </p>
    <div
      v-for="(stop, i) in train.stops"
      :key="i"
      class="stop"
      :class="{ next: stop.town === next }"
    >
      <button class="town" title="Show on map" @click="viewTown(stop.town)">
        {{ i + 1 }} · {{ towns[stop.town].name }}
      </button>
      <small v-if="stop.town === next">Next</small>
      <button
        class="go"
        :disabled="!!why(stop.town)"
        :title="why(stop.town) || 'Go to this stop out of turn'"
        :aria-label="
          'Go to ' + towns[stop.town].name + ' now' + (why(stop.town) && '. ' + why(stop.town))
        "
        @click="sendTrain(train.id, stop.town)"
      >
        Go here now
      </button>
    </div>
    <select
      aria-label="Send this train to a station off its route"
      @change="choose($event.target as HTMLSelectElement)"
    >
      <option value="">Send to…</option>
      <option value="map">Choose a station on the map</option>
      <option
        v-for="t in elsewhere"
        :key="t.i"
        :value="t.i"
        :disabled="!!t.error"
      >
        {{ t.name }}{{ t.error && ' · ' + t.error }}
      </option>
    </select>
  </div>
</template>

<style scoped>
.send {
  margin: 8px 0;
}
.stop {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 3px 0 3px 6px;
  border-bottom: 1px solid #dacdae;
  border-left: 4px solid transparent;
}
.stop.next {
  border-left-color: #af481d;
}
.town {
  flex: 1;
  min-width: 0;
  padding: 4px 2px;
  border: 0;
  text-align: left;
  font-size: 13px;
}
.stop small {
  letter-spacing: 0;
}
.go {
  flex: none;
  padding: 4px 7px;
  font-size: 12px;
}
select {
  margin: 6px 0;
  padding: 6px;
  font-size: 13px;
}
</style>
