<script setup lang="ts">
// Every train by number beside the map, with its cars drawn. Only the lines in
// sight are on the page, since a large railway may run hundreds of trains.
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import Cars from '../engines/Cars.vue'
import type { Group } from './roster'
import type { Train } from '../rules/trains'

const props = defineProps<{
  trains: Train[]
  groups: Group[]
  selected?: number
  // For a second strip on the page, which is always open at first.
  name?: string
  title?: string
  // How many lines it shows. Without it, as many as there is room for.
  rows?: number
  bound: (t: Train) => string
  status: (t: Train) => string
}>()
const emit = defineEmits<{ view: [id: number] }>()

const line = 26
const room = ref(6)
const shown = computed(() => props.rows ?? room.value)
const id = (n?: number) => (props.name ?? 'strip') + '-' + n
const open = ref(!!props.name || matchMedia('(min-width: 901px)').matches)
const box = ref<HTMLElement>()
const scrolled = ref(0)
const first = computed(() =>
  Math.max(0, Math.min(Math.floor(scrolled.value / line), props.trains.length - shown.value)),
)
const lines = computed(() =>
  props.trains.slice(first.value, first.value + shown.value + 1),
)
const troubles = computed(
  () => new Map(props.groups.flatMap((g) => [...g.troubles])),
)
const at = computed(() => props.trains.findIndex(({ id }) => id === props.selected))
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
// The strip beside the map takes the height that is left there.
const watcher = new ResizeObserver(() => {
  room.value = Math.max(1, Math.ceil(box.value!.clientHeight / line))
  follow()
})
onMounted(() => {
  follow()
  if (!props.rows) watcher.observe(box.value!)
})
onUnmounted(() => watcher.disconnect())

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
  <div class="strip" :class="{ tall: !rows, open }">
    <button class="fold" :aria-expanded="open" @click="open = !open">
      <span class="folds" aria-hidden="true">{{ open ? '▾' : '▸' }}</span>
      {{ title ?? 'Trains' }}<span class="folds"> · {{ trains.length }}</span>
      <span v-if="troubles.size" class="trouble"
        ><b>!</b> {{ troubles.size }}
        {{ troubles.size === 1 ? 'needs' : 'need' }} attention</span
      >
    </button>
    <div
      v-show="open"
      ref="box"
      class="lines"
      role="listbox"
      :aria-label="title ?? 'Trains by number'"
      tabindex="0"
      :aria-activedescendant="
        lines.some(({ id }) => id === selected) ? id(selected) : undefined
      "
      :style="{ maxHeight: rows ? rows * line + 'px' : undefined }"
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
          <Cars :cars="t.cars" />
          <span class="bound">{{ t.paused ? 'Paused' : bound(t) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.strip {
  margin: 10px 0;
  font: 13px Arial;
}
.fold {
  display: flex;
  flex: none;
  gap: 5px;
  width: 100%;
  min-height: 28px;
  padding: 4px 2px;
  border: 0;
  text-align: left;
  font-size: 13px;
}
/* Beside the map it takes the height that is left. */
.tall.open {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-height: 112px;
}
@media (min-width: 901px) and (min-height: 501px) {
  .tall .folds {
    display: none;
  }
}
.tall .lines {
  flex: 1;
  min-height: 0;
}
.trouble {
  margin-left: auto;
  font-weight: normal;
  color: #a3150d;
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
