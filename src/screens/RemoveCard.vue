<script setup lang="ts">
// Taking up track: what is on the chosen square, or the sections that meet there.
import { computed } from 'vue'
import type { Track } from '../sim/state'
import { useUi } from './ui'

const props = defineProps<{ spot: number; stretches: Track[][] }>()
const emit = defineEmits<{ removed: [] }>()
// Which of the choices is marked on the map.
const branch = defineModel<number>('branch', { required: true })
// Whether a whole section goes, or only the track on the square.
const whole = defineModel<boolean>('whole', { required: true })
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
  return choice && { ...choice, ...sim.removalQuote(state, props.spot, choice.q, whole.value) }
})
function remove() {
  if (!chosen.value) return
  const { q, lines, price } = chosen.value
  // One square is a small loss, and asking each time would be tiresome.
  if (
    whole.value &&
    !confirm(
      `Remove ${trackMiles(lines)} of track? The land brings ${money(price)}. Building it again costs the full price.`,
    )
  )
    return
  if (!sim.removeTrack(state, props.spot, q, whole.value)) return
  emit('removed')
  say('Track removed.')
  save()
}
</script>

<template>
  <h2>Remove track</h2>
  <div class="buyers" role="group" aria-label="How much">
    <button :class="{ on: !whole }" :aria-pressed="!whole" @click="whole = false">
      One square
    </button>
    <button :class="{ on: whole }" :aria-pressed="whole" @click="whole = true">
      Whole section
    </button>
  </div>
  <p v-if="!chosen && whole">
    Choose a piece of your track on the map. The part marked red goes, up to the
    next station, signal tower, switch or end of the line.
  </p>
  <p v-else-if="!chosen">
    Choose a square of your track on the map. The part marked red goes. Bridges,
    ferries and tunnels go whole.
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
