<script setup lang="ts">
import { computed } from 'vue'
import type { Moment } from './moments'
import { useUi } from './ui'
import RailwaySky from '../engines/RailwaySky.vue'
import Consist from '../engines/Consist.vue'
import dysentery from './dysentery.webp'

const { sim } = useUi()
const props = defineProps<{ scene: Moment; progress: number }>()
defineEmits<{ skip: [] }>()
const kind = computed(() => props.scene.kind)
const night = computed(
  () => kind.value === 'milestone' || kind.value === 'debut',
)
const size = computed(() =>
  kind.value === 'bridge' ? 0.69 : kind.value === 'debut' ? 1.58 : 1,
)
const rail = computed(() => (kind.value === 'bridge' ? 111 : 164))
const distance = computed(() => {
  const p = props.progress
  if (kind.value === 'departure') return 95 + 470 * p * p
  if (kind.value === 'bridge') return -110 + 720 * p
  if (kind.value === 'debut') return 184 - 374 * (1 - p) ** 4
  return -45 + 504 * p
})
const train = computed(
  () =>
    'translate(' +
    distance.value +
    ' ' +
    rail.value +
    ') scale(' +
    size.value +
    ') translate(-175 -126)',
)
</script>
<template>
  <figure class="moment" :data-scene="kind">
    <button aria-label="Dismiss scene" @click="$emit('skip')">×</button>
    <img
      v-if="kind === 'dysentery'"
      :src="dysentery"
      alt="A sad locomotive stands in the sagebrush beside its conductor. Your train has died of dysentery. Game over."
    />
    <svg v-else viewBox="0 0 600 190" aria-hidden="true">
      <defs>
        <linearGradient id="lit" x2="0" y2="1">
          <stop stop-color="#fff9d8" stop-opacity=".7" />
          <stop offset="1" stop-color="#ffeab2" stop-opacity=".05" />
        </linearGradient>
        <g id="traveler" shape-rendering="crispEdges">
          <path d="M-5 -12h10V0H1v-7h-2v7h-4z" fill="#201c32" />
          <path d="M-5 -25h10v3h2v9H5v4H-5v-4h-2v-9h2z" fill="currentColor" />
          <path d="M-4 -33h8v8h-8zM-7 -13h2v3h-2zM5 -13h2v3H5z" fill="#f6b178" />
          <path d="M-4 -34v-3h8v3h3v2H-7v-2zM-4 -32h3v5h-3z" fill="#241e32" />
          <path d="M0 -25h3v3H0zM-4 -22h2v10h-2z" fill="#ffdf9d" />
        </g>
        <g id="fir">
          <path d="M0 0l-10 20h5l-11 17H16L6 20H11Z" fill="#213e39" />
        </g>
      </defs>
      <RailwaySky
        v-if="kind !== 'debut'"
        :region="sim.scenario.id"
        :scroll="progress * 540"
        :night="night"
        :daylight="!!scene.bridge"
      />
      <path d="M0 96H600V166H0Z" :fill="night ? '#15172e' : '#203934'" />
      <use
        v-for="i in 32"
        :key="i"
        href="#fir"
        :x="i * 20 - 16"
        :y="67 + ((i * 23) % 21)"
      />
      <g v-if="scene.bridge">
        <path d="M0 125H600V190H0Z" fill="#397892" />
        <path d="M420 125L510 125L475 190H384Z" fill="#ffda86" opacity=".5" />
        <path
          v-for="n in 58"
          :key="n"
          :d="
            'M' +
            (((n * 73 + progress * 82) % 620) - 20) +
            ' ' +
            (126 + ((n * 41) % 64)) +
            'h' +
            (9 + (n % 18))
          "
          stroke="#d8f2e7"
          stroke-width="2"
          opacity=".55"
        />
        <g
          v-for="i in 6"
          :key="i"
          :transform="'translate(' + (i - 1) * 100 + ' 0)'"
        >
          <path
            v-if="scene.bridge === 'masonry'"
            d="M0 112H100V177H89V164A39 39 0 0 0 11 164V177H0Z"
            fill="#b39676"
            stroke="#574d40"
            stroke-width="4"
          />
          <g
            v-else-if="scene.bridge === 'trestle'"
            stroke="#532f29"
            stroke-width="6"
          >
            <path d="M0 112L98 174M98 112L0 174M0 112V178M95 112V178" />
            <path d="M0 143H100" stroke="#926448" stroke-width="4" />
          </g>
          <path
            v-else
            d="M0 112V146H100V112L50 146L0 112V179"
            fill="none"
            stroke="#263647"
            stroke-width="6"
          />
          <path d="M-11 172H12L15 184H-14Z" fill="#393535" />
        </g>
        <path
          d="M0 97L65 111 114 190H0ZM600 93L541 111 481 190H600Z"
          fill="#253f37"
        />
      </g>
      <g v-if="kind === 'departure'" shape-rendering="crispEdges">
        <path d="M0 148H600V164H0Z" fill="#ac785c" />
        <path d="M0 148H600M0 159H600" stroke="#ffe29e" stroke-width="3" />
        <path d="M-20 65H204V167H-20Z" fill="#a5422e" />
        <path d="M-20 62L2 29H192L219 62Z" fill="#29373c" />
        <path d="M12 34L-5 59m37-25L15 59m37-25L35 59M154 34l13 25m7-25 15 25m1-25 20 25" stroke="#465861" stroke-width="3" />
        <path d="M0 66H220M0 97H210" stroke="#ffd48e" stroke-width="5" />
        <path
          v-for="n in 5"
          :key="n"
          :d="'M' + (n * 39 - 33) + ' 108h28v46h-28Z'"
          fill="#ffd988"
          stroke="#73382a"
          stroke-width="4"
        />
        <path
          d="M57 63V34L103 4L150 34V63"
          fill="#ad4932"
          stroke="#ffcd83"
          stroke-width="5"
        />
        <circle
          cx="103"
          cy="39"
          r="17"
          fill="#fff5cb"
          stroke="#332c27"
          stroke-width="3"
        />
        <path
          d="M103 26V39L112 45"
          fill="none"
          stroke="#332c27"
          stroke-width="3"
        />
        <!-- Window mullions, canopy brackets and platform lamps. -->
        <path v-for="x in [20,59,98,137,176]" :key="x"
          :d="`M${x} 109v43m-12-28h24`" stroke="#71352c" stroke-width="3" />
        <path d="M0 84H322L306 74H0Z" fill="#222238" />
        <path d="M0 74H307M0 87H322" stroke="#dc9654" stroke-width="3" />
        <g v-for="x in [217,302]" :key="x" :transform="`translate(${x} 86)`">
          <path d="M0 66V0m-17 0L0 15 17 0" fill="none" stroke="#262235" stroke-width="4" />
          <path d="M-5 62h10v6H-5zM-21 2v6h-9V2z" fill="#231932" />
          <path d="M-29 3h7v4h-7z" fill="#ffed9e" />
        </g>
        <g transform="translate(8 0)">
          <use href="#traveler" x="225" y="152" color="#295779" />
          <use href="#traveler" x="244" y="152" color="#bb4b39" />
          <path d="M250 140h13v12h-13z" fill="#563037" />
          <path d="M253 140v12m7-12v12" stroke="#e79e51" stroke-width="2" />
        </g>
        <use href="#traveler" x="336" y="152" color="#ab5441" />
        <use href="#traveler" x="351" y="152" color="#338481" />
        <g stroke="#292627" stroke-width="5">
          <path d="M414 162V43" />
          <path d="M414 63v85" stroke="#ffdfae" stroke-width="2" stroke-dasharray="12 12" />
          <path
            d="M407 45H457"
            :transform="
              'rotate(' + -44 * Math.min(1, progress * 4) + ' 414 45)'
            "
            stroke="#ab3221"
            stroke-width="10"
          />
        </g>
        <circle
          cx="414"
          cy="45"
          r="7"
          :fill="progress < 0.14 ? '#ff6143' : '#8af394'"
          stroke="#173532"
          stroke-width="3"
        />
      </g>
      <g v-if="kind === 'debut'">
        <path d="M0 0H600V166H0Z" fill="#201d32" />
        <path d="M0 115H600M0 129H600M0 143H600" stroke="#382c41" stroke-width="12" />
        <path d="M0 114H600M0 128H600M0 142H600" stroke="#563e48" stroke-dasharray="2 23" stroke-width="12" />
        <path
          v-for="n in 12"
          :key="n"
          :d="'M' + (n * 52 - 58) + ' 28h46v74h-46Z'"
          fill="#335361"
          stroke="#10242a"
          stroke-width="4"
        />
        <path v-for="n in 12" :key="n" :d="`M${n * 52 - 35} 29v74m-23-52h46`"
          stroke="#142328" stroke-width="4" />
        <path
          d="M0 71H600M0 14H600L534 40 464 14 391 40 314 14 247 40 160 14 91 40 0 14"
          fill="none"
          stroke="#142328"
          stroke-width="6"
        />
        <g
          v-for="n in 3"
          :key="n"
          :transform="'translate(' + (200 * n - 100) + ' 0)'"
        >
          <path
            d="M-12 12H12L157 170H-146Z"
            fill="url(#lit)"
            :opacity="Math.min(1, Math.max(0, progress * 12 - n))"
          />
          <path d="M-22 10L-12 2H12L22 10Z" fill="#bc713d" />
          <path d="M-16 10H16" :stroke="progress * 12 > n ? '#fff2ab' : '#755344'" stroke-width="5" />
        </g>
      </g>
      <g v-if="kind === 'milestone'">
        <g
          v-for="n in 15"
          :key="n"
          :transform="
            'translate(' + (42 * n - 48) + ' ' + (82 + ((17 * n) % 36)) + ')'
          "
        >
          <path d="M0 0H44V88H0Z" fill="#182735" />
          <path
            d="M7 12h6m7 0h6m6 0h6M7 25h6m7 0h6m6 0h6"
            stroke="#ffce71"
            stroke-width="6"
          />
        </g>
        <g
          v-for="(x, i) in [177, 405, 300, 520, 78]"
          :key="x"
          :transform="
            'translate(' +
            x +
            ' ' +
            (37 + ((i * 23) % 47)) +
            ') scale(' +
            Math.sqrt((progress * 2 + i * 0.37) % 1) +
            ')'
          "
          :opacity="1 - ((progress * 2 + i * 0.37) % 1)"
        >
          <path
            v-for="n in 16"
            :key="n"
            :transform="'rotate(' + n * 22.5 + ')'"
            d="M0 16V39M0 45V49"
            :stroke="['#fff4b1', '#ff9362', '#9af3f9'][i % 3]"
            stroke-width="3"
            stroke-linecap="round"
          />
        </g>
      </g>
      <path :d="'M0 ' + rail + 'H600v9H0Z'" fill="#271e20" />
      <path :d="'M0 ' + rail + 'H600'" stroke="#ffe1a3" stroke-width="3" />
      <g :transform="train">
        <Consist
          :engine="scene.engine"
          :cars="scene.cars"
          :road="distance / size"
        />
      </g>
      <template v-if="!scene.bridge">
        <path d="M0 172H600V190H0Z" fill="#362c28" />
        <path
          v-for="n in 31"
          :key="n"
          :d="'M' + (n * 20 - 20) + ' 174l-6 16'"
          stroke="#815438"
          stroke-width="10"
        />
      </template>
      <!-- The engine clears the shed door before the last lamp comes up. -->
      <g v-if="kind === 'debut'" shape-rendering="crispEdges">
        <path d="M0 0H58V165H0Z" fill="#191826" />
        <path d="M56 0h9v164h-9zM47 0h3v164h-3z" fill="#69433b" />
        <path d="M65 0h3v164h-3z" fill="#e3a05c" />
        <path d="M20 12v141m-9-141v141" stroke="#403449" stroke-width="5" />
        <path d="M56 6v154" stroke="#aa7b54" stroke-dasharray="3 12" stroke-width="3" />
      </g>
      <g v-if="kind === 'departure'" transform="translate(506 187)" shape-rendering="crispEdges">
        <!-- The guard signals with his handkerchief from the near platform. -->
        <path d="M-56 -3H70V5H-56Z" fill="#292233" />
        <path d="M-50 -20h25v17h-25zM-44 -32h22v12h-22z" fill="#9a502d" stroke="#312137" stroke-width="2" />
        <path d="M-45 -18v14m13-14v14m-7-27v9m11-9v9" stroke="#f9bd66" stroke-width="3" />
        <g transform="scale(1.6)">
          <use href="#traveler" color="#264675" />
          <path d="M-5 -35H5v2H-5zM0 -20h2v2H0zm0 5h2v2H0z" fill="#ffcf5b" />
          <g :transform="`translate(-4 -22) rotate(${-42 + Math.round(28 * Math.sin(progress * 32))})`">
            <path d="M-2 0h4v-11h-4z" fill="#264675" />
            <path d="M-2 -10h4v-3h-4z" fill="#ffbc80" />
            <path d="M-1 -13v-8h-5v-2h-6v8h5v2z" fill="#fff9d9" />
          </g>
        </g>
      </g>
      <g v-if="scene.bridge" shape-rendering="crispEdges">
        <g v-for="x in [0, 528]" :key="x" :transform="`translate(${x} 0)`">
          <use v-for="(coat, i) in ['#982f3a','#e69d36','#246575','#b34438']" :key="coat"
            href="#traveler" :x="10 + i * 16" :y="126 + (i % 2) * 5" :color="coat" />
          <path d="M0 126H72v7H0z" fill="#8e5438" />
        </g>
        <path d="M16 6Q300 53 584 6" stroke="#442532" stroke-width="2" fill="none" />
        <path v-for="n in 27" :key="n"
          :transform="`translate(${20 + n * 20} ${Math.round(29.5 - 23.5 * ((n - 14) / 14) ** 2)})`"
          :d="`M-7 0H7L${Math.round(Math.sin(progress * 19 + n) * 3)} 13Z`"
          :fill="['#c52d36','#fff4bf','#235286','#ffc149'][n % 4]" />
      </g>
      <g v-if="kind === 'departure' || scene.bridge">
        <use
          v-for="x in [0, 18, 580, 599]"
          :key="x"
          href="#fir"
          :transform="'translate(' + x + ' 91) scale(3)'"
        />
      </g>
    </svg>
    <figcaption role="status">
      <b>{{ scene.heading }}</b
      ><span>{{ scene.caption }}</span>
    </figcaption>
    <div
      class="progress"
      :style="{ transform: 'scaleX(' + progress + ')' }"
    ></div>
  </figure>
