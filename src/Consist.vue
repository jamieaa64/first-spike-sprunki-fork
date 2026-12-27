<script setup lang="ts">
import { computed } from 'vue'
import type { Car } from './trains'
import { goods } from './market'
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
const smoke = computed(() =>
  Array.from({ length: 7 }, (_, i) => (props.road / 185 + i / 7) % 1),
)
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
            'Furniture',
            'Merchandise',
            'Food',
            'Fruit',
            'Metal',
            'Livestock',
            'Cotton',
            'Textiles',
            'Paper',
            'Automobiles',
            'Wool',
            'Wine',
            'Armaments',
            'Fertilizer',
            'Beer',
            'Coffee',
            'Yerba',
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
          v-if="car.cargo === 'Oil' || car.cargo === 'Fuel'"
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
            v-if="['Timber', 'Lumber', 'Steel'].includes(car.cargo)"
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
    <g v-if="steam">
      <circle
        v-for="(age, i) in smoke"
        :key="i"
        :cx="stack.x - age * 167"
        :cy="stack.y - Math.sqrt(age) * 44"
        :r="7 + age * 17"
        :opacity="(1 - age) * 0.86"
        fill="#fff3d5"
      />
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
