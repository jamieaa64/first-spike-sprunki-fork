<script setup lang="ts">
import { computed, ref } from 'vue'

// The notices that wait for an answer, and the news. Over the map they show one
// at a time and can be folded away. Elsewhere they all show, in this order.
const props = defineProps<{
  items: string[]
  // Where they lie over the map, or null to leave them in the page.
  over: HTMLElement | null
}>()
const at = ref('')
// A phone has little map to spare, so there they wait behind their button.
const folded = ref(matchMedia('(max-width: 900px), (max-height: 500px)').matches)
// The one chosen, or else the first that asks for something.
const current = computed(() =>
  props.items.includes(at.value)
    ? at.value
    : (props.items.find((item) => item !== 'news') ?? props.items[0]),
)
const next = () =>
  (at.value =
    props.items[(props.items.indexOf(current.value) + 1) % props.items.length])
</script>

<template>
  <Teleport :to="over ?? 'body'" :disabled="!over">
    <div v-if="items.length" class="notices" :class="{ over }">
      <div v-if="over" class="notices-bar" :class="{ folded }">
        <button
          v-if="!folded && items.length > 1"
          aria-label="Next notice"
          :title="`Notice ${items.indexOf(current) + 1} of ${items.length}`"
          @click="next"
        >
          {{ items.indexOf(current) + 1 }} of {{ items.length }} ›
        </button>
        <button
          :aria-expanded="!folded"
          :aria-label="folded ? undefined : 'Hide notices'"
          :title="folded ? undefined : 'Hide notices'"
          @click="folded = !folded"
        >
          {{ folded ? `Show notices · ${items.length}` : '×' }}
        </button>
      </div>
      <div
        v-for="item in items"
        v-show="!over || (!folded && item === current)"
        :key="item"
        class="notice"
      >
        <slot :name="item" />
      </div>
    </div>
  </Teleport>
</template>

<style>
/* Over the foot of the map, clear of the overview above and the key to the
   left. Only the notices themselves take clicks from the map. */
.notices.over {
  position: absolute;
  right: 8px;
  bottom: 8px;
  z-index: 4;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  width: min(330px, calc(100% - 16px));
  max-height: min(60%, 420px);
  pointer-events: none;
}
.notices-bar {
  display: flex;
  gap: 4px;
  pointer-events: auto;
}
/* Open, they sit in the corner of the notice itself. */
.notices-bar:not(.folded) {
  position: absolute;
  top: 4px;
  right: 4px;
  z-index: 1;
  gap: 0;
}
.notices .notices-bar button {
  padding: 4px 10px;
  font-size: 13px;
  background: #fff9e7;
  color: #223d35;
  border-color: #534735;
}
.notices .notices-bar:not(.folded) button {
  padding: 3px 6px;
  background: none;
  border: 0;
  font-size: 12px;
}
/* Each is a title, some words under it, and then its buttons. */
.notices.over .notice {
  align-self: stretch;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: #f0c04a;
  color: #28382d;
  border: 2px solid #87341a;
  box-shadow: 0 6px 18px #14231d80;
  pointer-events: auto;
}
.notices.over .notice > * {
  max-width: none;
  margin: 0;
  padding: 10px 14px;
  background: none;
  border: 0;
}
.notice > * > b:first-child {
  display: block;
  margin-right: 62px;
}
.notices .notice p {
  margin: 4px 0 8px;
  line-height: 1.45;
}
.notices .notice .novelty > button {
  margin-right: 4px;
  padding: 7px 9px;
  font-size: 13px;
}
/* A scene plays in the same place for a moment. */
main:has(.sheet .moment) .notices.over {
  visibility: hidden;
}
</style>
