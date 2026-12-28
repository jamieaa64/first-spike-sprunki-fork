<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Simulation, State } from '../sim/sim'
import {
  netWorth,
  operating,
  periods,
  purchases,
  financing,
  embezzled,
  receipts,
  type Account,
  type Book,
} from '../rules/books'
import { bondValue } from '../rules/finance'

const props = defineProps<{ sim: Simulation; state: State }>()

const all = computed(() => periods(props.state.calendar, props.state.books))
const closed = computed(() => props.state.sheets.length)
// Null follows the latest closed period.
const picked = ref<number | null>(null)
const shown = computed(() => {
  const i = picked.value
  return i !== null && i <= closed.value ? i : Math.max(0, closed.value - 1)
})
const open = computed(() => shown.value === closed.value)
// 1872–73
const name = (i: number) => {
  const { year } = all.value[i]
  return year + '–' + String((year + 1) % 100).padStart(2, '0')
}
function pick(event: Event) {
  const i = Number((event.target as HTMLSelectElement).value)
  picked.value = i === Math.max(0, closed.value - 1) ? null : i
}

const { money } = props.sim
const signed = (x: number) => (x > 0 ? '+' : '') + money(x)

// The period shown and the one before it, if there is one.
const columns = computed(() =>
  shown.value ? [shown.value, shown.value - 1] : [shown.value],
)
// An unfinished period is not measured against a whole one.
const changes = computed(() => !open.value && columns.value.length > 1)
const headings = computed(() => [
  ...columns.value.map((i) => (i === closed.value ? 'So far' : name(i))),
  ...(changes.value ? ['Change'] : []),
])

type Line = { label: string; values: number[]; total?: boolean }
const line = (
  label: string,
  value: (i: number) => number,
  total = false,
): Line => {
  const values = columns.value.map(value)
  if (changes.value) values.push(values[0] - values[1])
  return { label, values, total }
}

const names: Record<Account, string> = {
  fares: 'Passengers',
  mail: 'Mail',
  freight: 'Freight',
  priority: 'Priority shipments',
  lodging: 'Restaurants and hotels',
  trainUpkeep: 'Train upkeep',
  lineUpkeep: 'Track and station upkeep',
  interest: 'Interest on bonds and overdraft',
  construction: 'Track and stations bought or taken up',
  equipment: 'Engines and cars',
  bonds: 'Bonds sold and repaid',
  shares: 'Shares and other railroads',
  bonus: 'Coast-to-coast bonus',
  embezzled: 'Embezzled',
}
const account = (a: Account) => line(names[a], (i) => all.value[i][a])
const sum = (book: Book, of: Account[]) => of.reduce((n, a) => n + book[a], 0)
const income = computed(() => [
  line('Opening cash', (i) => all.value[i].opening),
  ...operating.slice(0, 5).map(account),
  line('Revenue', (i) => receipts(all.value[i]), true),
  ...operating.slice(5).map(account),
  line('Operating result', (i) => sum(all.value[i], operating), true),
  ...[...purchases, ...financing]
    .filter((a) => a !== 'embezzled' || embezzled(props.state.books))
    .map(account),
  line('Closing cash', (i) => all.value[i].closing, true),
])

// A closed period's sheet as it was stored, or the open one as it stands.
const sheet = (i: number) =>
  i === closed.value
    ? { cash: props.state.cash, ...props.sim.holdings(props.state) }
    : { cash: all.value[i].closing, ...props.state.sheets[i] }
