<script setup lang="ts">
import { computed } from 'vue'
import Achievements from './Achievements.vue'
import CareerScore from './CareerScore.vue'
import Efficiency from './Efficiency.vue'
import PeriodReport from './PeriodReport.vue'
import {
  annual,
  embezzled,
  financing,
  operating,
  purchases,
  type Account,
  type Book,
} from '../rules/books'
import { career } from '../rules/career.ts'
import { useUi } from './ui'

defineProps<{ goal: string }>()
defineEmits<{ replay: []; retire: [] }>()
const { sim, state, money, periodEnd, openTrain, viewTown } = useUi()
const { scenario } = sim
// This year beside the last one.
const report = computed(() =>
  annual(state.calendar, state.books).slice(-2).reverse(),
)
const accountNames: Record<Account, string> = {
  fares: 'Passenger fares',
  mail: 'Mail',
  freight: 'Freight',
  priority: 'Priority shipments',
  lodging: 'Restaurants and hotels',
  trainUpkeep: 'Train upkeep',
  lineUpkeep: 'Track and station upkeep',
  interest: 'Interest on bonds and overdraft',
  construction: 'Track and stations',
  equipment: 'New engines and cars',
  bonds: 'Bonds sold and repaid',
  shares: 'Shares and other railroads',
  bonus: 'Coast-to-coast bonus',
  embezzled: 'Embezzled',
}
const operatingResult = (book: Book) =>
  operating.reduce((sum, a) => sum + book[a], 0)
const result = computed(() => sim.retirement(state))
const takings = computed(() => embezzled(state.books))
</script>

<template>
  <div class="pane">
    <div class="columns">
      <div>
        <h2>Company books</h2>
        <table class="sums">
          <thead>
            <tr>
              <td></td>
              <th v-for="y in report" scope="col">{{ y.year }}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Opening cash</th>
              <td v-for="y in report">{{ money(y.opening) }}</td>
            </tr>
            <tr v-for="a in operating">
              <th scope="row">{{ accountNames[a] }}</th>
              <td v-for="y in report">{{ money(y[a]) }}</td>
            </tr>
            <tr class="total">
              <th scope="row">Operating result</th>
              <td v-for="y in report">{{ money(operatingResult(y)) }}</td>
            </tr>
            <tr v-for="a in purchases">
              <th scope="row">{{ accountNames[a] }}</th>
              <td v-for="y in report">{{ money(y[a]) }}</td>
            </tr>
            <tr
              v-for="a in financing.filter(
                (a) =>
                  (a !== 'bonus' || scenario.frontier) &&
                  (a !== 'embezzled' || takings),
              )"
            >
              <th scope="row">{{ accountNames[a] }}</th>
              <td v-for="y in report">{{ money(y[a]) }}</td>
            </tr>
            <tr class="total">
              <th scope="row">Closing cash</th>
              <td v-for="y in report">{{ money(y.closing) }}</td>
            </tr>
          </tbody>
        </table>
        <p>
          The current year is to date. A fiscal period is two years, and this
          one ends with {{ periodEnd }}. Upkeep is billed at the end of each
          month. Bond interest is due each December, when cash below zero also
          costs 12%.
        </p>
        <div class="row">
          Freight &amp; mail, all time · {{ state.loads }} loads<b>{{
            money(state.earned)
          }}</b>
        </div>
        <div class="row">
          Fares, all time · {{ state.passengers.riders }} riders<b>{{
            money(state.passengers.fares)
          }}</b>
        </div>
      </div>
      <div>
        <PeriodReport :sim="sim" :state="state" />
      </div>
      <div>
        <h2>The goal</h2>
        <p>{{ goal }}</p>
        <Achievements
          :sim="sim"
          :state="state"
          @town="viewTown"
          @train="openTrain"
          @replay="$emit('replay')"
        />
        <template v-if="!state.ending">
          <h2>Retirement</h2>
          <p>
            {{ career(state.level).name }} level, a career of
            {{ state.years }} years. Retiring now would bring this.
          </p>
          <CareerScore :result="result" :money="money" :takings="takings" />
          <p><button @click="$emit('retire')">Retire now</button></p>
        </template>
      </div>
      <div>
        <Efficiency :sim="sim" :state="state" @train="openTrain" />
      </div>
    </div>
  </div>
</template>