</template>
<style scoped>
.moment {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  width: min(560px, calc(100% - 32px));
  margin: 0;
  background: #122f2b;
  color: #fff4d1;
  border: 4px solid #122f2b;
  outline: 2px solid #ebbb68;
  box-shadow: 4px 5px 0 #19182999;
  z-index: 10;
}
svg {
  width: 100%;
  max-height: 26vh;
  display: block;
}
img {
  display: block;
  width: 100%;
}
.moment[data-scene='dysentery'] {
  width: min(420px, calc(100% - 32px), 60vh);
}
.moment.docked[data-scene='dysentery'] {
  width: calc(100% - 20px);
}
figcaption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px 14px;
  padding: 9px 12px;
  flex-wrap: wrap;
}
b {
  font: bold 21px Georgia;
}
span {
  font-size: 14px;
  color: #ffda91;
}
button {
  position: absolute;
  right: 5px;
  top: 5px;
  background: #15332f;
  color: white;
  border: 1px solid #ffe7a9;
  font: 24px/1 Arial;
  padding: 1px;
  width: 32px;
  height: 32px;
}
.progress {
  background: #ecb45c;
  height: 2px;
  transform-origin: left;
}
/* In the column beside the map, which is being drawn on. */
.moment.docked {
  position: relative;
  inset: auto;
  flex: none;
  transform: none;
  width: calc(100% - 20px);
  margin: 10px 10px 0;
}
.docked figcaption {
  padding: 6px 40px 6px 10px;
}
.docked b {
  font-size: 16px;
}
@media (max-height: 800px) {
  .docked svg {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  svg,
  .progress {
    display: none;
  }
  figcaption {
    padding-right: 46px;
  }
}
</style>
