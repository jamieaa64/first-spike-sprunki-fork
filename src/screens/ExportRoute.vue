<script setup lang="ts">
import type { Train } from '../rules/trains'
import { railRoute } from '../saving/route'
import { useUi } from './ui'

const props = defineProps<{ train: Train }>()
const { sim, state, say } = useUi()

function download() {
  try {
    const text = JSON.stringify(railRoute(sim, state, props.train))
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
    link.download = 'train-' + props.train.id + '.rail.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  } catch (error) {
    say(error instanceof Error ? error.message : 'Cannot export this run.')
  }
}
</script>

<template>
  <button @click="download">Export route</button>
</template>
