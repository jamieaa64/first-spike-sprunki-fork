<script setup lang="ts">
import { computed } from 'vue'

// Our own drawings of Australia's diesel and electric engines and its two fast
// trains, in colors they wore. Faces right, with the rail at 80. No lettering or
// badges.
const props = defineProps<{ id: string; paint: string }>()
const ink = '#182226'
const glass = '#213a47'
const silver = '#c9cdcb'
const yellow = '#f0c22e'
const six = computed(() =>
  ['cr-gm', 'cr-cl', 'nsw-46', 'nr', 'pilbara-sd70'].includes(props.id),
)
// Two trucks, except the coal engine of Queensland, which has three.
const trucks = computed(() => (props.id === 'qr-3100' ? [3, 55, 107] : [8, 98]))
const axles = computed(() =>
  six.value ? [7, 22, 37] : props.id === 'qr-3100' ? [9, 31] : [10, 34],
)
</script>

<template>
  <g stroke-linejoin="round">
    <!-- Running gear -->
    <g v-for="x in trucks" :key="x" :transform="`translate(${x} 0)`">
      <path
        :d="id === 'qr-3100' ? 'M0 63H40L37 72H3Z' : 'M0 63H44L41 72H3Z'"
        fill="#36464c"
      />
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
    </g>
    <rect
      v-if="id !== 'qr-3100'"
      x="58"
      y="64"
      width="34"
      height="10"
      fill="#425154"
    />

    <!-- Collectors on the roof -->
    <path
      v-if="id === 'nsw-46'"
      d="M38 18L48 9L38 1L28 9ZM30 0H46M112 18L122 9L112 1L102 9ZM104 0H120"
      fill="none"
      stroke="#222c30"
      stroke-width="1.9"
    />
    <path
      v-else-if="id === 'qr-3100' || id === 'ett'"
      d="M26 19L38 10L26 2M19 1H34"
      fill="none"
      stroke="#222c30"
      stroke-width="2"
    />

    <!-- GM: the rounded bulldog nose, maroon over silver -->
    <g v-if="id === 'cr-gm'" :stroke="ink" stroke-width="1.6">
      <path
        d="M4 63V25Q5 19 14 19H112Q126 19 131 35Q148 36 149 52V63Z"
        :fill="paint"
      />
      <path d="M4 45H149V55H4Z" :fill="silver" stroke="none" />
      <path d="M108 24H122L128 34H108Z" :fill="glass" />
      <circle
        v-for="x in [28, 48, 68, 88]"
        :key="x"
        :cx="x"
        cy="33"
        r="4.5"
        :fill="glass"
        :stroke="silver"
      />
      <path d="M10 23H104" fill="none" :stroke="silver" stroke-width="2" />
      <circle cx="141" cy="41" r="2.8" fill="#fff0b8" />
      <path d="M4 63H149" stroke-width="3" />
    </g>

    <!-- CL: the same nose, with the roof edge cut at a slant -->
    <g v-else-if="id === 'cr-cl'" :stroke="ink" stroke-width="1.6">
      <path
        d="M3 63V29L13 17H112Q126 19 131 35Q148 36 149 52V63Z"
        :fill="paint"
      />
      <path d="M3 29L13 17H108L114 29Z" :fill="silver" />
      <path d="M3 48H149V55H3Z" :fill="silver" stroke="none" />
      <path d="M116 25H123L128 35H116Z" :fill="glass" />
      <path
        d="M20 33H34V44H20ZM40 33H54V44H40ZM60 33H74V44H60ZM80 33H94V44H80Z"
        fill="#4d1f27"
      />
      <path
        d="M22 36H32M22 40H32M42 36H52M42 40H52M62 36H72M62 40H72M82 36H92M82 40H92"
        :stroke="silver"
        stroke-width="1"
      />
      <circle
        v-for="x in [103]"
        :key="x"
        :cx="x"
        cy="39"
        r="4.5"
        :fill="glass"
        :stroke="silver"
      />
      <path d="M36 17V13H86V17" fill="#4b4442" />
      <circle cx="141" cy="42" r="2.8" fill="#fff0b8" />
      <path d="M3 63H149" stroke-width="3" />
    </g>

    <!-- 46: a red box with raked ends, portholes and crimson bands -->
    <g v-else-if="id === 'nsw-46'" :stroke="ink" stroke-width="1.6">
      <path d="M3 63V42L9 19H141L147 42V63Z" :fill="paint" />
      <path d="M4 46H147V51H4ZM3 56H147V59H3Z" fill="#7a1f33" stroke="none" />
      <path d="M11 24H23V37H7ZM127 24H139L143 37H127Z" :fill="glass" />
      <circle
        v-for="x in [42, 62, 88, 108]"
        :key="x"
        :cx="x"
        cy="33"
        r="5.5"
        :fill="glass"
        stroke="#d8c4a0"
        stroke-width="2"
      />
      <path d="M28 22V60M122 22V60" fill="none" stroke-width="1.2" />
      <circle cx="75" cy="25" r="1" />
      <circle cx="143" cy="54" r="2.4" fill="#fff0b8" />
      <circle cx="7" cy="54" r="2.4" fill="#c2352a" />
    </g>

    <!-- XPT: a raked wedge of a nose with a wide screen -->
    <g v-else-if="id === 'xpt'" :stroke="ink" stroke-width="1.6">
      <path d="M2 66V20H100L124 34L150 57L146 66Z" :fill="paint" />
      <path d="M2 45H136L146 53H2Z" fill="#e8862c" stroke="none" />
      <path d="M2 34H112L128 41H2Z" fill="#24282c" stroke="none" />
      <path d="M101 23L122 35H106L96 23Z" :fill="glass" />
      <path d="M124 34L150 57L146 66H132Z" :fill="yellow" />
      <path
        d="M10 24H30V31H10ZM36 24H56V31H36ZM62 24H82V31H62Z"
        fill="#4b4442"
      />
      <path
        d="M10 27.5H30M36 27.5H56M62 27.5H82"
        :stroke="silver"
        stroke-width="1"
      />
      <circle cx="141" cy="56" r="2.4" fill="#fff3ac" />
    </g>

    <!-- The Tilt Train: a full yellow nose with a rounded brow -->
    <g v-else-if="id === 'ett'" :stroke="ink" stroke-width="1.6">
      <path d="M2 66V24Q2 19 9 19H108Q146 22 150 52V66Z" :fill="paint" />
      <path d="M2 30H106V43H2Z" fill="#27343b" stroke="none" />
      <path d="M2 49H116V53H2Z" :fill="yellow" stroke="none" />
      <path d="M2 55H116V59H2Z" fill="#7d2438" stroke="none" />
      <path d="M104 19Q146 22 150 52V66H126L116 46Z" :fill="yellow" />
      <path d="M116 24Q138 28 143 46L124 44Z" fill="#141c20" />
      <path
        d="M14 33H30V40H14ZM36 33H52V40H36ZM58 33H74V40H58ZM80 33H96V40H80Z"
        fill="#3c5662"
        stroke="none"
      />
      <circle cx="141" cy="57" r="2.4" fill="#fff3ac" />
    </g>

    <!-- 3100: a blunt box, orange at both ends and white between -->
    <g v-else-if="id === 'qr-3100'" :stroke="ink" stroke-width="1.6">
      <path d="M2 63V23L8 19H142L148 23V63Z" fill="#eceeea" />
      <path
        d="M2 63V23L8 19H32L24 63ZM148 63V23L142 19H118L126 63Z"
        :fill="paint"
      />
      <path d="M25 52H125L124 58H26Z" fill="#3d7a4c" stroke="none" />
      <path d="M8 25H20V37H8ZM130 25H142V37H130Z" :fill="glass" />
      <path
        d="M40 27H56V44H40ZM67 27H83V44H67ZM94 27H110V44H94Z"
        fill="#b9bfbc"
      />
      <path
        d="M42 31H54M42 35H54M42 39H54M69 31H81M69 35H81M69 39H81M96 31H108M96 35H108M96 39H108"
        stroke="#7c8385"
        stroke-width="1"
      />
      <path d="M2 63H148" stroke-width="3" />
    </g>

    <!-- NR: a wide cab and a long hood, blue with a yellow cab -->
    <g v-else-if="id === 'nr'" :stroke="ink" stroke-width="1.6">
      <path d="M0 57H150V63H0Z" fill="#33393b" />
      <path d="M3 57V27H112V57Z" :fill="paint" />
      <path d="M112 57V18H134L140 34H147V57Z" :fill="yellow" />
      <path d="M6 27V21H46V27" :fill="paint" />
      <path d="M117 22H124V33H117ZM128 22H133L137 33H128Z" :fill="glass" />
      <path d="M4 46H112V51H4Z" :fill="yellow" stroke="none" />
      <path
        d="M10 30H36V43H10ZM74 30H104V43H74Z"
        fill="#1b3560"
        stroke-width="1.1"
      />
      <path
        d="M46 28V44M55 28V44M64 28V44"
        stroke="#1b3560"
        stroke-width="1.3"
      />
      <path d="M2 57V44M148 57V44" fill="none" :stroke="silver" />
      <circle cx="143" cy="40" r="2.4" fill="#fff0b8" />
      <path d="M-3 66H0M150 66H154" stroke="#59646a" stroke-width="4" />
    </g>

    <!-- SD70ACe: all orange, with a flared radiator at the back -->
    <g v-else-if="id === 'pilbara-sd70'" :stroke="ink" stroke-width="1.6">
      <path d="M0 57H150V63H0Z" fill="#33393b" />
      <path d="M8 57V28H112V57Z" :fill="paint" />
      <path d="M4 28V15H44L48 28Z" :fill="paint" />
      <path d="M112 57V16H133L137 30V57Z" :fill="paint" />
      <path d="M137 57V36H146L148 40V57Z" :fill="paint" />
      <path d="M116 20H123V31H116ZM126 20H132L135 31H126Z" :fill="glass" />
      <path d="M8 18H40V25H8Z" fill="#4b4442" stroke-width="1.1" />
      <path
        d="M12 33H38V52H12ZM80 33H102V52H80Z"
        fill="#c4621f"
        stroke-width="1.1"
      />
      <path
        d="M46 30V55M56 30V55M66 30V55M74 30V55"
        stroke="#9c4a16"
        stroke-width="1.3"
      />
      <path d="M62 28V23H88V28" fill="#4b4442" />
      <path
        d="M4 57V44H108M149 57V42"
        fill="none"
        :stroke="silver"
        stroke-width="1.2"
      />
      <circle cx="143" cy="42" r="2.2" fill="#fff0b8" />
      <path d="M-3 66H0M150 66H154" stroke="#59646a" stroke-width="4" />
    </g>
  </g>
</template>
