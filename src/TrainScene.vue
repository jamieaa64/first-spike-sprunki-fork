<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { engineModel } from './engines'
import Consist from './Consist.vue'
import type { State } from './sim'
import type { Train } from './trains'

const props = defineProps<{ train: Train; state: State }>()
const engine = computed(() => engineModel(props.train.engine)!)
const moving = computed(
  () =>
    props.train.moving && props.train.held === null && !props.train.broken,
)
// Drive the whole scene from the game clock. No separate animation timer.
const road = ref(0)
watch(
  () => props.state.time,
  (now, before) => {
    if (moving.value) road.value += (now - before) * engine.value.speed * 72
  },
)
</script>

<template>
  <svg class="scene" viewBox="0 0 360 150" aria-hidden="true">
    <defs>
      <linearGradient id="dusk" x2="0" y2="1">
        <stop stop-color="#6199a5" />
        <stop offset=".47" stop-color="#ffcf8b" />
        <stop offset="1" stop-color="#f58e53" />
      </linearGradient>
      <g id="pine">
        <path d="M0 0l-6 15h3l-6 11h4l-6 12h22L5 26h4L3 15h3Z" fill="#224947" />
        <path d="M0 0l-6 15h3l-6 11h4l-6 12H0Z" fill="#36605a" />
      </g>
    </defs>
    <path fill="url(#dusk)" d="M0 0H360V150H0Z" />
    <circle cx="285" cy="39" r="22" fill="#fff0b7" />
    <path
      d="M251 29h74m-45 6h58M23 26h89m-56-6h34"
      stroke="#ffe6ae"
      stroke-width="3"
    />
    <path
      d="M0 72L53 33l28 23 28-14 67 28 44-15 15 7 30-11 44 14 51-31v104H0Z"
      fill="#7f8581"
    />
    <path d="M26 53l27-20 19 16-13-4-5 4-7-4Z" fill="#ffe4b5" />
    <g :transform="'translate(' + (-(road / 5) % 180) + ' 0)'">
      <g
        v-for="i in [0, 180, 360]"
        :key="i"
        :transform="'translate(' + i + ' 0)'"
      >
        <path d="M0 74L32 56L103 80L147 67L180 74V134H0Z" fill="#466e65" />
        <use href="#pine" x="12" y="59" />
        <use href="#pine" x="28" y="50" />
        <use href="#pine" x="42" y="64" />
        <use href="#pine" x="141" y="54" />
        <use href="#pine" x="158" y="63" />
        <use href="#pine" x="175" y="66" />
        <path d="M0 93H180V130H0Z" fill="#224947" />
      </g>
    </g>
    <path d="M0 126H360V150H0Z" fill="#2c2926" />
    <path d="M0 128H360" stroke="#eac98e" stroke-width="3" />
    <g :transform="'translate(' + (-road % 24) + ' 0)'">
      <path
        v-for="i in 16"
        :key="i"
        :d="'M' + (i * 24 - 24) + ' 132l-6 18h13l5-18Z'"
        fill="#674332"
      />
    </g>
    <Consist
      :engine="train.engine"
      :cars="train.cars.slice(0, 2)"
      :road="road"
    />
  </svg>
</template>
<style scoped>
.scene {
  width: 100%;
  display: block;
  border: 2px solid #243c34;
}
@media (prefers-reduced-motion: reduce) {
  .scene {
    display: none;
  }
}
</style>
