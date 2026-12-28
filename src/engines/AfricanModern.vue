<script setup lang="ts">
import { computed } from 'vue'

// Our own drawings of South Africa's electric and diesel engines and the Gautrain,
// in the colors they wore. Faces right, with the rail at 80. No lettering or badges.
const props = defineProps<{ id: string; paint: string }>()
const ink = '#182226'
const glass = '#213a47'
const yellow = '#ecb92f'
// Two trucks, with three axles each on the heaviest engines.
const axles = computed(() =>
  ['sar-34', 'sar-9e'].includes(props.id) ? [6, 22, 38] : [9, 35],
)
</script>

<template>
  <g stroke-linejoin="round">
    <!-- Running gear -->
    <g v-for="x in [8, 98]" :key="x" :transform="`translate(${x} 0)`">
      <path d="M0 63H44L41 72H3Z" fill="#36464c" />
      <g v-for="axle in axles" :key="axle">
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
      <path d="M3 67H41" stroke="#7c8177" stroke-width="3" />
    </g>
    <rect x="58" y="64" width="34" height="11" fill="#425154" />

    <!-- Collectors on the roof -->
    <path
      v-if="id === 'sar-1e' || id === 'sar-6e1'"
      d="M38 19L48 10L38 1L28 10ZM30 0H46M112 19L122 10L112 1L102 10ZM104 0H120"
      fill="none"
      stroke="#222c30"
      stroke-width="1.9"
    />
    <path
      v-else-if="id === 'sar-19e' || id === 'gautrain'"
      d="M24 20L34 11L24 3M17 2H32"
      fill="none"
      stroke="#222c30"
      stroke-width="2"
    />

    <!-- 1E: a plain green box with flat ends and a lamp on the roof -->
    <g v-if="id === 'sar-1e'" :stroke="ink" stroke-width="1.6">
      <path d="M139 63H150V68L155 78H141ZM11 63H0V68L-3 78H9Z" fill="#23292b" />
      <path
        d="M143 71H151M143 74.5H153M-1 71H7M-2 74.5H7"
        stroke="#8d9698"
        stroke-width="1"
      />
      <path d="M8 62V24H142V62Z" :fill="paint" />
      <path d="M4 24.5Q9 18.5 18 18.5H132Q141 18.5 146 24.5Z" fill="#4b5457" />
      <path
        d="M22 25V61M128 25V61M57 25V61M93 25V61"
        stroke="#2c5036"
        stroke-width="1.2"
      />
      <path d="M8 43H142" stroke="#2c5036" stroke-width="1.2" />
      <path
        d="M130 28H139V39H130ZM11 28H20V39H11ZM34 28H45V38H34ZM69 28H80V38H69ZM104 28H115V38H104Z"
        :fill="glass"
      />
      <path
        d="M33 48H46M33 51H46M33 54H46M68 48H81M68 51H81M68 54H81M103 48H116M103 51H116M103 54H116"
        stroke="#254530"
        stroke-width="1.5"
      />
      <path d="M137 58H150V66H137ZM13 58H0V66H13Z" fill="#c8462f" />
      <path d="M134 18V11H141V18Z" fill="#4b5457" />
      <path d="M141 10Q146.5 14.5 141 19Z" fill="#fff0b8" />
      <path d="M150 62H154M0 62H-3" stroke="#59646a" stroke-width="3.5" />
    </g>

    <!-- 6E1: red-brown, with yellow whiskers at both ends -->
    <g v-else-if="id === 'sar-6e1'" :stroke="ink" stroke-width="1.6">
      <path
        d="M132 60H147L149 76H136ZM18 60H3L1 76H14Z"
        fill="#c23a2c"
        stroke-width="1.3"
      />
      <path d="M4 62L3 40L9 21H141L147 40L146 62Z" :fill="paint" />
      <path d="M8 22Q10 17.5 17 17.5H133Q140 17.5 142 22Z" fill="#4b4442" />
      <path d="M130 25H139L143.5 37H130ZM20 25H11L6.5 37H20Z" :fill="glass" />
      <!-- The whiskers run back from the nose to the cab door. -->
      <path
        d="M146.5 45L139 41H124M146.5 50L139 46H124M146.3 55L139 51H124M3.5 45L11 41H26M3.5 50L11 46H26M3.7 55L11 51H26"
        fill="none"
        :stroke="yellow"
        stroke-width="2.4"
      />
      <path
        d="M117 25H124V58H117ZM33 25H26V58H33Z"
        fill="none"
        stroke-width="1.2"
      />
      <path
        d="M118.5 27H122.5V36H118.5ZM27.5 27H31.5V36H27.5ZM40 27H49V33H40ZM54 27H63V33H54Z"
        :fill="glass"
        stroke-width="1"
      />
      <path d="M76 26H110V38H76Z" fill="#5b2b24" stroke-width="1.1" />
      <path
        d="M78 29H108M78 32H108M78 35H108"
        stroke="#8f5044"
        stroke-width="1.2"
      />
      <path
        d="M58 45H92M62 48.5H88M66 52H84"
        :stroke="yellow"
        stroke-width="1.8"
      />
      <path d="M133 17.5V12H140V17.5Z" fill="#4b4442" stroke-width="1.2" />
      <path
        d="M140 11.5Q144.5 15 140 18.5Z"
        fill="#fff0b8"
        stroke-width="1.2"
      />
      <path d="M-1 65H4M146 65H152" stroke="#59646a" stroke-width="4" />
    </g>

    <!-- 34: a diesel with its cab at the front and one long hood -->
    <g v-else-if="id === 'sar-34'" :stroke="ink" stroke-width="1.6">
      <path d="M0 58H150V64H0Z" fill="#33393b" />
      <path
        d="M137 62H150L152 76H140ZM13 62H0L-2 76H10Z"
        fill="#c23a2c"
        stroke-width="1.3"
      />
      <path d="M5 58V28Q5 23 10 23H112V58Z" :fill="paint" />
      <path d="M8 23.5Q10 19 16 19H112V24Z" fill="#4b4442" />
      <path d="M110 58V17H133L139 31V58Z" :fill="paint" />
      <path
        d="M107 17.5Q110 12.5 116 12.5H128Q133 12.5 136 17.5Z"
        fill="#4b4442"
      />
      <path d="M137 58V33H141Q146 33 146 38V58Z" :fill="paint" />
      <path d="M115 21H124V33H115ZM127 21H132L136 31H127Z" :fill="glass" />
      <!-- A yellow band along the hood, which ends in a V on the nose -->
      <path d="M6 45H110V50H6Z" :fill="yellow" stroke="none" />
      <path
        d="M111 47.5H132L145.5 53"
        fill="none"
        :stroke="yellow"
        stroke-width="4.6"
      />
      <path
        d="M13 27H32V41H13ZM84 27H102V41H84Z"
        fill="#5b2b24"
        stroke-width="1.1"
      />
      <path
        d="M15 30H30M15 34H30M15 38H30M86 30H100M86 34H100M86 38H100"
        stroke="#8f5044"
        stroke-width="1.2"
      />
      <path
        d="M42 25V44M53 25V44M64 25V44M75 25V44"
        stroke="#5b2b24"
        stroke-width="1.3"
      />
      <path d="M56 19V15H66V19Z" fill="#33393b" stroke-width="1.2" />
      <path
        d="M3 58V46M148 58V44H146M108 58V40"
        fill="none"
        :stroke="yellow"
        stroke-width="1.8"
      />
      <circle cx="144.5" cy="38" r="2.4" fill="#fff0b8" stroke-width="1.2" />
      <path d="M58 65H92V75H62Z" fill="#26302f" stroke-width="1.2" />
      <path d="M-3 66H0M150 66H154" stroke="#59646a" stroke-width="4" />
    </g>

    <!-- 9E: a long high body, and a low back that carries the collector -->
    <g v-else-if="id === 'sar-9e'" :stroke="ink" stroke-width="1.6">
      <path
        d="M134 60H149L151 76H138ZM15 60H1L-1 76H11Z"
        fill="#c23a2c"
        stroke-width="1.3"
      />
      <!-- The collector and its insulators, on the low part -->
      <path
        d="M14 33V26M26 33V26M44 33V24M52 33V24"
        stroke="#8a5a3a"
        stroke-width="3.6"
      />
      <path d="M8 26H34M42 24H60" stroke="#222c30" stroke-width="2" />
      <path
        d="M20 25L33 15L20 5M11 4H31"
        fill="none"
        stroke="#222c30"
        stroke-width="1.9"
      />
      <path d="M2 62V34H60V62Z" :fill="paint" />
      <path d="M58 62V20H138L146 38V62Z" :fill="paint" />
      <path d="M56 20.5Q58 16 64 16H131Q137 16 140 20.5Z" fill="#4b4442" />
      <path d="M128 24H136.5L141.5 36H128Z" :fill="glass" />
      <path
        d="M145.8 44L138 40H122M145.8 49L138 45H122M145.8 54L138 50H122"
        fill="none"
        :stroke="yellow"
        stroke-width="2.4"
      />
      <path d="M114 24H121V58H114Z" fill="none" stroke-width="1.2" />
      <path d="M115.5 26H119.5V35H115.5Z" :fill="glass" stroke-width="1" />
      <path
        d="M66 26H84V44H66ZM90 26H108V44H90ZM8 40H22V54H8Z"
        fill="#5b2b24"
        stroke-width="1.1"
      />
      <path
        d="M68 29H82M68 33H82M68 37H82M68 41H82M92 29H106M92 33H106M92 37H106M92 41H106M10 43H20M10 47H20M10 51H20"
        stroke="#8f5044"
        stroke-width="1.2"
      />
      <path
        d="M30 43H54M33 46.5H51M36 50H48"
        :stroke="yellow"
        stroke-width="1.7"
      />
      <path d="M130 16V11H137V16Z" fill="#4b4442" stroke-width="1.2" />
      <path
        d="M137 10.5Q141.5 13.5 137 17Z"
        fill="#fff0b8"
        stroke-width="1.2"
      />
      <path d="M-3 65H2M146 65H153" stroke="#59646a" stroke-width="4" />
    </g>

    <!-- 19E: bright red over green and yellow, with one cab -->
    <g v-else-if="id === 'sar-19e'" :stroke="ink" stroke-width="1.6">
      <path
        d="M134 60H149L150 76H139ZM12 60H1V75H9Z"
        :fill="yellow"
        stroke-width="1.3"
      />
      <path d="M141 62L145 76M146 61L149 71" stroke-width="2.6" />
      <path d="M2 62V24H112L116 19H137L146 39V62Z" :fill="paint" />
      <path
        d="M2 24.5V21H110L114 15.5H134Q138 15.5 139.5 20H116L112 24.5Z"
        fill="#4b5457"
      />
      <path d="M2.8 51H145.2V62H2.8Z" :fill="yellow" stroke="none" />
      <path d="M2.8 49.5H145.2" stroke="#3f7a45" stroke-width="3.4" />
      <path d="M2 62V24M146 62V39" fill="none" />
      <path d="M126 22.5H136L141.5 35H126Z" :fill="glass" />
      <path d="M114 23H121V60H114Z" fill="none" stroke-width="1.2" />
      <path d="M115.5 25H119.5V34H115.5Z" :fill="glass" stroke-width="1" />
      <path
        d="M10 28H28V42H10ZM78 28H104V42H78Z"
        fill="#8f1f22"
        stroke-width="1.1"
      />
      <path
        d="M12 31H26M12 35H26M12 39H26M80 31H102M80 35H102M80 39H102"
        stroke="#d8696a"
        stroke-width="1.2"
      />
      <path d="M44 25V48M62 25V48" stroke="#8f1f22" stroke-width="1.2" />
      <circle cx="142.5" cy="46" r="2.4" fill="#fff0b8" stroke-width="1.2" />
      <path d="M-3 65H2M146 65H153" stroke="#59646a" stroke-width="4" />
    </g>

    <!-- Gautrain: pale gold, with a black windscreen sloping to a blunt nose -->
    <g v-else :stroke="ink" stroke-width="1.6">
      <path
        d="M2 66V26Q2 19 10 19H92Q106 19 117 28L139 45Q149 51 149 59Q149 68 141 70H122L116 66Z"
        :fill="paint"
      />
      <path d="M2 56H100Q108 57 114 62H2Z" fill="#26418f" stroke="none" />
      <!-- The band of dark windows -->
      <path d="M2 28H88V43H2Z" :fill="glass" stroke="none" />
      <path
        d="M20 28V43M39 28V43M78 28V43"
        stroke="#0f1c23"
        stroke-width="1.4"
      />
      <path d="M6 31H16V40H6ZM24 31H35V40H24Z" fill="#ffe49e" stroke="none" />
      <!-- Gold doors -->
      <path
        d="M44 24H54V60H44ZM54 24H64V60H54Z"
        fill="#b58a2b"
        stroke-width="1.2"
      />
      <path
        d="M46.5 29H51.5V43H46.5ZM56.5 29H61.5V43H56.5Z"
        :fill="glass"
        stroke-width="1"
      />
      <path
        d="M92 21.5Q106 21 117 30L136 45Q120 45 108 42Q98 38 92 21.5Z"
        fill="#17242b"
        stroke-width="1.2"
      />
      <path
        d="M88 20Q92 40 106 45Q98 45 92 43Q86 36 84 20Z"
        fill="#b58a2b"
        stroke="none"
      />
      <!-- The gold sweep behind the lamps -->
      <path
        d="M90 58Q100 47 117 49Q126 50 131 55Q118 52 107 55Q99 57 96 60Z"
        fill="#b58a2b"
        stroke="none"
      />
      <path d="M131 48L141 49.5L147 56L136 54Z" :fill="ink" stroke-width="1" />
      <circle cx="140.5" cy="52.3" r="1.9" fill="#fff0b8" stroke="none" />
      <path d="M121 62H148.5" stroke="#8d8468" stroke-width="1.4" />
    </g>
    <path
      v-if="id !== 'sar-34'"
      d="M3 64.5H146"
      stroke="#13272f"
      stroke-width="2.6"
    />
  </g>
</template>
