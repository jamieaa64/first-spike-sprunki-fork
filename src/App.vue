<script setup lang="ts">
import { watch, computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import { seats } from './passengers'
import { createSimulation, depot } from './sim'
import { catalog, engineModel } from './engines'
import { payClass, type Traffic } from './pay'
import { date, annual, operating, type Account, type Book } from './books'
import { scenarios, valley } from './scenarios'
import { launch } from './map'
import { goods, extraCar, capacity } from './market'
const request = new URLSearchParams(location.search).get('scenario')
const scenario = scenarios.find((s) => s.id === request) ?? valley
const sim = createSimulation(scenario)
const {
  fresh,
  build,
  tick,
  towns,
  stakes,
  survey,
  networks,
  service,
  dispatch,
  near,
  water,
  restore,
  upgrade,
  migrate,
  available,
  profiles,
  coverage,
  options,
  age,
  yearlyUpkeep,
  replaceEngine,
  retire,
} = sim
const key = scenario.id + ':6'
const state = reactive(fresh()),
  speed = ref(1),
  saved = ref(true),
  blocked = ref(false)
let unreadable = false
try {
  const raw =
      [6, 5, 4, 3]
        .map((v) => localStorage.getItem(scenario.id + ':' + v))
        .find((v) => v !== null) ?? null,
    previous = localStorage.getItem('iron-valley:2'),
    old = localStorage.getItem('iron-valley:1')
  unreadable = !!(raw ?? previous ?? old)
  if (raw) Object.assign(state, restore(raw))
  else if (scenario === valley && previous)
    Object.assign(state, migrate(previous))
  else if (scenario === valley && old) Object.assign(state, upgrade(old))
} catch {
  blocked.value = true
  saved.value = false
}
const money = (x: number) =>
  (x < 0 ? '−$' : '$') + Math.abs(x).toLocaleString('en-US')
const year = computed(() => sim.year(state))
const shop = computed(() => catalog(year.value))
const today = computed(() => {
  const { year, month } = date(state.calendar, state.time)
  return (
    new Date(2000, month).toLocaleString('en-US', { month: 'long' }) +
    ' ' +
    year
  )
})
// This year beside the last one.
const report = computed(() =>
  annual(state.calendar, state.books).slice(-2).reverse(),
)
const accountNames: Record<Account, string> = {
  fares: 'Passenger fares',
  mail: 'Mail',
  freight: 'Freight',
  trainUpkeep: 'Train upkeep',
  lineUpkeep: 'Track and station upkeep',
  interest: 'Interest on overdraft',
  construction: 'Track and stations',
  equipment: 'New engines and cars',
}
const operatingResult = (book: Book) =>
  operating.reduce((sum, a) => sum + book[a], 0)
const purchases: Account[] = ['construction', 'equipment']
const points = ref<number[]>([]),
  building = ref(!state.trains.length),
  message = ref('')
const origin = ref(state.stations.findIndex((p) => p >= 0)),
  dest = ref(state.stations.findIndex((p, i) => p >= 0 && i !== origin.value)),
  engine = ref(catalog(sim.year(state))[0].id)
const marketsOpen = ref(false),
  booksOpen = ref(false),
  cars = ref(1),
  cargo = ref<Traffic>('Mail')
const surveying = computed(
  () => building.value && !marketsOpen.value && !booksOpen.value,
)
const industry = computed(() => profiles(state.stations))
const choices = computed(() =>
  options(origin.value, dest.value, state.stations),
)
watch(
  choices,
  (values) => {
    cargo.value = values[0] ?? 'Mail'
    message.value = ''
  },
  { immediate: true, flush: 'sync' },
)
const line = computed(() => stakes(state, points.value))
const quote = computed(() => survey(state, line.value))
const network = computed(() => networks(state))
const connected = (a: number, b: number) =>
  network.value[a] >= 0 && network.value[a] === network.value[b]
const offer = computed(() =>
  service(
    state,
    origin.value,
    dest.value,
    engine.value,
    cargo.value,
    cars.value,
  ),
)
const stops = computed(() =>
  towns.map((t, i) => ({ ...t, i })).filter((t) => state.stations[t.i] >= 0),
)
const goal = computed(() => sim.objective(state))
function switchMap(event: Event) {
  const id = (event.target as HTMLSelectElement).value
  const url = new URL(location.href)
  url.searchParams.set('scenario', id)
  save()
  if (
    !saved.value &&
    !confirm('This railway could not be saved. Leave anyway?')
  ) {
    ;(event.target as HTMLSelectElement).value = scenario.id
    return
  }
  location.assign(url)
}
function status(t: (typeof state.trains)[number]) {
  if (t.cargo === 'Passengers') {
    const returning = t.elapsed >= t.duration
    return (
      t.loaded +
      '/' +
      seats * t.cars +
      ' seats → ' +
      towns[returning ? t.a : t.b].name +
      ' · ' +
      ((returning ? 2 : 1) * t.duration - t.elapsed) +
      's'
    )
  }
  if (t.loaded)
    return (
      t.loaded +
      '/' +
      t.cars +
      ' ' +
      t.cargo +
      ' · ' +
      (t.duration - t.elapsed) +
      's'
    )
  if (t.elapsed) return 'Returning · ' + (2 * t.duration - t.elapsed) + 's'
  if (!state.markets[t.a].stock[t.cargo]) return 'Waiting for ' + t.cargo
  if (!state.markets[t.b].orders[t.cargo]) return 'Waiting for orders'
  return 'Warehouse full'
}
function trade(a: number, b: number, c: Traffic) {
  origin.value = a
  dest.value = b
  cargo.value = c
  cars.value = 1
  engine.value = shop.value[0].id
  mode(false)
}
function undo() {
  points.value.pop()
  message.value = ''
}
function clearSurvey() {
  points.value = []
  message.value = ''
}
function showMarkets() {
  marketsOpen.value = true
  booksOpen.value = false
  message.value = ''
}
function showBooks() {
  booksOpen.value = true
  marketsOpen.value = false
  message.value = ''
}
function save() {
  if (blocked.value) return
  try {
    localStorage.setItem(key, JSON.stringify(state))
    saved.value = true
  } catch {
    saved.value = false
  }
}
function mode(build: boolean) {
  marketsOpen.value = booksOpen.value = false
  building.value = build
  message.value = ''
}
function choose(p: number) {
  const i = near(p)
  message.value = ''
  if (booksOpen.value) return
  if (marketsOpen.value) {
    if (i >= 0)
      document
        .getElementById('market-' + i)
        ?.scrollIntoView({ block: 'nearest' })
    return
  }
  if (!building.value) {
    if (i < 0 || state.stations[i] < 0) {
      message.value = 'Select an operating station.'
      return
    }
    origin.value = dest.value < 0 ? i : dest.value
    dest.value = i
    return
  }
  if (!points.value.length && (i < 0 || water(stakes(state, [p])[0]))) {
    message.value = 'Begin on land inside a town square.'
    return
  }
  if (points.value.at(-1) !== p) points.value.push(p)
}
function construct() {
  const path = line.value
  if (!build(state, path)) return
  origin.value = near(path[0])
  dest.value = near(path.at(-1)!)
  cars.value = 1
  engine.value = shop.value[0].id
  points.value = []
  mode(false)
  save()
}
function buy() {
  if (
    dispatch(
      state,
      origin.value,
      dest.value,
      engine.value,
      cargo.value,
      cars.value,
    )
  ) {
    message.value = 'Train ' + state.trains.at(-1)!.id + ' dispatched.'
    save()
  }
}
function reset() {
  if (confirm('Start over and replace your current railway?')) {
    let backup = ''
    if (blocked.value)
      try {
        const raw = localStorage.getItem(key)
        if (raw) {
          backup = key + ':backup-' + Date.now()
          localStorage.setItem(backup, raw)
        }
      } catch {
        // Without storage there is nothing to overwrite. With it, a failed
        // copy must leave the original save alone.
        if (unreadable) {
          message.value =
            'Could not back up the unreadable save, so nothing was replaced.'
          return
        }
      }
    Object.assign(state, fresh())
    points.value = []
    speed.value = 1
    mode(true)
    origin.value = dest.value = -1
    cars.value = 1
    engine.value = shop.value[0].id
    blocked.value = unreadable = false
    if (backup)
      message.value = 'The unreadable save was kept as ' + backup + '.'
    save()
  }
}
const swaps = reactive<Record<number, string | undefined>>({})
function swap(id: number) {
  const model = swaps[id]
  message.value =
    model && replaceEngine(state, id, model)
      ? 'Train ' + id + ' now has a ' + engineModel(model)!.name + '.'
      : 'That engine is too expensive or no longer for sale.'
  delete swaps[id]
  save()
}
function scrap(id: number) {
  if (!confirm('Retire train ' + id + '? Anything aboard is lost.')) return
  retire(state, id)
  message.value = 'Train ' + id + ' retired.'
  save()
}
// Announce new models and drop withdrawn ones from the dispatch form.
watch(shop, (now, before) => {
  if (!now.some((m) => m.id === engine.value)) engine.value = now[0].id
  const added = now.filter((m) => !before.includes(m))
  if (added.length)
    message.value =
      'New in the shop: ' + added.map((m) => m.name).join(' and ') + '.'
})
let game: ReturnType<typeof launch>, timer: number, clock: number
onMounted(() => {
  game = launch(
    sim,
    state,
    () => ({
      points: surveying.value ? line.value : [],
      edges: surveying.value ? quote.value.edges : [],
      building: surveying.value,
    }),
    choose,
  )
  let last = performance.now()
  clock = window.setInterval(() => {
    const now = performance.now(),
      dt = Math.min(1, (now - last) / 1000)
    last = now
    if (speed.value && !document.hidden) tick(state, dt * speed.value)
  }, 40)
  timer = window.setInterval(save, 2000)
  window.addEventListener('pagehide', save)
})
onUnmounted(() => {
  game.destroy(true)
  clearInterval(timer)
  clearInterval(clock)
  window.removeEventListener('pagehide', save)
})
</script>

<template>
  <header>
    <div>
      <small>{{ today }}</small>
      <h1>Iron Valley Railway</h1>
    </div>
    <div>
      <small>Treasury</small><strong>{{ money(state.cash) }}</strong>
    </div>
    <div>
      <small>Freight &amp; mail · {{ state.loads }} loads</small
      ><strong>{{ money(state.earned) }}</strong>
    </div>
    <div>
      <small>Fares · {{ state.passengers.riders }} riders</small
      ><strong>{{ money(state.passengers.fares) }}</strong>
    </div>
  </header>
  <main>
    <section>
      <div class="bar">
        <select
          class="scenario"
          aria-label="Scenario"
          :value="scenario.id"
          @change="switchMap"
        >
          <option v-for="s in scenarios" :value="s.id">
            {{ s.title }} · {{ s.towns.length }} towns
          </option>
        </select>
        <div>
          <button
            v-for="v in [0, 1, 2, 5]"
            :class="{ on: speed === v }"
            @click="speed = v"
          >
            {{ v ? v + '×' : 'Pause' }}
          </button>
        </div>
      </div>
      <div
        id="map"
        :style="{ aspectRatio: scenario.cols + '/' + scenario.rows }"
      ></div>
      <div class="legend">
        <span>{{ stops.length }} stations</span
        ><span>{{ state.track.length }} segments</span
        ><span
          >{{ state.trains.length }}
          {{ state.trains.length === 1 ? 'train' : 'trains' }}</span
        >
      </div>
      <p>
        <b>{{ goal.served }} / {{ towns.length }} towns served.</b>
        <span v-if="scenario.contract"
          >&nbsp; {{ goal.delivered }} / {{ scenario.contract.loads }}
          {{ scenario.contract.cargo.toLowerCase() }} loads delivered.</span
        >
        {{
          goal.won
            ? 'Railway complete! All objectives met.'
            : goal.served < towns.length
              ? 'Carry passengers or deliver cargo for every town.'
              : 'Finish the freight contract to win.'
        }}
      </p>

      <div v-for="t in state.trains" :key="t.id" class="row roster">
        <span
          ><b
            >№ {{ t.id }} · {{ towns[t.a].name }}
            {{ t.cargo === 'Passengers' ? '↔' : '→' }} {{ towns[t.b].name }}</b
          ><br />{{ engineModel(t.engine)!.name }} · {{ t.cars }} ×
          {{ t.cargo === 'Passengers' ? 'Coach' : goods[t.cargo].car }}
          <template v-if="t.cargo === 'Passengers'"
            ><br />{{ t.ridersByLeg[0] }} out ·
            {{ t.ridersByLeg[1] }} back</template
          ></span
        >
        <span
          >{{ status(t) }}<br />{{ money(t.revenue) }} earned · {{ t.trips }}
          {{ t.trips === 1 ? 'trip' : 'trips' }}</span
        >
        <details>
          <summary>
            {{ age(state, t) }}
            {{ age(state, t) === 1 ? 'year' : 'years' }} old · Upkeep
            {{ money(yearlyUpkeep(state, t)) }} a year · Earned
            {{ money(t.receipts[0]) }} this year,
            {{ money(t.receipts[1]) }} last year
          </summary>
          <label :for="'swap-' + t.id">Replace engine</label>
          <select :id="'swap-' + t.id" v-model="swaps[t.id]">
            <option :value="undefined" disabled>Choose an engine</option>
            <option
              v-for="m in shop"
              :value="m.id"
              :disabled="m.price > state.cash"
            >
              {{ m.name }} · {{ m.speed }}× · +{{ Math.round(m.drag * 100) }}%
              time per car · {{ money(m.price) }}
            </option>
          </select>
          <button :disabled="!swaps[t.id]" @click="swap(t.id)">Replace</button>
          <button @click="scrap(t.id)">Retire train</button>
        </details>
      </div>
    </section>
    <aside>
      <nav>
        <button :class="{ on: surveying }" @click="mode(true)">Build</button>
        <button
          :class="{ on: !building && !marketsOpen && !booksOpen }"
          @click="mode(false)"
        >
          Trains
        </button>
        <button :class="{ on: marketsOpen }" @click="showMarkets">
          Markets
        </button>
        <button :class="{ on: booksOpen }" @click="showBooks">Books</button>
      </nav>
      <p role="alert" v-if="blocked" class="tip">
        {{
          unreadable
            ? 'Your saved railway could not be read. It has not been changed. Nothing you do now is saved until you choose New game, which keeps a copy of the unreadable save.'
            : 'This browser is blocking storage, so this railway will not be saved.'
        }}
      </p>
      <p role="status" v-if="message">{{ message }}</p>
      <template v-if="marketsOpen">
        <h2>Station traffic</h2>
        <p>
          Choose a connected destination to schedule service. Unbuilt towns show
          center estimates. Passenger queues grow every 6s.
        </p>
        <section
          v-for="(area, i) in industry"
          :id="'market-' + i"
          class="market"
        >
          <b>{{ towns[i].name }}</b> ·
          {{ state.stations[i] >= 0 ? 'Station' : 'Estimate' }}
          <p>Passengers waiting</p>
          <div class="buyers">
            <template v-for="(town, j) in towns">
              <button
                v-if="i !== j"
                :disabled="!connected(i, j)"
                @click="trade(i, j, 'Passengers')"
              >
                {{ town.name }} · {{ state.passengers.waiting[i][j] }}
              </button>
            </template>
          </div>
          <template v-for="site in area.sites">
            <p>
              {{ site.name }} ·
              <span v-if="site.input">{{ site.input }} → </span
              >{{ site.output }} {{ state.markets[i].stock[site.output] }} /
              {{ capacity }}
            </p>
            <div class="buyers">
              <template v-for="(buyer, j) in industry">
                <button
                  v-if="i !== j && buyer.buys.includes(site.output)"
                  :disabled="!connected(i, j)"
                  @click="trade(i, j, site.output)"
                >
                  → {{ towns[j].name }}
                </button>
              </template>
            </div>
          </template>
          <p>Mail in stock · {{ state.markets[i].stock.Mail }}</p>
          <p>
            Orders ·
            {{
              area.buys
                .map((c) => c + ' ' + state.markets[i].orders[c])
                .join(' · ')
            }}
          </p>
        </section>
        <p>
          Farms, mines and logging camps replenish every 5s. Orders and mail
          replenish every 8s.
        </p>
      </template>
      <template v-else-if="booksOpen">
        <h2>Company books</h2>
        <table>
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
            <tr class="total">
              <th scope="row">Closing cash</th>
              <td v-for="y in report">{{ money(y.closing) }}</td>
            </tr>
          </tbody>
        </table>
        <p>
          The current year is to date. Upkeep is billed at the end of each
          month. Cash below zero costs 12% each December.
        </p>
      </template>
      <template v-else-if="building">
        <h2>Survey a line</h2>
        <p>
          Tap a tile in a highlighted town to place a station. Add bends
          anywhere, then end in another town. Or pick town centers below.
        </p>
        <p class="tip">
          {{ scenario.hint }}
          Gold tiles reach an extra industry. Stations collect from their own
          tile and its eight neighbors.
        </p>
        <div class="towns">
          <button
            v-for="(t, i) in towns"
            @click="choose(stakes(state, [t.p])[0])"
          >
            {{ state.stations[i] >= 0 ? '◆ ' : '' }}{{ t.name }}
          </button>
        </div>
        <p>
          <button :disabled="!points.length" @click="undo">Undo</button>
          <button :disabled="!points.length" @click="clearSurvey">Clear</button>
          · {{ points.length }} points
        </p>
        <p v-for="[i, p] in quote.stops">
          <b>{{ towns[i].name }}</b> · {{ towns[i].demand }} riders per
          destination every 6s · Mail
          <span v-for="site in coverage(p).sites">
            · {{ site.name }} ({{ site.output }})</span
          >
        </p>
        <div class="row">
          Stations × {{ quote.stops.length
          }}<b>{{ money(quote.stops.length * depot) }}</b>
        </div>
        <div class="row">
          New track × {{ quote.edges.length
          }}<b>{{ money(quote.cost - quote.stops.length * depot) }}</b>
        </div>
        <p>
          {{ quote.bridges }} bridge segments · {{ quote.grades }} mountain
          segments
        </p>
        <p v-if="points.length > 1 && quote.error">{{ quote.error }}</p>
        <button class="buy" :disabled="!!quote.error" @click="construct">
          Build · {{ money(quote.cost) }}
        </button>
        <p>
          Existing track is free to reuse. Engines start at
          {{ money(Math.min(...shop.map((m) => m.price))) }}.
        </p>
      </template>
      <template v-else>
        <h2>Dispatch a train</h2>
        <template v-if="stops.length">
          <label
            >From<select v-model="origin" @change="message = ''">
              <option v-for="t in stops" :value="t.i">
                {{ t.name }} · {{ industry[t.i].outputs.join(' + ') }}
              </option>
            </select></label
          >
          <label
            >To<select v-model="dest" @change="message = ''">
              <option v-for="t in stops" :value="t.i">{{ t.name }}</option>
            </select></label
          >
          <label
            >Engine<select v-model="engine" @change="message = ''">
              <option v-for="m in shop" :value="m.id">
                {{ m.name }} · {{ m.speed }}× · +{{ Math.round(m.drag * 100) }}%
                time per car · {{ money(m.price) }}
              </option>
            </select></label
          >

          <label
            >Service<select v-model="cargo" @change="message = ''">
              <option v-for="c in choices" :value="c">
                {{ c === 'Passengers' ? 'Coach' : goods[c].car }} · {{ c }}
              </option>
            </select></label
          >
          <label
            >Train length<select v-model="cars" @change="message = ''">
              <option v-for="n in 4" :value="n">
                {{ n }}
                {{
                  n === 1
                    ? 'car included'
                    : 'cars · +' + money((n - 1) * extraCar)
                }}
              </option>
            </select></label
          >
          <template v-if="offer.train.path.length">
            <template v-if="cargo === 'Passengers'">
              <div class="row">
                Waiting out
                <b>{{ state.passengers.waiting[origin][dest] }}</b> Back
                <b>{{ state.passengers.waiting[dest][origin] }}</b>
              </div>
              <p class="tip">
                {{ cars * seats }} seats · {{ money(offer.train.pay) }} per
                rider this year · {{ offer.train.duration }}s each way. Coaches
                pick up at both ends and run even when empty.
              </p>
            </template>
            <template v-else>
              <p>Choose Coach under Service for a two-way passenger train.</p>
              <div class="row">
                Stock <b>{{ state.markets[origin].stock[cargo] }}</b> Orders
                <b>{{ state.markets[dest].orders[cargo] }}</b>
              </div>
              <p v-if="!offer.error" class="tip">
                {{ available(state, offer.train) }} of {{ cars }}
                {{ cars === 1 ? 'car' : 'cars' }} ready ·
                {{ money(offer.train.pay) }} per car this year ·
                {{ offer.train.duration * 2 }}s round trip. Trains wait for at
                least one load.
              </p></template
            >
            <p>
              {{ payClass(cargo) }} ·
              {{
                cargo === 'Mail' || cargo === 'Passengers'
                  ? 'Pay depends on speed and distance.'
                  : payClass(cargo) === 'Bulk freight'
                    ? 'Pay hardly depends on speed or distance.'
                    : 'Pay depends partly on speed and distance.'
              }}
              Rates fall over the years. Every car after the first slows the
              train by the percentage beside its engine.
            </p>
          </template>
          <p v-if="offer.error">{{ offer.error }}</p>
          <button class="buy" :disabled="!!offer.error" @click="buy">
            Buy &amp; dispatch · {{ money(offer.price) }}
          </button>
        </template>
        <p v-else>Build a line between two towns to start running trains.</p>
        <p><button @click="mode(true)">Back to construction</button></p>
      </template>
    </aside>
  </main>
  <footer>
    {{
      saved
        ? 'Autosaves in this browser'
        : 'Autosave off · existing save unavailable'
    }}<button @click="reset">New game</button>
  </footer>
</template>
<style>
select.scenario {
  width: auto;
  max-width: 100%;
  margin: 0;
  font: bold 17px Georgia;
  color: #173e32;
  border: 1px solid #b4ad94;
  background: #fff9e7;
  cursor: pointer;
}
.bar {
  flex-wrap: wrap;
  gap: 8px;
}

.roster {
  gap: 10px;
  line-height: 1.6;
  flex-wrap: wrap;
}
.roster span:last-child {
  text-align: right;
}
.roster details {
  width: 100%;
}
.roster summary {
  cursor: pointer;
}
.roster label {
  display: block;
  margin-top: 10px;
}
.roster details button {
  margin-right: 6px;
}
.tip {
  background: #f5e8c6;
  padding: 10px;
  border-left: 3px solid #ba792f;
}
.market {
  border-top: 1px solid #c9b48e;
  padding: 14px 0;
}
.market b {
  font: bold 18px Georgia;
}
.market p {
  font-size: 14px;
  margin: 5px 0;
}
.buyers {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.buyers button {
  padding: 5px;
  font-size: 12px;
}

table {
  width: 100%;
  border-collapse: collapse;
}
th,
aside td {
  padding: 9px 0;
  border-bottom: 1px solid #dacdae;
  text-align: right;
}
tbody th {
  text-align: left;
  font-weight: normal;
}
.total > * {
  font-weight: bold;
}
nav,
.towns {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 16px;
}
nav button {
  flex: 1;
  padding: 9px 6px;
}
select {
  display: block;
  width: 100%;
  margin: 6px 0 15px;
  padding: 10px;
  background: #fffdf3;
  color: inherit;
  font: 15px Arial;
}
button:disabled {
  opacity: 0.65;
  cursor: default;
}
label {
  font: bold 13px Arial;
}
* {
  box-sizing: border-box;
}
body {
  background: #eee7d4;
  color: #223d35;
  font:
    15px Arial,
    sans-serif;
}
header,
main,
footer {
  padding: 20px max(4vw, (100vw - 1320px)/2);
  display: flex;
  align-items: center;
  gap: 4vw;
}
header {
  background: #163b32;
  color: #fff4ce;
  border-bottom: 5px solid #bd8a43;
}
header div:first-child,
.bar b {
  margin-right: auto;
}
h1,
h2,
strong,
.bar b,
article b {
  font-family: Georgia, serif;
}
h1,
h2 {
  margin: 5px 0 12px;
}
h1 {
  margin-bottom: 0;
  font-size: clamp(24px, 3vw, 42px);
}
small {
  font: bold 11px monospace;
  text-transform: uppercase;
  letter-spacing: 1.6px;
  color: #996121;
}
header small {
  color: #efc578;
}
strong {
  display: block;
  font-size: 23px;
  margin-top: 6px;
}
main {
  align-items: start;
  gap: 24px;
}
section {
  flex: 1;
  min-width: 0;
}
.bar,
.legend,
.row,
footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.bar {
  margin-bottom: 12px;
  font-size: 22px;
}
button {
  cursor: pointer;
  color: inherit;
  background: transparent;
  font: bold 14px Arial;
  border: 1px solid #b4ad94;
  padding: 9px 12px;
}
button:hover,
.on {
  background: #224439;
  color: white;
}
#map {
  outline: 3px solid #534735;
  cursor: crosshair;
}
.legend,
footer {
  font: 13px monospace;
  padding-top: 15px;
}
aside {
  width: 340px;
  background: #fff9e7;
  padding: 20px;
  border: 1px solid #cab993;
  box-shadow: 0 4px 0 #d8cbb0;
}
.row {
  width: 100%;
  border: none;
  border-bottom: 1px solid #dacdae;
  padding: 14px 7px;
  text-align: left;
  gap: 6px;
}
.chosen {
  background: #f4dc9e;
  color: #582d14;
  box-shadow: inset 4px 0 #af481d;
}
article {
  margin-top: 20px;
  font-size: 19px;
}
p {
  font: 15px/1.5 Arial;
  margin: 10px 0;
}
.buy {
  background: #a83e1d;
  color: white;
  width: 100%;
  padding: 14px;
  border: none;
  font-size: 16px;
}
.buy:disabled {
  background: #596f62;
  cursor: default;
}
footer {
  border-top: 1px solid #c8bd9e;
}
@media (max-width: 900px) {
  main {
    display: block;
  }
  aside {
    width: 100%;
    margin-top: 18px;
  }
  header {
    flex-wrap: wrap;
    gap: 14px;
    justify-content: space-between;
  }
  header div:first-child {
    width: 100%;
  }
  strong {
    font-size: 18px;
  }
  .bar {
    font-size: 17px;
  }
  .bar button {
    padding: 8px;
  }
  .legend {
    font-size: 11px;
  }
  footer {
    gap: 8px;
  }
}
</style>
