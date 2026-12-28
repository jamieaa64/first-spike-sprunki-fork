<script setup lang="ts">
import { computed } from 'vue'
import { bondValue, lot, patience, warning } from '../rules/finance'
import { whole } from '../rules/units'
import { useUi } from './ui'

defineProps<{
  quoteStock: (id: string, buying: boolean) => { error?: string; amount: number }
  tradeShares: (id: string, name: string, buying: boolean) => void
}>()
const { sim, state, money, perShare, towns, economy, periodEnd, deal } = useUi()
const player = 'player'
function bankrupt() {
  if (
    !confirm(
      'Declare bankruptcy? Money you gave to railroads you control comes back, and cash repays what bonds it can and half of the rest are written off. You lose your treasury shares, and cannot lay track until every bond is repaid.',
    )
  )
    return
  deal(sim.declareBankruptcy(state), 'Bankruptcy declared.')
}
const swapRate = computed(() => sim.refinanceRate(state))
const raiders = computed(() => state.rivals.filter(({ stake }) => stake))
const confidence = computed(() => {
  const { anger } = state.holders
  if (sim.secure(state))
    return 'You hold half of the shares, so you cannot be replaced or taken over.'
  if (anger >= warning)
    return (
      'Stockholders may replace you after ' +
      (patience - anger) +
      ' more bad ' +
      (patience - anger === 1 ? 'meeting.' : 'meetings.')
    )
  return anger > 0
    ? 'Stockholders are losing patience.'
    : 'Stockholders are content.'
})
</script>

<template>
  <div class="pane">
    <div class="columns">
      <div>
      <h2>Shares</h2>
      <p>
        <b>{{ perShare(state.shares.price) }} a share.</b> Your treasury holds
        {{ whole(state.shares.treasury) }} of {{ whole(state.shares.total) }}.
        {{ confidence }}
      </p>
      <p v-for="rival in raiders" class="tip">
        {{ rival.name }} holds {{ whole(rival.stake) }} of your shares. More than
        half would cost you the railway. Raise your treasury to
        {{ whole(state.shares.total / 2) }} to stop it.
      </p>
      <p>
        The price is set again at the end of {{ periodEnd }}, from what the
        railway is worth, now {{ money(sim.worth(state)) }}, and what it took
        in over the period.
      </p>
      <div class="buyers">
        <button
          :disabled="!!quoteStock(player, true).error"
          @click="tradeShares(player, 'your railway', true)"
        >
          Buy {{ whole(lot) }} · {{ money(quoteStock(player, true).amount) }}
        </button>
        <button
          :disabled="!state.shares.treasury"
          @click="tradeShares(player, 'your railway', false)"
        >
          Sell {{ whole(lot) }} · {{ money(quoteStock(player, false).amount) }}
        </button>
      </div>
      <p v-if="state.offer" class="tip">
        {{ towns[state.offer.town].name }} offers to buy {{ whole(lot) }} new shares
        at {{ perShare(state.offer.price) }}, until the end of
        {{ periodEnd }}.
        <button
          @click="deal(sim.acceptOffer(state), 'The new shares are sold.')"
        >
          Accept · {{ money(Math.round(state.offer.price * lot)) }}
        </button>
      </p>
      </div>
      <div>
      <h2>Bonds</h2>
      <p>
        {{ state.bonds.length }}
        {{ state.bonds.length === 1 ? 'bond' : 'bonds' }} of
        {{ money(bondValue) }} outstanding, costing
        {{ money(sim.yearlyInterest(state)) }} a year.
        {{ sim.bondError(state) }}
      </p>
      <div class="buyers">
        <button
          :disabled="!!sim.bondError(state)"
          @click="deal(sim.sellBond(state), 'Bond sold.')"
        >
          Sell a bond at {{ sim.nextRate(state) }}%
        </button>
        <button
          v-if="state.bonds.length"
          :disabled="state.cash < bondValue"
          @click="deal(sim.repayBond(state), 'Bond repaid.')"
        >
          Repay the {{ Math.max(...state.bonds) }}% bond
        </button>
        <button
          v-if="swapRate !== null"
          :disabled="state.cash < bondValue"
          @click="deal(sim.refinance(state), 'Bond refinanced.')"
        >
          Refinance the {{ Math.max(...state.bonds) }}% bond at
          {{ swapRate }}% · saves
          {{
            money(((Math.max(...state.bonds) - swapRate) * bondValue) / 100)
          }}
          a year
        </button>
        <button v-if="!sim.bankruptError(state)" @click="bankrupt">
          Declare bankruptcy
        </button>
      </div>
      </div>
      <div>
      <h2>The economy</h2>
      <p>{{ economy }} It can change each January.</p>
      </div>
    </div>
  </div>
</template>
