<script setup lang="ts">
// The people of a city: how many, whether it grows, its place among the others,
// and on its page how it went over the years.
import { computed } from 'vue'
import { about, censusYears } from '../rules/population.ts'
import { perYear } from '../rules/units.ts'
import { useUi } from './ui.ts'

const props = defineProps<{ i: number; chart?: boolean }>()
const { sim, state, towns } = useUi()
const now = computed(() => state.population.now[props.i] ?? 0)
const year = computed(() => sim.year(state))
const rank = computed(
  () => 1 + state.population.now.filter((n) => n > now.value).length,
)
const cities = computed(() => state.population.now.filter(Boolean).length)
const ordinal = (n: number) =>
  n +
  (n % 100 > 10 && n % 100 < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'))
const points = computed(() => [
  ...state.population.census
    .map((row, k) => ({ year: state.start + k * censusYears, n: row[props.i] ?? 0 }))
    .filter(({ year: y }) => y < year.value),
  { year: year.value, n: now.value },
].filter(({ n }) => n))
// Against the count five to ten years ago, or the first one.
const trend = computed(() => {
  const old = points.value.filter((p) => p.year <= year.value - censusYears).at(-1) ?? points.value[0]
  if (old.year === year.value) return ''
  const change = Math.round(100 * (now.value / old.n - 1))
  return change > 0
    ? `▲ up ${change}% since ${old.year}`
    : change < 0
      ? `▼ down ${-change}% since ${old.year}`
      : `Steady since ${old.year}`
})
const sends = computed(() => sim.yearly(state, props.i))
const [wide, high, edge] = [280, 88, 6]
const line = computed(() => {
  const [first, last] = [points.value[0], points.value.at(-1)!]
  const top = Math.max(...points.value.map(({ n }) => n))
  return points.value.map((p) => ({
    ...p,
    x: edge + ((wide - 2 * edge) * (p.year - first.year)) / (last.year - first.year || 1),
    y: high - edge - ((high - 2 * edge) * p.n) / top,
    label: `${p.year}: ${about(p.n)}`,
  }))
})
</script>

<template>
  <div v-if="now" class="city">
    <div class="fact">
      Population <b>{{ about(now) }}</b>
    </div>
    <p>
      {{ rank === 1 ? 'The largest' : ordinal(rank) + ' largest' }} of
      {{ cities }} on the map.
      <template v-if="trend">{{ trend }}.</template>
    </p>
    <p v-if="!chart && state.stations[i] < 0">
      Carloads for a depot in the middle: Passengers
      {{ perYear(sends.Passengers ?? 0) }} · Mail {{ perYear(sends.Mail ?? 0) }}.
    </p>
    <figure v-if="chart && line.length > 1">
      <figcaption>
        <span>People of {{ towns[i].name }}</span>
        <span>Most: {{ about(Math.max(...line.map(({ n }) => n))) }}</span>
      </figcaption>
      <svg
        :viewBox="`0 0 ${wide} ${high}`"
        role="img"
        :aria-label="`People of ${towns[i].name} by year. ` + line.map((p) => p.label).join(', ')"
      >
        <path :d="`M0 ${high - edge}h${wide}`" stroke="#cab993" />
        <polyline
          :points="line.map((p) => `${p.x},${p.y}`).join(' ')"
          fill="none"
          stroke="#246553"
          stroke-width="2"
          stroke-linejoin="round"
        />
        <g v-for="p in line" :key="p.year">
          <circle :cx="p.x" :cy="p.y" r="2.5" fill="#246553" />
          <circle :cx="p.x" :cy="p.y" r="9" fill="transparent">
            <title>{{ p.label }}</title>
          </circle>
        </g>
      </svg>
      <div class="years">
        <span>{{ line[0].label }}</span><span>{{ line.at(-1)!.label }}</span>
      </div>
    </figure>
  </div>
</template>

<style scoped>
.city p {
  margin: 4px 0 8px;
}
.fact b {
  margin-left: auto;
}
figure {
  margin: 8px 0 14px;
}
svg {
  display: block;
  width: 100%;
  background: #f6edcf;
}
figcaption,
.years {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  font: 13px Arial;
}
</style>
