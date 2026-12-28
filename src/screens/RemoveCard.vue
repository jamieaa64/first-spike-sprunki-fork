<script setup lang="ts">
// Taking up track: the stretches that meet at the chosen square, one at a time.
import { computed } from 'vue'
import type { Track } from '../sim/state'
import { useUi } from './ui'

const props = defineProps<{ spot: number; stretches: Track[][] }>()
const emit = defineEmits<{ removed: [] }>()
// Which of the stretches is marked on the map.
const branch = defineModel<number>('branch', { required: true })
const { sim, state, money, trackMiles, wayTo, save, say } = useUi()

const choices = computed(() =>
  props.stretches.map((lines) => {
    const [a, b] = lines.find((line) => line[0] === props.spot || line[1] === props.spot)!
    const q = a === props.spot ? b : a
    return { q, way: wayTo(props.spot, q) }
  }),
)
const chosen = computed(() => {
  const choice = choices.value[branch.value]
  return choice && { ...choice, ...sim.removalQuote(state, props.spot, choice.q) }
})
function remove() {
  if (!chosen.value) return
  const { q, lines, price } = chosen.value
  if (
    !confirm(
      `Remove ${trackMiles(lines)} of track? The land brings ${money(price)}. Building it again costs the full price.`,
    )
  )
    return
  if (!sim.removeTrack(state, props.spot, q)) return
  emit('removed')
  say('Track removed.')
  save()
}
</script>

<template>
  <h2>Remove track</h2>
  <p v-if="!chosen">
    Choose a piece of your track on the map. The part marked red goes, up to the
    next station, signal tower, switch or end of the line.
  </p>
  <template v-if="chosen">
    <p v-if="chosen.error" role="status">{{ chosen.error }}</p>
    <div v-if="choices.length > 1" class="buyers" role="group" aria-label="Which way">
      <button
        v-for="({ q, way }, i) in choices"
        :key="q"
        :class="{ on: branch === i }"
        :aria-pressed="branch === i"
        @click="branch = i"
      >
        Going {{ way }}
      </button>
    </div>
    <div class="row">
      {{ trackMiles(chosen.lines) }} · land brings<b>{{ money(chosen.price) }}</b>
    </div>
  </template>
  <button class="buy" :disabled="!chosen || !!chosen.error" @click="remove">
    Remove this track
  </button>
</template>
