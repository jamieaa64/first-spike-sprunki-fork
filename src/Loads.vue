<script setup lang="ts">
import { computed } from 'vue'

// One box for each carload, the last one partly filled.
const props = defineProps<{ loads: number; color: string; room?: number }>()
const boxes = computed(() =>
  Array.from({ length: Math.max(Math.ceil(props.loads), props.room ?? 0) }, (_, i) =>
    Math.max(0, Math.min(1, props.loads - i)),
  ),
)
</script>

<template>
  <span class="loads" aria-hidden="true">
    <i v-for="(part, k) in boxes" :key="k"
      ><u :style="{ width: 100 * part + '%', background: color }"></u
    ></i>
  </span>
</template>

<style scoped>
.loads {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 2px;
}
i {
  width: 14px;
  height: 10px;
  border: 1px solid #28382d;
  background: #fffaf0;
}
u {
  display: block;
  height: 100%;
}
</style>
