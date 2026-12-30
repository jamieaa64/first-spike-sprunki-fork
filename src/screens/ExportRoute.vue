<script setup lang="ts">
import type { Train } from '../rules/trains'
import { railRoute } from '../saving/route'
import { useUi } from './ui'

const props = defineProps<{ train: Train }>()
const { sim, state, say } = useUi()

// The viewer is a build setting, never a value supplied by a save or URL.
const address = import.meta.env.VITE_RAIL_VIEWER
const viewer = address && (/^https:\/\/[a-z0-9.-]+$/.test(address) ||
  (import.meta.env.DEV && /^http:\/\/(127\.0\.0\.1|localhost):\d+$/.test(address))) ? address : ''

function explore(text: string) {
  const tab = window.open(viewer + '/#rail-route', '_blank')
  if (!tab) return say('Allow pop-ups or use Export route.')
  function done() {
    window.removeEventListener('message', ready)
    clearTimeout(timeout)
    clearInterval(retry)
  }
  function ready(event: MessageEvent) {
    if (event.source !== tab || event.origin !== viewer || event.data?.type !== 'rail-route-ready') return
    done()
    tab!.postMessage({ type: 'rail-route', text }, viewer)
  }
  window.addEventListener('message', ready)
  // The viewer may have to redirect for sign-in before the game loads.
  // Send only a greeting until that tab answers from the exact viewer origin.
  const retry = setInterval(() => {
    if (tab.closed) return done()
    tab.postMessage({ type: 'rail-route-hello' }, viewer)
  }, 1000)
  const timeout = setTimeout(() => {
    done()
    say('The viewer did not answer. Try Export route.')
  }, 180000)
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
