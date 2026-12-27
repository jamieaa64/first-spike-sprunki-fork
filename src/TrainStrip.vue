<script setup lang="ts">
// Every train by number beside the map, with its cars drawn. Only the lines in
// sight are on the page, since a large railway may run hundreds of trains.
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { goods } from './market'
import type { Group } from './roster'
import { carSize, type Car, type Train } from './trains'

const props = defineProps<{
  trains: Train[]
  groups: Group[]
  selected?: number
  // For a second strip on the page, which is always open at first.
  name?: string
  title?: string
  bound: (t: Train) => string
  status: (t: Train) => string
}>()
const emit = defineEmits<{ view: [id: number] }>()

const line = 26
const shown = 6
const id = (n?: number) => (props.name ?? 'strip') + '-' + n
const open = ref(!!props.name || matchMedia('(min-width: 901px)').matches)
const box = ref<HTMLElement>()
const scrolled = ref(0)
const first = computed(() =>
  Math.max(0, Math.min(Math.floor(scrolled.value / line), props.trains.length - shown)),
)
const lines = computed(() =>
  props.trains.slice(first.value, first.value + shown + 1),
)
const troubles = computed(
  () => new Map(props.groups.flatMap((g) => [...g.troubles])),
)
const at = computed(() => props.trains.findIndex(({ id }) => id === props.selected))
const color = (cargo: Car['cargo']) =>
  cargo === 'Passengers' ? '#243f5a' : goods[cargo].color
const full = ({ cargo, load }: Car) =>
  (100 * (load?.amount ?? 0)) / carSize(cargo) + '%'
const label = (t: Train) =>
  ['Train ' + t.id, 'to ' + props.bound(t), props.status(t), ...(troubles.value.get(t.id) ?? [])].join(', ')

// Keeps the chosen train in sight.
function follow() {
  const el = box.value
  if (!el || at.value < 0) return
  const top = at.value * line
  if (top < el.scrollTop) el.scrollTop = top
  else if (top + line > el.scrollTop + el.clientHeight)
    el.scrollTop = top + line - el.clientHeight
  scrolled.value = el.scrollTop
}
watch([at, open], () => nextTick(follow))
onMounted(follow)

function key(event: KeyboardEvent) {
  const last = props.trains.length - 1
  const next = {
    ArrowUp: Math.max(0, at.value - 1),
    ArrowDown: Math.min(last, at.value + 1),
    Home: 0,
    End: last,
  }[event.key]
  if (next === undefined || event.ctrlKey || event.metaKey || event.altKey) return
  event.preventDefault()
  emit('view', props.trains[next].id)
}
</script>

<template>
  <details
    class="strip"
    :open="open"
    @toggle="open = ($event.target as HTMLDetailsElement).open"
  >
    <summary>
      {{ title ?? 'Trains' }} · {{ trains.length }}
      <span v-if="troubles.size"><b>!</b> {{ troubles.size }}</span>
    </summary>
    <div
      ref="box"
      class="lines"
      role="listbox"
      :aria-label="title ?? 'Trains by number'"
      tabindex="0"
      :aria-activedescendant="
        lines.some(({ id }) => id === selected) ? id(selected) : undefined
      "
      :style="{ maxHeight: shown * line + 'px' }"
      @scroll="scrolled = box!.scrollTop"
      @keydown="key"
    >
      <div :style="{ height: trains.length * line + 'px' }">
        <div
          v-for="(t, k) in lines"
          :id="id(t.id)"
          :key="t.id"
          class="train"
          role="option"
          :class="{ on: t.id === selected }"
          :aria-selected="t.id === selected"
          :aria-label="label(t)"
          :aria-posinset="first + k + 1"
          :aria-setsize="trains.length"
          :title="label(t)"
          :style="{ top: (first + k) * line + 'px', height: line + 'px' }"
          @click="emit('view', t.id)"
        >
          <span class="number">{{ t.id }}</span>
          <b class="mark">{{ troubles.has(t.id) ? '!' : '' }}</b>
          <svg width="22" height="14" viewBox="0 0 22 14">
            <path
              d="M1 2h8v4h5V2h3v4h3v5H1z"
              fill="currentColor"
            />
            <circle v-for="x in [5, 11, 17]" :key="x" :cx="x" cy="11.5" r="2" fill="currentColor" />
          </svg>
          <i v-for="(car, n) in t.cars" :key="n" class="car"
            ><u :style="{ width: full(car), background: color(car.cargo) }"></u
            ><s :style="{ background: color(car.cargo) }"></s
          ></i>
          <span class="bound">{{ t.paused ? 'Paused' : bound(t) }}</span>
        </div>
      </div>
    </div>
  </details>
</template>

<style scoped>
.strip {
  margin: 14px 0;
  font: 13px Arial;
}
summary {
  min-height: 24px;
  padding: 4px 0;
  font-weight: bold;
  cursor: pointer;
}
summary span {
  margin-left: 8px;
  font-weight: normal;
}
.lines {
  position: relative;
  box-sizing: content-box;
  overflow-y: auto;
  overscroll-behavior: contain;
  border: 1px solid #cab993;
  background: #fffdf4;
}
.lines > div {
  position: relative;
}
.train {
  position: absolute;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 0 14px 0 6px;
  box-sizing: border-box;
  color: #28382d;
  cursor: pointer;
}
.train:hover {
  background: #f5e8c8;
}
.train.on {
  background: #24483c;
  color: #fff9e7;
}
.number {
  min-width: 20px;
  text-align: right;
  font-weight: bold;
}
.mark {
  width: 10px;
  text-align: center;
  color: #a3150d;
}
.on .mark {
  color: #ffd47c;
}
svg {
  flex: none;
}
/* The color of the cargo runs along the floor of a car, loaded or not. */
.car {
  position: relative;
  flex: none;
  width: 11px;
  height: 12px;
  border: 1px solid #28382d;
  background: #fffaf0;
}
.car u {
  display: block;
  height: 100%;
}
.car s {
  position: absolute;
  inset: auto 0 0;
  height: 3px;
}
.on .car {
  border-color: #fff9e7;
}
.bound {
  flex: 1;
  min-width: 0;
  padding-left: 6px;
  overflow: hidden;
  text-align: right;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
