<script setup lang="ts">
import type { Retirement } from './career.ts'
defineProps<{ result: Retirement; money: (n: number) => string }>()
</script>
<template>
  <table>
    <tbody>
      <tr>
        <th scope="row">Net worth</th>
        <td>{{ money(result.netWorth) }}</td>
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
        <th scope="row">
          Difficulty factor × {{ result.factor }}%, your retirement score
        </th>
        <td>{{ money(result.score) }}</td>
      </tr>
    </tbody>
  </table>
  <p>
    <b>{{ result.post.name }}.</b> {{ result.post.words }}
  </p>
</template>
