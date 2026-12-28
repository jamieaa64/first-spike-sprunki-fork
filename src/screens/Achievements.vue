<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Simulation, State } from '../sim/sim'
import { date } from '../rules/books'

const props = defineProps<{ sim: Simulation; state: State }>()
const emit = defineEmits<{
  town: [i: number]
  train: [id: number]
  replay: []
}>()
const few = 10
const all = ref(false)
const year = (at: number) => date(props.state.calendar, at).year

// Newest first, under their years.
const years = computed(() => {
  const found: { year: number; entries: State['achievements']['list'] }[] = []
  const list = [...props.state.achievements.list].reverse()
  for (const entry of all.value ? list : list.slice(0, few)) {
    const y = year(entry.at)
    if (found.at(-1)?.year !== y) found.push({ year: y, entries: [] })
    found.at(-1)!.entries.push(entry)
  }
  return found
})

// What an entry opens, if it is still there.
function opens({ town, train }: State['achievements']['list'][number]) {
  if (train !== undefined && props.state.trains.some((t) => t.id === train))
    return () => emit('train', train)
  if (town !== undefined && props.state.stations[town] >= 0)
    return () => emit('town', town)
}
</script>

<template>
  <h2>Achievements</h2>
  <p v-if="state.achievements.since">
    This list begins in {{ year(state.achievements.since) }}. What came before
    was not written down.
  </p>
  <p v-if="!years.length">Nothing to note yet.</p>
  <template v-for="group in years" :key="group.year">
    <h3>{{ group.year }}</h3>
    <ul>
      <li v-for="entry in group.entries" :key="entry.text">
        <button v-if="opens(entry)" class="guide-link" @click="opens(entry)!()">
          {{ entry.text }}
        </button>
        <template v-else>{{ entry.text }}</template>
      </li>
    </ul>
  </template>
  <p v-if="state.achievements.list.length > few">
    <button :aria-expanded="all" @click="all = !all">
      {{ all ? 'Show fewer' : 'Show all ' + state.achievements.list.length }}
    </button>
  </p>
  <p><button @click="emit('replay')">Replay your history</button></p>
</template>

<style scoped>
h3 {
  font: bold 16px Georgia, serif;
  margin: 10px 0 2px;
}
ul {
  margin: 0;
  padding-left: 18px;
}
li {
  margin: 3px 0;
}
.guide-link {
  border: 0;
  background: none;
  padding: 2px 0;
  min-height: 0;
  display: inline;
  vertical-align: baseline;
  font: inherit;
  text-align: left;
  text-decoration: underline;
  color: inherit;
}
</style>
