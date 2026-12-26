<script setup lang="ts">
import { computed } from 'vue'
import { profile } from './locomotives'
import BritishSteam from './BritishSteam.vue'

const props = defineProps<{ id: string; road?: number }>()
const model = computed(() => profile(props.id))
const size = computed(() => model.value.size ?? 1)
// Early engines are drawn smaller, from the coupling and the rail.
const shrink = computed(
  () => `translate(0 ${80 * (1 - size.value)}) scale(${size.value})`,
)
const drivers = computed(() => {
  const { wheels, radius = 13 } = model.value
  if (!wheels) return null
  const angle = (props.road ?? 0) / (radius * size.value)
  return {
    wheels,
    radius,
    angle,
    rodX: wheels[0] + radius * 0.54 * Math.cos(angle),
    rodY: 80 - radius + radius * 0.54 * Math.sin(angle),
  }
})
const small = computed(() => [
  ...(model.value.lead ?? []),
  ...(model.value.trail ?? []),
])
// The boiler of an engine that lies down: its top and height.
const boiler = computed(
  () =>
    ({ slim: [35, 21], plain: [30, 28], camel: [28, 30], heavy: [23, 34] })[
      model.value.body as string
    ] ?? [30, 28],
)
// The beams above a Grasshopper rock as the wheels turn.
const beam = computed(() => 5 * Math.sin(drivers.value?.angle ?? 0))
const painted = computed(() =>
  ['slim', 'camel', 'heavy'].includes(model.value.body ?? ''),
)
const axles = computed(() => (model.value.axles === 3 ? [7, 23, 39] : [9, 37]))
</script>

