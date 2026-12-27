<script setup lang="ts">
import { computed } from 'vue'
import { profile } from './locomotives'
import BritishSteam from './BritishSteam.vue'
import AfricanModern from './AfricanModern.vue'
import AfricanSteam from './AfricanSteam.vue'
import AustralianModern from './AustralianModern.vue'
import AustralianSteam from './AustralianSteam.vue'
import Garratt from './Garratt.vue'
import IndianModern from './IndianModern.vue'
import KitsonMeyer from './KitsonMeyer.vue'
import SouthAmericanModern from './SouthAmericanModern.vue'
import JapaneseSteam from './JapaneseSteam.vue'
import JapaneseModern from './JapaneseModern.vue'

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
    // The wheels that each side rod joins.
    sets: model.value.sets
      ? [wheels.slice(0, wheels.length / 2), wheels.slice(wheels.length / 2)]
      : [wheels],
    radius,
    angle,
    rodX: radius * 0.54 * Math.cos(angle),
    rodY: 80 - radius + radius * 0.54 * Math.sin(angle),
  }
})
// The rods are thinner on the smallest wheels.
const rod = computed(() => ((model.value.radius ?? 13) < 7 ? 2.4 : 4))
const smallRadius = computed(() => model.value.smallRadius ?? 7)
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
// Where each truck of a diesel or electric engine starts. A Re 6/6 has three.
const trucks = computed(() =>
  props.id === 're66' ? [4, 54, 104] : [10, 93],
)
const snouts = computed(() =>
  props.id === 'in-ef1' ? [9, 25, 41, 105, 121, 137] : [12, 34, 112, 134],
)
// These have no row of grilles along the side.
const smooth = computed(() =>
  ['crocodile', 'rounded', 'box', 'highspeed', 'gg1', 'bonnet'].includes(model.value.shape ?? ''),
)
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
      <!-- A Shay: a small boiler, a fuel bunk behind the cab, and three upright
           cylinders beside the firebox -->
      <g v-else-if="model.body === 'geared'" stroke="#132529" stroke-width="2">
        <path d="M107 30V18L101 11V6H121V11L115 18V30Z" fill="#283439" />
        <path d="M84 32V24Q90 17 96 24V32" fill="#bf843c" />
        <rect x="60" y="30" width="72" height="24" rx="6" fill="#29383a" />
        <path d="M84 30V54M108 30V54" stroke="#d39a56" />
        <path d="M4 38H28V60H4Z" :fill="model.paint" />
        <path d="M6 37Q10 29 16 34Q22 28 27 37Z" fill="#8a5a34" />
        <path d="M28 20H58V60H28Z" :fill="model.paint" />
        <path d="M24 20L29 13H57L62 20Z" fill="#17282b" />
        <path d="M34 26H52V40H34Z" fill="#ffdb8b" />
        <path
          v-for="n in 3"
          :key="n"
          :d="`M${53 + n * 9} 36H${60 + n * 9}V54H${53 + n * 9}ZM${56.5 + n * 9} 54V${69 + 2 * Math.sin(drivers.angle + n * 2)}`"
          fill="#8d9695"
        />
        <path d="M132 34H140V44H132Z" fill="#ffe49b" />
        <path d="M2 59H144" stroke="#ae4427" stroke-width="4" />
      </g>
      <JapaneseSteam v-else-if="model.japanese" :spec="model.japanese" />
      <AfricanSteam v-else-if="model.african" :spec="model.african" />
      <Garratt v-else-if="model.garratt" :spec="model.garratt" />
      <KitsonMeyer v-else-if="model.kitson" :paint="model.kitson" />
      <AustralianSteam
        v-else-if="model.cased"
        :id="id"
        :paint="model.paint"
        layer="body"
      />
      <!-- A continental engine: buffer beam and buffers, a plain chimney, rounded
           domes, a running plate and a cab with deep side sheets. -->
      <g v-else-if="model.buffers" stroke="#111718" stroke-width="1.6">
        <!-- Outside cylinder -->
        <path d="M112 62H132V72H112Z" fill="#20282b" />
        <path
          :d="`M${model.stack![0] - 5} ${boiler[0] + 2}V${model.stack![1]}H${model.stack![0] + 5}V${boiler[0] + 2}Z`"
          fill="#171d1f"
        />
        <path
          :d="`M${model.stack![0] - 6.5} ${model.stack![1] + 1}H${model.stack![0] + 6.5}`"
          stroke-width="3"
        />
        <path
          :d="`M62 ${boiler[0] + 1}V${boiler[0] - 4}Q62 ${boiler[0] - 9} 69 ${boiler[0] - 9}Q76 ${boiler[0] - 9} 76 ${boiler[0] - 4}V${boiler[0] + 1}ZM90 ${boiler[0] + 1}Q90 ${boiler[0] - 7} 96 ${boiler[0] - 7}Q102 ${boiler[0] - 7} 102 ${boiler[0] + 1}Z`"
          :fill="model.paint"
        />
        <rect
          x="34"
          :y="boiler[0]"
          width="98"
          :height="boiler[1]"
          rx="3"
          :fill="model.paint"
        />
        <!-- Smokebox -->
        <path
          :d="`M108 ${boiler[0]}H130Q134 ${boiler[0]} 134 ${boiler[0] + 4}V${boiler[0] + boiler[1]}H108Z`"
          fill="#1b2123"
        />
        <path
          v-if="model.prow"
          :d="`M134 ${boiler[0] + 3}L148 ${boiler[0] + boiler[1] / 2}L134 ${boiler[0] + boiler[1] - 3}Z`"
          fill="#1b2123"
        />
        <path
          :d="`M56 ${boiler[0]}V${boiler[0] + boiler[1]}M82 ${boiler[0]}V${boiler[0] + boiler[1]}M108 ${boiler[0]}V${boiler[0] + boiler[1]}`"
          stroke="#c9b27e"
          stroke-width="1"
        />
        <!-- Cab -->
        <path d="M4 61V24Q4 17 22 16Q40 17 44 22V61Z" :fill="model.paint" />
        <path d="M2 23Q20 11 46 21" fill="none" stroke-width="3.5" />
        <path d="M11 27H23V40H11ZM28 27H39V40H28Z" fill="#ffdb8b" />
        <path d="M8 46H40" stroke="#c9b27e" stroke-width="1" />
        <!-- Running plate, its red edge and the buffers -->
        <path d="M2 57H140V61H2Z" fill="#1b2123" />
        <path d="M44 61H136" stroke="#c2352a" stroke-width="2.5" />
        <path d="M136 53H142V68H136Z" fill="#c2352a" />
        <path d="M142 58H149M142 65H146" stroke-width="3" />
        <path d="M150 53V63" stroke-width="3" />
        <path v-if="!model.deflectors" d="M126 41H132V47H126Z" fill="#ffe49b" />
        <path v-else d="M110 20H131Q137 21 140 27V47H110Z" fill="#15191b" stroke="#8d9495" />
        <path d="M137 49H143V53H137Z" fill="#ffe49b" />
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
        <!-- Benkei's great funnel, with its lamp and bell -->
        <g v-else-if="id === 'benkei'" stroke="#142426" stroke-width="2">
          <path d="M112 32L103 6L108 0H124L129 6L120 32Z" fill="#283439" />
          <path d="M126 31V27H134V31M131 13H142V27H131Z" fill="#283439" />
          <path d="M142 14Q147 20 142 26Z" fill="#fff0b8" />
          <path d="M100 30V20H106V30" fill="none" stroke="#8a5a2a" />
          <path d="M98 27Q100 25 100 21Q103 17 106 21Q106 25 108 27Z" fill="#e0ac42" stroke-width="1.2" />
        </g>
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
              : id === 'benkei'
                ? 'M103 6H129'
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
          v-if="id !== 'benkei'"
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
          :cy="80 - smallRadius"
          :r="smallRadius"
          fill="#15272a"
          stroke="#a89675"
          stroke-width="1.4"
        />
        <circle
          :cx="x"
          :cy="80 - smallRadius"
          :r="smallRadius * 0.4"
          fill="#a87743"
        />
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
          v-for="n in model.discs ? 0 : 6"
          :key="n"
          d="M0 -11V11"
          :transform="'rotate(' + n * 30 + ')'"
          :stroke="
            model.spokes ?? (id === 'ten-wheeler' ? '#eb4d32' : '#b46543')
          "
          stroke-width="2"
        />
        <g v-if="model.discs">
          <circle r="10.5" fill="#4b565a" />
          <circle
            v-for="n in 6"
            :key="n"
            cy="-7"
            r="2.2"
            fill="#16272a"
            :transform="'rotate(' + n * 60 + ')'"
          />
        </g>
        <circle r="4" fill="#d69c43" />
      </g>
      <!-- A Shay has a turning shaft and gears where others have rods -->
      <g v-if="model.body === 'geared'">
        <path d="M8 71H130" stroke="#20282b" stroke-width="5" />
        <path
          d="M8 71H130"
          stroke="#f3dcac"
          stroke-width="2"
          stroke-dasharray="6 4"
          :stroke-dashoffset="-(road ?? 0)"
        />
        <path
          v-for="x in drivers.wheels"
          :key="x"
          :d="`M${x - 4} 66H${x + 4}V76H${x - 4}Z`"
          fill="#d69c43"
          stroke="#4e3d33"
        />
      </g>
      <g
        v-for="set in model.body === 'geared' ? [] : drivers.sets"
        :key="set[0]"
        :transform="`translate(${set[0] + drivers.rodX} ${drivers.rodY})`"
      >
        <path
          :d="
            'M0 0H' + (set.length > 1 ? set.at(-1)! - set[0] : 48)
          "
          stroke="#f3dcac"
          :stroke-width="rod"
          stroke-linecap="round"
        />
        <circle
          v-for="x in set"
          :key="x"
          :cx="x - set[0]"
          :r="rod * 0.45"
          fill="#4e3d33"
        />
      </g>
      <AustralianSteam
        v-if="model.cased"
        :id="id"
        :paint="model.paint"
        layer="front"
        :wheels="drivers.wheels"
        :radius="drivers.radius"
      />
    </g>
    <AfricanModern
      v-else-if="model.modern === 'africa'"
      :id="id"
      :paint="model.paint"
    />
    <AustralianModern
      v-else-if="model.modern === 'australia'"
      :id="id"
      :paint="model.paint"
    />
    <SouthAmericanModern
      v-else-if="model.modern === 'southamerica'"
      :id="id"
      :paint="model.paint"
    />
    <IndianModern
      v-else-if="model.modern === 'india'"
      :id="id"
      :paint="model.paint"
    />
    <JapaneseModern v-else-if="model.modern" :id="id" :paint="model.paint" />
    <g v-else-if="model.shape === 'crocodile'">
      <!-- Coupled wheels under each snout: two pairs, or three on an EF/1 -->
      <g v-for="x in snouts" :key="x">
        <circle
          :cx="x"
          cy="71"
          :r="snouts.length > 4 ? 7.6 : 9"
          fill="#1b292f"
          stroke="#c2432f"
          stroke-width="2"
        />
        <circle :cx="x" cy="71" r="3" fill="#d69c43" />
      </g>
      <path
        :d="`M${snouts[0]} 73H${snouts[snouts.length / 2 - 1]}M${snouts[snouts.length / 2]} 73H${snouts.at(-1)}`" stroke="#f3dcac" stroke-width="3.5" />
      <path
        d="M2 63V46Q4 36 16 35L45 30V63ZM146 63V46Q144 36 132 35L103 30V63Z"
        :fill="model.paint"
        stroke="#241a12"
        stroke-width="2"
      />
      <path
        d="M47 63V20Q48 15 55 15H93Q100 15 101 20V63Z"
        :fill="model.paint"
        stroke="#241a12"
        stroke-width="2"
      />
      <path
        d="M54 23H66V36H54ZM68 23H80V36H68ZM82 23H94V36H82Z"
        fill="#ffdb8b"
        stroke="#241a12"
        stroke-width="1.6"
      />
      <path
        d="M10 40V60M18 39V60M26 37V60M122 37V60M130 39V60M138 40V60"
        stroke="#3d2a1a"
        stroke-width="2"
      />
      <path
        d="M62 15L74 8L66 2M62 1H72M88 15L76 8L84 2M78 1H88"
        fill="none"
        stroke="#222c30"
        stroke-width="1.8"
      />
      <path d="M2 63H146" stroke="#241a12" stroke-width="3" />
    </g>
    <g v-else-if="model.shape === 'gg1'">
      <!-- Six large wheels between two small pairs -->
      <g v-for="x in [37, 53, 69, 85, 101, 117]" :key="x">
        <circle
          :cx="x"
          cy="71"
          r="7.6"
          fill="#1b292f"
          stroke="#998d7b"
          stroke-width="1.5"
        />
        <circle :cx="x" cy="71" r="3" fill="#d69c43" />
      </g>
      <g v-for="x in [9, 23, 131, 145]" :key="x">
        <circle :cx="x" cy="74" r="6" fill="#1b292f" stroke="#998d7b" />
        <circle :cx="x" cy="74" r="2" fill="#b9ad92" />
      </g>
      <!-- One collector is raised, and the other folded -->
      <path
        d="M30 33L20 20L30 6M22 5H38M112 32L124 30L136 32M116 28H132"
        fill="none"
        stroke="#222c30"
        stroke-width="2"
      />
      <path
        d="M3 65V48Q4 37 16 35L50 31L57 18H97L104 31L138 35Q150 37 151 48V65Z"
        :fill="model.paint"
        stroke="#14201c"
        stroke-width="2"
      />
      <path d="M60 22H70V32H57ZM84 22H94L97 32H84Z" fill="#ffdb8b" stroke="#14201c" />
      <path
        d="M5 47Q24 42 48 48H106Q130 42 149 47M5 50Q24 45 48 51H106Q130 45 149 50M5 53Q24 48 48 54H106Q130 48 149 53"
        fill="none"
        stroke="#e0b857"
        stroke-width="1.1"
      />
      <circle cx="146" cy="41" r="2.4" fill="#fff3ac" />
    </g>
    <g v-else-if="!model.british">
      <!-- An E 18 rides on four large wheels, with a small one at each end. -->
      <g v-if="id === 'e18'">
        <g v-for="x in [39, 62, 87, 110]" :key="x">
          <circle
            :cx="x"
            cy="69"
            r="11"
            fill="#1b292f"
            stroke="#c2352a"
            stroke-width="2"
          />
          <circle :cx="x" cy="69" r="3.5" fill="#d69c43" />
        </g>
        <g v-for="x in [15, 134]" :key="x">
          <circle
            :cx="x"
            cy="73"
            r="7"
            fill="#1b292f"
            stroke="#998d7b"
            stroke-width="1.4"
          />
          <circle :cx="x" cy="73" r="2.6" fill="#b9ad92" />
        </g>
      </g>
      <g
        v-for="x in id === 'e18' ? [] : trucks"
        :key="x"
        :transform="'translate(' + x + ' 0)'"
      >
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
      <rect
        v-if="trucks.length < 3 && id !== 'e18'"
        x="61"
        y="64"
        width="27"
        height="11"
        fill="#425154"
      />
      <g v-if="model.shape === 'highspeed'">
        <!-- The long low nose, on the right -->
        <path
          d="M2 66V24Q2 18 10 18H72Q90 19 104 31L142 52Q154 58 150 66Z"
          :fill="model.paint"
          stroke="#2a2f31"
          stroke-width="1.6"
        />
        <path
          v-if="id === 'eurostar'"
          d="M104 31L142 52Q154 58 150 66H112Z"
          fill="#f0c52e"
        />
        <path
          :d="id === 'eurostar' ? 'M2 22H76L84 33H2Z' : 'M2 34H92L126 50H146L150 56H2Z'"
          :fill="id === 'eurostar' ? '#24365e' : '#c9cdcb'"
        />
        <path d="M2 57H149" stroke="#f7f4ea" stroke-width="3" />
        <path d="M80 23Q92 25 102 34L88 34Q84 28 80 23Z" fill="#1d3038" />
        <path d="M12 24H34V31H12ZM40 24H62V31H40Z" fill="#243842" />
        <path d="M28 18L38 10L28 2M21 1H36" fill="none" stroke="#222c30" stroke-width="2" />
        <circle cx="143" cy="60" r="2.4" fill="#fff3ac" />
      </g>
      <g v-else-if="model.shape === 'bonnet'">
        <path
          d="M3 61V42Q4 35 13 34L21 19H129L137 34Q146 35 147 42V61Z"
          :fill="model.paint"
          stroke="#152a32"
          stroke-width="2"
        />
        <path d="M4 52H146V60H4Z" fill="#8fb04a" />
        <path
          d="M17 32L22 22H30V32ZM133 32L128 22H120V32Z"
          fill="#213a47"
          stroke="#e6e3d5"
        />
        <path d="M50 19V15H100V19Z" fill="#36464c" />
        <path d="M44 27H62V39H44ZM88 27H106V39H88Z" fill="#1f3035" />
        <path d="M47 30H59M47 33H59M47 36H59M91 30H103M91 33H103M91 36H103" stroke="#5d6f72" />
        <circle cx="143" cy="46" r="2.2" fill="#fff3ac" />
        <path d="M3 56H-1M147 56H151" stroke="#565f62" stroke-width="3" />
        <path d="M-1.5 51V61M151.5 51V61" stroke="#b9c0c2" stroke-width="2.6" />
      </g>
      <g v-else-if="model.shape === 'rounded'">
        <path
          d="M4 61V36Q5 20 24 19H124Q143 20 145 36V61Z"
          :fill="model.paint"
          stroke="#18292e"
          stroke-width="2"
        />
        <path d="M22 21H126" stroke="#c9cdcb" stroke-width="4" />
        <path d="M10 26H24V36H8ZM125 26H139L141 36H125Z" fill="#213a47" />
        <path
          v-if="!model.electric"
          d="M108 42L127 57L146 42"
          fill="none"
          stroke="#dfe3e0"
          stroke-width="3"
        />
        <path d="M6 57H144" :stroke="model.band ?? '#c9cdcb'" stroke-width="2" />
        <!-- A WCM-1 has its doors in the middle of the body. -->
        <path
          v-if="id === 'in-wcm1'"
          d="M5 45H145M66 27H74V57H66ZM80 27H88V57H80Z"
          fill="none"
          :stroke="model.band"
          stroke-width="1.8"
        />
      </g>
      <g v-else-if="model.shape === 'box'">
        <path
          d="M4 61V22L12 18H136L144 22V61Z"
          :fill="model.paint"
          stroke="#18292e"
          stroke-width="2"
        />
        <path d="M8 25H20V36H8ZM128 25H140V36H128Z" fill="#213a47" />
        <path d="M5 49H143" :stroke="model.band ?? '#e8e4d6'" stroke-width="3" />
      </g>
      <g v-if="model.electric && model.shape !== 'highspeed'">
        <path
          d="M32 18L42 10L32 2L22 10ZM25 1H40M108 18L118 10L108 2L98 10ZM101 1H116"
          fill="none"
          stroke="#222c30"
          stroke-width="2"
        />
      </g>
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
        <path d="M7 49H142" :stroke="model.band ?? '#fcdc85'" stroke-width="5" />
        <path
          d="M3 58V45H143V59M18 59V45M90 59V45"
          fill="none"
          stroke="#192b30"
          stroke-width="1.6"
        />
      </g>
      <g v-else-if="smooth"></g>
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
        v-for="x in smooth
          ? []
          : model.shape === 'twin'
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
