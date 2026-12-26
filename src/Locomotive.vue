<script setup lang="ts">
import { computed } from 'vue'
import { profile } from './locomotives'

const props = defineProps<{ id: string; road?: number }>()
const body = computed(() => profile(props.id))
// Early engines are drawn smaller, from the coupling and the rail.
const shrink = computed(() => {
  const model = body.value
  const size = 'size' in model ? model.size : 1
  return 'translate(0 ' + 80 * (1 - size) + ') scale(' + size + ')'
})
const drivers = computed(() => {
  const model = body.value
  if (!('wheels' in model)) return null
  const { wheels, radius } = model
  const size = 'size' in model ? model.size : 1
  const angle = (props.road ?? 0) / (radius * size)
  return {
    wheels,
    radius,
    size,
    angle,
    rodX: wheels[0] + radius * 0.54 * Math.cos(angle),
    rodY: 80 - radius + radius * 0.54 * Math.sin(angle),
  }
})
</script>

<template>
  <svg viewBox="-3 -2 160 85" aria-hidden="true" stroke-linejoin="round">
    <path d="M0 61H148V66H0Z" fill="#1a2427" :transform="shrink" />
    <g v-if="drivers" :transform="shrink">
      <!-- Pilot, boiler, domes and stack -->
      <path
        d="M122 60L150 78H129L122 65Z"
        fill="#a6432b"
        stroke="#502b20"
        stroke-width="2"
      />
      <path
        d="M128 67L134 77M133 69L140 77"
        stroke="#e9ae63"
        stroke-width="2"
      />
      <path d="M113 37V19H122V37Z" fill="#19272c" />
      <path
        v-if="id === 'sparrow'"
        d="M113 24L104 13V6H131V13L122 24Z"
        fill="#283439"
        stroke="#142426"
        stroke-width="2"
      />
      <path
        v-else-if="id === 'red-swift'"
        d="M112 25L109 5H126L123 25Z"
        fill="#222c30"
      />
      <path
        v-else-if="drivers.size < 1"
        d="M114 20V3H121V20Z"
        fill="#222c30"
      />
      <path v-else d="M110 23V14H125V23Z" fill="#1c292e" />
      <path
        :d="
          id === 'sparrow'
            ? 'M104 8H131'
            : id === 'red-swift'
              ? 'M108 6H127'
              : drivers.size < 1
                ? 'M111 4H124'
                : 'M109 15H126'
        "
        stroke="#d59944"
        stroke-width="3"
      />
      <path
        d="M56 36V24Q57 13 72 20L74 36M84 35V26Q91 16 99 26V35"
        fill="#bf843c"
        stroke="#513a28"
        stroke-width="1.6"
      />
      <rect
        x="32"
        :y="id === 'ox' ? 22 : 30"
        width="102"
        :height="id === 'ox' ? 36 : 28"
        rx="7"
        :fill="
          id === 'meteor' || id === 'ox' || drivers.size < 1
            ? body.paint
            : '#29383a'
        "
        stroke="#112228"
        stroke-width="2"
      />
      <path
        d="M45 35H126"
        stroke="#fff6ce"
        stroke-opacity=".35"
        stroke-width="3"
      />
      <path
        d="M51 30V57M78 30V57M104 30V57M126 30V57"
        stroke="#d39a56"
        stroke-width="2"
      />
      <path
        v-if="id === 'drover'"
        d="M39 32H98V56H39Z"
        :fill="body.paint"
        stroke="#231f1b"
        stroke-width="2"
      />
      <path
        v-if="id === 'meteor'"
        d="M39 43H134"
        stroke="#f7c864"
        stroke-width="4"
      />
      <path
        v-if="id === 'ox'"
        d="M44 25H126V28H44ZM52 48H123V55H52Z"
        fill="#172427"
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
      <path
        d="M4 21H44V60H4Z"
        :fill="body.paint"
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
      <path d="M2 59H141" stroke="#ae4427" stroke-width="5" />
      <path d="M2 56H141" stroke="#f6c471" stroke-width="2" />
      <g
        v-for="x in id === 'ox' || id === 'drover' ? [124] : [114, 132]"
        :key="x"
      >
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
        :transform="
          'translate(' +
          x +
          ' ' +
          (80 - drivers.radius) +
          ') rotate(' +
          (drivers.angle * 180) / Math.PI +
          ') scale(' +
          drivers.radius / 13 +
          ')'
        "
      >
        <circle r="13" fill="#16272a" stroke="#d9c39b" stroke-width="1.5" />
        <path
          v-for="n in 6"
          :key="n"
          d="M0 -11V11"
          :transform="'rotate(' + n * 30 + ')'"
          :stroke="id === 'red-swift' ? '#eb4d32' : '#b46543'"
          stroke-width="2"
        />
        <circle r="4" fill="#d69c43" />
      </g>
      <g :transform="'translate(' + drivers.rodX + ' ' + drivers.rodY + ')'">
        <path
          :d="'M0 0H' + (drivers.wheels.at(-1)! - drivers.wheels[0])"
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
    <g v-else>
      <g v-for="x in [10, 93]" :key="x" :transform="'translate(' + x + ' 0)'">
        <path d="M0 63H46L42 73H4Z" fill="#36464c" />
        <g v-for="axle in id === 'titan' ? [7, 23, 39] : [7, 39]" :key="axle">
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
      <g v-if="id === 'titan'">
        <path
          d="M6 60V30H94V16H126V38H143V60Z"
          :fill="body.paint"
          stroke="#1b2c30"
          stroke-width="2"
        />
        <path
          d="M90 16H130M28 28H43M65 28H76"
          stroke="#252e33"
          stroke-width="5"
        />
        <path
          d="M99 22H108V34H99ZM112 22H121V34H112Z"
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
      <g v-else-if="id === 'blue-arrow'">
        <path
          d="M4 61V29Q5 19 16 19H107Q119 19 131 37Q145 39 146 60Z"
          :fill="body.paint"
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
          v-for="x in [60, 74, 88]"
          :key="x"
          :cx="x"
          cy="33"
          r="4"
          stroke="#d2decd"
          fill="#173039"
        />
        <path d="M11 49H79M11 54H79" stroke="#7cb1bf" stroke-width="2" />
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
          d="M4 61V25H91C112 25 125 35 148 53L151 61Z"
          :fill="body.paint"
          stroke="#152a32"
          stroke-width="2"
        />
        <path d="M5 44H119L145 54H5Z" fill="#922f37" />
        <path d="M87 29H104L124 40H87Z" fill="#213a47" />
        <path d="M13 58H144" stroke="#bd8e3d" stroke-width="2" />
      </g>
      <path
        v-for="x in [14, 20, 26, 32, 38, 44]"
        :key="x"
        :d="'M' + x + ' 31v10'"
        stroke="#1f3035"
        stroke-width="3"
      />
      <path d="M2 61H147" stroke="#13272f" stroke-width="4" />
    </g>
  </svg>
</template>
