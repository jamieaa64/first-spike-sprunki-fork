<script setup lang="ts">
// What a station buys and which industries stand in its area. The same for one
// already built and for one only planned.
import { useUi } from './ui'
import { computed } from 'vue'
import { picture } from '../map/cargo-icons'
import { tradeOf, type Cargo, type Industry } from '../rules/market.ts'

const props = defineProps<{
  sites: Industry[]
  buys: Cargo[]
  // Whether a town is in reach, which buys passengers.
  town: boolean
  // Whether it is large enough to buy goods.
  goods: boolean
  // Carloads wanted now, once there is a station.
  orders?: Partial<Record<Cargo, number>>
}>()
const { called } = useUi()
const works = computed(() => {
  const counts = new Map<Industry, number>()
  for (const site of props.sites) counts.set(site, (counts.get(site) ?? 0) + 1)
  return [...counts]
})
</script>

<template>
  <div class="trade">
    <p v-if="buys.length || town" class="chips">
      <b>Buys</b>
      <span v-if="town"><i style="background: #243f5a"></i>Passengers</span>
      <span v-for="c in buys" :key="c"
        ><img class="freight" :src="picture(c, true)" alt="" />{{ called(c)
        }}<template v-if="orders">
          · {{ orders[c] ? 'wants ' + orders[c] : 'has enough' }}</template
        ></span
      >
    </p>
    <p v-else><b>Buys</b> nothing that anybody here makes.</p>
    <p v-if="town && !goods">The town is too small to buy goods for its people.</p>
    <p v-if="works.length">
      <template v-for="([site, n], k) in works" :key="site.id"
        ><br v-if="k" /><b>{{ called(site.name) }}{{ n > 1 ? ' × ' + n : '' }}</b
        >{{ ' ' + called(tradeOf(site)) }}</template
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
