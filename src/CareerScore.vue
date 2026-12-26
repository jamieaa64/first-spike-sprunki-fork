<script setup lang="ts">
import type { Retirement } from './career.ts'
defineProps<{
  result: Retirement
  money: (n: number) => string
  takings: number
}>()
</script>
<template>
  <table>
    <tbody>
      <tr>
        <th scope="row">Net worth</th>
        <td>{{ money(result.netWorth) }}</td>
      </tr>
      <tr v-if="result.real !== result.netWorth">
        <th scope="row">In dollars of 1872</th>
        <td>{{ money(result.real) }}</td>
      </tr>
      <tr>
        <th scope="row">
          {{ result.years }} {{ result.years === 1 ? 'year' : 'years' }} of
          service, about {{ result.servicePercent }}%
        </th>
        <td>{{ money(result.service) }}</td>
      </tr>
      <tr>
        <th scope="row">
          Other railroads controlled: {{ result.railroads }}, ×
          {{ result.bonusPercent }}%
        </th>
        <td>{{ money(result.controlled) }}</td>
      </tr>
      <tr v-if="result.ousted">
        <th scope="row">Forced out, × 75%</th>
        <td>{{ money(result.retained) }}</td>
      </tr>
      <tr class="total">
        <th scope="row">Difficulty factor × {{ result.factor }}%</th>
        <td>{{ money(result.calculated) }}</td>
      </tr>
      <tr class="total">
        <th scope="row">Retirement score</th>
        <td>{{ money(result.score) }}</td>
      </tr>
    </tbody>
  </table>
  <p v-if="result.score < result.calculated">
    Your score is capped at the railway’s lifetime receipts. Carry passengers,
    mail or freight to raise it.
  </p>
  <p v-if="takings">
    <b>Not an honest score.</b> The president embezzled {{ money(takings) }}.
  </p>
  <p>
    <b>{{ result.post.name }}.</b> {{ result.post.words }}
  </p>
</template>
