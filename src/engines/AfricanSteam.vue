<script setup lang="ts">
import { computed } from 'vue'
import type { African } from './locomotives'

// Our own drawings of steam engines of southern Africa, and of the American-built
// and later engines of South America and India that look much like them: a slatted cowcatcher under
// a red beam, a big headlamp, and in later years a fat boiler with hardly any
// chimney. Only what stands above the wheels is here. Locomotive.vue draws the
// wheels and rods. Faces right, with the rail at 80. There is no tender.
const props = defineProps<{ spec: African }>()
const ink = '#0f1416'
const boiler = computed(() => {
  const [top, height] = props.spec.boiler
  return { top, height, bottom: top + height }
})
// Where the running plate lies, above the driving wheels.
const deck = computed(() => props.spec.deck ?? 56)
// The back of the cab. A tank engine has its coal behind it.
const back = computed(() => (props.spec.tank ? 13 : 7))
const dome = (from: number, to: number, tall: number) => {
  const { top } = boiler.value
  const round = Math.min(6, tall)
  return `M${from} ${top + 1}V${top - tall + round}Q${from} ${top - tall} ${
    from + round
  } ${top - tall}H${to - round}Q${to} ${top - tall} ${to} ${
    top - tall + round
  }V${top + 1}Z`
}
</script>

