<script setup lang="ts">
// A page over the map, under the bar. Not a dialog, since the bar and the
// lesson stay in use.
import { onMounted, ref, watch } from 'vue'

const props = defineProps<{ title: string }>()
defineEmits<{ close: []; help: [] }>()
const heading = ref<HTMLElement>()
// The keyboard and a screen reader go on from here.
const focus = () => heading.value?.focus({ preventScroll: true })
onMounted(focus)
watch(() => props.title, focus, { flush: 'post' })
</script>

<template>
  <section class="page" aria-labelledby="page-title">
    <div class="mast">
      <h2 id="page-title" ref="heading" tabindex="-1">{{ title }}</h2>
      <span class="waits">The clock waits while this page is open</span>
      <button
        class="help"
        aria-haspopup="dialog"
        :aria-label="'Help on ' + title"
        :title="'Help on ' + title"
        @click="$emit('help')"
      >
        ?
      </button>
      <button class="back" aria-keyshortcuts="Escape" @click="$emit('close')">
        Back to the map
      </button>
    </div>
    <slot />
  </section>
</template>

<style>
.page {
  position: absolute;
  inset: 10px;
  z-index: 5;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: #fff9e7;
  border: 2px solid #173b32;
}
.mast {
  flex: none;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 18px;
  background: #173b32;
  color: #fff4cf;
  border-bottom: 3px solid #bc8648;
}
.page .mast h2 {
  margin: 0 auto 0 0;
  font-size: 22px;
}
.page .mast h2:focus {
  outline: none;
}
.waits {
  font-size: 13px;
  color: #eabc73;
}
.page .mast button {
  border-color: #bfa872;
}
/* What scrolls when a page is taller than the window. */
.pane {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 12px 18px 60px;
  /* Clear of the button that stays at the foot. */
  scroll-padding-bottom: 90px;
}
.split {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(340px, 34%);
}
.split > .pane + .pane {
  border-left: 3px double #bc8648;
}
.pane > h2:first-child {
  margin-top: 0;
}
/* Reports side by side, as many as fit. */
.columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 330px), 1fr));
  gap: 0 28px;
  align-items: start;
}
.columns > * {
  min-width: 0;
}
</style>
