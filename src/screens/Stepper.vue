<script setup lang="ts">
// To the train or station before and after the one shown.
defineProps<{ what: string; only: boolean }>()
defineEmits<{ step: [by: number] }>()
</script>

<template>
  <div class="stepper">
    <button
      :aria-label="'Previous ' + what"
      aria-keyshortcuts="["
      :title="'Previous ' + what + ', key ['"
      :disabled="only"
      @click="$emit('step', -1)"
    >
      ‹
    </button>
    <small role="status"><slot /></small>
    <button
      :aria-label="'Next ' + what"
      aria-keyshortcuts="]"
      :title="'Next ' + what + ', key ]'"
      :disabled="only"
      @click="$emit('step', 1)"
    >
      ›
    </button>
  </div>
</template>
