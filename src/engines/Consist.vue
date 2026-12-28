<script setup lang="ts">
import { computed } from 'vue'
import type { Car } from '../rules/trains'
import { goods } from '../rules/market'
import { isSteam, profile } from './locomotives'
import Locomotive from './Locomotive.vue'

const props = defineProps<{ engine: string; cars: Car[]; road: number }>()
// A high-speed set's coaches wear the paint of its engine: sides, windows,
// line and roof.
const livery = computed(() => profile(props.engine).coaches)
const steam = computed(() => isSteam(props.engine))
// Smoke leaves the stack, wherever that is on this engine.
const stack = computed(() => {
  const { size = 1, stack: [along, top] = [117, 11] } = profile(props.engine)
  return { x: 178 + along * size, y: 126 - (80 - top) * size }
})
// The engine can enter from offscreen with negative travel. Keep the oldest
// puffs behind the fresh ones as each new pulse leaves the stack.
const smoke = computed(() => {
  const phase = props.road / 21
  return Array.from({ length: 9 }, (_, i) => {
    const age = (8 - i + phase - Math.floor(phase)) / 9
    const x = Math.round(stack.value.x - 164 * age)
    const y = Math.round(stack.value.y - 44 * Math.sqrt(age) + 3 * Math.sin(age * 15))
    return { x, y, size: 0.65 + 2.3 * age, opacity: 1 - age * age }
  })
})
</script>
<template>
  <g>
    <!-- Cars next to the engine, with cargo visible above the sides. -->
    <g
      v-for="(car, i) in cars"
      :key="i"
      :transform="'translate(' + (42 - 136 * i) + ' 0)'"
    >
      <path d="M0 113H144" stroke="#171f22" stroke-width="7" />
      <circle
        v-for="x in [12, 30, 99, 117]"
        :key="x"
        :cx="x"
        cy="119"
        r="7"
        fill="#17262a"
        stroke="#beac88"
        stroke-width="2"
      />
      <!-- A high-speed set's coaches: smooth sides to the wheels. -->
      <g
        v-if="
          livery &&
          (car.cargo === 'Passengers' || car.cargo === 'Mail')
        "
      >
        <path d="M0 80Q2 74 12 74H136Q141 74 141 80V114H0Z" :fill="livery[0]" />
        <path d="M0 84H141V100H0Z" :fill="livery[1]" />
        <path d="M0 102H141V106H0Z" :fill="livery[2]" />
        <path
          v-if="livery[3]"
          d="M0 84V80Q2 74 12 74H136Q141 74 141 80V84Z"
          :fill="livery[3]"
        />
        <path v-else d="M8 76H134" stroke="#f7f4ea" stroke-width="3" />
        <rect
          v-for="w in 7"
          :key="w"
          :x="w * 18 - 11"
          y="87"
          width="14"
          height="9"
          rx="3"
          :fill="car.load ? '#ffe49e' : '#263238'"
        />
      </g>
      <g
        v-else-if="
          car.cargo === 'Passengers' ||
          [
            'Mail',
            'Merchandise',
            'Food',
            'Metal',
            'Livestock',
            'Cotton',
            'Textiles',
            'Paper',
            'Wool',
            'Wine',
            'Armaments',
            'Fertilizer',
            'Beer',
            'Coffee',
            'Jute',
          ].includes(car.cargo)
        "
      >
        <path
          d="M0 77H130V110H0Z"
          :fill="
            car.cargo === 'Passengers' ? '#243f5a' : goods[car.cargo].color
          "
        />
        <path d="M-3 78Q-2 70 8 70H122Q132 70 133 78Z" fill="#16272b" />
        <path d="M0 80H130M0 106H130" stroke="#edb65e" stroke-width="2" />
        <rect
          v-for="w in 8"
          v-if="car.cargo === 'Passengers'"
          :key="w"
          :x="w * 15 - 9"
          y="85"
          width="10"
          height="13"
          :fill="car.load ? '#ffe49e' : '#17272b'"
        />
        <path
          v-else
          d="M50 82H80V107H50ZM50 82L80 107M80 82L50 107"
          stroke="#e2b477"
          stroke-width="3"
          fill="none"
        />
      </g>
      <g v-else>
        <rect
          v-if="car.cargo === 'Oil'"
          x="4"
          y="74"
          width="122"
          height="28"
          rx="13"
          :fill="goods[car.cargo].color"
          stroke="#202b2e"
          stroke-width="2"
        />
        <g v-else-if="car.load">
          <g
            v-if="['Timber', 'Steel'].includes(car.cargo)"
            stroke="#513327"
            stroke-width="2"
          >
            <rect
              v-for="k in 4"
              :key="k"
              x="4"
              :y="73 + 7 * k"
              width="122"
              height="8"
              :rx="car.cargo === 'Timber' ? 4 : 0"
              :fill="goods[car.cargo].color"
            />
            <path d="M20 76V110M106 76V110" stroke="#202b2e" stroke-width="5" />
          </g>
          <path
            v-else
            d="M3 100L24 85L42 89L77 76L101 89L117 87L128 100Z"
            :fill="goods[car.cargo].color"
          />
        </g>
        <path
          d="M0 100H130V110H0Z"
          fill="#9a472c"
          stroke="#392724"
          stroke-width="2"
        />
      </g>
    </g>
    <g v-if="steam" shape-rendering="crispEdges">
      <g
        v-for="({ x, y, size, opacity }, i) in smoke"
        :key="i"
        :transform="`translate(${x} ${y}) scale(${size})`"
        :opacity="opacity"
      >
        <path d="M-10-2h3v-3h10v2h5v3h3v4H7v2H1v2h-5V5h-5V3h-3V0h2Z" fill="#997f8a" />
        <path d="M-10-2h3v-3h3v-2h6v2h3v2h4v3h1v2H6v2H0v1h-4V3h-6Z" fill="#e5c4ac" />
        <path d="M-10-2h3v-3h3v-2h6v2h3v2H0v-1h-4v2h-3v2h-3ZM5-1h3v2H5Z" fill="#fff4d3" />
      </g>
    </g>
    <Locomotive
      :id="engine"
      :road="road"
      x="175"
      y="44"
      width="160"
      height="85"
    />
  </g>
</template>
