<script setup lang="ts">
import { computed } from 'vue'
import { setInType, type Story } from '../rules/press.ts'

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
      <!-- Two printer's cuts, one for each railway desk. -->
      <svg
        v-else-if="!plain && (lead.desk === 'local' || lead.desk === 'rivals')"
        class="woodcut"
        viewBox="0 0 48 20"
        fill="currentColor"
        shape-rendering="crispEdges"
        aria-hidden="true"
      >
        <g v-if="lead.desk === 'local'">
          <!-- Smoke, tender, cab and boiler. -->
          <path d="M9 2h3V1h3v1h4V0h8v1h4v1h4v1h2v1h-4V3h-5v1h-6V3h-7v1h-3V3H9zM5 4h4v1H5zM28 5h3v1h-3z" />
          <path d="M3 10h3V9h2V8h4v1h2v1h2v4h2V7h-1V6h9v1h-1v2h3V7h3v2h4V7h-1V5h5v2h-1v2h2v1h2v2h-2v2h2v1h2v1h1v1h1v1h-4v-3H3z" />
          <path fill="#f4ecd6" d="M20 8h3v3h-3zM26 10h12v1H26zM5 11h9v1H5z" />
          <path v-for="x in [5, 11, 33, 38]" :key="x" :d="`M${x} 15h4v2h-1v1h-2v-1h-1z`" />
          <g v-for="x in [18, 26]" :key="x" :transform="`translate(${x} 12)`">
            <path fill="#f4ecd6" d="M-1 0h8v5h-8z" />
            <path fill-rule="evenodd" d="M1 0h4v1h1v4H5v1H1V5H0V1h1zM2 2v2h2V2z" />
          </g>
          <path d="M20 15h10v1H20z" />
        </g>
        <g v-else>
          <!-- A station with a clock gable and two semaphores. -->
          <path d="M3 4h1v14H3zM0 5h6v2H0zM44 4h1v14h-1zM42 5h6v2h-6z" />
          <path d="M6 10V9h2V7h2V6h3V3h2v3h3V5h1V4h2V2h2V1h2v1h2v2h2v1h1v1h3V3h2v3h3v1h2v2h2v1zM9 11h30v7H9z" />
          <path fill="#f4ecd6" d="M22 4h4v1h1v3h-1v1h-4V8h-1V5h1zM21 12h6v6h-6zM11 12h2v4h-2zM16 12h2v4h-2zM30 12h2v4h-2zM35 12h2v4h-2z" />
          <path d="M23 5h1v1h2v1h-3zM23 13h1v5h-1z" />
        </g>
        <path d="M0 18h48v1H0z" />
        <path d="M1 19.5h46" stroke="currentColor" stroke-dasharray="2 2" />
      </svg>
      <p v-if="lead.body">{{ lead.body }}</p>
    </div>
    <p v-for="story in stories.slice(1, 1 + small)" class="small">
      {{ story.text }}
    </p>
    <p v-if="stories.length > 1 + small" class="small">
      More in the news.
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
  overflow-wrap: anywhere;
}
svg {
  flex: 0 0 90px;
}
.woodcut {
  flex-basis: 96px;
  height: 40px;
}
.woodcut:only-child {
  margin: auto;
}
@media (max-width: 620px), (max-height: 500px) {
  .woodcut {
    display: none;
  }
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
