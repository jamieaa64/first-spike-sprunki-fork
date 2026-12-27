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
const folded = ref(false)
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
      <div v-if="over" class="notices-bar">
        <button
          v-if="!folded && items.length > 1"
          aria-label="Next notice"
          :title="`Notice ${items.indexOf(current) + 1} of ${items.length}`"
          @click="next"
        >
          {{ items.indexOf(current) + 1 }} of {{ items.length }} · Next ›
        </button>
        <button :aria-expanded="!folded" @click="folded = !folded">
          {{ folded ? `Show notices · ${items.length}` : 'Hide notices' }}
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
  width: min(540px, calc(100% - 156px));
  max-height: min(60%, 420px);
  pointer-events: none;
}
.notices-bar {
  display: flex;
  gap: 4px;
  pointer-events: auto;
}
.notices .notices-bar button {
  padding: 4px 10px;
  font-size: 13px;
  background: #fff9e7;
  color: #223d35;
  border-color: #534735;
}
.notices.over .notice {
  align-self: stretch;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: #fff9e7;
  border: 1px solid #534735;
  box-shadow: 0 6px 18px #14231d80;
  pointer-events: auto;
}
.notices.over .notice > * {
  margin: 0;
}
/* The card is its own box in the page, and fills this one. */
.notices.over .notice > .period-card {
  max-width: none;
  border: 0;
}
/* A scene plays in the same place for a moment. */
main:has(.moment:not(.docked)) .notices.over {
  visibility: hidden;
}
.notices.over .notice > details {
  padding: 2px 12px;
}
</style>
