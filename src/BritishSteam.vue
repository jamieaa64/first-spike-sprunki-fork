<script setup lang="ts">
import { computed } from 'vue'
import type { British } from './locomotives'

// Our own drawings of British steam engines: buffers at each end, no pilot or
// headlamp, and boilers, chimneys and cabs shaped for each type. Faces right,
// with the rail at 80. There is no tender.
const props = defineProps<{ spec: British; road: number; size: number }>()
const ink = '#14191b'
const brass = '#d9a93f'
const copper = '#c4703a'
const angle = computed(() => props.road / (props.spec.radius * props.size))
const hub = computed(() => 80 - props.spec.radius)
const throwX = computed(() => props.spec.radius * 0.5 * Math.cos(angle.value))
const throwY = computed(() => props.spec.radius * 0.5 * Math.sin(angle.value))
// Where the running plate lies.
const deck = computed(() => props.spec.deck ?? 59)
const boiler = computed(() => {
  const [from, to, top, height] = props.spec.boiler
  return { from, to, top, height, bottom: top + height }
})
// A splasher is the cover over the top of a driving wheel.
const arc = (x: number, r: number) =>
  `M${x - r} ${deck.value}V${hub.value}A${r} ${r} 0 0 1 ${x + r} ${hub.value}V${deck.value}Z`
</script>

