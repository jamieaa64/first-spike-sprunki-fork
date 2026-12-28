<script setup lang="ts">
import { computed, reactive } from 'vue'
import { bondValue, lot, warning } from '../rules/finance'
import { rivalColors } from '../map/map'
import { playerShare, transfer, type Rival } from '../rules/rivals'
import { whole } from '../rules/units'
import { useUi } from './ui'

defineProps<{
  quoteStock: (id: string, buying: boolean) => { error?: string; amount: number }
  tradeShares: (id: string, name: string, buying: boolean) => void
}>()
const { sim, state, money, perShare, towns, settled, periodEnd, deal, viewTown } =
  useUi()
const serves = (rival: Rival) =>
  towns.value
    .map(({ name }, i) => ({ name, i }))
    .filter(({ i }) => rival.stations[i] >= 0)
// The line a railroad you control is asked to build.
const order = reactive<Record<string, { from: number; to: number }>>({})
const ordered = (rival: Rival) =>
  (order[rival.id] ??= {
    from: rival.stations.findIndex((p) => p >= 0),
    to: -1,
  })
const orderFor = (rival: Rival) =>
  sim.orderQuote(state, rival.id, ordered(rival).from, ordered(rival).to)
const disputes = computed(
  () => state.feuds.length > 0 || state.wars.some(Boolean),
)
</script>

