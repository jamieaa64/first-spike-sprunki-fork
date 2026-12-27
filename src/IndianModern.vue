<script setup lang="ts">
// Our own drawings of India's EA/1 and WAG-12 electric engines and the Vande
// Bharat. Faces right, with the rail at 80. No lettering or badges.
defineProps<{ id: string; paint: string }>()
const ink = '#182226'
const glass = '#213a47'
const white = '#eef0ee'
// An EA/1 has a truck of two small wheels in front, then two driven axles
// together, and a third beside one small wheel at the back.
const big = [39, 66, 91]
const small = [13, 119, 137]
// A WAG-12 is two short engines, each on two four-wheel trucks.
const halves = [-1, 76]
const collector = 'M0 17L9 9L0 2M-7 1H9'
</script>

<template>
  <g stroke-linejoin="round">
    <g v-if="id === 'in-ea1'" :stroke="ink">
      <path d="M3 61H149V66H3Z" fill="#2c393e" />
      <path d="M108 66H148L144 72H112Z" fill="#36464c" />
      <circle
        v-for="x in small"
        :key="x"
        :cx="x"
        cy="73"
        r="7"
        fill="#1b292f"
        stroke="#998d7b"
        stroke-width="1.4"
      />
      <g v-for="x in big" :key="x">
        <circle
          :cx="x"
          cy="68"
          r="12"
          fill="#1b292f"
          stroke="#c2432f"
          stroke-width="1.8"
        />
        <path
          :d="`M${x - 9} 68H${x + 9}M${x} 59V77M${x - 6} 62L${x + 6} 74M${x + 6} 62L${x - 6} 74`"
          stroke="#998d7b"
          stroke-width="1.1"
        />
        <circle :cx="x" cy="68" r="3" fill="#d69c43" />
      </g>
      <!-- A tall box cab with a shallow roof -->
      <g stroke-width="1.6">
        <path d="M9 61V21H143V61Z" :fill="paint" />
        <path d="M6 22Q14 15 30 15H122Q138 15 146 22Z" fill="#46545a" />
        <path d="M13 26H24V38H13ZM128 26H139V38H128Z" :fill="glass" />
        <path d="M31 27H43V38H31ZM55 27H67V38H55ZM85 27H97V38H85ZM109 27H121V38H109Z" :fill="glass" />
      </g>
      <path
        d="M50 43V55M58 43V55M94 43V55M102 43V55"
        stroke="#3c2116"
        stroke-width="2"
      />
      <path d="M11 58H141M75 24V58" stroke="#e2c48a" stroke-width="1.2" />
      <path
        d="M36 15L46 8L36 1L26 8ZM28 0H44M116 15L126 8L116 1L106 8ZM108 0H124"
        fill="none"
        stroke="#222c30"
        stroke-width="1.8"
      />
      <circle cx="139" cy="47" r="2.6" fill="#fff0b8" />
      <path d="M143 56H149M9 56H3" stroke="#565f62" stroke-width="3" />
      <path d="M149.5 52V61M2.5 52V61" stroke="#b9c0c2" stroke-width="2.6" />
    </g>

    <g v-else-if="id === 'in-wag12'">
      <g v-for="(x, i) in halves" :key="x" :transform="`translate(${x} 0)`">
        <g v-for="truck in [2, 43]" :key="truck">
          <path
            :d="`M${truck} 64H${truck + 30}L${truck + 28} 72H${truck + 2}Z`"
            fill="#36464c"
          />
          <g v-for="axle in [8, 22]" :key="axle">
            <circle
              :cx="truck + axle"
              cy="73"
              r="6.8"
              fill="#1b292f"
              stroke="#998d7b"
              stroke-width="1.3"
            />
            <circle :cx="truck + axle" cy="73" r="2.6" fill="#b9ad92" />
          </g>
        </g>
        <!-- The back half is the front one turned round. -->
        <g :transform="i ? '' : 'translate(75 0) scale(-1 1)'">
          <path
            d="M1 64V22H63Q69 22 71 29L75 47V64Z"
            :fill="paint"
            :stroke="ink"
            stroke-width="1.6"
          />
          <path d="M1 45H74L75 56H1Z" :fill="white" />
          <path d="M62 26H67Q68 27 69 31L71 39H62Z" :fill="glass" />
          <path
            d="M8 28V40M13 28V40M18 28V40M23 28V40M36 28V40M41 28V40M46 28V40"
            stroke="#16365e"
            stroke-width="2"
          />
          <path
            :d="collector"
            transform="translate(32 4)"
            fill="none"
            stroke="#222c30"
            stroke-width="1.8"
          />
          <circle cx="71" cy="52" r="2.2" fill="#fff0b8" :stroke="ink" />
          <path d="M1 64H75" :stroke="ink" stroke-width="2.5" />
        </g>
      </g>
      <path d="M74 27H77V60H74Z" fill="#252e33" />
    </g>

    <!-- Vande Bharat: a short, steep, rounded nose with a raked black window -->
    <g v-else>
      <g v-for="x in [9, 92]" :key="x" :transform="`translate(${x} 0)`">
        <g v-for="axle in [9, 33]" :key="axle">
          <circle
            :cx="axle"
            cy="73"
            r="7"
            fill="#1b292f"
            stroke="#998d7b"
            stroke-width="1.4"
          />
          <circle :cx="axle" cy="73" r="2.8" fill="#b9ad92" />
        </g>
      </g>
      <path
        d="M2 70V26Q2 19 10 19H104Q126 20 136 35L146 52Q153 60 150 70Z"
        :fill="paint"
        :stroke="ink"
        stroke-width="1.6"
      />
      <path d="M112 23Q128 25 135 36L143 50Q130 50 122 42Z" fill="#131b20" />
      <path d="M2 28H104L110 40H2Z" fill="#24365e" />
      <path
        d="M22 28V40M46 28V40M70 28V40M94 28V40"
        :stroke="paint"
        stroke-width="3"
      />
      <path
        d="M2 48H112Q132 50 148 62"
        fill="none"
        stroke="#2259a8"
        stroke-width="6"
      />
      <path d="M2 62H150" stroke="#8d9698" stroke-width="3" />
      <path
        :d="collector"
        transform="translate(34 1)"
        fill="none"
        stroke="#222c30"
        stroke-width="2"
      />
      <path d="M138 55L146 58" stroke="#fff3ac" stroke-width="2.6" />
    </g>
  </g>
</template>
