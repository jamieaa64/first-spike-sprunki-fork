<script setup lang="ts">
// Laying track: where to start, what the line costs, and its hills and bridges.
import { computed } from 'vue'
import { useBuild } from './building.ts'
import { useUi } from './ui.ts'

defineProps<{ region: boolean }>()
const { sim, state, money, trackMiles, economy, towns, settled } = useUi()
const {
  points,
  bridge,
  tunnel,
  surface,
  bored,
  quote,
  nextCity,
  startAt,
  undo,
  clearSurvey,
  construct,
} = useBuild()
const byName = computed(() =>
  [...settled.value].sort((a, b) => a.name.localeCompare(b.name)),
)
</script>

<template>
  <h2>Lay track</h2>
  <p v-if="points.length > 1 && quote.error">{{ quote.error }}</p>
  <p v-if="quote.sharp" class="tip">
    <b>{{ quote.sharp }} right angle {{ quote.sharp === 1 ? 'turn' : 'turns' }}.</b>
    Trains slow down there, and no second track can be laid around
    {{ quote.sharp === 1 ? 'it' : 'them' }}. Two gentle bends are quicker.
  </p>
  <p v-if="!points.length">
    Start on any land, or branch off your own track. Stations come
    afterwards.
  </p>
  <p v-else>
    Drag from the end of the line, or tap the next square. Go back over
    the line to take it up. Drag anywhere else to move the map.
  </p>
  <p class="keys">
    On a keyboard, move with the arrow keys and Q, E, Z, C. Hold Shift to
    lay track.
  </p>
  <h3 v-if="!points.length">Start at</h3>
  <select
    v-if="!points.length && region"
    aria-label="City to start at"
    v-model="nextCity"
  >
    <option value="" disabled>Choose a city</option>
    <option v-for="{ name, i } in byName" :key="i" :value="i">
      {{ state.stations[i] >= 0 ? '◆ ' : '' }}{{ name }}
    </option>
  </select>
  <button
    v-if="!points.length && region"
    :disabled="nextCity === ''"
    @click="nextCity !== '' && startAt(nextCity)"
  >
    Start here
  </button>
  <div v-else-if="!points.length" class="towns">
    <button
      v-for="(t, i) in towns"
      v-show="!t.hidden"
      :key="i"
      @click="startAt(i)"
    >
      {{ state.stations[i] >= 0 ? '◆ ' : '' }}{{ t.name }}
    </button>
  </div>
  <p>
    <button :disabled="!points.length" @click="undo">Undo</button>
    <button :disabled="!points.length" @click="clearSurvey">Clear</button>
  </p>
  <div class="row">
    New track · {{ trackMiles(quote.edges)
    }}<b>{{ money(quote.cost) }}</b>
  </div>
  <p>
    {{ economy }} {{ quote.bridges }} bridge
    {{ quote.bridges === 1 ? 'section' : 'sections' }} ·
    {{ quote.grades }} mountain
    {{ quote.grades === 1 ? 'section' : 'sections' }}
  </p>
  <p v-if="quote.land" class="tip">
    Land in towns adds {{ money(quote.land) }}. The middle of a large town
    costs the most.
  </p>
  <p v-if="quote.steep.length" class="tip warning" role="status">
    <b
      >Steep grade: {{ quote.steepest.toFixed(1) }}% on
      {{ quote.steep.length }}
      {{ quote.steep.length === 1 ? 'section' : 'sections' }}.</b
    >
    Long trains and weak engines will crawl up the parts marked red on the
    map. The numbers there are heights, so bend the line around the high
    ones.
  </p>
  <p v-else-if="quote.steepest" class="tip">
    <b>Steepest grade {{ quote.steepest.toFixed(1) }}%.</b> Trains slow
    down a little going up it.
  </p>
  <label v-if="bored.tunnels.length"
    >Hills<select v-model="tunnel">
      <option :value="false">
        Track over the top · {{ money(surface.cost) }} for the line
      </option>
      <option :value="true">
        {{
          bored.tunnels.length === 1
            ? 'Tunnel'
            : bored.tunnels.length + ' tunnels'
        }}
        · {{ money(bored.cost) }} for the line
      </option>
    </select></label
  >
  <p v-if="bored.tunnels.length">
    A tunnel is level, so trains keep their speed. It carries one track,
    and nothing can join it inside.
  </p>
  <p v-else-if="quote.grades">
    To tunnel, run straight at the mountain and come out on ground no
    higher than one of the ends.
  </p>
  <label v-if="quote.bridges"
    >Bridge<select v-model="bridge">
      <option v-for="b in sim.bridgesForSale(state)" :value="b.id">
        {{ b.name }} · {{ money(b.price) }} a section ·
        {{ b.double ? 'one or two tracks' : 'one track only' }}
      </option>
    </select></label
  >
  <p v-if="quote.ferries" class="tip">
    <b
      >{{ quote.ferries }} ferry
      {{ quote.ferries === 1 ? 'section' : 'sections' }}.</b
    >
    Trains cross open water by ferry. It is very slow, whatever the
    engine, and carries one track.
  </p>
  <p v-if="quote.bridges">
    Floods wash out wooden trestles most often and stone arches hardly
    ever.
  </p>
  <button class="buy" :disabled="!!quote.error" @click="construct">
    Build track · {{ money(quote.cost) }}
  </button>
  <p>Running over your own track again is free.</p>
</template>