<template>
  <div class="pane">
    <p v-if="state.competition === 'off'">
      No other railroads compete here. You choose rivals when you start a new
      game.
    </p>
    <p v-else-if="!state.rivals.length">
      No other railroad has opened yet. The first may appear after a year.
    </p>
    <p v-else>
      More than half of a railroad's shares gives you control. Choose a town to
      see it on the map.
    </p>
    <div class="columns">
      <article v-for="(rival, i) in state.rivals" :key="rival.id" class="rival">
        <h3>
          <i
            class="swatch"
            role="img"
            aria-label="Color on the map"
            title="Color on the map"
            :style="{ background: rivalColors[i] }"
          ></i
          >{{ rival.name }}
        </h3>
        <p>President {{ rival.president }}</p>
        <p v-if="sim.controls(rival)"><b>You control this railroad.</b></p>
        <p v-else-if="rival.holders.anger >= warning" class="tip">
          Its stockholders are losing patience and may close it.
        </p>
        <div class="fact">Cash in hand <b>{{ money(rival.cash) }}</b></div>
        <div class="fact">Bonds <b>{{ rival.bonds.length }}</b></div>
        <div class="fact">
          Share price <b>{{ perShare(rival.shares.price) }}</b>
        </div>
        <div class="fact">
          You hold
          <b>{{ whole(rival.held) }} of {{ whole(rival.shares.total) }}</b>
        </div>
        <div class="fact">
          The company holds <b>{{ whole(rival.shares.treasury) }}</b>
        </div>
        <div class="fact">
          The public holds <b>{{ whole(sim.publicShares(rival)) }}</b>
        </div>
        <p>Serves</p>
        <div class="buyers">
          <button v-for="t in serves(rival)" :key="t.i" @click="viewTown(t.i)">
            {{ t.name }}
          </button>
        </div>
        <div class="buyers">
          <button
            v-if="!sim.tenderCost(rival)"
            :disabled="!!quoteStock(rival.id, true).error"
            @click="tradeShares(rival.id, rival.name, true)"
          >
            Buy {{ whole(lot) }} · {{ money(quoteStock(rival.id, true).amount) }}
          </button>
          <button
            v-else
            :disabled="rival.moved || sim.tenderCost(rival) > state.cash"
            @click="
              deal(
                sim.tender(state, rival.id),
                'You now own all of ' + rival.name + '.',
              )
            "
          >
            Buy all the rest at twice the price ·
            {{ money(sim.tenderCost(rival)) }}
          </button>
          <button
            :disabled="!rival.held || rival.moved"
            @click="tradeShares(rival.id, rival.name, false)"
          >
            Sell {{ whole(lot) }} · {{ money(quoteStock(rival.id, false).amount) }}
          </button>
        </div>
        <p v-if="rival.moved" class="tip">
          You have moved its money. Its shares can be traded again after the next
          stockholders’ meeting.
        </p>
        <template v-if="sim.controls(rival)">
          <div class="buyers">
            <button
              :disabled="rival.cash < transfer"
              @click="
                deal(
                  sim.takeCash(state, rival.id),
                  'Took ' + money(transfer) + ' from ' + rival.name + '.',
                )
              "
            >
              Take {{ money(transfer) }}
            </button>
            <button
              :disabled="state.cash < transfer"
              @click="
                deal(
                  sim.takeCash(state, rival.id, -transfer),
                  'Gave ' + money(transfer) + ' to ' + rival.name + '.',
                )
              "
            >
              Give {{ money(transfer) }}
            </button>
            <button
              v-if="rival.bonds.length"
              :disabled="rival.cash < bondValue"
              @click="
                deal(
                  sim.repayRivalBond(state, rival.id),
                  rival.name + ' repaid a bond.',
                )
              "
            >
              Repay its bond · {{ money(bondValue) }}
            </button>
          </div>
          <label
            >Build from<select v-model="ordered(rival).from">
              <option
                v-for="{ name, i } in settled"
                :value="i"
                :disabled="rival.stations[i] < 0"
              >
                {{ name }}
              </option>
            </select></label
          >
          <label
            >to<select v-model="ordered(rival).to">
              <option :value="-1" disabled>Choose a town</option>
              <option
                v-for="{ name, i } in settled"
                :value="i"
                :disabled="state.stations[i] >= 0 || !!sim.rivalAt(state, i)"
              >
                {{ name }}
              </option>
            </select></label
          >
          <template v-if="ordered(rival).to >= 0">
            <p v-if="orderFor(rival).error">{{ orderFor(rival).error }}</p>
            <button
              :disabled="!!orderFor(rival).error"
              @click="
                deal(
                  sim.orderTrack(
                    state,
                    rival.id,
                    ordered(rival).from,
                    ordered(rival).to,
                  ),
                  rival.name + ' has built the line.',
                )
              "
            >
              Build with its cash · {{ money(orderFor(rival).price) }}
            </button>
          </template>
        </template>
      </article>
    </div>
    <template v-if="disputes">
      <h2>Disputes</h2>
      <p v-if="state.wars.some(Boolean)">
        On the map, ½ marks a town with a rate war.
      </p>
      <div class="columns">
        <div v-for="feud in state.feuds" class="market">
          <b>{{ towns[feud.town].name }}</b>
          <p>
            {{
              feud.sides
                .map((id) => state.rivals.find((r) => r.id === id)?.name)
                .join(' and ')
            }}
            are fighting over this town. You can build there once one of them has
            it.
          </p>
        </div>
        <template v-for="(war, i) in state.wars">
          <div v-if="war" class="market">
            <b>Rate war in {{ towns[i].name }}</b>
            <p>
              Your service this period:
              {{ Math.round(playerShare(war) * 100) }}%.
              <b v-if="war.extra"
                >{{
                  state.rivals.find(({ id }) => id === war!.rival)!.name
                }}
                has {{ war.extra }} extra
                {{ war.extra === 1 ? 'train' : 'trains' }} here.</b
              >
              {{
                war.periods
                  ? 'The council can decide at the end of ' + periodEnd + '.'
                  : 'The council first votes at the end of ' +
                    periodEnd +
                    ', but cannot decide until the period after.'
              }}
            </p>
          </div>
        </template>
      </div>
    </template>
    <template v-if="state.competition !== 'off'">
      <p>
        You cannot cross a rival's track. Building into its station starts a
        rate war. Cutthroat rivals may build into yours, or buy enough of
        your shares to take you over. They pick towns where few of your
        trains call, and add trains to the fight while their money lasts.
      </p>
      <p>
        In a rate war deliveries to the town pay half. The council counts
        the carloads each railroad brings and takes away. Two thirds of them
        wins the town. If you lose, everything you have within three squares
        of the station is gone, trains included.
      </p>
    </template>
  </div>
</template>

<style scoped>
.rival {
  margin: 0 0 14px;
  padding: 12px 0;
  border-top: 1px solid #c9b48e;
  font-size: 15px;
}
h3 {
  margin: 0;
  font: bold 20px Georgia, serif;
}
.rival .buyers {
  margin-top: 8px;
}
</style>
