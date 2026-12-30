<script setup lang="ts">
import type { Train } from '../rules/trains'
import { railRoute } from '../saving/route'
import { useUi } from './ui'

const props = defineProps<{ train: Train }>()
const { sim, state, say } = useUi()

const viewer = import.meta.env.DEV && import.meta.env.VITE_RAIL_VIEWER

function explore(text: string) {
  const tab = window.open(viewer + '/#rail-route', '_blank')
  if (!tab) return say('Allow pop-ups or use Export route.')
  const ready = (event: MessageEvent) => {
    if (event.source !== tab || event.origin !== viewer || event.data?.type !== 'rail-route-ready') return
    window.removeEventListener('message', ready)
    clearTimeout(timeout)
    tab.postMessage({ type: 'rail-route', text }, viewer)
  }
  window.addEventListener('message', ready)
  const timeout = setTimeout(() => {
    window.removeEventListener('message', ready)
    say('The viewer did not answer. Try Export route.')
  }, 30000)
}

function download(open = false) {
  try {
    const text = JSON.stringify(railRoute(sim, state, props.train))
    if (open) return explore(text)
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
  <button @click="download()">Export route</button>
  <button v-if="viewer" @click="download(true)">Ride in Sprunki Rail ↗</button>
</template>
