<script setup lang="ts">
import { computed, useId } from 'vue'

const props = defineProps<{ region: string; scroll: number; night?: boolean; daylight?: boolean }>()
// A train card and a passing scene can both be on screen.
const checks = useId()
const colors = computed(() => props.night
  ? ['#141531', '#201b43', '#32245b', '#4a3067', '#674276', '#915275', '#c26770', '#e98767']
  : props.daylight
    ? ['#24527e', '#2c7196', '#4093ad', '#62b5c3', '#97d6cf', '#c1dfc2', '#ffdb97', '#ffbf7b']
    : ['#362354', '#65346e', '#943e6b', '#c1525f', '#e06f50', '#f29650', '#fbc062', '#ffe08a'])
const plateau = computed(() => ['south-africa', 'australia', 'western-usa'].includes(props.region))
</script>

<template>
  <g shape-rendering="crispEdges">
    <!-- Each band shows through the dots along the upper edge of the next. -->
    <defs>
      <pattern :id="checks" width="4" height="4" patternUnits="userSpaceOnUse">
        <path d="M0 0h2v2H0zM2 2h2v2H2z" fill="white" />
      </pattern>
      <mask :id="checks + '-fade'" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="100">
        <path d="M0 0H600V100H0Z" :fill="`url(#${checks})`" />
      </mask>
    </defs>
    <g v-for="(color, i) in colors" :key="i" :fill="color">
      <rect :y="i * 12" width="600" height="12" />
      <rect v-if="i" :y="i * 12 - 4" width="600" height="4" :mask="`url(#${checks}-fade)`" />
    </g>
    <g v-if="!daylight" fill="#fff6ce">
      <path v-for="n in (night ? 49 : 15)" :key="n"
        :d="`M${(n * 113) % 599} ${(n * n * 17) % (night ? 71 : 28)}h2v2h-2z`" />
      <path d="M254 9h2v3h3v2h-3v3h-2v-3h-3v-2h3zM518 21h2v6h-2zM516 23h6v2h-6z" />
    </g>
    <g v-if="night" transform="translate(100 34)">
      <circle r="18" fill="#fff1c0" />
      <path d="M-13 -6h7v5h-7zM-8 9h6v3h-6zM6 2h5v4H6z" fill="#e8ceae" />
    </g>
    <g v-else>
      <path d="M448 30h24v2h6v4h6v6h4v6h2v10h-60V48h2v-6h4v-6h6v-4h6zM430 60h60v6h-60zM432 69h56v4h-56zM436 76h48v3h-48z" fill="#fff8bc" />
      <g :transform="`translate(${-Math.floor(scroll / 18) % 300} 0)`" fill="#ffdeab">
        <path v-for="x in [0, 300, 600]" :key="x" :transform="`translate(${x} 0)`"
          d="M30 32h23v-3h11v-3h21v3h9v3h31v2H30zM88 38h54v2H88zM225 21h15v-3h21v3h21v2h-57zM178 49h29v-3h15v-3h18v3h17v3h12v2h-91z" />
      </g>
    </g>
    <g :fill="night ? '#312450' : daylight ? '#557b89' : '#894967'">
      <path v-if="plateau" d="M0 70L64 58H109L126 74L196 64L222 45H302L308 50H328L350 74L438 81L523 57H550L568 66L600 72V109H0Z" />
      <path v-else-if="region === 'england'" d="M0 70Q76 40 164 69T357 63T509 71L600 61V109H0Z" />
      <g v-else>
        <path d="M0 82L58 48L77 54L93 44L160 77L214 60L233 66L283 28H301L336 58L348 54L396 80L460 88L523 55L535 62L570 44L600 66V110H0Z" />
        <path v-if="!night" d="M253 51L283 28H301L329 52L305 42L306 48L291 39L280 45L281 40ZM72 56L93 44L111 55L91 50L84 54L85 50Z" fill="#ffdfb3" />
      </g>
    </g>
    <g :fill="night ? '#211b39' : daylight ? '#275561' : '#512e55'">
      <path d="M0 76L47 60L139 79L189 65L272 86L334 70L391 78L415 74L466 86L548 68L600 78V134H0Z" />
      <path v-if="region === 'japan'" d="M366 82V69h-12l14-6h5v-4h-15l13-6h3v-4h-11l14-8v-9h2v9l14 8h-11v4h3l13 6h-15v4h5l14 6h-12v13z" />
      <path v-else-if="region === 'england'" d="M312 85V59h7V33h6v26h7V47h6v12h10V28h6v31h13l14-8v10l14-9v33zM490 85V53h4l6-24 6 24h4v11l25 10v11z" />
      <path v-else-if="region === 'india'" d="M317 86V46h-2l5-10 5 10h-2v20h15v-6q-8-11 14-23v-6h2v6q22 12 14 23v6h15V46h-2l5-10 5 10h-2v40z" />
      <path v-else-if="region === 'europe'" d="M320 80V53h-3l9-20 9 20h-3v8h7v-8h6v8h9V43h-3l11-22 11 22h-3v37z" />
      <path v-else-if="!plateau" d="M335 82V55h3V41h-3l12-7 13 7h-3v14h3v27h-4V60l-7 8 7 8v4l-9-10-9 10v2zM340 57l7 8 7-8Z" fill-rule="evenodd" />
    </g>
  </g>
</template>
