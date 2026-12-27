<script setup lang="ts">
import { computed } from 'vue'
import { setInType, type Story } from './press.ts'

const props = defineProps<{
  place: string
  date: string
  stories: Story[]
  // No flourish for a map's years of war.
  plain: boolean
}>()
defineEmits<{ close: [] }>()
const lead = computed(() => ({
  ...props.stories[0],
  ...setInType(props.stories[0]),
}))
// More than this many small items do not fit the page.
const small = 2
const falling = computed(() => lead.value.text.includes('worse'))
</script>
<template>
  <figure class="paper" :class="{ plain }">
    <button aria-label="Put the newspaper away" @click="$emit('close')">×</button>
    <h2>The {{ place }} Courier</h2>
    <p class="date">{{ date }}</p>
    <h3>{{ lead.headline }}</h3>
    <div class="story">
      <svg
        v-if="lead.desk === 'trade'"
        viewBox="0 0 90 50"
        aria-hidden="true"
      >
        <path d="M4 2V46H88" fill="none" stroke="#2b2620" stroke-width="2" />
        <path
          d="M8 40L24 30 36 35 52 18 64 23 82 7M72 7H83V18"
          :transform="falling ? 'matrix(1 0 0 -1 0 47)' : undefined"
          fill="none"
          stroke="#2b2620"
          stroke-width="4"
        />
      </svg>
      <p v-if="lead.body">{{ lead.body }}</p>
    </div>
    <p v-for="story in stories.slice(1, 1 + small)" class="small">
      {{ story.text }}
    </p>
    <p v-if="stories.length > 1 + small" class="small">
      More in the news below the map.
    </p>
  </figure>
</template>
<style scoped>
/* The map can be used through it. */
.paper {
  position: absolute;
  top: 14px;
  left: 14px;
  z-index: 4;
  box-sizing: border-box;
  width: min(330px, calc(100% - 28px));
  margin: 0;
  padding: 12px 16px;
  background: #f4ecd6;
  color: #2b2620;
  border: 1px solid #8d8267;
  box-shadow: 0 10px 28px #14231d99;
  font: 14px/1.35 Georgia, serif;
  transform: rotate(-2deg);
  animation: thrown 0.7s ease-out;
  pointer-events: none;
}
.paper.plain {
  transform: none;
  animation: none;
}
h2,
h3 {
  margin: 0;
  text-align: center;
}
h2 {
  font: bold 17px Georgia, serif;
  padding: 0 26px;
}
h3 {
  margin: 8px 0;
  font: bold 25px/1.1 Georgia, serif;
  overflow-wrap: break-word;
}
p {
  font-family: inherit;
}
.date {
  margin: 5px 0 0;
  padding: 3px 0;
  border-block: 1px solid #2b2620;
  text-align: center;
  font-size: 12px;
}
.story {
  display: flex;
  gap: 12px;
  align-items: center;
}
.story p {
  margin: 0;
}
svg {
  flex: 0 0 90px;
}
.small {
  margin: 8px 0 0;
  padding-top: 6px;
  border-top: 1px solid #a89c7e;
}
button {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: 22px/1 Arial;
  cursor: pointer;
  pointer-events: auto;
}
@keyframes thrown {
  from {
    transform: rotate(-370deg) scale(0.1);
    opacity: 0;
  }
}
/* On a phone only the lead story, so that some of the map still shows. */
@media (max-width: 620px) {
  .paper {
    padding: 8px 12px;
  }
  h3 {
    font-size: 21px;
  }
  .small {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .paper {
    animation: none;
  }
}
</style>
