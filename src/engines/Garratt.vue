<script setup lang="ts">
import { computed } from 'vue'
import type { Garratt } from './locomotives'

// Our own drawings of South African Garratts. Two engines, each with its own wheels
// and cylinders, stand well apart. The boiler and the cab hang between them on a
// frame of their own. The water tank rides on the front engine, and the coal
// bunker on the back one. Locomotive.vue draws the wheels and rods. Faces right,
// with the rail at 80.
const props = defineProps<{ spec: Garratt }>()
const ink = '#0f1416'
const round = computed(() => props.spec.tank === 'round')
// The first Garratt carried its cylinders at the inner ends of its two engines.
const cylinders = computed(() =>
  props.spec.inner
    ? 'M56 63H66V71H56ZM82 63H92V71H82Z'
    : 'M7 63H17V71H7ZM131 63H141V71H131Z',
)
</script>

<template>
  <g :stroke="ink" stroke-width="1.5">
    <!-- The frames of the two engines, with a gap between them -->
    <path d="M1 62H67V68H1ZM81 62H147V68H81Z" fill="#20272a" />
    <!-- Cylinders, at the outer ends on all but one -->
    <path :d="cylinders" fill="#3a4347" />
    <path d="M147 65H151.5L155.5 78H148Z" fill="#23292b" stroke-width="1.1" />
    <path
      d="M149 68H151.5M149 71.5H152.5M149 75H153.5"
      stroke="#8d9698"
      stroke-width="1"
    />
    <!-- Ash pan and firebox, low between the engines -->
    <path d="M50 54H84L80 71H61Z" fill="#2b3235" />
    <!-- The boiler, with its smokebox to the front -->
    <path d="M98 29V23H107V29Z" fill="#23292b" />
    <path d="M69 29V26Q69 22 73 22H83Q87 22 87 26V29Z" :fill="spec.paint" />
    <rect x="50" y="28" width="52" height="27" rx="2.5" :fill="spec.paint" />
    <path d="M94 27H109Q114 41 109 56H94Z" fill="#1a2023" stroke="#475154" />
    <path d="M55 33H91" stroke="#fff" stroke-opacity=".25" stroke-width="2.4" />
    <path d="M64 28V55M79 28V55" stroke="#69747a" stroke-width="1.1" />
    <path
      d="M58 50H82Q87 50 89 42L91 29"
      fill="none"
      stroke="#b8743c"
      stroke-width="1.5"
    />
    <!-- The frame that carries them, slung from one engine to the other -->
    <path d="M28 55H120V60H28Z" fill="#30383b" />
    <path d="M32 56.4H116" stroke="#98a3a6" stroke-width="1.1" />
    <path
      d="M37 60H47V64H37ZM101 60H111V64H101Z"
      fill="#59646a"
      stroke-width="1.1"
    />
    <!-- Cab -->
    <path d="M35 56V25H52V56Z" :fill="spec.paint" />
    <path d="M33 25.5Q43 18 54 25.5Z" fill="#23292b" />
    <path d="M39 29H48V39H39Z" fill="#ffdb8b" />
    <path
      d="M39.5 45H47.5V50H39.5Z"
      fill="#8a2f28"
      stroke="#d9a93f"
      stroke-width="1"
    />
    <!-- Coal bunker behind -->
    <path d="M4 31Q8 23 14 26Q20 20 25 25Q30 23 32 31Z" fill="#15191b" />
    <path
      :d="round ? 'M1 62V38Q1 30 8 30H33V62Z' : 'M1 62V34H6V29H33V62Z'"
      :fill="spec.paint"
    />
    <path
      d="M5 41H33M5 41V57"
      fill="none"
      stroke="#69747a"
      stroke-width="1"
      stroke-dasharray="1.5 2.5"
    />
    <!-- Water tank in front -->
    <path
      :d="
        round ? 'M115 62V31H134Q147 32 148 46V62Z' : 'M115 62V34H145L148 37V62Z'
      "
      :fill="spec.paint"
    />
    <path
      :d="round ? 'M119 35H133Q141 35.5 143.5 42' : 'M119 38H144'"
      fill="none"
      stroke="#fff"
      stroke-opacity=".25"
      stroke-width="2.2"
    />
    <path
      d="M119 45H144M119 45V58"
      fill="none"
      stroke="#69747a"
      stroke-width="1"
      stroke-dasharray="1.5 2.5"
    />
    <path d="M121 30H129V34H121Z" fill="#23292b" stroke-width="1.1" />
    <!-- Headlamp and buffer beam -->
    <path
      :d="round ? 'M138 32V25H145V32Z' : 'M138 34V26H145V34Z'"
      fill="#2b3235"
    />
    <path
      :d="round ? 'M145 24Q150.5 28.5 145 33Z' : 'M145 25Q150.5 30 145 35Z'"
      fill="#fff0b8"
    />
    <path d="M145 57H151V67H145ZM-1 58H3V67H-1Z" fill="#b8342a" />
    <!-- Red and yellow lining on tank and bunker -->
    <g v-if="spec.lining" fill="none" stroke-width="1.6">
      <path d="M4 37H30V59H4ZM118 38H144V59H118Z" stroke="#c2352a" />
      <path d="M6.5 39.5H27.5V56.5H6.5ZM120.5 40.5H141.5V56.5H120.5Z" stroke="#e2b43e" />
    </g>
  </g>
</template>
