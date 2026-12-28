<script setup lang="ts">
// Signals, second track, bridges and removal at the chosen square of track.
import { computed } from 'vue'
import { bridgeType, type BridgeKind } from '../rules/bridges'
import { towerPrice, type Order } from '../rules/signals'
import { useUi } from './ui'

const props = defineProps<{ spot: number }>()
defineEmits<{ signals: [on: boolean] }>()
const { sim, state, money, trackMiles, wayTo, names, jam, save, say } = useUi()

const spotBlocks = computed(() =>
  props.spot >= 0 ? sim.blocksAt(state, props.spot) : [],
)
const spotBridges = computed(() =>
  props.spot >= 0 ? sim.bridges(state, props.spot) : [],
)
const betterBridges = ([[a, b, , , now]]: ReturnType<
  typeof sim.bridges
>[number]) =>
  sim
    .bridgesForSale(state)
    .filter(({ risk }) => risk < bridgeType(now as BridgeKind).risk)
    .map((type) => ({ ...type, ...sim.upgradeQuote(state, a, b, type.id) }))
function replaceBridge(a: number, b: number, kind: BridgeKind) {
  if (!sim.upgradeBridge(state, a, b, kind)) return
  say(bridgeType(kind).name + ' built.')
  save()
}
function buildTower() {
  if (!sim.buildTower(state, props.spot)) return
  say('Signal tower built.')
  save()
}
// The ways out of the chosen signal.
const spotSignals = computed(() => {
  const p = props.spot
  if (!spotBlocks.value.length || !sim.signal(state, p)) return []
  return state.track
    .filter(([a, b]) => a === p || b === p)
    .map(([a, b]) => {
      const q = a === p ? b : a
      return {
        q,
        way: wayTo(p, q),
        order: sim.orderAt(state, p, q) ?? null,
      }
    })
})
function setSignal(q: number, order: Order | null) {
  if (sim.setSignal(state, props.spot, q, order)) save()
}
const spotStretches = computed(() =>
  props.spot >= 0
    ? sim.stretches(state, props.spot).map((lines) => {
        const [a, b] = lines.find(
          ([a, b]) => a === props.spot || b === props.spot,
        )!
        const q = a === props.spot ? b : a
        return {
          q,
          way: wayTo(props.spot, q),
          ...sim.removalQuote(state, props.spot, q),
        }
      })
    : [],
)
function removeStretch({
  q,
  lines,
  price,
}: (typeof spotStretches.value)[number]) {
  if (
    !confirm(
      `Take up ${trackMiles(lines)} of track? The land brings ${money(price)}. Building them again costs the full price.`,
    )
  )
    return
  if (!sim.removeTrack(state, props.spot, q)) return
  say('Track removed.')
  save()
}
// What a second track would leave out.
const partly = ({ edges, room }: (typeof spotBlocks.value)[number]) =>
  room.length && edges.some((line) => !line[3] && !room.some((r) => r[0] === line[0] && r[1] === line[1]))
    ? 'Everything but the ' +
      names(
        [...new Set(edges.map(([, , , , works]) => works))]
          .filter((works) => works === 'tunnel' || works === 'ferry' || works === 'trestle')
          .map((works) => ({ name: works === 'trestle' ? 'wooden bridge' : works! })),
        'and',
      ) +
      ', which carries one track.'
    : ''
function doubleBlock(block: (typeof spotBlocks.value)[number]) {
  if (!sim.doubleTrack(state, block.edges[0][0], block.edges[0][1])) return
  say(
    block.room.length < block.edges.length
      ? 'This line now has two tracks, except where it can carry only one. Trains wait there for each other.'
      : 'This block now has two tracks.',
  )
  save()
}
</script>

