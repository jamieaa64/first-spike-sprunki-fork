<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { engineModel } from './engines'
import Consist from './Consist.vue'
import RailwaySky from './RailwaySky.vue'
import type { Train } from '../rules/trains'

const props = defineProps<{ train: Train; time: number; region: string }>()
const engine = computed(() => engineModel(props.train.engine)!)
const moving = computed(
  () =>
    props.train.moving && props.train.held === null && !props.train.broken && !props.train.aside,
)
// Drive the whole scene from the game clock. No separate animation timer.
const road = ref(0)
watch(
  () => props.time,
  (now, before) => {
    if (moving.value) road.value += (now - before) * engine.value.speed * 72
  },
)
</script>

<template>
  <svg class="scene" viewBox="0 0 360 150" aria-hidden="true">
    <defs>
      <g id="pine">
        <path d="M0 0l-6 15h3l-6 11h4l-6 12h22L5 26h4L3 15h3Z" fill="#193d37" />
        <path d="M0 0l-6 15h3l-6 11h4l-6 12H0Z" fill="#39705a" />
      </g>
      <pattern id="ballast-grit" width="18" height="10" patternUnits="userSpaceOnUse">
        <path d="m2 2 3-1 2 2-3 1Zm9 5 2-2 3 1-1 2ZM0 9l2-1m13-7 2 1" fill="#a78c65" />
        <path d="m7 8 2-1m6 2 2-1" stroke="#d5b883" stroke-width=".7" />
      </pattern>
    </defs>
    <g transform="translate(-180 0)">
      <RailwaySky :scroll="road" :region="region" />
    </g>
    <g :transform="'translate(' + (-(road / 5) % 180) + ' 0)'">
      <g
        v-for="i in [0, 180, 360]"
        :key="i"
        :transform="'translate(' + i + ' 0)'"
      >
        <path d="M0 82L32 66L72 78L103 61L147 76L180 68V132H0Z" fill="#806b43" />
        <path d="M0 85L32 69L72 81L103 64L147 79L180 71" fill="none" stroke="#baa06b" stroke-width="2" />
        <use href="#pine" x="12" y="68" />
        <use href="#pine" x="28" y="58" />
        <use href="#pine" x="42" y="72" />
        <use href="#pine" x="68" y="66" />
        <use href="#pine" x="141" y="62" />
        <use href="#pine" x="158" y="70" />
        <use href="#pine" x="175" y="74" />
        <path d="M0 91H180V130H0Z" fill="#234a3c" />
        <path d="M0 94h180M0 123h180" stroke="#55704a" stroke-width="2" />
      </g>
    </g>
    <path d="M0 125H360V150H0Z" fill="#554a3b" />
    <path d="M0 126H360V150H0Z" fill="url(#ballast-grit)" />
    <path d="M0 127H360" stroke="#e0bd7f" stroke-width="3" />
    <g :transform="'translate(' + (-(road / 2) % 120) + ' 0)'" fill="none" stroke-linejoin="round">
      <g v-for="i in [-120, 0, 120, 240, 360, 480]" :key="i" :transform="'translate(' + i + ' 0)'">
        <path d="M0 39Q60 53 120 39" stroke="#25332e" stroke-width="1.5" />
        <path d="M0 39V119m-6-79h12m-10 4h8" stroke="#392f26" stroke-width="3" />
        <path d="M0 42V118" stroke="#a77e4c" stroke-width="1" />
        <path d="M-4 54h8" stroke="#d2a455" stroke-width="2" />
      </g>
    </g>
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
