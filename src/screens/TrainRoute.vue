<script setup lang="ts">
// The route and cars of one train, changed right on its page. Each change
// takes effect at once, unless it is not a route yet or would lose a load.
import { useUi } from './ui'
import { computed, ref, watch } from 'vue'
import RouteEditor from './RouteEditor.vue'
import type { Simulation, State } from '../sim/sim'
import { copyStops, type Stop, type Train, type TrainType } from '../rules/trains'
import type { Traffic } from '../rules/pay'

const props = defineProps<{
  sim: Simulation
  state: State
  train: Train
  cargos: Traffic[]
}>()
const { called } = useUi()
const emit = defineEmits<{ changed: [] }>()

type Route = { stops: Stop[]; type: TrainType }
const present = (): Route => ({
  stops: copyStops(props.train.stops),
  type: props.train.type,
})
const draft = ref(present())
const past = ref<Route[]>([])
// Whether the change on hand takes back the last one.
const back = ref(false)
const undone = ref(false)
const seen = ref(false)
// Where the last change is made to the train.
const place = ref('')

const pending = computed(
  () => JSON.stringify(draft.value) !== JSON.stringify(present()),
)
const error = computed(() =>
  pending.value
    ? props.sim.rerouteError(props.state, props.train, draft.value.stops, draft.value.type)
    : '',
)
const lost = computed(() => {
  if (!pending.value || error.value) return ''
  const counts = new Map<Traffic, number>()
  for (const { cargo, load } of props.sim.losses(
    props.state,
    props.train,
    draft.value.stops,
    draft.value.type,
  ))
    counts.set(cargo, (counts.get(cargo) ?? 0) + load!.amount)
  return [...counts]
    .map(([cargo, n]) =>
      cargo === 'Passengers'
        ? n + (n === 1 ? ' rider' : ' riders')
        : n + (n === 1 ? ' load' : ' loads') + ' of ' + called(cargo).toLowerCase(),
    )
    .join(' and ')
})
const ready = computed(() => pending.value && !error.value && !lost.value)
watch(ready, (now) => now && commit())

function change(route: Partial<Route>) {
  seen.value = false
  back.value = false
  draft.value = { ...draft.value, ...route }
}
function commit() {
  const before = present()
  const { stops, type } = draft.value
  if (!props.sim.reroute(props.state, props.train.id, stops, type)) return
  if (back.value) past.value.pop()
  else past.value.push(before)
  undone.value = back.value
  back.value = false
  draft.value = present()
  const { at, via, moving } = props.train
  const listed = props.train.stops
  const next = !moving && at >= 0 && via < 0 ? at : Math.max(0, at + 1)
  place.value = props.sim.nameOf(props.state, listed[next % listed.length].town)
  emit('changed')
}
function undo() {
  seen.value = false
  if (pending.value) {
    back.value = false
    draft.value = present()
  } else if (past.value.length) {
    const { stops, type } = past.value.at(-1)!
    back.value = true
    draft.value = { stops: copyStops(stops), type }
  }
}
</script>

<template>
  <div id="route">
    <RouteEditor
      compact
      :model-value="draft.stops"
      :type="draft.type"
      :sim="sim"
      :state="state"
      :engine="train.engine"
      :train="train"
      :cargos="cargos"
      @update:model-value="change({ stops: $event })"
      @update:type="change({ type: $event })"
    />
    <div class="result" :class="{ waiting: pending }" role="status">
      <template v-if="error">
        <p><b>Train № {{ train.id }} is not changed yet.</b> {{ error }}</p>
        <button @click="undo">Undo</button>
      </template>
      <template v-else-if="lost">
        <p><b>Train № {{ train.id }} is not changed yet.</b> This would lose {{ lost }} aboard.</p>
        <button @click="commit">Change anyway</button>
        <button @click="undo">Keep the load</button>
      </template>
      <template v-else-if="!seen && (past.length || undone)">
        <p v-if="undone">Undone. Train № {{ train.id }} has its earlier route again.</p>
        <p v-else>Train № {{ train.id }} is changed. Its cars change at {{ place }}.</p>
        <button v-if="past.length" @click="undo">
          {{ undone ? 'Undo one more' : 'Undo' }}
        </button>
        <button aria-label="Close" @click="seen = true">×</button>
      </template>
    </div>
  </div>
</template>

<style scoped>
/* At the foot of the pane, so that it is in sight wherever that is scrolled. */
.result:not(:empty) {
  position: sticky;
  bottom: -40px;
  z-index: 5;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  box-sizing: border-box;
  padding: 8px 14px;
  border: 1px solid #cab993;
  border-left: 3px solid #4c7a5f;
  background: #f5e8c8;
}
.result.waiting:not(:empty) {
  border-left-color: #a3150d;
}
.result p {
  flex: 1 1 200px;
  margin: 0;
}
</style>
