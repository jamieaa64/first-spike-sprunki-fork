<script setup lang="ts">
// For a train that set a speed record and has earned a name.
import { ref } from 'vue'
import { trainNameLimit, type Train } from '../rules/trains'
import { useUi } from './ui'

const props = defineProps<{ train: Train }>()
const { sim, state, save } = useUi()
const name = ref('')
function christen() {
  sim.nameTrain(state, props.train.id, name.value)
  name.value = ''
  save()
}
</script>

<template>
  <form class="christen" @submit.prevent="christen">
    <label
      >This train set a speed record. Name it, and passengers pay more to ride.
      <input
        v-model="name"
        :maxlength="trainNameLimit"
        :placeholder="train.name || 'Name of the train'"
      />
    </label>
    <button :disabled="!name.trim()">Name train</button>
  </form>
</template>
