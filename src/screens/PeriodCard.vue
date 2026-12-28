<script setup lang="ts">
import { computed } from 'vue'
import type { PeriodNews } from '../rules/periodcard'

const props = defineProps<{
  news: PeriodNews
  money: (x: number) => string
  currency: string
}>()
defineEmits<{
  train: [id: number]
  books: []
  shares: []
  close: []
}>()

const price = (x: number) => props.currency + x.toFixed(2)
const against = computed(() => {
  const { result, last } = props.news
  if (last === null) return ''
  return result === last
    ? ', the same as before'
    : (result > last ? ', up from ' : ', down from ') + props.money(last)
})
// A few are named. The rest are in the Books.
const few = 3
const lists = computed(() =>
  [
    { label: 'Earned nothing', trains: props.news.idle },
    { label: 'Engines over ten years old', trains: props.news.old },
  ].filter(({ trains }) => trains.length),
)
</script>

<template>
  <div class="period-card" role="status">
    <b>The books are closed on {{ news.period }}</b>
    <ul>
      <li>
        <button class="line" @click="$emit('shares')">
          Shares {{ price(news.before) }} → {{ price(news.price)
          }}{{ news.split ? ', then split in two' : '' }}
        </button>
      </li>
      <li>
        <button class="line" @click="$emit('shares')">
          Stockholders are {{ news.mood }}.
          {{ news.warned ? 'They may replace you if this goes on.' : '' }}
        </button>
      </li>
      <li>
        <button class="line" @click="$emit('books')">
          Operating result {{ money(news.result) }}{{ against }}
        </button>
      </li>
      <li v-if="news.best">
        <button class="line" @click="$emit('train', news.best.id)">
          Best train: {{ news.best.title }}, {{ money(news.best.net) }} net
        </button>
      </li>
      <li v-for="{ label, trains } in lists" :key="label">
        {{ label }}:
        <button
          v-for="t in trains.slice(0, few)"
          :key="t.id"
          @click="$emit('train', t.id)"
        >
          {{ t.title }}
        </button>
        <button v-if="trains.length > few" @click="$emit('books')">
          and {{ trains.length - few }} more
        </button>
      </li>
    </ul>
    <div class="actions">
      <button @click="$emit('books')">Full report</button>
      <button @click="$emit('close')">Close</button>
    </div>
  </div>
</template>

<style scoped>
.period-card {
  box-sizing: border-box;
  width: 100%;
  max-width: 340px;
  margin: 14px 0;
  padding: 10px 14px;
  background: #fff9e7;
  color: #28382d;
  border: 2px solid #534735;
  font: 14px/1.4 Arial;
}
ul {
  margin: 6px 0 8px;
  padding: 0;
  list-style: none;
}
li {
  padding: 3px 0;
  border-top: 1px solid #dacdae;
}
button {
  padding: 3px 7px;
  font-size: 13px;
}
li button {
  margin: 1px 2px 1px 0;
}
li .line {
  width: 100%;
  margin: 0;
  padding: 2px 0;
  border: 0;
  text-align: left;
  font-weight: normal;
  font-size: 14px;
}
.actions {
  display: flex;
  gap: 8px;
}
</style>