const worth = (i: number) => netWorth(sheet(i).cash, sheet(i))
// What the stockholders paid in at the start, beside the first bond.
const stake = computed(() => props.state.books[0].opening - bondValue)
const balance = computed(() => [
  line('Cash', (i) => sheet(i).cash),
  line('Track', (i) => sheet(i).track),
  line('Stations, shops and towers', (i) => sheet(i).facilities),
  line('Trains', (i) => sheet(i).trains),
  line('Industries paid for', (i) => sheet(i).industries),
  line('Own shares in the treasury', (i) => sheet(i).treasury),
  line('Shares of other railroads', (i) => sheet(i).stock),
  line('Less bonds', (i) => -sheet(i).bonds),
  line('Net worth', worth, true),
  line('Less stockholders’ money', () => -stake.value),
  line('Profit since the start', (i) => worth(i) - stake.value, true),
])
// Only compare complete periods. Share prices are from before the meeting.
const metrics = {
  'Net worth': worth,
  Revenue: (i: number) => receipts(all.value[i]),
  'Operating result': (i: number) => sum(all.value[i], operating),
  'Share price': (i: number) => props.state.sheets[i].sharePrice,
}
const metric = ref<keyof typeof metrics>('Net worth')
const history = computed(() => {
  const values = props.state.sheets.map((_, i) => metrics[metric.value](i))
  const low = Math.min(0, ...values),
    high = Math.max(0, ...values)
  const y = (v: number) => 80 - (72 * (v - low)) / (high - low || 1)
  const points = values.map((v, i) => ({
    x: 6 + (268 * i) / Math.max(1, values.length - 1),
    y: y(v),
    label:
      name(i) +
      ' · ' +
      (metric.value === 'Share price' ? (props.sim.scenario.currency ?? '$') + v.toFixed(2) : money(v)),
  }))
  return {
    points,
    zero: y(0),
    line: points.map((p) => p.x + ',' + p.y).join(' '),
  }
})
const statements = computed(() => [
  { title: 'Income and cash', lines: income.value },
  { title: 'Balance sheet', lines: balance.value },
])
</script>

<template>
  <h2>Two-year report</h2>
  <div v-if="closed" class="history">
    <label for="history">History · completed periods</label>
    <select id="history" v-model="metric">
      <option v-for="(_, key) in metrics">{{ key }}</option>
    </select>
    <svg
      viewBox="0 0 280 88"
      role="img"
      :aria-label="
        metric + ' by period. ' + history.points.map((p) => p.label).join(', ')
      "
    >
      <path :d="'M0 ' + history.zero + 'h280'" stroke="#cab993" />
      <polyline
        :points="history.line"
        fill="none"
        stroke="#246553"
        stroke-width="2"
      />
      <circle
        v-for="(p, i) in history.points"
        :cx="p.x"
        :cy="p.y"
        :r="i === shown ? 4 : 2.5"
        :fill="i === shown ? '#aa4120' : '#246553'"
      >
        <title>{{ p.label }}</title>
      </circle>
    </svg>
    <div>
      <span>{{ history.points[0].label }}</span
      ><span v-if="closed > 1">{{ history.points.at(-1)?.label }}</span>
    </div>
    <p v-if="!open && shown > 0 && shown < closed - 1">
      Selected period · {{ history.points[shown].label }}
    </p>
    <p v-if="metric === 'Share price'">
      Prices before each stockholders’ meeting.
    </p>
  </div>
  <label for="period">Fiscal period</label>
  <select id="period" :value="shown" @change="pick">
    <option v-for="(_, i) in all" :value="all.length - 1 - i">
      {{ name(all.length - 1 - i) }}{{ i === 0 ? ' · not finished' : '' }}
    </option>
  </select>
  <p v-if="!closed">
    The first report is complete at the end of {{ name(0) }}. These are the
    figures so far.
  </p>
  <p v-else-if="open">
    This period is not finished, so no change is shown. Its balance sheet is as
    things stand today.
  </p>
  <table v-for="{ title, lines } in statements" :key="title" class="report">
    <caption>
      {{
        title
      }}
    </caption>
    <thead>
      <tr>
        <th v-for="heading in headings" scope="col">{{ heading }}</th>
      </tr>
    </thead>
    <tbody v-for="{ label, values, total } in lines" :class="{ total }">
      <tr>
        <th :colspan="headings.length" scope="rowgroup">{{ label }}</th>
      </tr>
      <tr>
        <td v-for="(value, i) in values">
          {{ changes && i === 2 ? signed(value) : money(value) }}
        </td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.history {
  margin: 14px 0;
}
.history svg {
  width: 100%;
  background: #f6edcf;
}
.history div {
  display: flex;
  justify-content: space-between;
  font: 12px Arial;
  flex-wrap: wrap;
}
/* Each label has its own line, so three amounts fit a narrow panel. */
.report {
  table-layout: fixed;
  margin-bottom: 16px;
  font-size: 13px;
}
.report caption {
  text-align: left;
  font:
    bold 16px Georgia,
    serif;
}
.report th,
.report td {
  padding: 2px 0;
  border: none;
  text-align: right;
  overflow-wrap: anywhere;
}
.report thead th,
.report td {
  border-bottom: 1px solid #dacdae;
}
.report tbody th {
  padding-top: 6px;
  text-align: left;
}
</style>
