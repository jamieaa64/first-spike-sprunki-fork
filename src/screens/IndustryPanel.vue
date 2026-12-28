<script setup lang="ts">
// Paying for an industry at a place chosen on the map.
import { tradeOf } from '../rules/market'
import { useBuild } from './building.ts'
import { useUi } from './ui.ts'

const { money, called } = useUi()
const { plot, ventures, found } = useBuild()
</script>

<template>
  <h2>Pay for an industry</h2>
  <p>
    Choose a place on the map. Your engineers find a site inside the blue
    outline. Farms and mines stand on open land, and works beside a town. Like
    any other, it can close or change later.
  </p>
  <p v-if="plot < 0" class="tip">No place chosen yet.</p>
  <div v-for="v in ventures" :key="v.id">
    <button :disabled="!!v.quote.error" @click="found(v.id)">
      {{ called(v.name) }} · {{ money(v.quote.price) }}
    </button>
    <p>
      It {{ called(tradeOf(v)) }}.
      {{ plot >= 0 ? v.quote.error : '' }}
    </p>
  </div>
</template>
