<script setup lang="ts">
// What the marks of the Resources switch mean, and a list of the drawings.
import { useUi } from '../screens/ui'
import { computed } from 'vue'
import { picture } from './cargo-icons.ts'
import type { Cargo } from '../rules/market.ts'

const props = defineProps<{
  // What somebody on this map makes, beside mail.
  cargos: Cargo[]
  // Whether this is a basic economy.
  basic: boolean
}>()
const { called } = useUi()
const sample = computed(() => props.cargos[0] ?? 'Grain')
</script>

<template>
  <div class="marks">
    <span><img :src="picture(sample)" alt="Plain drawing" /> makes</span>
    <span
      ><img class="framed" :src="picture(sample, true)" alt="Framed drawing" />
      buys</span
    >
    <span v-if="basic"
      ><img class="framed" :src="picture('all', true)" alt="Framed star" /> buys
      everything</span
    >
    <small
      >Passengers, mail and the goods every town buys are left out. Choose a
      freight to see all who buy it. From far off, only what is made
      shows.</small
    >
    <details>
      <summary>Which drawing is which</summary>
      <ul>
        <li v-for="c in cargos" :key="c">
          <img :src="picture(c)" alt="" /> {{ called(c) }}
        </li>
      </ul>
    </details>
  </div>
</template>

<style scoped>
.marks {
  display: flex;
  flex-basis: 100%;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  margin-bottom: 8px;
  padding: 6px 10px;
  border: 1px solid #573e28;
  background: #fff9e7;
  color: #223d35;
}
span,
li {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
img {
  width: 24px;
  height: 24px;
}
.framed {
  width: 32px;
  height: 32px;
}
small {
  font: 13px Arial;
  letter-spacing: 0;
  text-transform: none;
  color: #4b4a3c;
}
details[open] {
  flex-basis: 100%;
}
summary {
  cursor: pointer;
}
ul {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin: 6px 0 0;
  padding: 0;
  list-style: none;
}
</style>
