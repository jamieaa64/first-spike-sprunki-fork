<script setup lang="ts">
// What is made on this map, by whom, and who buys it.
import { useUi } from './ui'
import { picture } from '../map/cargo-icons'

const { traded, economy, a, names, madeBy, madeFrom, lookFor, called } = useUi()
</script>

<template>
  <div>
    <p v-for="c in traded" :key="c">
      <img class="freight" :src="picture(c)" alt="" />
      <b>{{ called(c) }}</b> · from {{ a(names(madeBy(c))) }}{{ madeFrom(c) }}.
      {{ lookFor(c) }}
    </p>
    <p>
      Every town also sends and takes passengers and mail. An industry that
      turns one thing into another makes nothing until you bring what it needs.
    </p>
    <p>
      Farms, mines and logging camps keep producing, and towns keep ordering.
      Larger towns and stations send more mail. A station reaches two squares
      and a terminal three, and both draw more passengers and mail.
    </p>
    <p>{{ economy }}</p>
  </div>
</template>