<template>
  <g :stroke="ink" stroke-width="1.6">
    <!-- Cylinder, and the steam pipe down to it -->
    <path
      :d="`M119 ${boiler.bottom - 3}H125L128 62H117Z`"
      fill="#2b3235"
      stroke-width="1.2"
    />
    <rect x="112" y="60" width="20" height="12" rx="2" fill="#30383b" />
    <!-- Cowcatcher: slats under a red beam -->
    <path d="M145 64H151L155.5 78H146Z" fill="#23292b" stroke-width="1.2" />
    <path
      d="M147 67H151M147 70.5H152M147 74H153"
      stroke="#8d9698"
      stroke-width="1.1"
    />
    <!-- Chimney: tall and capped at first, then flared, then a mere rim -->
    <g v-if="spec.chimney[0] === 'tall'">
      <path
        :d="`M112.5 ${boiler.top + 2}L113.5 ${spec.chimney[1] + 3}H121.5L122.5 ${boiler.top + 2}Z`"
        :fill="ink"
      />
      <path
        :d="`M111 ${spec.chimney[1]}H124L122.5 ${spec.chimney[1] + 4}H112.5Z`"
        :fill="spec.chimney[2] ?? '#2b3235'"
        stroke-width="1.2"
      />
    </g>
    <g v-else-if="spec.chimney[0] === 'balloon'">
      <path
        :d="`M114 ${boiler.top + 2}V${spec.chimney[1] + 15}H121V${boiler.top + 2}Z`"
        :fill="ink"
      />
      <path
        :d="`M114 ${spec.chimney[1] + 16}Q101 ${spec.chimney[1] + 9} 108 ${spec.chimney[1] + 2}Q117.5 ${spec.chimney[1] - 4} 127 ${spec.chimney[1] + 2}Q134 ${spec.chimney[1] + 9} 121 ${spec.chimney[1] + 16}Z`"
        fill="#2b3235"
      />
      <path
        :d="`M108 ${spec.chimney[1] + 3}H127`"
        :stroke="spec.chimney[2] ?? '#8d9698'"
        stroke-width="2.4"
      />
    </g>
    <path
      v-else-if="spec.chimney[0] === 'flared'"
      :d="`M112 ${boiler.top + 2}Q114 ${boiler.top - 4} 111 ${spec.chimney[1]}H125Q122 ${boiler.top - 4} 124 ${boiler.top + 2}Z`"
      fill="#23292b"
    />
    <path
      v-else
      :d="`M109 ${boiler.top + 2}V${spec.chimney[1]}H125V${boiler.top + 2}Z`"
      fill="#23292b"
    />
    <path
      v-for="[from, to, tall, color] in spec.domes"
      :key="from"
      :d="dome(from, to, tall)"
      :fill="color ?? spec.paint"
    />
    <!-- Boiler, its bands and the smokebox -->
    <rect
      x="36"
      :y="boiler.top"
      width="84"
      :height="boiler.height"
      rx="3"
      :fill="spec.barrel ?? spec.paint"
    />
    <path
      :d="`M42 ${boiler.top + 5}H106`"
      stroke="#fff"
      stroke-opacity=".25"
      stroke-width="2.6"
    />
    <path
      v-for="x in spec.bands"
      :key="'band' + x"
      :d="`M${x} ${boiler.top}V${boiler.bottom}`"
      :stroke="spec.trim"
      stroke-width="1.2"
    />
    <path
      :d="`M108 ${boiler.top - 1}H133Q138 ${boiler.top + boiler.height / 2} 133 ${boiler.bottom + 1}H108Z`"
      fill="#1a2023"
      stroke="#475154"
    />
    <!-- A painted band along the boiler -->
    <path
      v-if="spec.stripe"
      :d="`M38 ${boiler.bottom - 9}H108`"
      :stroke="spec.stripe"
      stroke-width="4"
    />
    <!-- The bullet nose of a WP or WG, on the front of the smokebox -->
    <g v-if="spec.nose">
      <path
        :d="`M133 ${boiler.top}Q151 ${boiler.top + 3} 153 ${boiler.top + boiler.height / 2}Q151 ${boiler.bottom - 3} 133 ${boiler.bottom}Z`"
        :fill="spec.nose"
      />
      <path
        :d="`M140 ${boiler.top + 3}Q144 ${boiler.top + boiler.height / 2} 140 ${boiler.bottom - 3}`"
        fill="none"
        :stroke="spec.stripe ?? '#69747a'"
        stroke-width="2.4"
      />
    </g>
    <!-- The copper pipes that show along the later boilers -->
    <path
      v-if="spec.pipes"
      :d="`M58 ${boiler.bottom - 6}H86Q92 ${boiler.bottom - 6} 94 ${boiler.top + 13}L97 ${boiler.top + 1}`"
      fill="none"
      stroke="#b8743c"
      stroke-width="1.6"
    />
    <!-- Running plate, which steps down to the red beam -->
    <path
      :d="`M38 ${deck}H126L134 58H146V62H132L124 ${deck + 4}H38Z`"
      fill="#20272a"
    />
    <path
      :d="`M42 ${deck + 1}H126L134 59H145`"
      fill="none"
      :stroke="spec.edge ?? spec.trim"
      stroke-width="1.4"
    />
    <!-- Side tanks -->
    <g v-if="spec.tank">
      <path
        :d="`M${spec.tank[0]} ${spec.tank[2]}H${spec.tank[1]}V${deck + 4}H${spec.tank[0]}Z`"
        :fill="spec.paint"
      />
      <path
        :d="`M${spec.tank[0] + 4} ${spec.tank[2] + 4}H${spec.tank[1] - 4}V${deck}H${spec.tank[0] + 4}Z`"
        fill="none"
        :stroke="spec.trim"
        stroke-width="1.1"
      />
      <path :d="`M2 62V30H${back}V62Z`" :fill="spec.paint" />
      <path :d="`M3 30Q8 25 ${back} 28V31H3Z`" fill="#15191b" />
    </g>
    <!-- A brass bell in its yoke -->
    <g v-if="spec.bell" stroke-width="1.2">
      <path
        :d="`M${spec.bell - 5} ${boiler.top}V${boiler.top - 9}H${spec.bell + 5}V${boiler.top}`"
        fill="none"
        stroke="#59646a"
      />
      <path
        :d="`M${spec.bell - 4} ${boiler.top - 1}Q${spec.bell - 3} ${boiler.top - 9} ${spec.bell} ${boiler.top - 9}Q${spec.bell + 3} ${boiler.top - 9} ${spec.bell + 4} ${boiler.top - 1}Z`"
        fill="#e0ac42"
      />
    </g>
    <!-- Cab. The early ones have a flat roof that juts out front and back. -->
    <g v-if="spec.cab === 'open'">
      <path :d="`M${back} 62V42H40V62Z`" :fill="spec.paint" />
      <path
        :d="`M${back} 42V30H36M${back + 14} 42V30`"
        fill="none"
        stroke="#d9a93f"
        stroke-width="2"
      />
    </g>
    <path v-else :d="`M${back} 62V22H40V62Z`" :fill="spec.paint" />
    <path
      v-if="spec.cab === 'flat'"
      :d="`M${back - 5} 17.5H47V22H${back - 5}Z`"
      fill="#23292b"
    />
    <path
      v-else-if="spec.cab === 'round'"
      :d="`M${back - 3} 22.5Q${(back + 43) / 2} 13 44 22.5Z`"
      fill="#23292b"
    />
    <path
      v-if="spec.cab !== 'open'"
      :d="`M${back + 4} 26H${back + 13}V38H${back + 4}ZM${back + 17} 26H36V38H${back + 17}Z`"
      fill="#ffdb8b"
    />
    <path
      :d="`M${back + 4} ${spec.cab === 'open' ? 46 : 43}H36V57H${back + 4}Z`"
      fill="none"
      :stroke="spec.trim"
      stroke-width="1.1"
    />
    <!-- Smoke plates, like ears beside the smokebox -->
    <path
      v-if="spec.deflectors"
      :d="`M106 ${deck - 1}V${boiler.top + 5}Q106 ${boiler.top - 1} 112 ${boiler.top - 1}H133Q140 ${boiler.top} 141 ${boiler.top + 10}V57H134L126 ${deck - 1}Z`"
      :fill="spec.paint"
      stroke="#8f9a9d"
    />
    <!-- Headlamp: a square oil lamp in front of the chimney, or a round one -->
    <g v-if="spec.lamp === 'box'">
      <path
        :d="`M127 ${boiler.top - 1}V${boiler.top - 13}H138V${boiler.top - 1}ZM129 ${boiler.top - 13}L132.5 ${boiler.top - 17}L136 ${boiler.top - 13}Z`"
        fill="#2b3235"
      />
      <path
        :d="`M138 ${boiler.top - 12}Q143.5 ${boiler.top - 7} 138 ${boiler.top - 2}Z`"
        fill="#fff0b8"
      />
    </g>
    <g v-else>
      <path
        :d="`M129 ${boiler.top - 1}V${boiler.top - 4}H135V${boiler.top - 1}Z`"
        fill="#2b3235"
      />
      <path
        :d="`M127 ${boiler.top - 11}H135V${boiler.top - 3}H129Q126 ${boiler.top - 6} 127 ${boiler.top - 11}Z`"
        fill="#2b3235"
      />
      <path
        :d="`M135 ${boiler.top - 12}Q140.5 ${boiler.top - 7} 135 ${boiler.top - 2}Z`"
        fill="#fff0b8"
      />
    </g>
    <path
      v-if="spec.stripe"
      :d="`M${back} 40H40`"
      :stroke="spec.stripe"
      stroke-width="4"
    />
    <path d="M142.5 56H149V66H142.5Z" fill="#b8342a" />
    <path d="M149 60H153V63H149Z" fill="#59646a" stroke-width="1" />
  </g>
</template>