<template>
  <svg viewBox="-3 -2 160 85" aria-hidden="true" stroke-linejoin="round">
    <BritishSteam
      v-if="model.british"
      :spec="model.british"
      :road="road ?? 0"
      :size="size"
    />
    <path
      v-if="!model.british"
      d="M0 61H148V66H0Z"
      fill="#1a2427"
      :transform="shrink"
    />
    <g v-if="drivers && !model.british" :transform="shrink">
      <!-- An upright boiler on an open platform -->
      <g v-if="model.body === 'upright'" stroke="#132529" stroke-width="2">
        <path d="M8 55H140V63H8Z" fill="#8a5a34" />
        <path d="M12 55V38M136 55V38M118 38H136" fill="none" />
        <g v-if="id === 'best-friend'">
          <path d="M34 14V0H46V14Z" fill="#222c30" />
          <path d="M24 55V30Q24 14 40 14Q56 14 56 30V55Z" :fill="model.paint" />
          <path
            d="M24 34H56M24 46H56"
            stroke="#e7b46c"
            stroke-width="2.4"
          />
          <!-- Water tank and wood box -->
          <path d="M74 34H114V55H74Z" fill="#a6432b" />
          <path d="M74 41H114M74 48H114" stroke="#e7b46c" stroke-width="1.5" />
          <path d="M56 50H74" stroke="#d39a56" stroke-width="4" />
        </g>
        <g v-else>
          <path d="M64 12V0H76V12Z" fill="#222c30" />
          <path d="M50 55V18Q50 12 58 12H82Q90 12 90 18V55Z" :fill="model.paint" />
          <path
            d="M50 24H90M50 36H90M50 47H90"
            stroke="#e7b46c"
            stroke-width="2"
          />
          <!-- The legs -->
          <g fill="none" stroke="#28383c" stroke-width="3.4">
            <path
              :d="`M34 ${10 + beam}L70 8L108 ${10 - beam}M34 ${10 + beam}V55M108 ${10 - beam}V55`"
            />
          </g>
          <path d="M100 32H116V55H100Z" fill="#a87743" />
        </g>
      </g>
      <g v-else>
        <!-- Pilot, stack, domes and boiler -->
        <path
          d="M130 60L150 78H133L126 65Z"
          fill="#a6432b"
          stroke="#502b20"
          stroke-width="2"
        />
        <path d="M113 37V19H122V37Z" fill="#19272c" />
        <path v-if="model.body === 'slim'" d="M114 36V3H121V36Z" fill="#222c30" />
        <path
          v-else-if="model.stack![1] < 10"
          d="M113 24L104 13V6H131V13L122 24Z"
          fill="#283439"
          stroke="#142426"
          stroke-width="2"
        />
        <path v-else d="M110 26V14H125V26Z" fill="#1c292e" />
        <path
          :d="
            model.body === 'slim'
              ? 'M111 4H124'
              : model.stack![1] < 10
                ? 'M104 8H131'
                : 'M109 15H126'
          "
          stroke="#d59944"
          stroke-width="3"
        />
        <path
          v-if="model.body === 'slim'"
          d="M20 38V20Q20 12 31 12Q42 12 42 20V38Z"
          fill="#bf843c"
          stroke="#513a28"
          stroke-width="1.6"
        />
        <path
          v-else-if="model.body !== 'camel'"
          d="M56 36V24Q57 13 72 20L74 36M84 35V26Q91 16 99 26V35"
          fill="#bf843c"
          stroke="#513a28"
          stroke-width="1.6"
        />
        <rect
          :x="model.body === 'camel' ? 14 : 32"
          :y="boiler[0]"
          :width="model.body === 'camel' ? 120 : 102"
          :height="boiler[1]"
          rx="7"
          :fill="painted ? model.paint : '#29383a'"
          stroke="#112228"
          stroke-width="2"
        />
        <path
          :d="`M45 ${boiler[0] + 5}H126`"
          stroke="#fff6ce"
          stroke-opacity=".35"
          stroke-width="3"
        />
        <path
          :d="
            [51, 78, 104, 126]
              .map((x) => `M${x} ${boiler[0]}V${boiler[0] + boiler[1] - 1}`)
              .join('')
          "
          stroke="#d39a56"
          stroke-width="2"
        />
        <path d="M42 49H132" stroke="#f8d69b" stroke-width="1.2" />
        <rect
          x="132"
          y="31"
          width="10"
          height="11"
          rx="2"
          fill="#ffe49b"
          stroke="#242826"
          stroke-width="2"
        />
        <!-- The cab, which a Camel carries on its back -->
        <g v-if="model.body === 'camel'">
          <path
            d="M50 5H90V32H50Z"
            fill="#a6432b"
            stroke="#132529"
            stroke-width="2"
          />
          <path d="M46 6L51 0H89L94 6Z" fill="#17282b" />
          <path
            d="M56 11H67V23H56ZM73 11H84V23H73Z"
            fill="#ffdb8b"
            stroke="#122526"
            stroke-width="2"
          />
          <path d="M4 40H16V60H4Z" fill="#29383a" />
        </g>
        <path
          v-else-if="model.body === 'slim'"
          d="M4 60V36M4 38H20"
          fill="none"
          stroke="#132529"
          stroke-width="3"
        />
        <g v-else>
          <path
            d="M4 21H44V60H4Z"
            :fill="model.paint"
            stroke="#132529"
            stroke-width="2"
          />
          <path d="M0 21L5 14H43L49 21Z" fill="#17282b" />
          <path d="M5 23H43M6 45H42" stroke="#e7b46c" stroke-width="1.5" />
          <path
            d="M10 27H21V41H10ZM26 27H37V41H26Z"
            fill="#ffdb8b"
            stroke="#122526"
            stroke-width="2"
          />
        </g>
        <path d="M2 59H141" stroke="#ae4427" stroke-width="5" />
        <path d="M2 56H141" stroke="#f6c471" stroke-width="2" />
      </g>
      <g v-for="x in small" :key="'small' + x">
        <circle
          :cx="x"
          cy="73"
          r="7"
          fill="#15272a"
          stroke="#a89675"
          stroke-width="1.4"
        />
        <circle :cx="x" cy="73" r="2.8" fill="#a87743" />
      </g>
      <g
        v-for="x in drivers.wheels"
        :key="x"
        :transform="`translate(${x} ${80 - drivers.radius}) rotate(${
          (drivers.angle * 180) / Math.PI
        }) scale(${drivers.radius / 13})`"
      >
        <circle r="13" fill="#16272a" stroke="#d9c39b" stroke-width="1.5" />
        <path
          v-for="n in 6"
          :key="n"
          d="M0 -11V11"
          :transform="'rotate(' + n * 30 + ')'"
          :stroke="id === 'ten-wheeler' ? '#eb4d32' : '#b46543'"
          stroke-width="2"
        />
        <circle r="4" fill="#d69c43" />
      </g>
      <g :transform="`translate(${drivers.rodX} ${drivers.rodY})`">
        <path
          :d="
            'M0 0H' +
            (drivers.wheels.length > 1
              ? drivers.wheels.at(-1)! - drivers.wheels[0]
              : 48)
          "
          stroke="#f3dcac"
          stroke-width="4"
          stroke-linecap="round"
        />
        <circle
          v-for="x in drivers.wheels"
          :key="x"
          :cx="x - drivers.wheels[0]"
          r="1.8"
          fill="#4e3d33"
        />
      </g>
    </g>
    <g v-else-if="!model.british">
      <g v-for="x in [10, 93]" :key="x" :transform="'translate(' + x + ' 0)'">
        <path d="M0 63H46L42 73H4Z" fill="#36464c" />
        <g v-for="axle in axles" :key="axle">
          <circle
            :cx="axle"
            cy="73"
            r="7"
            fill="#1b292f"
            stroke="#998d7b"
            stroke-width="1.4"
          />
          <circle :cx="axle" cy="73" r="3" fill="#b9ad92" />
        </g>
        <path d="M4 67H42" stroke="#7c8177" stroke-width="3" />
      </g>
      <rect x="61" y="64" width="27" height="11" fill="#425154" />
      <g v-if="model.shape === 'hood'">
        <path
          :d="
            model.axles === 3
              ? 'M4 60V26H96V14H126V34H145V60Z'
              : 'M6 60V30H94V16H126V30H143V60Z'
          "
          :fill="model.paint"
          stroke="#1b2c30"
          stroke-width="2"
        />
        <path
          :d="
            model.axles === 3
              ? 'M92 14H130M16 23H30M36 23H50M64 23H84'
              : 'M90 16H130M28 28H43M65 28H76'
          "
          stroke="#252e33"
          stroke-width="5"
        />
        <path
          d="M101 21H109V33H101ZM113 21H121V33H113Z"
          fill="#233940"
          stroke="#f5cc81"
        />
        <path d="M7 49H142" stroke="#fcdc85" stroke-width="5" />
        <path
          d="M3 58V45H143V59M18 59V45M90 59V45"
          fill="none"
          stroke="#192b30"
          stroke-width="1.6"
        />
      </g>
      <g v-else-if="model.shape === 'twin'">
        <path
          d="M4 61V32L14 20H136L146 32V61Z"
          :fill="model.paint"
          stroke="#152a32"
          stroke-width="2"
        />
        <path
          d="M4 61V32L14 20H24V61ZM146 61V32L136 20H126V61Z"
          fill="#e8c23a"
          stroke="#152a32"
        />
        <path d="M9 30L15 23H22V34H9ZM141 30L135 23H128V34H141Z" fill="#213a47" />
        <path d="M24 52H126" stroke="#e6e3d5" stroke-width="3" />
        <path d="M46 20V16H104V20Z" fill="#36464c" />
        <path d="M4 56H-1M146 56H151" stroke="#565f62" stroke-width="3" />
        <path d="M-1.5 51V61M151.5 51V61" stroke="#b9c0c2" stroke-width="2.6" />
      </g>
      <g v-else-if="model.shape === 'streamlined'">
        <path
          d="M4 61V29Q5 19 16 19H107Q119 19 131 37Q145 39 146 60Z"
          :fill="model.paint"
          stroke="#18292e"
          stroke-width="2"
        />
        <path
          d="M8 23H112M5 42H88L118 53H144"
          stroke="#ffdb98"
          stroke-width="3"
          fill="none"
        />
        <path d="M99 27H119L126 37H99Z" stroke="#dfe9d0" fill="#172b37" />
        <circle
          v-for="x in model.axles === 3 ? [60, 74, 88] : [64, 84]"
          :key="x"
          :cx="x"
          cy="33"
          r="4"
          stroke="#d2decd"
          fill="#173039"
        />
        <path d="M11 49H79M11 54H79" stroke="#dfe9d0" stroke-width="2" />
        <circle
          v-for="x in [134, 140]"
          :key="x"
          :cx="x"
          cy="44"
          r="2.6"
          fill="#fff3ac"
        />
      </g>
      <g v-else>
        <path
          d="M4 61V22H120L128 38H146V61Z"
          :fill="model.paint"
          stroke="#152a32"
          stroke-width="2"
        />
        <path d="M5 44H145V54H5Z" fill="#922f37" />
        <path d="M100 26H117L123 37H100Z" fill="#213a47" />
        <path d="M13 58H144" stroke="#bd8e3d" stroke-width="2" />
        <path d="M54 22V18H90V22Z" fill="#36464c" />
        <circle cx="141" cy="42" r="2.4" fill="#ffe49b" stroke="#152a32" />
      </g>
      <path
        v-for="x in model.shape === 'twin'
          ? [52, 58, 64, 86, 92, 98]
          : [14, 20, 26, 32, 38, 44]"
        :key="x"
        :d="'M' + x + ' 31v10'"
        stroke="#1f3035"
        stroke-width="3"
      />
      <path d="M2 61H147" stroke="#13272f" stroke-width="4" />
    </g>
  </svg>
</template>
