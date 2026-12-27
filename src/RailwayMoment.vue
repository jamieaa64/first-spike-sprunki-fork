<script setup lang="ts">
import { computed } from 'vue'
import type { Moment } from './moments'
import Consist from './Consist.vue'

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
  if (kind.value === 'debut') return 184 - 310 * (1 - p) ** 4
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
    <svg viewBox="0 0 600 190" aria-hidden="true">
      <defs>
        <linearGradient id="skyline" x2="0" y2="1">
          <stop
            :stop-color="
              night ? '#102839' : scene.bridge ? '#3d8aaa' : '#a45353'
            "
          />
          <stop
            offset=".64"
            :stop-color="
              night ? '#485579' : scene.bridge ? '#ffe9b7' : '#ffc268'
            "
          />
          <stop offset="1" :stop-color="night ? '#c06951' : '#fff3af'" />
        </linearGradient>
        <linearGradient id="lit" x2="0" y2="1">
          <stop stop-color="#fff9d8" stop-opacity=".7" />
          <stop offset="1" stop-color="#ffeab2" stop-opacity=".05" />
        </linearGradient>
        <g id="fir">
          <path d="M0 0l-10 20h5l-11 17H16L6 20H11Z" fill="#213e39" />
        </g>
      </defs>
      <path fill="url(#skyline)" d="M0 0H600V190H0Z" />
      <circle
        :cx="night ? 96 : 460"
        :cy="night ? 39 : 65"
        :r="night ? 20 : 36"
        fill="#fff3bd"
      />
      <g
        v-if="!night"
        :transform="'translate(' + -progress * 36 + ' 0)'"
        stroke="#fff9df"
        stroke-linecap="round"
        opacity=".72"
      >
        <path
          d="M65 35h64m8 0h14m224 18h104m6 0h37M212 24h56m230 6h84"
          stroke-width="5"
        />
        <path d="M87 27h44m263 34h101m-208-21h71" stroke-width="3" />
      </g>
      <path
        d="M0 90L72 52l44 18 77-41 68 64 68-40 41 32 63-15 54 22 61-47 52 33V190H0Z"
        :fill="night ? '#283650' : '#697b77'"
      />
      <path
        v-if="!night"
        d="M149 52l44-23 28 26-27-13-8 6-1-7ZM522 65l26-20 26 17-28-8Z"
        fill="#ffedc8"
      />
      <path
        d="M0 98Q89 62 202 89T382 92T600 89V190H0Z"
        :fill="night ? '#162b38' : '#376461'"
      />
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
      <g v-if="kind === 'departure'">
        <path d="M-20 65H204V167H-20Z" fill="#a5422e" />
        <path d="M-20 62L2 29H192L219 62Z" fill="#29373c" />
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
        <g stroke="#292627" stroke-width="5">
          <path d="M414 162V43" />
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
          fill="#8af394"
          stroke="#173532"
          stroke-width="3"
        />
      </g>
      <g v-if="kind === 'debut'">
        <path d="M0 0H600V166H0Z" fill="#142229" />
        <path
          v-for="n in 12"
          :key="n"
          :d="'M' + (n * 52 - 58) + ' 28h46v74h-46Z'"
          fill="#335361"
          stroke="#10242a"
          stroke-width="4"
        />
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
            :opacity="Math.min(1, progress * 5)"
          />
          <path d="M-16 10H16" stroke="#fff2ab" stroke-width="5" />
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
  position: fixed;
  /* Above the line for messages. */
  bottom: max(3vh, 64px);
  left: calc(50% - 182px);
  transform: translateX(-50%);
  width: min(560px, calc(100vw - 32px));
  margin: 0;
  background: #122f2b;
  color: #fff4d1;
  border: 4px solid #122f2b;
  outline: 2px solid #ebbb68;
  box-shadow: 0 9px 30px #122f2b66;
  z-index: 10;
}
svg {
  width: 100%;
  max-height: 26vh;
  display: block;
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
@media (max-width: 970px) {
  .moment {
    left: 50%;
  }
}
/* Leave the entire survey and its square readout available for placing track. */
.moment.docked {
  position: relative;
  inset: auto;
  transform: none;
  width: 100%;
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}
.docked svg {
  flex: 0 1 300px;
  min-width: 0;
  margin: auto;
}
.docked figcaption {
  flex: 1 1 280px;
  padding-right: 46px;
}
.docked .progress {
  width: 100%;
}
/* A new locomotive has a window of its own. */
.moment.debut {
  display: block;
  margin: 0;
  border: 0;
  outline: 0;
  box-shadow: none;
}
.debut svg {
  max-height: 60vh;
}
.debut figcaption {
  padding: 12px 18px;
}
@media (max-width: 620px) {
  .docked figcaption {
    order: -1;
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
  .debut svg {
    display: block;
  }
}
</style>
