<script setup lang="ts">
import { computed } from 'vue'
import type { Japanese } from './locomotives'

// Our own drawings of steam engines built in Japan: black, with a high running
// plate edged in white, a large headlamp and no buffers. Only what stands above
// the wheels is here. Locomotive.vue draws the wheels and rods. Faces right, with
// the rail at 80. There is no tender.
const props = defineProps<{ spec: Japanese }>()
const ink = '#0f1416'
const brass = '#d9a93f'
const boiler = computed(() => {
  const [top, height] = props.spec.boiler
  return { top, height, bottom: top + height }
})
// Where the running plate lies, above the driving wheels.
const deck = computed(() => props.spec.deck ?? 53)
const dome = (from: number, to: number, tall: number) =>
  `M${from} ${boiler.value.top + 1}V${boiler.value.top - tall + 4}Q${from} ${
    boiler.value.top - tall
  } ${from + 5} ${boiler.value.top - tall}H${to - 5}Q${to} ${
    boiler.value.top - tall
  } ${to} ${boiler.value.top - tall + 4}V${boiler.value.top + 1}Z`
</script>

<template>
  <g :stroke="ink" stroke-width="1.6">
    <!-- Cylinder, and the steam pipe down to it -->
    <path
      :d="`M121 ${boiler.bottom - 4}L125 ${boiler.bottom - 4}L129 62H119Z`"
      fill="#2b3235"
    />
    <rect x="113" y="60" width="20" height="12" rx="2" fill="#30383b" />
    <!-- Chimney: a flared cap on the older engines, a plain pipe later -->
    <path
      :d="
        spec.chimney === 'capped'
          ? `M112 ${boiler.top + 2}L113 ${boiler.top - 8}H122L123 ${boiler.top + 2}Z`
          : `M112 ${boiler.top + 2}V${boiler.top - 8}H123V${boiler.top + 2}Z`
      "
      :fill="ink"
    />
    <path
      v-if="spec.chimney === 'capped'"
      :d="`M109 ${boiler.top - 12}H126L123 ${boiler.top - 8}H112Z`"
      fill="#2b3235"
      stroke="#6d777a"
      stroke-width="1"
    />
    <path
      v-for="[from, to] in spec.domes"
      :key="from"
      :d="dome(from, to, 8)"
      :fill="spec.paint"
    />
    <!-- Boiler, its bands and the smokebox -->
    <rect
      x="36"
      :y="boiler.top"
      width="84"
      :height="boiler.height"
      rx="3"
      :fill="spec.paint"
    />
    <path
      :d="`M42 ${boiler.top + 5}H112`"
      stroke="#fff"
      stroke-opacity=".25"
      stroke-width="2.6"
    />
    <path
      :d="`M62 ${boiler.top}V${boiler.bottom}M84 ${boiler.top}V${boiler.bottom}M104 ${boiler.top}V${boiler.bottom}`"
      stroke="#5d676a"
      stroke-width="1.1"
    />
    <path
      :d="`M112 ${boiler.top}H133Q139 ${boiler.top + boiler.height / 2} 133 ${boiler.bottom}H112Z`"
      fill="#1a2023"
      stroke="#475154"
    />
    <!-- The long cover over the chimney, sand box and dome of the first D51s -->
    <g v-if="spec.casing">
      <path
        :d="`M54 ${boiler.top + 4}V${boiler.top - 3}Q55 ${boiler.top - 9} 63 ${
          boiler.top - 9
        }H120Q127 ${boiler.top - 9} 129 ${boiler.top + 3}Z`"
        fill="#343c40"
      />
      <path
        :d="`M60 ${boiler.top - 6}H121`"
        stroke="#8b9598"
        stroke-width="1.4"
      />
      <path
        :d="`M111 ${boiler.top - 9}V${boiler.top - 14}H122V${boiler.top - 9}Z`"
        :fill="ink"
      />
    </g>
    <!-- Feed water pump, air tank and pipes along the side -->
    <path
      :d="`M58 ${boiler.bottom - 5}H106M72 ${boiler.bottom - 5}V${deck}M96 ${boiler.bottom - 5}V${deck}`"
      fill="none"
      stroke="#59646a"
      stroke-width="1.5"
    />
    <!-- Running plate, raised over the wheels, with its white edge -->
    <path
      :d="`M40 ${deck}H124L133 60H144V64H131L122 ${deck + 4}H40Z`"
      fill="#20272a"
    />
    <path
      :d="`M44 ${deck + 1}H124L133 61H143`"
      fill="none"
      stroke="#eef0ea"
      stroke-width="1.7"
    />
    <!-- Side tanks -->
    <g v-if="spec.tank">
      <rect
        :x="spec.tank[0]"
        :y="spec.tank[2]"
        :width="spec.tank[1] - spec.tank[0]"
        :height="deck + 4 - spec.tank[2]"
        fill="#2c3438"
      />
      <path
        :d="`M${spec.tank[0] + 3} ${spec.tank[2] + 3}H${spec.tank[1] - 3}`"
        stroke="#69747a"
        stroke-width="1"
        stroke-dasharray="1.5 2.5"
      />
      <rect
        :x="(spec.tank[0] + spec.tank[1]) / 2 - 8"
        :y="spec.tank[2] + 6"
        width="16"
        height="5"
        fill="#8a2f28"
        :stroke="brass"
        stroke-width="1"
      />
    </g>
    <!-- Cab, with its rounded roof and brass number plate -->
    <path
      :d="`M${spec.tank ? 14 : 8} 61V22H40V${deck}L44 ${deck}V61Z`"
      :fill="spec.paint"
    />
    <path
      :d="`M${spec.tank ? 8 : 3} 23Q24 14 45 21`"
      fill="none"
      stroke-width="3.6"
    />
    <path d="M18 27H27V38H18ZM29 27H38V38H29Z" fill="#ffdb8b" />
    <path
      v-if="!spec.tank"
      :d="`M8 60H42V${deck + 1}H45`"
      fill="none"
      stroke="#eef0ea"
      stroke-width="1.7"
    />
    <rect
      v-if="!spec.tank"
      x="18"
      y="43"
      width="19"
      height="6"
      fill="#8a2f28"
      :stroke="brass"
      stroke-width="1.1"
    />
    <!-- The coal bunker of a tank engine -->
    <path v-else d="M2 61V34H8L14 40V61Z" :fill="spec.paint" />
    <!-- Smoke plates, with a hand rail -->
    <g v-if="spec.deflectors">
      <path
        :d="`M112 ${deck + 1}V${boiler.top + 2}Q113 ${boiler.top - 2} 118 ${
          boiler.top - 2
        }H132Q137 ${boiler.top - 2} 137 ${boiler.top + 4}V59H132L125 ${deck + 1}Z`"
        fill="#343d41"
        stroke="#98a3a6"
      />
    </g>
    <!-- Headlamp, buffer beam and coupler -->
    <path :d="`M129 ${boiler.top}H135V${boiler.top - 3}H129Z`" fill="#2b3235" />
    <path
      :d="`M129 ${boiler.top - 11}H136V${boiler.top - 3}H129Z`"
      fill="#2b3235"
    />
    <path
      :d="`M136 ${boiler.top - 11.5}Q141.5 ${boiler.top - 7} 136 ${boiler.top - 2.5}Z`"
      fill="#fff0b8"
    />
    <path d="M141 60H147V69H141Z" fill="#20272a" />
    <path d="M147 63H152V68H147Z" fill="#59646a" />
  </g>
</template>
