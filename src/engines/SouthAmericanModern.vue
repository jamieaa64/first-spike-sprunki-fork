<script setup lang="ts">
import { computed } from 'vue'

// Our own drawings of South America's electric and diesel engines and its two
// fast trains. Faces right, with the rail at 80. No lettering or badges.
const props = defineProps<{ id: string; paint: string }>()
const ink = '#182226'
const glass = '#213a47'
const cream = '#eee4c4'
const gold = '#e9c04a'
// The big Paulista electrics have driving wheels in one rigid row under each half,
// with a small truck at each end.
const electrics = computed(
  () =>
    ({
      'paulista-v8': { big: [37, 52, 67, 83, 98, 113], small: [10, 23, 127, 140], r: 7.4 },
      russa: { big: [31, 43, 55, 67, 83, 95, 107, 119], small: [6, 18, 132, 144], r: 6.2 },
    })[props.id as 'russa'],
)
// The freight diesels have six-wheel trucks, as has the E-32.
const trucks = computed(() =>
  ['e32', 'u23c', 'br-sd40-2', 'ac44i'].includes(props.id)
    ? { at: [8, 98], axles: [7, 22, 37] }
    : { at: [14, 92], axles: [10, 34] },
)
</script>

<template>
  <g stroke-linejoin="round">
    <!-- Running gear -->
    <g v-if="electrics">
      <path d="M2 63H149V68H2Z" fill="#2c393e" />
      <circle
        v-for="x in electrics.small"
        :key="x"
        :cx="x"
        cy="74"
        r="6"
        fill="#1b292f"
        stroke="#998d7b"
        stroke-width="1.4"
      />
      <g v-for="x in electrics.big" :key="x">
        <circle
          :cx="x"
          :cy="80 - electrics.r"
          :r="electrics.r"
          fill="#1b292f"
          stroke="#c2432f"
          stroke-width="1.6"
        />
        <circle :cx="x" :cy="80 - electrics.r" r="2.4" fill="#b9ad92" />
      </g>
    </g>
    <template v-else>
      <g v-for="x in trucks.at" :key="x" :transform="`translate(${x} 0)`">
        <path d="M0 63H44L41 72H3Z" fill="#36464c" />
        <g v-for="axle in trucks.axles" :key="axle">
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
      <rect x="58" y="64" width="34" height="10" fill="#425154" />
    </template>

    <!-- Collectors on the roof -->
    <path
      v-if="electrics || id === 'e32'"
      d="M38 18L48 9L38 1L28 9ZM30 0H46M112 18L122 9L112 1L102 9ZM104 0H120"
      fill="none"
      stroke="#222c30"
      stroke-width="1.9"
    />
    <path
      v-else-if="id === 'aez' || id === 'bimode'"
      d="M28 19L40 10L28 2M21 1H36"
      fill="none"
      stroke="#222c30"
      stroke-width="2"
    />

    <!-- V8: a long box cab, rounded at both ends -->
    <g v-if="id === 'paulista-v8'" :stroke="ink" stroke-width="1.6">
      <path d="M6 63V34Q7 19 27 18H123Q143 19 144 34V63Z" :fill="paint" />
      <path d="M11 34Q13 24 25 23V34ZM139 34Q137 24 125 23V34Z" :fill="glass" />
      <path d="M36 25H46V36H36ZM104 25H114V36H104Z" :fill="glass" />
      <path
        d="M54 24H96M54 28H96M54 32H96M54 36H96"
        stroke="#10264a"
        stroke-width="1.6"
      />
      <path d="M6 48H144" :stroke="gold" stroke-width="3" />
      <circle cx="140" cy="42" r="2.6" fill="#fff0b8" />
      <circle cx="10" cy="42" r="2.6" fill="#fff0b8" />
      <path d="M2 63H148" stroke-width="3" />
    </g>

    <!-- Russa: longer still, with a rounded nose ahead of each cab -->
    <g v-else-if="id === 'russa'" :stroke="ink" stroke-width="1.6">
      <path
        d="M-1 63V46Q0 37 13 36L19 19Q20 17 26 17H124Q130 17 131 19L137 36Q150 37 151 46V63Z"
        :fill="paint"
      />
      <path d="M22 23H30V34H18ZM128 23H120V34H132Z" :fill="glass" />
      <circle
        v-for="x in [42, 58, 92, 108]"
        :key="x"
        :cx="x"
        cy="29"
        r="4.5"
        :fill="glass"
        :stroke="cream"
      />
      <path d="M68 22H82V36H68Z" fill="#132a4f" />
      <path
        d="M-1 47H30L40 41H110L120 47H151M-1 54H151"
        fill="none"
        :stroke="cream"
        stroke-width="2"
      />
      <circle cx="145" cy="42" r="2.6" fill="#fff0b8" />
      <circle cx="5" cy="42" r="2.6" fill="#fff0b8" />
      <path d="M0 63H150" stroke-width="3" />
    </g>

    <!-- E-32: cab fronts that slant back above the lamps -->
    <g v-else-if="id === 'e32'" :stroke="ink" stroke-width="1.6">
      <path d="M4 63V44L14 19H136L146 44V63Z" :fill="paint" />
      <path d="M4 44L14 19H136L146 44Z" :fill="cream" />
      <path d="M11 37L17 25H28V37ZM139 37L133 25H122V37Z" :fill="glass" />
      <path d="M40 25H54V37H40ZM68 25H82V37H68ZM96 25H110V37H96Z" :fill="glass" />
      <path d="M4 53H146" :stroke="cream" stroke-width="2.5" />
      <circle cx="141" cy="48" r="2.4" fill="#fff0b8" />
      <circle cx="9" cy="48" r="2.4" fill="#fff0b8" />
      <path d="M2 63H148" stroke-width="3" />
    </g>

    <!-- G12: a small cab, a short nose and a long low hood -->
    <g v-else-if="id === 'g12'" :stroke="ink" stroke-width="1.6">
      <path d="M14 59V33H96V59Z" :fill="paint" />
      <path d="M96 59V20Q110 16 126 20V59Z" :fill="paint" />
      <path d="M126 59V37H140V59Z" :fill="paint" />
      <path d="M101 24H109V34H101ZM113 24H121V34H113Z" :fill="glass" />
      <path d="M26 33V29H42V33M62 33V29H78V33" fill="#36464c" />
      <path
        d="M24 39V49M30 39V49M36 39V49M42 39V49M48 39V49"
        stroke="#7a641f"
        stroke-width="2"
      />
      <path d="M14 51H140V59H14Z" fill="#2f6b45" />
      <circle cx="136" cy="43" r="2.4" fill="#fff0b8" />
      <path
        d="M4 59V46H144V59M28 59V46M52 59V46M76 59V46"
        fill="none"
        stroke-width="1.2"
      />
      <path d="M4 61H146" stroke-width="5" />
    </g>

    <!-- U23C: one long tall hood behind the cab, and a short nose -->
    <g v-else-if="id === 'u23c'" :stroke="ink" stroke-width="1.6">
      <path d="M5 59V23H98V59Z" :fill="paint" />
      <path d="M98 59V16H126V59Z" :fill="paint" />
      <path d="M126 59V36H143V59Z" :fill="paint" />
      <path d="M102 21H110V32H102ZM114 21H122V32H114Z" :fill="glass" />
      <path d="M8 23V18H34V23" :fill="paint" />
      <path d="M9 28H31V43H9Z" fill="#6e231d" />
      <path
        d="M44 27V55M56 27V55M68 27V55M80 27V55"
        stroke="#7b2a23"
        stroke-width="1.4"
      />
      <path d="M5 50H143" :stroke="cream" stroke-width="3" />
      <circle cx="138" cy="42" r="2.4" fill="#fff0b8" />
      <path d="M2 61H147" stroke-width="5" />
    </g>

    <!-- SD40-2: open decks at both ends, round fans and a bulge amidships -->
    <g v-else-if="id === 'br-sd40-2'" :stroke="ink" stroke-width="1.6">
      <path d="M14 59V27H96V59Z" :fill="paint" />
      <path d="M52 27L57 20H80L85 27Z" :fill="paint" />
      <path d="M16 27Q16 22 23 22Q30 22 30 27ZM32 27Q32 22 39 22Q46 22 46 27ZM85 27Q85 23 90 23Q95 23 95 27Z" fill="#36464c" />
      <path d="M96 59V18H119V59Z" :fill="paint" />
      <path d="M119 59V34H134V59Z" :fill="paint" />
      <path d="M99 23H106V33H99ZM109 23H116V33H109Z" :fill="glass" />
      <path d="M18 31H44V43H18Z" fill="#47535a" />
      <path d="M14 49H134" stroke="#c2352a" stroke-width="4" />
      <circle cx="130" cy="40" r="2.4" fill="#fff0b8" />
      <path
        d="M2 59V44H14M14 46H96M28 59V46M50 59V46M72 59V46M134 44H148V59"
        fill="none"
        stroke-width="1.2"
      />
      <path d="M0 61H150" stroke-width="5" />
    </g>

    <!-- AC44i: a wide nose and a radiator that overhangs at the back -->
    <g v-else-if="id === 'ac44i'" :stroke="ink" stroke-width="1.6">
      <path d="M3 59V16H36L42 25H104V59Z" :fill="paint" />
      <path d="M104 59V16H128L132 22V59Z" :fill="paint" />
      <path d="M132 59V30H141L147 37V59Z" :fill="paint" />
      <path d="M6 19H33V34H6Z" fill="#5b5236" />
      <path d="M108 20H117V31H108ZM120 20H127L130 31H120Z" :fill="glass" />
      <path d="M62 25V20H82V25" :fill="paint" />
      <path
        d="M46 30V46M54 30V46M62 30V46M70 30V46M78 30V46M86 30V46M94 30V46"
        stroke="#9a7a1c"
        stroke-width="1.6"
      />
      <path d="M3 52H147" stroke="#2f6b45" stroke-width="4" />
      <circle cx="141" cy="42" r="2.6" fill="#fff0b8" />
      <path d="M1 61H150" stroke-width="5" />
    </g>

    <!-- AEZ: a tall rounded cab, red below and cream above -->
    <g v-else-if="id === 'aez'" :stroke="ink" stroke-width="1.6">
      <path d="M3 66V25Q4 19 12 19H120Q147 21 149 46V66Z" fill="#eadfbd" />
      <path d="M3 48H149V66H3Z" :fill="paint" />
      <path d="M122 25Q140 28 144 42H122Z" :fill="glass" />
      <path d="M10 27H30V39H10ZM36 27H56V39H36ZM62 27H82V39H62ZM88 27H108V39H88Z" fill="#2b3a42" />
      <path d="M3 44H149" :stroke="paint" stroke-width="2.5" />
      <circle cx="143" cy="56" r="2.6" fill="#fff3ac" />
    </g>

    <!-- The bi-mode set: a long pointed nose -->
    <g v-else :stroke="ink" stroke-width="1.6">
      <path
        d="M2 66V27Q3 19 13 19H74Q106 22 134 44Q152 54 153 61L146 66Z"
        :fill="paint"
      />
      <path d="M88 27Q106 30 120 40H100Q94 33 88 27Z" :fill="glass" />
      <path d="M8 27H78L90 40H8Z" fill="#27343b" />
      <path d="M2 50H96Q124 51 150 62" fill="none" stroke="#c8242f" stroke-width="5" />
      <path d="M2 58H132" stroke="#c8242f" stroke-width="1.6" />
      <circle cx="141" cy="56" r="2" fill="#fff3ac" />
    </g>
  </g>
</template>
