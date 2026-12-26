<script setup lang="ts">
import { computed } from 'vue'

// Our own drawings of Japan's electric and diesel engines and its fast trains, in
// the colors they wore. Faces right, with the rail at 80. No lettering or badges.
const props = defineProps<{ id: string; paint: string }>()
const ink = '#182226'
const glass = '#213a47'
const bullet = computed(
  () => props.id.startsWith('series-') || props.id === 'e5',
)
// Where each truck starts. Engines with three put one in the middle.
const trucks = computed(() =>
  ['df50', 'ef66', 'dd51'].includes(props.id) ? [5, 54, 103] : [10, 93],
)
// The EF52 and EF58 ride on six large wheels with two small pairs at each end.
const rigid = computed(() => ['ef52', 'ef58'].includes(props.id))
</script>

<template>
  <g stroke-linejoin="round">
    <!-- Running gear -->
    <g v-if="rigid">
      <path d="M4 62H146V69H4Z" fill="#26302f" />
      <g v-for="x in [38, 53, 68, 82, 97, 112]" :key="x">
        <circle
          :cx="x"
          cy="71"
          r="8"
          fill="#1b292f"
          stroke="#998d7b"
          stroke-width="1.6"
        />
        <circle :cx="x" cy="71" r="3" fill="#b9ad92" />
      </g>
      <g v-for="x in [9, 22, 128, 141]" :key="x">
        <circle
          :cx="x"
          cy="74.5"
          r="5.5"
          fill="#1b292f"
          stroke="#998d7b"
          stroke-width="1.3"
        />
        <circle :cx="x" cy="74.5" r="2" fill="#b9ad92" />
      </g>
    </g>
    <template v-else>
      <g v-for="(x, i) in trucks" :key="x" :transform="`translate(${x} 0)`">
        <path d="M2 63H42L39 72H5Z" fill="#36464c" />
        <g v-for="axle in [10, 34]" :key="axle">
          <circle
            :cx="axle"
            :cy="id === 'dd51' && i === 1 ? 74.5 : 73"
            :r="id === 'dd51' && i === 1 ? 5.5 : 7"
            fill="#1b292f"
            stroke="#998d7b"
            stroke-width="1.4"
          />
          <circle
            :cx="axle"
            :cy="id === 'dd51' && i === 1 ? 74.5 : 73"
            r="2.8"
            fill="#b9ad92"
          />
        </g>
        <path d="M4 67H40" stroke="#7c8177" stroke-width="3" />
      </g>
      <rect
        v-if="trucks.length < 3"
        x="59"
        y="64"
        width="31"
        height="10"
        fill="#425154"
      />
    </template>

    <!-- Collectors on the roof -->
    <path
      v-if="id === 'ef52' || id === 'ef58' || id === 'ef66'"
      d="M36 19L46 10L36 1L26 10ZM28 0H44M106 19L116 10L106 1L96 10ZM98 0H114"
      fill="none"
      stroke="#222c30"
      stroke-width="1.9"
    />
    <path
      v-else-if="bullet || id === 'kodama'"
      d="M24 19L34 11L24 3M17 2H32"
      fill="none"
      stroke="#222c30"
      stroke-width="2"
    />

    <!-- EF52: a riveted brown box with an open platform at each end -->
    <g v-if="id === 'ef52'" :stroke="ink" stroke-width="1.6">
      <path d="M18 62V22H132V62Z" :fill="paint" />
      <path d="M13 22Q15 17 22 17H128Q135 17 137 22Z" fill="#33393b" />
      <path
        d="M23 27H32V38H23ZM118 27H127V38H118ZM42 28H51V37H42ZM58 28H67V37H58ZM83 28H92V37H83ZM99 28H108V37H99Z"
        :fill="glass"
      />
      <path
        d="M22 42H128M22 58H128M37 25V60M54.5 40V60M75 25V60M95.5 40V60M113 25V60"
        stroke="#2e1a12"
        stroke-width="1.6"
        stroke-dasharray="1.2 2.4"
      />
      <path d="M58 46H71V56H58ZM79 46H92V56H79Z" fill="#33393b" />
      <path d="M1 58H18V64H1ZM132 58H149V64H132Z" fill="#33393b" />
      <path
        d="M3 58V44H18M10 58V44M147 58V44H132M140 58V44"
        fill="none"
        stroke-width="1.8"
      />
      <circle cx="137" cy="20" r="3.6" fill="#fff0b8" />
      <path d="M-2 65H1M149 65H153" stroke="#59646a" stroke-width="4" />
    </g>

    <!-- EF58: a long rounded body, pale green over yellow, with twin windows -->
    <g v-else-if="id === 'ef58'" :stroke="ink" stroke-width="1.6">
      <path d="M3 62V38Q5 24 14 20H135Q144 24 147 38V62Z" :fill="paint" />
      <path d="M12 21Q16 16.5 24 16.5H126Q133 16.5 138 21Z" fill="#b9c0c0" />
      <path d="M3 54H147V62H3Z" fill="#dfb033" />
      <path
        d="M3 51Q14 51 24 53H126Q136 51 147 47"
        fill="none"
        stroke="#e9e3cb"
        stroke-width="2"
      />
      <path
        d="M136 25L142 28L145 38H134V25ZM14 25L8 28L5 38H16V25Z"
        :fill="glass"
      />
      <path
        d="M121 26H129V52H121ZM21 26H29V52H21Z"
        fill="none"
        stroke-width="1.2"
      />
      <path
        d="M122.5 28H127.5V37H122.5ZM22.5 28H27.5V37H22.5ZM40 28H50V37H40ZM60 28H70V37H60ZM80 28H90V37H80ZM100 28H110V37H100Z"
        :fill="glass"
        stroke-width="1.2"
      />
      <path
        d="M55 44H95"
        stroke="#47634f"
        stroke-width="5"
        stroke-dasharray="1.5 1.5"
      />
      <circle cx="139" cy="18" r="3.8" fill="#fff0b8" />
      <path d="M-1 65H3M147 65H152" stroke="#59646a" stroke-width="4" />
    </g>

    <!-- DF50: a vermilion box over gray, with a row of louvers -->
    <g v-else-if="id === 'df50'" :stroke="ink" stroke-width="1.6">
      <path d="M4 63V36L8 21H140L144 36L146 63Z" :fill="paint" />
      <path d="M7 22Q9 17.5 16 17.5H132Q139 17.5 141 22Z" fill="#4b5457" />
      <path d="M3.8 51H145.2L146 63H4Z" fill="#a4a8a4" />
      <path d="M4 50.5H145" stroke="#f2f0e6" stroke-width="3" />
      <path
        d="M131 25H139L142 37H131ZM17 25H9L6 37H17Z"
        :fill="glass"
        stroke="#f2f0e6"
      />
      <path
        d="M119 25H127V49H119ZM21 25H29V49H21Z"
        fill="none"
        stroke-width="1.2"
      />
      <path
        d="M120.5 27H125.5V35H120.5ZM22.5 27H27.5V35H22.5Z"
        :fill="glass"
        stroke-width="1"
      />
      <path
        v-for="x in [35, 47, 59, 71, 83, 95, 107]"
        :key="x"
        :d="`M${x} 27H${x + 8}M${x} 30H${x + 8}M${x} 33H${x + 8}M${x} 36H${x + 8}`"
        stroke="#7d2a1c"
        stroke-width="1.3"
      />
      <circle cx="136" cy="17" r="3.6" fill="#fff0b8" />
      <path d="M0 65H4M146 65H151" stroke="#59646a" stroke-width="4" />
    </g>

    <!-- DD51: a tall cab between two long hoods -->
    <g v-else-if="id === 'dd51'" :stroke="ink" stroke-width="1.6">
      <path
        d="M5 60V36Q5 33 9 33H66V60ZM145 60V36Q145 33 141 33H88V60Z"
        :fill="paint"
      />
      <path
        d="M6 33.5Q8 29.5 13 29.5H64V34H6ZM144 33.5Q142 29.5 137 29.5H90V34H144Z"
        fill="#7d8482"
      />
      <path d="M64 60V20H92V60Z" :fill="paint" />
      <path d="M58 20Q61 14.5 68 14.5H88Q95 14.5 98 20Z" fill="#7d8482" />
      <path
        d="M67.5 24H75V34H67.5ZM81 24H88.5V34H81Z"
        :fill="glass"
        stroke="#f2f0e6"
      />
      <path d="M5 40.5H145" stroke="#f2f0e6" stroke-width="3.2" />
      <path
        d="M12 46H24V56H12ZM126 46H138V56H126Z"
        fill="#8f2f1f"
        stroke-width="1"
      />
      <path
        d="M14 48H22M14 51H22M14 54H22M128 48H136M128 51H136M128 54H136"
        stroke="#5e1d13"
        stroke-width="1.2"
      />
      <path
        d="M34 45V58M46 45V58M58 45V58M98 45V58M110 45V58"
        stroke="#8f2f1f"
        stroke-width="1.3"
      />
      <path d="M2 60H148V64H2Z" fill="#33393b" />
      <path d="M2 63.5H148" stroke="#f2f0e6" stroke-width="1.3" />
      <path
        d="M2 60V42H5M148 60V42H145"
        fill="none"
        stroke="#e8e4d6"
        stroke-width="1.6"
      />
      <circle cx="143.5" cy="37" r="2.6" fill="#fff0b8" />
      <path d="M-2 65H2M148 65H152" stroke="#59646a" stroke-width="4" />
    </g>

    <!-- EF66: deep blue, with a raised cab and a jutting nose at each end -->
    <g v-else-if="id === 'ef66'" :stroke="ink" stroke-width="1.6">
      <path
        d="M5 63L2 47L8 33L15 19H28L31 22H119L122 19H135L142 33L148 47L145 63Z"
        :fill="paint"
      />
      <path
        d="M12 20Q14 16 18 16H28L31 21H119L122 16H132Q136 16 138 20Z"
        fill="#59646a"
      />
      <path d="M3 50H147L145 57H5Z" fill="#eadfb4" />
      <path
        d="M139 37H145L148 47L147 50H137ZM11 37H5L2 47L3 50H13Z"
        fill="#eadfb4"
        stroke-width="1.2"
      />
      <path d="M131 22H136L141 33H129ZM19 22H14L9 33H21Z" :fill="glass" />
      <path
        d="M117 25H125V49H117ZM25 25H33V49H25Z"
        fill="none"
        stroke-width="1.2"
      />
      <path
        d="M118.5 27H123.5V34H118.5ZM26.5 27H31.5V34H26.5Z"
        :fill="glass"
        stroke-width="1"
      />
      <path
        v-for="x in [39, 52, 65, 78, 91, 104]"
        :key="x"
        :d="`M${x} 27H${x + 8}M${x} 30H${x + 8}M${x} 33H${x + 8}`"
        stroke="#9fb4c2"
        stroke-width="1.2"
      />
      <path d="M143 42V48" stroke="#fff0b8" stroke-width="3.2" />
      <path d="M0 65H5M145 65H151" stroke="#59646a" stroke-width="4" />
    </g>

    <!-- 151 Kodama: a cab on the shoulders of a long bonnet, cream and red -->
    <g v-else-if="id === 'kodama'" :stroke="ink" stroke-width="1.6">
      <path
        d="M2 66V26Q2 19 10 19H86Q92 20 98 26L117 28Q138 29 146 37Q151 43 150 54L147 66Z"
        :fill="paint"
      />
      <!-- The cab stands above the roof and runs down into the bonnet. -->
      <path
        d="M82 20Q89 18 92 14Q94 11.5 98 11.5H105Q109 11.5 112 15L124 29.2"
        :fill="paint"
      />
      <path d="M80 21L124 30.5V32H80Z" :fill="paint" stroke="none" />
      <path d="M2 26H76Q84 27 92 38V41H2Z" fill="#a8322d" stroke="none" />
      <path d="M2 57H150L148.5 62H2Z" fill="#a8322d" stroke="none" />
      <path d="M2 20.5H84" stroke="#a8322d" stroke-width="2.2" />
      <!-- The red lamp case, with cream lines -->
      <path
        d="M98 45L112 40H141Q148 42 148 48Q147 53 140 53H114Z"
        fill="#a8322d"
        stroke="none"
      />
      <path
        d="M104 44.5H136M108 47.5H136M112 50.5H136"
        stroke="#ead9ae"
        stroke-width="1.1"
      />
      <circle cx="142" cy="46.5" r="3.6" fill="#fff0b8" stroke="#ead9ae" />
      <path
        d="M96 15H101V24H91ZM103 15H107L115 25H103Z"
        :fill="glass"
        stroke-width="1"
      />
      <circle cx="98" cy="9.5" r="2.6" fill="#fff0b8" stroke-width="1.2" />
      <rect
        v-for="x in [7, 21, 35, 49]"
        :key="x"
        :x="x"
        y="29.5"
        width="11"
        height="8"
        rx="1"
        fill="#ffe49e"
        stroke-width="1"
      />
      <path d="M66 26V55H75V26" fill="none" stroke-width="1.2" />
      <path d="M130 62H147L145 70H128Z" fill="#b9bfbc" stroke-width="1.2" />
    </g>

    <!-- 0 series: ivory and blue, with a round nose like an airliner -->
    <g v-else-if="id === 'series-0'" :stroke="ink" stroke-width="1.6">
      <path
        d="M2 66V24Q2 18 10 18H84Q98 18 111 29Q120 34 134 36Q149 40 149 50Q149 57 141 60L137 66Z"
        :fill="paint"
      />
      <path d="M2 28H72Q86 29 90 42H2Z" fill="#1c4f8a" stroke="none" />
      <path
        d="M2 56H104Q126 57 144 57L150 66Q149 70 142 70H116L104 66H2Z"
        fill="#1c4f8a"
        stroke-width="1.2"
      />
      <!-- The round cap on the end of the nose -->
      <path
        d="M136 37Q132 47 138 57"
        fill="none"
        stroke="#9aa3a4"
        stroke-width="1.2"
      />
      <path
        d="M97 22Q104 25 110 31L100 32L94 29ZM86 23H93L92 30H84Z"
        :fill="glass"
        stroke-width="1"
      />
      <path d="M84 18Q88 13 92 13L91 18Z" fill="#59646a" stroke-width="1" />
      <ellipse
        cx="128"
        cy="47"
        rx="4.6"
        ry="3"
        fill="#fff0b8"
        stroke="#8b9598"
      />
      <rect
        v-for="x in [6, 18, 30, 42]"
        :key="x"
        :x="x"
        y="31"
        width="8"
        height="8"
        rx="2"
        fill="#ffe49e"
        stroke-width="1"
      />
      <path
        d="M58 26V55H67V26Z"
        fill="none"
        stroke="#8b9598"
        stroke-width="1.2"
      />
    </g>

    <!-- 300 series: white, with a smooth sloping wedge and a thin blue line -->
    <g v-else-if="id === 'series-300'" :stroke="ink" stroke-width="1.6">
      <path
        d="M2 66V25Q2 19 10 19H88Q104 20 118 32L142 50Q150 57 148 66Z"
        :fill="paint"
      />
      <path
        d="M2 44H98Q112 46 121 52"
        fill="none"
        stroke="#1c4f8a"
        stroke-width="4"
      />
      <path d="M2 48.5H98" stroke="#7ba3cc" stroke-width="1.3" />
      <path
        d="M104 25Q113 29 121 37L110 38Q102 34 99 26Z"
        :fill="glass"
        stroke-width="1"
      />
      <path d="M126 50L139 48L148 57H132Z" fill="#aab2b4" stroke-width="1" />
      <path d="M133 51L139 50.5L143 54H136Z" fill="#fff0b8" stroke="none" />
      <path d="M2 61H149" stroke="#c3c9c8" stroke-width="2" />
      <rect
        v-for="x in [6, 17, 28, 39, 50, 61]"
        :key="x"
        :x="x"
        y="28"
        width="7"
        height="8"
        rx="1.5"
        :fill="glass"
        stroke="none"
      />
      <path
        d="M76 25V57H85V25Z"
        fill="none"
        stroke="#8b9598"
        stroke-width="1.2"
      />
    </g>

    <!-- 500 series: a gray tube drawn out to a needle, with a bubble cab -->
    <g v-else-if="id === 'series-500'" :stroke="ink" stroke-width="1.6">
      <path
        d="M4 66Q-1 43 6 24Q8 19 14 19H54Q100 21 152 60Q153 64 146 66Z"
        :fill="paint"
      />
      <!-- The gray-blue back, which runs down the nose -->
      <path
        d="M7 24Q9 19 14 19H54Q100 21 152 60L143 59Q104 33 62 27H6Z"
        fill="#7f92ad"
        stroke="none"
      />
      <path d="M3 31H62L74 41H1.5Z" fill="#5b6063" stroke="none" />
      <path
        d="M1.5 41.5H76Q104 44 122 55Q100 50 80 48H1Z"
        fill="#3247c9"
        stroke="none"
      />
      <path
        d="M79 24.5Q92 25 107 34.5Q99 37 90 35Q82 31 79 24.5Z"
        fill="#1d2b33"
        stroke-width="1"
      />
      <path
        d="M110 43L121 46L128 52L118 50Z"
        fill="#fff0b8"
        stroke="#5b6063"
        stroke-width="1"
      />
      <rect
        v-for="x in [6, 17, 28, 39]"
        :key="x"
        :x="x"
        y="33"
        width="7"
        height="6"
        rx="2"
        fill="#ffe49e"
        stroke="none"
      />
      <path
        d="M52 27V57H59V28"
        fill="none"
        stroke="#6d777a"
        stroke-width="1.2"
      />
      <path d="M2 61H150" stroke="#8d9698" stroke-width="2" />
    </g>

    <!-- E5: green over white with a pink line, and the longest nose of all -->
    <g v-else :stroke="ink" stroke-width="1.6">
      <path
        d="M2 66V25Q2 19 10 19H50Q61 19 70 26Q78 32 94 34Q132 38 149 54Q155 61 148 66Z"
        fill="#eceeed"
      />
      <path
        d="M2 44V25Q2 19 10 19H50Q61 19 70 26Q78 32 94 34Q132 38 149 54Q128 50 104 51Q82 45 64 44Z"
        :fill="paint"
        stroke-width="1.2"
      />
      <path
        d="M2 45.5H64Q82 46.5 104 52.5"
        fill="none"
        stroke="#df3687"
        stroke-width="3"
      />
      <path
        d="M58 22.5Q66 25 72 31Q66 33 60 31Q56 28 58 22.5Z"
        :fill="glass"
        stroke-width="1"
      />
      <path
        d="M94 39Q120 41 138 50"
        fill="none"
        stroke="#bfe3d5"
        stroke-width="2"
      />
      <path
        d="M122 50.5L133 51.5L140 55H128Z"
        fill="#fff0b8"
        stroke="#8b9598"
        stroke-width="1"
      />
      <rect
        v-for="x in [6, 16, 26]"
        :key="x"
        :x="x"
        y="29"
        width="6"
        height="8"
        rx="1.5"
        fill="#ffe49e"
        stroke="none"
      />
      <path
        d="M38 25V58H46V25Z"
        fill="none"
        stroke="#3f6d5e"
        stroke-width="1.2"
      />
      <path d="M2 61.5H150" stroke="#b9c0c0" stroke-width="2" />
    </g>
    <path
      v-if="!rigid && id !== 'dd51'"
      d="M3 64.5H146"
      stroke="#13272f"
      stroke-width="2.6"
    />
  </g>
</template>
