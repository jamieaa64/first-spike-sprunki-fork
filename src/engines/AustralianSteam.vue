<script setup lang="ts">
import { computed } from 'vue'

// Our own drawings of the four Australian steam engines that wore a casing.
// Locomotive.vue draws their wheels and rods, between the body behind and what
// hangs in front of the wheels. Faces right, with the rail at 80. There is no
// tender, and no lettering or badges.
const props = defineProps<{
  id: string
  paint: string
  layer: 'body' | 'front'
  wheels?: number[]
  radius?: number
}>()
const ink = '#0f1416'
const gold = '#e2b43e'
const hub = computed(() => 80 - (props.radius ?? 13))
</script>

<template>
  <g :stroke="ink" stroke-width="1.6">
    <template v-if="layer === 'body'">
      <!-- Victorian S: one smooth casing with a rounded nose -->
      <g v-if="id === 'vr-s'">
        <path
          d="M5 61V23Q8 18 18 18H36V14H128Q150 17 152 40V58L146 66H134L126 56H36V61Z"
          :fill="paint"
        />
        <path d="M36 18H126" fill="none" stroke="#6f8fd0" stroke-width="2" />
        <path d="M9 24H18V37H9ZM22 24H32V37H22Z" fill="#ffdb8b" />
        <path d="M112 14V11H124V14" :fill="ink" />
        <circle cx="146" cy="30" r="3" fill="#fff0b8" />
      </g>
      <!-- SAR 520: a long chisel of a nose over the front truck -->
      <g v-else-if="id === 'sar-520'">
        <path
          d="M5 61V23Q8 18 18 18H36L42 15H112L153 52V58H36V61Z"
          :fill="paint"
        />
        <path d="M9 24H18V37H9ZM22 24H32V37H22Z" fill="#ffdb8b" />
        <path
          d="M38 24H119M38 31H127"
          fill="none"
          stroke="#8e989b"
          stroke-width="1.2"
        />
        <path d="M98 15V11H112V15" :fill="ink" />
        <circle cx="134" cy="38" r="2.8" fill="#fff0b8" />
      </g>
      <!-- NSW C38: a skyline casing over the boiler and a cone on the front -->
      <g v-else-if="id === 'nsw-c38'">
        <path d="M5 61V23Q8 18 18 18H36V61Z" :fill="paint" />
        <path d="M3 19Q20 12 38 18" fill="none" stroke-width="3" />
        <path d="M9 25H18V38H9ZM22 25H32V38H22Z" fill="#ffdb8b" />
        <rect x="36" y="24" width="88" height="28" rx="2" :fill="paint" />
        <path d="M48 24L54 17H118L126 24Z" :fill="paint" />
        <path d="M122 24Q136 26 150 38Q136 50 122 52Z" :fill="paint" />
        <path
          d="M39 45H123M123 24V52"
          fill="none"
          :stroke="gold"
          stroke-width="1.8"
        />
        <path d="M108 17V13H118V17" :fill="ink" />
        <circle cx="149" cy="38" r="3.4" fill="#fff0b8" />
        <path
          d="M36 52H128Q136 54 140 60H150V64H136Q130 57 122 56H36Z"
          fill="#20272a"
        />
        <path d="M144 58H150V66H144Z" fill="#b8342a" />
      </g>
      <!-- SAR 500: a great boiler under smooth casing -->
      <g v-else>
        <path d="M112 62H132V72H112Z" fill="#30383b" />
        <path d="M144 62H150L155.5 78H146Z" fill="#23292b" />
        <path d="M5 61V21Q8 16 18 16H36V61Z" :fill="paint" />
        <path d="M9 23H18V36H9ZM22 23H32V36H22Z" fill="#ffdb8b" />
        <rect x="36" y="19" width="88" height="36" rx="4" :fill="paint" />
        <path d="M40 19L46 12H116L126 19Z" :fill="paint" />
        <path
          d="M122 19H134Q141 37 134 56H122Z"
          fill="#1a2023"
          stroke="#475154"
        />
        <path d="M106 12V8H120V12" :fill="ink" />
        <path
          d="M38 27H121M38 45H121"
          fill="none"
          :stroke="gold"
          stroke-width="1.5"
        />
        <circle cx="139" cy="23" r="3.4" fill="#fff0b8" />
        <path d="M142 56H149V66H142Z" fill="#b8342a" />
      </g>
    </template>
    <template v-else>
      <g v-if="id === 'vr-s'">
        <path
          d="M36 46H124Q134 47 146 58V66L134 56H36Z"
          :fill="paint"
          stroke="none"
        />
        <path
          d="M6 46H118Q136 47 151 56M6 52H118Q132 53 143 61"
          fill="none"
          :stroke="gold"
          stroke-width="2.2"
        />
      </g>
      <g v-else-if="id === 'sar-520'">
        <circle
          v-for="x in wheels"
          :key="x"
          :cx="x"
          :cy="hub"
          :r="radius"
          fill="none"
          stroke="#eceade"
          stroke-width="1.8"
        />
        <!-- The wide apron below the nose -->
        <path d="M126 55H153L149 74H134Z" :fill="paint" />
        <path
          d="M6 55H153M129 62H151M132 68H150"
          fill="none"
          stroke="#eceade"
          stroke-width="1.6"
        />
      </g>
      <g v-else-if="id === 'sar-500'">
        <path d="M5 51H134L142 57V64H134L128 62H5Z" :fill="paint" />
        <path d="M7 59H136" fill="none" :stroke="gold" stroke-width="1.8" />
      </g>
    </template>
  </g>
</template>
