<script setup lang="ts">
// The card beside the map while building: the panel for the tool in hand.
import IndustryPanel from './IndustryPanel.vue'
import RemoveCard from './RemoveCard.vue'
import SecondTrackPanel from './SecondTrackPanel.vue'
import StationPanel from './StationPanel.vue'
import TrackPanel from './TrackPanel.vue'
import { useBuild } from './building.ts'
import { useUi } from './ui.ts'

// Where to begin, and whether the map has too many cities for a button each.
defineProps<{ hint: string; region: boolean }>()
const { state, towns } = useUi()
const { tool, siting, founding, removing, doubling, spot, whole, stretches, branch, joinedBy, startService, build } =
  useBuild()
</script>

<template>
  <p v-if="joinedBy" class="tip">
    <b>{{ towns[joinedBy[0]].name }} and {{ towns[joinedBy[1]].name }} are joined.</b>
    <button @click="startService(joinedBy[0], joinedBy[1])">Plan a train</button>
  </p>
  <p v-if="hint && !state.trains.length" class="tip">{{ hint }}</p>
  <div v-if="tool === 'track' || removing" class="buyers" role="group" aria-label="Track">
    <button
      v-for="[id, name] in [
        ['track', 'Lay track'],
        ['remove', 'Remove track'],
      ] as const"
      :key="id"
      :class="{ on: tool === id }"
      :aria-pressed="tool === id"
      @click="build(id)"
    >
      {{ name }}
    </button>
  </div>
  <StationPanel v-if="siting" />
  <IndustryPanel v-else-if="founding" />
  <RemoveCard
    v-else-if="removing"
    v-model:branch="branch"
    v-model:whole="whole"
    :spot="spot"
    :stretches="stretches"
    @removed="spot = -1"
  />
  <SecondTrackPanel v-else-if="doubling" />
  <TrackPanel v-else :region="region" />
</template>
