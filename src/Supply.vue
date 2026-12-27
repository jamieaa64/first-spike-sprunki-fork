<script setup lang="ts">
import { computed } from 'vue'
import { cargoNames, goods, type Cargo, type Catchment } from './market.ts'
import Loads from './Loads.vue'
import type { Traffic } from './pay.ts'
import { seats } from './passengers.ts'
import type { Simulation, State } from './sim'

const props = defineProps<{
  sim: Simulation
  state: State
  i: number
  area: Catchment
  // What it buys that somebody on this map makes.
  buys: Cargo[]
}>()
const built = computed(() => props.state.stations[props.i] >= 0)
const whole = (n: number) => (n && n < 1 ? 'under 1' : String(Math.round(n)))
const rows = computed(() => {
  const { sim, state, i, area } = props
  const made = sim.yearly(state, i)
  const { taken, lost, crowd } = state.tally[i]
  const now = sim.crowd(state, i)
  const kinds: Traffic[] = ['Passengers', 'Mail', ...cargoNames.filter((c) => c !== 'Mail')]
  return kinds.flatMap((kind) => {
    const people = kind === 'Passengers'
    const waiting = people
      ? state.passengers.waiting[i]
      : state.markets[i].stock[kind]
    const carried = taken[0][kind] ?? 0
    const last = taken[1][kind] ?? 0
    const works = area.sites.find((s) => s.input && s.output === kind)
    if (!made[kind] && !waiting && !works && !carried && !last) return []
    const yearly = made[kind] ?? 0
    // Last year's work shows how the line does until this year has its own.
    const best = Math.max(carried, last)
    const share = yearly ? Math.min(1, best / yearly) : 0
    const grows = people || kind === 'Mail'
    return [
      {
        kind,
        color: people ? '#243f5a' : goods[kind].color,
        supply: yearly
          ? `${whole(yearly)} a year`
          : works
            ? `made here from ${works.input}`
            : 'no longer made here',
        trend: grows && crowd && now !== crowd ? (now > crowd ? '▲ growing' : '▼ shrinking') : '',
        waiting: people
          ? `${waiting} ${waiting === 1 ? 'rider' : 'riders'}`
          : String(waiting),
        loads: people ? waiting / seats : waiting,
        gauge: yearly > 0,
        share,
        best,
        carried,
        last,
        lost: Math.max(lost[0][kind] ?? 0, lost[1][kind] ?? 0),
      },
    ]
  })
})
// What the works here turn it into.
const madeInto = (c: Cargo) =>
  [...new Set(props.area.sites.filter((s) => s.input === c).map((s) => s.output))].join(' and ')
</script>
<template>
  <div class="supply">
    <h3>Supplies</h3>
    <p>
      {{ built ? 'Carloads to pick up here' : 'With a station here' }}. A
      carload is {{ seats }} riders, or one car of anything else.
    </p>
    <div v-for="r in rows" :key="r.kind" class="kind">
      <div class="line">
        <i :style="{ background: r.color }"></i>
        <b>{{ r.kind }}</b>
        <span
          >{{ r.supply }} <em v-if="r.trend">{{ r.trend }}</em></span
        >
      </div>
      <template v-if="built">
        <p class="waiting">
          <Loads :loads="r.loads" :color="r.color" /> {{ r.waiting }} waiting
        </p>
        <div
          v-if="r.gauge"
          class="gauge"
          role="img"
          :aria-label="`You carry ${Math.round(100 * r.share)}% of it`"
        >
          <span :style="{ width: 100 * r.share + '%', background: r.color }"></span>
        </div>
        <small
          >{{
            r.gauge ? `You carry ${Math.round(100 * r.share)}%` : `${whole(r.best)} carried`
          }}
          <template v-if="Math.round(r.lost)">
            · {{ whole(r.lost) }} wasted</template
          ></small
        >
      </template>
    </div>
    <p v-if="!rows.length">Nothing to pick up here.</p>
    <p v-else-if="built">
      What waits too long wastes away. The bar shows the better of this year so
      far and last year.
    </p>
    <h3>Buys</h3>
    <p v-if="!buys.length">Nothing that anybody here makes.</p>
    <p v-else-if="!area.buys.includes('Mail')">Freight only.</p>
    <p v-else>Passengers, and carloads of the freight below.</p>
    <div v-for="c in buys" :key="c" class="line wants">
      <i :style="{ background: goods[c].color }"></i>
      <b>{{ c }}</b>
      <span
        ><template v-if="madeInto(c)">makes {{ madeInto(c) }}</template
        ><template v-if="built"
          >{{ madeInto(c) ? ' · ' : '' }}{{
            state.markets[i].orders[c]
              ? 'wants ' + state.markets[i].orders[c] + ' now'
              : 'has enough for now'
          }}</template
        ></span
      >
    </div>
  </div>
</template>
<style scoped>
.waiting {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 5px 0;
}
.wants {
  margin: 6px 0;
}
.kind {
  margin: 10px 0;
}
.line {
  display: flex;
  align-items: center;
  gap: 8px;
}
i {
  flex: none;
}
.line span {
  margin-left: auto;
  text-align: right;
}
i {
  width: 12px;
  height: 12px;
  border: 1px solid #28382d;
}
em {
  font-style: normal;
  font-weight: bold;
  color: #2a6b3d;
}
.gauge {
  height: 10px;
  margin: 5px 0 3px;
  border: 1px solid #8d8267;
  background: #e6dcc0;
}
.gauge span {
  display: block;
  height: 100%;
}
small {
  font: 13px Arial;
  letter-spacing: 0;
  text-transform: none;
  color: #4b4a3c;
}
</style>
