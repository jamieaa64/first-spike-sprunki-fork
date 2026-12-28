<script setup lang="ts">
// What a station buys and which industries stand in its area. The same for one
// already built and for one only planned.
import { computed } from 'vue'
import { goods, type Cargo, type Industry } from '../rules/market.ts'

const props = defineProps<{
  sites: Industry[]
  buys: Cargo[]
  // Whether it buys passengers.
  riders: boolean
  // Whether a town is in reach.
  town: boolean
  // Carloads wanted now, once there is a station.
  orders?: Partial<Record<Cargo, number>>
}>()
const works = computed(() => {
  const counts = new Map<Industry, number>()
  for (const site of props.sites) counts.set(site, (counts.get(site) ?? 0) + 1)
  return [...counts]
})
</script>

<template>
  <div class="trade">
    <p v-if="buys.length || riders" class="chips">
      <b>Buys</b>
      <span v-if="riders"><i style="background: #243f5a"></i>Passengers</span>
      <span v-for="c in buys" :key="c"
        ><i :style="{ background: goods[c].color }"></i>{{ c
        }}<template v-if="orders">
          · {{ orders[c] ? 'wants ' + orders[c] : 'has enough' }}</template
        ></span
      >
    </p>
    <p v-else><b>Buys</b> nothing that anybody here makes.</p>
    <p v-if="town && !riders">The town is too small to buy passengers, mail or goods.</p>
    <p v-if="works.length">
      <template v-for="([site, n], k) in works" :key="site.id"
        ><br v-if="k" /><b>{{ site.name }}{{ n > 1 ? ' × ' + n : '' }}</b
        >{{
          site.input
            ? ' turns ' + site.input + ' into ' + site.output
            : site.output
              ? ' makes ' + site.output
              : site.takes
                ? ' buys ' + site.takes.join(', ')
                : ''
        }}</template
      >
    </p>
    <p v-else>No industry in reach.</p>
  </div>
</template>

<style scoped>
.trade b {
  font: bold 15px Arial;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.chips span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 7px;
  border: 1px solid #cab993;
  background: #fffdf4;
}
i {
  width: 11px;
  height: 11px;
  border: 1px solid #28382d;
}
</style>
