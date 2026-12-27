<script setup lang="ts">
// Our own drawing of a Kitson-Meyer: two engines under one long frame, which
// carries the boiler, the water tanks and the coal. The back engine blows its
// steam out of a second chimney behind the bunker. Locomotive.vue draws the
// wheels and rods. Faces right, with the rail at 80.
defineProps<{ paint: string }>()
const ink = '#0f1416'
</script>

<template>
  <g :stroke="ink" stroke-width="1.5">
    <!-- The two engines, with a gap between them -->
    <path d="M17 62H63V70H17ZM83 62H131V70H83Z" fill="#30383b" />
    <path d="M2 63H12V71H2ZM132 63H142V71H132Z" fill="#59646a" />
    <path d="M147 63H151.5L155.5 78H148Z" fill="#23292b" stroke-width="1.1" />
    <!-- The one long frame above them -->
    <path d="M1 54H147V61H1Z" fill="#20272a" />
    <path d="M3 58H145" stroke="#b8342a" stroke-width="1.6" />
    <!-- The back chimney -->
    <path d="M4 33V13H2V9H12V13H10V33Z" fill="#23292b" />
    <!-- Coal and water behind the cab -->
    <path d="M13 32Q16 24 22 28Q27 22 32 29L35 32Z" fill="#15191b" />
    <path d="M3 54V32H37V54Z" :fill="paint" />
    <!-- Cab -->
    <path d="M37 54V22H60V54Z" :fill="paint" />
    <path d="M34 22.5Q48 14 63 22.5Z" fill="#23292b" />
    <path d="M41 27H48V37H41ZM51 27H57V37H51Z" fill="#ffdb8b" />
    <!-- Boiler, smokebox, chimney and domes -->
    <path d="M122 29L121 15H119V9H133V15H131L130 29Z" fill="#23292b" />
    <path d="M79 29V23Q85 17 91 23V29ZM102 29V25Q106 21 110 25V29Z" :fill="paint" />
    <rect x="60" y="28" width="62" height="26" rx="2" :fill="paint" />
    <path d="M116 27H134Q140 40 134 54H116Z" fill="#1a2023" stroke="#475154" />
    <!-- Side tanks along the boiler -->
    <path d="M64 54V37H112V54Z" :fill="paint" />
    <path
      d="M68 41H108V50H68ZM7 36H33V50H7Z"
      fill="none"
      stroke="#8d9698"
      stroke-width="1"
    />
    <path d="M64 32H112" stroke="#fff" stroke-opacity=".25" stroke-width="2.4" />
    <!-- Lamp and buffer beam -->
    <path d="M135 30V22H143V30Z" fill="#2b3235" />
    <path d="M143 21Q149 26 143 31Z" fill="#fff0b8" />
    <path d="M142 52H149V63H142Z" fill="#b8342a" />
  </g>
</template>
