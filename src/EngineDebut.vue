<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import type { Moment } from './moments'
import RailwayMoment from './RailwayMoment.vue'

// A new locomotive rolls out of the shop and stands there until the player
// answers. The railway waits meanwhile.
defineProps<{ scene: Moment }>()
const emit = defineEmits<{ close: []; look: [] }>()
const dialog = ref<HTMLDialogElement>()
const seconds = 5
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const progress = ref(still ? 1 : 0)
let shot = 0
function roll() {
  const start = performance.now()
  const step = (now: number) => {
    progress.value = Math.max(0, Math.min(1, (now - start) / 1000 / seconds))
    if (progress.value < 1) shot = requestAnimationFrame(step)
  }
  shot = requestAnimationFrame(step)
}
onMounted(() => {
  dialog.value!.showModal()
  if (!still) roll()
})
onUnmounted(() => cancelAnimationFrame(shot))
</script>

<template>
  <dialog ref="dialog" aria-labelledby="debut-title" @close="emit('close')">
    <h2 id="debut-title">New locomotive on sale</h2>
    <RailwayMoment
      class="docked debut"
      :scene="scene"
      :progress="progress"
      @skip="dialog!.close()"
    />
    <div class="answers">
      <button autofocus @click="emit('look')">Have a look</button>
      <button @click="dialog!.close()">Back to the railway</button>
    </div>
  </dialog>
</template>

<style scoped>
dialog {
  width: min(900px, 96vw);
  max-height: 94dvh;
  padding: 0;
  border: 3px solid #ebbb68;
  color: #fff4d1;
  background: #122f2b;
}
dialog::backdrop {
  background: #102721cc;
}
h2 {
  margin: 14px 18px;
  font: bold 26px Georgia;
}
.answers {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 14px 18px 18px;
}
.answers button {
  padding: 10px 16px;
  background: #f0c04a;
  color: #28382d;
  border: 1px solid #ffe7a9;
  font: bold 16px Arial;
  cursor: pointer;
}
</style>
