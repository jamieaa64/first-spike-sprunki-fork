<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import {
  better,
  noticeStay,
  type Arrival,
  type NoticeSpeed,
} from '../rules/arrivals'

// An arrival with the words for it, set when it happened.
type Notice = Pick<Arrival, 'train' | 'paid'> & { text: string }
const props = defineProps<{
  speed: NoticeSpeed
  // How far down the map its corner overview reaches, as a share of the
  // height, and 0 without one there.
  below: () => number
}>()
defineEmits<{ open: [train: number] }>()

const shown = ref<Notice | null>(null)
const top = ref(0)
let waiting: Notice | null = null
let end = 0,
  held = false
let watching: number | undefined

function show(notice: Notice) {
  shown.value = notice
  top.value = props.below()
  end = Date.now() + noticeStay[props.speed === 'slow' ? 'slow' : 'fast']
  watching ??= window.setInterval(look, 200)
}
// Follows the overview, and moves on when the notice has had its time. It stays
// while it is pointed at or has the keyboard.
function look() {
  top.value = props.below()
  if (held || Date.now() < end) return
  const next = waiting
  waiting = null
  if (next) show(next)
  else clear()
}
function add(notice: Notice) {
  if (props.speed === 'off') return
  if (shown.value) waiting = better(waiting, notice)
  else show(notice)
}
function clear() {
  clearInterval(watching)
  watching = undefined
  shown.value = waiting = null
  held = false
}
watch(
  () => props.speed,
  (now) => now === 'off' && clear(),
)
onUnmounted(clear)
defineExpose({ add, clear })
</script>

<template>
  <button
    v-if="shown"
    class="arrival"
    :style="{ top: top ? top * 100 + '%' : undefined }"
    @pointerenter="held = true"
    @pointerleave="held = false"
    @focus="held = true"
    @blur="held = false"
    @click="$emit('open', shown.train)"
  >
    {{ shown.text }}
  </button>
</template>

<style scoped>
/* Under the newspaper, so that it can always be put away. */
.arrival {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 3;
  max-width: min(260px, 70%);
  padding: 6px 10px;
  background: #fff9e7;
  color: #28382d;
  border: 2px solid #534735;
  font: bold 13px/1.35 Arial;
  text-align: left;
  overflow-wrap: anywhere;
}
@media (max-width: 620px) {
  .arrival {
    padding: 4px 7px;
    font-size: 11px;
  }
}
</style>
