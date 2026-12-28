<script setup lang="ts">
import RailwaySky from '../engines/RailwaySky.vue'

defineProps<{ region: string; time: number }>()
</script>

<template>
  <svg class="frieze" viewBox="0 0 600 100" shape-rendering="crispEdges" aria-hidden="true">
    <RailwaySky :region="region" :scroll="time * 20" />
    <path fill="#241f36" d="M0 82h600v4H0zM0 73l80 6 100 20H0zm600 0-80 6-100 20h180z" />
    <g v-for="i in 15" :key="i" :transform="'translate(' + (i-1)*40 + ' 86)'">
      <path d="M0 0h4v14H0zm4 0 16 14h-5L4 5zm36 0L24 14h5L40 5z" fill="#241f36" />
    </g>
    <g :transform="'translate(' + (Math.floor(time * 22 + 246) % 800) + ' 80)'">
      <path fill="#211a29" d="M-176-18H0V0h-176zm138 0v-9h20v9h8v-9h-2v-4H0v4h-3v9z" />
      <path fill="#b54a2c" d="M-176-9h130v5h-130zm137-20h22v3h-22z" />
      <path fill="#ffdc76" d="M-35-23h5v7h-5zm8 0h5v7h-5zm24 10h5v6h-5z" />
      <path v-for="i in 16" :key="i" :d="'M'+(-180+i*8)+' -15h5v5h-5z'" fill="#ffc15a" />
      <path v-for="i in 4" :key="i" :d="'M'+(-44*i)+' -18h3V0h-3z'" fill="#241f36" />
      <path fill="#fbe1be" d="M-9-32v-5h-8v-4h-15v-5h-23v-4h-23v-4h30v3h24v4h12v5h7v10z" />
    </g>
  </svg>
</template>

<style scoped>
.frieze {
  display: none;
}
@media (min-width: 901px) and (min-height: 501px) {
  .frieze {
    display: block;
    width: 204px;
    height: 34px;
    outline: 2px solid #0d2424;
    box-shadow: 0 0 0 3px #c49852;
  }
}
</style>