<template>
  <h2 tabindex="-1">Signals</h2>
  <p>
    Stations and signal towers divide the line into blocks. One train at a
    time may enter a block, or two if it has two tracks throughout. The
    rest wait at the signal.
  </p>
  <div class="buyers" role="group" aria-label="Signals">
    <button
      v-for="on in [true, false]"
      :class="{ on: state.dispatcher === on }"
      :aria-pressed="state.dispatcher === on"
      @click="$emit('signals', on)"
    >
      Signals {{ on ? 'on' : 'off' }}
    </button>
  </div>
  <p v-if="!state.dispatcher" class="tip">
    Signals are off. Trains cannot collide, but one that meets a train of
    a higher class pulls over and waits. Mail comes first, then
    passengers, fast freight, slow freight and bulk. A year in which
    they were ever off does not count them in the difficulty factor.
  </p>
  <p v-if="spot < 0" class="tip">
    Choose a piece of track or a station on the map. There you can lay a second
    track, change a bridge, build a signal tower or take up track.
  </p>
  <template v-else>
    <p v-if="!spotBlocks.length">There is no track on this square.</p>
    <div v-for="(block, i) in spotBlocks" class="market">
      <b>Block {{ i + 1 }}</b>
      <p v-if="jam && block.edges === jam.block.edges" class="tip">
        Congested · Trains wait here more than anywhere else.
      </p>
      <p>
        {{ trackMiles(block.edges) }} ·
        {{ block.double ? 'two tracks' : 'one track' }} ·
        {{
          block.trains.length
            ? 'in use by train ' + block.trains.join(' and ')
            : 'empty'
        }}
      </p>
      <button
        v-if="!block.double"
        :disabled="!!block.error"
        @click="doubleBlock(block)"
      >
        Lay a second track · {{ money(block.cost) }}
      </button>
      <p v-if="!block.double && partly(block)">{{ partly(block) }}</p>
      <p v-if="!block.double && block.error">{{ block.error }}</p>
    </div>
    <div v-for="lines in spotBridges" class="market">
      <b>{{ bridgeType(lines[0][4] as BridgeKind).name }}</b>
      <p v-if="sim.washed(state, lines[0][0], lines[0][1])">
        Washed out. It is rebuilt within a year, and trains wait or go
        around.
      </p>
      <template v-else v-for="b in betterBridges(lines)">
        <button
          :disabled="!!b.error"
          @click="replaceBridge(lines[0][0], lines[0][1], b.id)"
        >
          Replace with {{ b.name.toLowerCase() }} · {{ money(b.price) }}
        </button>
        <p v-if="b.error">{{ b.error }}</p>
      </template>
    </div>
    <div v-if="spotStretches.length" class="market">
      <b>Take up track</b>
      <template v-for="stretch in spotStretches">
        <p>
          {{ trackMiles(stretch.lines)
          }}{{ spotStretches.length > 1 ? ' going ' + stretch.way : '' }}
        </p>
        <button
          :disabled="!!stretch.error"
          @click="removeStretch(stretch)"
        >
          Remove · land brings {{ money(stretch.price) }}
        </button>
        <p v-if="stretch.error">{{ stretch.error }}</p>
      </template>
    </div>
    <div v-if="spotSignals.length && state.dispatcher" class="market">
      <b>Signals here</b>
      <div v-for="{ q, way, order } in spotSignals">
        <p>Trains going {{ way }}</p>
        <div class="buyers">
          <button
            v-for="[choice, label] in [
              [null, 'Normal'],
              ['hold', 'Hold'],
              ['proceed', 'Proceed'],
            ] as const"
            :class="{ on: order === choice }"
            :aria-pressed="order === choice"
            @click="setSignal(q, choice)"
          >
            {{ label }}
          </button>
        </div>
      </div>
      <p>
        Hold stops every train until you change it. Proceed lets the next
        train in even if the block is in use, or its bridge is out. Trains
        can then collide.
      </p>
    </div>
    <template v-if="spotBlocks.length">
      <p v-if="sim.towerError(state, spot)">
        {{ sim.towerError(state, spot) }}
      </p>
      <button v-else class="buy" @click="buildTower">
        Build a signal tower · {{ money(towerPrice) }}
      </button>
    </template>
  </template>
</template>