<template>
  <g :transform="`translate(0 ${80 * (1 - size)}) scale(${size})`">
    <!-- Frames -->
    <path :d="`M8 ${deck}H142V66H8Z`" :fill="spec.frame" :stroke="ink" />

    <g v-if="!spec.casing">
      <!-- Chimney: a narrow pipe, often with a copper or brass cap -->
      <path
        :d="`M${spec.chimney[0] - spec.chimney[2] / 2} ${boiler.top + 2}L${
          spec.chimney[0] - spec.chimney[2] / 2 + 1
        } ${spec.chimney[1] + 3}H${
          spec.chimney[0] + spec.chimney[2] / 2 - 1
        }L${spec.chimney[0] + spec.chimney[2] / 2} ${boiler.top + 2}Z`"
        :fill="ink"
      />
      <path
        :d="`M${spec.chimney[0] - spec.chimney[2] / 2 - 1} ${spec.chimney[1]}H${
          spec.chimney[0] + spec.chimney[2] / 2 + 1
        }L${spec.chimney[0] + spec.chimney[2] / 2 - 1} ${
          spec.chimney[1] + 4
        }H${spec.chimney[0] - spec.chimney[2] / 2 + 1}Z`"
        :fill="spec.chimney[3] ?? ink"
        :stroke="ink"
      />
      <!-- Boiler, its black smokebox and its bands -->
      <rect
        :x="boiler.from"
        :y="boiler.top"
        :width="boiler.to - boiler.from"
        :height="boiler.height"
        rx="4"
        :fill="spec.barrel"
        :stroke="ink"
        stroke-width="1.5"
      />
      <path
        :d="`M${boiler.from + 3} ${boiler.top + 4}H${boiler.to - 3}`"
        stroke="#fff"
        stroke-opacity=".28"
        stroke-width="2.5"
      />
      <path
        v-for="x in spec.bands"
        :key="'band' + x"
        :d="`M${x} ${boiler.top}V${boiler.bottom}`"
        :stroke="spec.lining"
        stroke-width="1.4"
      />
      <g v-if="spec.smokebox">
        <path
          :d="`M${boiler.to - spec.smokebox} ${boiler.top - 1}H${
            boiler.to - 3
          }Q${boiler.to + 3} ${boiler.top + boiler.height / 2} ${
            boiler.to - 3
          } ${boiler.bottom}V${deck}H${boiler.to - spec.smokebox}Z`"
          :fill="ink"
          stroke="#3b4447"
        />
      </g>
      <!-- A square-topped firebox -->
      <path
        v-if="spec.firebox === 'square'"
        :d="`M${boiler.from} ${boiler.top - 4}H${boiler.from + 30}V${
          boiler.bottom
        }H${boiler.from}Z`"
        :fill="spec.barrel"
        :stroke="ink"
        stroke-width="1.5"
      />
      <!-- The tall polished dome over an early firebox -->
      <path
        v-if="spec.firebox === 'haycock'"
        :d="`M${boiler.from - 2} ${boiler.bottom}V${boiler.top}Q${
          boiler.from - 2
        } ${boiler.top - 20} ${boiler.from + 10} ${boiler.top - 20}Q${
          boiler.from + 22
        } ${boiler.top - 20} ${boiler.from + 22} ${boiler.top}V${
          boiler.bottom
        }Z`"
        :fill="brass"
        :stroke="ink"
        stroke-width="1.5"
      />
      <path
        v-if="spec.dome"
        :d="`M${spec.dome[0] - 7} ${boiler.top + 1}Q${spec.dome[0] - 6} ${
          boiler.top - 1
        } ${spec.dome[0] - 6} ${boiler.top - spec.dome[1] + 6}Q${
          spec.dome[0] - 6
        } ${boiler.top - spec.dome[1]} ${spec.dome[0]} ${
          boiler.top - spec.dome[1]
        }Q${spec.dome[0] + 6} ${boiler.top - spec.dome[1]} ${
          spec.dome[0] + 6
        } ${boiler.top - spec.dome[1] + 6}Q${spec.dome[0] + 6} ${
          boiler.top - 1
        } ${spec.dome[0] + 7} ${boiler.top + 1}Z`"
        :fill="spec.dome[2] ?? spec.barrel"
        :stroke="ink"
      />
      <!-- Safety valves: a brass bonnet, or a pair of small pillars -->
      <g v-if="spec.valve">
        <path
          v-if="spec.valve[1] === 'bonnet'"
          :d="`M${spec.valve[0] - 6} ${boiler.top + 1}Q${spec.valve[0] - 2} ${
            boiler.top - 1
          } ${spec.valve[0] - 3} ${boiler.top - 9}H${spec.valve[0] + 3}Q${
            spec.valve[0] + 2
          } ${boiler.top - 1} ${spec.valve[0] + 6} ${boiler.top + 1}Z`"
          :fill="brass"
          :stroke="ink"
        />
        <path
          v-else
          :d="`M${spec.valve[0] - 4} ${boiler.top + 1}V${boiler.top - 7}M${
            spec.valve[0] + 4
          } ${boiler.top + 1}V${boiler.top - 7}M${spec.valve[0] - 7} ${
            boiler.top - 5
          }H${spec.valve[0] + 7}`"
          :stroke="brass"
          stroke-width="2.6"
          fill="none"
        />
      </g>
    </g>
    <!-- A streamlined casing with a wedge of a nose -->
    <g v-else>
      <path d="M46 24H104V18H116V22Q134 30 150 59H46Z" :fill="spec.barrel" :stroke="ink" stroke-width="1.6" />
      <path d="M46 50H143M104 22Q124 36 129 59" fill="none" stroke="#e8ecee" stroke-width="1.3" />
      <path d="M106 18V14H114V18" :fill="ink" />
    </g>

    <!-- A saddle tank, over the top and sides of the boiler -->
    <g v-if="spec.saddle" :stroke="ink" stroke-width="1.5">
      <path
        :d="`M${spec.saddle[0]} ${boiler.bottom - 4}V${boiler.top + 4}Q${spec.saddle[0]} ${boiler.top - 8} ${spec.saddle[0] + 12} ${boiler.top - 8}H${spec.saddle[1] - 12}Q${spec.saddle[1]} ${boiler.top - 8} ${spec.saddle[1]} ${boiler.top + 4}V${boiler.bottom - 4}Z`"
        :fill="spec.paint"
      />
      <path
        :d="`M${spec.saddle[0] + 4} ${boiler.bottom - 8}V${boiler.top + 3}Q${spec.saddle[0] + 5} ${boiler.top - 4} ${spec.saddle[0] + 13} ${boiler.top - 4}H${spec.saddle[1] - 13}Q${spec.saddle[1] - 5} ${boiler.top - 4} ${spec.saddle[1] - 4} ${boiler.top + 3}V${boiler.bottom - 8}Z`"
        fill="none"
        :stroke="spec.lining"
        stroke-width="1"
      />
    </g>

    <!-- Cab, or the little that early crews had -->
    <path
      v-if="spec.cab === 'rail'"
      :d="`M6 ${deck}V36H26M16 ${deck}V36`"
      fill="none"
      :stroke="ink"
      stroke-width="2"
    />
    <g v-else-if="spec.cab === 'board'">
      <path :d="`M6 ${deck}V46H24`" fill="none" :stroke="ink" stroke-width="2" />
      <path
        :d="`M25 ${deck}V28Q29 19 33 28V${deck}Z`"
        :fill="spec.paint"
        :stroke="spec.lining"
        stroke-width="1.5"
      />
      <circle cx="29" cy="30" r="2.6" fill="#bfe0ea" :stroke="brass" />
    </g>
    <g v-else-if="spec.cab === 'side'">
      <!-- Side sheets with a short curved roof, open behind -->
      <path
        :d="`M10 ${deck}V46Q22 44 24 26H42V${deck}Z`"
        :fill="spec.paint"
        :stroke="ink"
        stroke-width="1.5"
      />
      <path d="M20 26Q31 20 45 24" fill="none" :stroke="ink" stroke-width="3" />
      <path :d="`M14 ${deck - 4}V49Q25 46 28 31H38V${deck - 4}Z`" fill="none" :stroke="spec.lining" />
      <circle cx="35" cy="32" r="3" fill="#bfe0ea" :stroke="brass" />
    </g>
    <g v-else>
      <path
        :d="`M6 ${deck}V22H40L44 30V${deck}Z`"
        :fill="spec.paint"
        :stroke="ink"
        stroke-width="1.5"
      />
      <path d="M2 23Q22 15 44 22" fill="none" :stroke="ink" stroke-width="3.5" />
      <path d="M12 28H22V38H12ZM26 28H36V38H26Z" fill="#bfe0ea" :stroke="ink" />
      <path :d="`M10 42H40V${deck - 3}H10Z`" fill="none" :stroke="spec.lining" />
    </g>

    <!-- Side tanks and coal bunker of a tank engine -->
    <g v-if="spec.tank">
      <rect
        :x="spec.tank[0]"
        :y="spec.tank[2]"
        :width="spec.tank[1] - spec.tank[0]"
        :height="deck - spec.tank[2]"
        :fill="spec.paint"
        :stroke="ink"
        stroke-width="1.5"
      />
      <rect
        :x="spec.tank[0] + 4"
        :y="spec.tank[2] + 3"
        :width="spec.tank[1] - spec.tank[0] - 8"
        :height="deck - spec.tank[2] - 7"
        fill="none"
        :stroke="spec.lining"
      />
    </g>
    <path
      v-if="spec.bunker"
      :d="`M3 ${deck}V37L6 33H12V40H24V${deck}Z`"
      :fill="spec.paint"
      :stroke="ink"
      stroke-width="1.5"
    />

    <!-- Splashers -->
    <template v-if="spec.splashers === 'each'">
      <g v-for="x in spec.wheels" :key="'splasher' + x">
        <path
          :d="arc(x, spec.radius + 3)"
          :fill="spec.paint"
          :stroke="brass"
          stroke-width="2"
        />
      </g>
    </template>
    <path
      v-else-if="spec.splashers === 'long'"
      :d="`M${spec.wheels[0] - spec.radius} ${deck}Q${spec.wheels[0]} ${
        hub - spec.radius - 4
      } ${spec.wheels[0] + spec.radius} ${hub - 2}H${
        spec.wheels.at(-1)! - spec.radius
      }Q${spec.wheels.at(-1)!} ${hub - spec.radius - 4} ${
        spec.wheels.at(-1)! + spec.radius
      } ${deck}Z`"
      :fill="spec.paint"
      :stroke="brass"
      stroke-width="1.6"
    />

    <!-- Upright cylinders over the back wheels -->
    <g v-if="spec.cylinders === 'upright'" :stroke="ink" stroke-width="1.6">
      <path d="M30 18H44V44H30Z" fill="#6d5a4a" />
      <path :d="`M37 44L${spec.wheels[0] + throwX} ${hub + throwY}M24 18H50`" fill="none" stroke-width="3" />
    </g>

    <!-- Slanting cylinders at the back, which turn the wheels in front -->
    <g v-if="spec.cylinders === 'slanted'" :stroke="ink" stroke-width="1.6">
      <path :d="`M52 40L${spec.wheels[0] + throwX} ${hub + throwY}`" fill="none" stroke="#dfe3e4" stroke-width="3" />
      <path d="M30 27L56 36L53 45L27 36Z" fill="#6d5a4a" />
    </g>

    <!-- Running plate, buffer beams and buffers -->
    <path :d="`M6 ${deck}H142`" stroke="#b8342a" stroke-width="3.5" />
    <path :d="`M6 ${deck - 1.5}H142`" :stroke="spec.lining" />
    <g :stroke="ink">
      <path d="M140 55H146V68H140ZM2 55H8V68H2Z" fill="#b8342a" />
      <path d="M146 61H151M2 61H-1" stroke="#565f62" stroke-width="3" />
      <path d="M151.5 56V67M-1.5 56V67" stroke="#b9c0c2" stroke-width="2.6" />
    </g>

    <!-- A small cowcatcher under the front buffer beam -->
    <g v-if="spec.pilot">
      <path d="M138 66H147L154 78H142Z" fill="#23292b" :stroke="ink" />
      <path d="M141 69.5H148M142 73H150M143 76H152" stroke="#8d9698" />
    </g>

    <!-- Small wheels, with thin spokes -->
    <g v-for="x in [...(spec.lead ?? []), ...(spec.trail ?? [])]" :key="'small' + x">
      <circle :cx="x" cy="73" r="7" :fill="ink" stroke="#aeb6b8" />
      <path :d="`M${x - 5} 73H${x + 5}M${x} 68V78`" :stroke="spec.spokes" stroke-width="1.6" />
      <circle :cx="x" cy="73" r="2" :fill="brass" />
    </g>
    <!-- Driving wheels, with many thin spokes in the railway's color -->
    <g
      v-for="x in spec.wheels"
      :key="x"
      :transform="`translate(${x} ${hub}) rotate(${(angle * 180) / Math.PI})`"
    >
      <circle :r="spec.radius" :fill="ink" stroke="#c7cdce" stroke-width="1.3" />
      <circle :r="spec.radius - 2.6" fill="#2b3234" :stroke="spec.spokes" stroke-width="1.6" />
      <path
        v-for="n in 8"
        :key="n"
        :d="`M0 ${3 - spec.radius}V${spec.radius - 3}`"
        :transform="`rotate(${n * 22.5})`"
        :stroke="spec.spokes"
        stroke-width="1.3"
      />
      <circle r="3.4" :fill="spec.spokes" :stroke="ink" />
    </g>
    <!-- Coupling rod. A single with inside cylinders shows none. -->
    <path
      v-if="spec.wheels.length > 1"
      :d="`M${spec.wheels[0] + throwX} ${hub + throwY}H${spec.wheels.at(-1)! + throwX}`"
      stroke="#dfe3e4"
      stroke-width="3"
      stroke-linecap="round"
    />
    <!-- Outside cylinder and connecting rod -->
    <g v-if="spec.cylinders === 'outside'">
      <path
        :d="`M121 ${hub + throwY / 6}L${spec.wheels[Math.floor((spec.wheels.length - 1) / 2)] + throwX} ${hub + throwY}`"
        stroke="#c7cdce"
        stroke-width="2.6"
        stroke-linecap="round"
      />
      <rect x="120" :y="Math.min(62, hub - 5)" width="17" height="11" rx="2" :fill="spec.paint" :stroke="ink" />
    </g>
  </g>
</template>
