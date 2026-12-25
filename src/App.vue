<script setup lang="ts">
import type { Order } from './signals'
import { climb } from './grades.ts'
import { industryType, siteRadius } from './growth.ts'
import { bridgeType, type BridgeKind } from './bridges'
import {
  watch,
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  reactive,
  ref,
} from 'vue'
import { createSimulation, depot, shuttle } from './sim'
import { carSize, copyStops, maxStops, type Stop, type Train } from './trains'
import { towerPrice } from './signals'
import {
  competitions,
  playerShare,
  transfer,
  type Competition,
  type Rival,
} from './rivals'
import RouteEditor from './RouteEditor.vue'
import ShipList from './ShipList.vue'
import PeriodReport from './PeriodReport.vue'
import CareerScore from './CareerScore.vue'
import { career, levels, type Level } from './career.ts'
import { catalog, engineModel } from './engines'
import { engineShopPrice, shopPrice, stationSize } from './stations'
import { payClass, type Traffic } from './pay'
import {
  date,
  annual,
  operating,
  purchases,
  financing,
  type Account,
  type Book,
} from './books'
import {
  bondValue,
  climates,
  lot,
  normalClimate,
  pace,
  patience,
  warning,
} from './finance'
import { industries, scenarios, valley } from './scenarios'
import { launch } from './map'
import { cargoNames, goods, extraCar, capacity } from './market'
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
  profiles,
  coverage,
  options,
  age,
  yearlyUpkeep,
  replaceEngine,
  retire,
} = sim
// Chosen before a new game, as in the original.
const rivalry = ref<Competition>('friendly')
const competitionNames: Record<Competition, string> = {
  off: 'No rivals',
  friendly: 'Friendly rivals',
  cutthroat: 'Cutthroat rivals',
}
const difficulty = ref<Level>('branch')
const newGame = () => {
  const s = fresh(undefined, Math.floor(Math.random() * 2 ** 32))
  s.competition = rivalry.value
  sim.setLevel(s, difficulty.value)
  return s
}
const key = scenario.id + ':save'
const state = reactive(newGame()),
  speed = ref(1),
  saved = ref(true),
  blocked = ref(false)
let unreadable = false
try {
  const raw = localStorage.getItem(key)
  unreadable = raw !== null
  if (raw) Object.assign(state, restore(raw))
} catch {
  blocked.value = true
  saved.value = false
}
rivalry.value = state.competition
difficulty.value = state.level
const money = (x: number) =>
  (x < 0 ? '−$' : '$') + Math.abs(x).toLocaleString('en-US')
const year = computed(() => sim.year(state))
const shop = computed(() => catalog(year.value))
const monthName = ({ year, month }: { year: number; month: number }) =>
  new Date(2000, month).toLocaleString('en-US', { month: 'long' }) + ' ' + year
const today = computed(() => {
  return monthName(date(state.calendar, state.time))
})
const dated = (second: number) => monthName(date(state.calendar, second))
const periodEnd = computed(() => monthName(sim.periodEnd(state)))
// Improves a station from the Markets tab.
const ventures = (town: number) =>
  industries
    .filter(({ price, input }) => price && !(input && towns[town].rural))
    .map((type) => ({
      ...type,
      quote: sim.investQuote(state, town, type.id),
    }))
const inReach = (town: number, p: number) =>
  Math.max(
    Math.abs(sim.x(p) - sim.x(state.stations[town])),
    Math.abs(sim.y(p) - sim.y(state.stations[town])),
  ) <= state.reach[town]
function invest(town: number, kind: string) {
  if (!sim.invest(state, town, kind)) return
  message.value = `${industryType(kind).name} built near ${towns[town].name}.`
  save()
}
function improve(
  town: number,
  add: (s: typeof state, town: number) => boolean,
  what: string,
) {
  if (!add(state, town)) return
  message.value = towns[town].name + ' now has ' + what + '.'
  save()
}
const perShare = (price: number) => '$' + price.toFixed(2)
const player = 'player'
// Runs a deal with a bank, the public or another railroad.
function deal(done: boolean, text: string) {
  message.value = done ? text : 'That deal is no longer possible.'
  save()
}
const quoteStock = (id: string, buying: boolean) =>
  sim.stockQuote(state, id, buying)
function tradeShares(id: string, name: string, buying: boolean) {
  const { price } = quoteStock(id, buying)
  deal(
    sim.tradeStock(state, id, buying),
    (buying ? 'Bought ' : 'Sold ') +
      lot +
      ' shares of ' +
      name +
      ' at ' +
      perShare(price) +
      '.',
  )
}
function bankrupt() {
  if (
    !confirm(
      'Declare bankruptcy? Cash repays what bonds it can and half of the rest are written off. You lose your treasury shares, and cannot lay track until every bond is repaid.',
    )
  )
    return
  deal(sim.declareBankruptcy(state), 'Bankruptcy declared.')
}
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
// The line a railroad you control is asked to build.
const order = reactive<Record<string, { from: number; to: number }>>({})
const orderFor = (rival: Rival) =>
  sim.orderQuote(state, rival.id, ordered(rival).from, ordered(rival).to)
const ordered = (rival: Rival) =>
  (order[rival.id] ??= {
    from: rival.stations.findIndex((p) => p >= 0),
    to: -1,
  })
// Such as "Boom: track costs 33% more, and there is 33% more cargo."
const economy = computed(() => {
  const change = Math.round(Math.abs(pace(state.climate) - 1) * 100)
  const more = state.climate > normalClimate ? 'more' : 'less'
  return state.climate === normalClimate
    ? climates[state.climate] + '.'
    : `${climates[state.climate]}: track costs ${change}% ${more}, and there is ${change}% ${more} cargo.`
})
const larger = (town: number) => stationSize(state.reach[town] + 1)
// This year beside the last one.
const report = computed(() =>
  annual(state.calendar, state.books).slice(-2).reverse(),
)
const accountNames: Record<Account, string> = {
  fares: 'Passenger fares',
  mail: 'Mail',
  freight: 'Freight',
  priority: 'Priority shipments',
  trainUpkeep: 'Train upkeep',
  lineUpkeep: 'Track and station upkeep',
  interest: 'Interest on bonds and overdraft',
  construction: 'Track and stations',
  equipment: 'New engines and cars',
  bonds: 'Bonds sold and repaid',
  shares: 'Shares and other railroads',
}
const operatingResult = (book: Book) =>
  operating.reduce((sum, a) => sum + book[a], 0)
const points = ref<number[]>([]),
  tab = ref<'build' | 'trains' | 'markets' | 'books' | 'signals' | 'rivals'>(
    state.trains.length ? 'trains' : 'build',
  ),
  // The tile chosen on the Signals tab.
  spot = ref(-1),
  message = ref('')
// The route on the Trains tab: a new train's, or the one being changed.
const plan = ref<Stop[]>([]),
  editing = ref<number | null>(null),
  engine = ref(catalog(sim.year(state))[0].id)
const surveying = computed(() => tab.value === 'build')
const spotBlocks = computed(() =>
  tab.value === 'signals' && spot.value >= 0
    ? sim.blocksAt(state, spot.value)
    : [],
)
const industry = computed(() =>
  profiles(state.stations, state.reach, state.sites),
)
const line = computed(() => stakes(state, points.value))
const bridge = ref<BridgeKind>('trestle')
const quote = computed(() => survey(state, line.value, bridge.value))
const spotBridges = computed(() =>
  tab.value === 'signals' && spot.value >= 0
    ? sim.bridges(state, spot.value)
    : [],
)
const betterBridges = ([[a, b, , , now]]: ReturnType<
  typeof sim.bridges
>[number]) =>
  sim
    .bridgesForSale(state)
    .filter(({ risk }) => risk < bridgeType(now!).risk)
    .map((type) => ({ ...type, ...sim.upgradeQuote(state, a, b, type.id) }))
function replaceBridge(a: number, b: number, kind: BridgeKind) {
  if (!sim.upgradeBridge(state, a, b, kind)) return
  message.value = bridgeType(kind).name + ' built.'
  save()
}
const network = computed(() => networks(state))
const connected = (a: number, b: number) =>
  network.value[a] >= 0 && network.value[a] === network.value[b]
const edited = computed(() => state.trains.find((t) => t.id === editing.value))
const offer = computed(() => {
  const train = edited.value
  if (!train) return service(state, plan.value, engine.value)
  const planned = sim.planError(state, plan.value)
  return {
    price: planned ? 0 : sim.rerouteCost(state, train, plan.value),
    error: sim.rerouteError(state, train, plan.value),
  }
})
function propose(a: number, b: number, cargo?: Traffic) {
  editing.value = null
  engine.value = shop.value[0].id
  const goods = (from: number, to: number) =>
    options(from, to, state.stations, state.reach, state.sites)[0]
  // A farm or mine only sends goods, so the train loads there first.
  const back = !cargo && !goods(a, b) && goods(b, a)
  plan.value = back
    ? shuttle(b, a, back)
    : shuttle(a, b, cargo ?? goods(a, b) ?? 'Mail')
}
function proposeFirst() {
  const n = towns.length
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++) if (connected(a, b)) return propose(a, b)
  editing.value = null
  plan.value = []
}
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
const carName = (cargo: Traffic) =>
  cargo === 'Passengers' ? 'Coach' : goods[cargo].car
// Such as "2 Mail car, 1 Coach".
function consist(t: Train) {
  const counts = new Map<Traffic, number>()
  for (const { cargo } of t.cars)
    counts.set(cargo, (counts.get(cargo) ?? 0) + 1)
  return (
    [...counts].map(([cargo, n]) => n + ' × ' + carName(cargo)).join(', ') ||
    'Engine only'
  )
}
function aboard(t: Train) {
  const counts = new Map<Traffic, number>()
  for (const { cargo, load } of t.cars)
    if (load) counts.set(cargo, (counts.get(cargo) ?? 0) + load.amount)
  return (
    [...counts]
      .map(([c, n]) => n + ' ' + (c === 'Passengers' ? 'riders' : c))
      .join(', ') || 'Empty'
  )
}
function status(t: Train) {
  if (t.held !== null) {
    const town = towns[state.stations.indexOf(t.last)]?.name
    const where = town ? 'at ' + town : 'at a signal tower'
    return aboard(t) + ' · ' + (t.paused ? 'Paused ' : 'Held ') + where
  }
  if (t.moving) {
    const next = towns[state.stations.indexOf(t.path.at(-1)!)].name
    return aboard(t) + ' → ' + next + ' · ' + (t.duration - t.elapsed) + 's'
  }
  if (t.paused) return aboard(t) + ' · Paused'
  if (t.at < 0) return 'Changing route'
  const { town } = t.stops[t.at]
  const short = t.cars.find(
    ({ cargo, load }) => (load?.amount ?? 0) < carSize(cargo),
  )
  if (!short) return 'Leaving ' + towns[town].name
  const { cargo } = short
  const to = short.load?.to ?? sim.destination(state, t.stops, t.at, cargo)
  if (to < 0)
    return towns[town].name + ' · ' + aboard(t) + ' · No buyer for ' + cargo
  const reason =
    cargo === 'Passengers' || !state.markets[town].stock[cargo]
      ? cargo
      : !state.markets[to].orders[cargo]
        ? cargo + ' orders from ' + towns[to].name
        : 'warehouse space at ' + towns[to].name
  return towns[town].name + ' · ' + aboard(t) + ' · Waiting for ' + reason
}
function trade(a: number, b: number, cargo: Traffic) {
  propose(a, b, cargo)
  mode(false)
}
async function ship(a: number, b: number, cargo: Traffic) {
  const chosen = engine.value
  trade(a, b, cargo)
  engine.value = chosen
  await nextTick()
  document.getElementById('dispatch')?.scrollIntoView({ block: 'start' })
}
function edit(t: Train) {
  editing.value = t.id
  plan.value = copyStops(t.stops)
  mode(false)
  document.querySelector('aside')?.scrollIntoView({ block: 'nearest' })
}
function undo() {
  points.value.pop()
  message.value = ''
}
function clearSurvey() {
  points.value = []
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
function show(next: typeof tab.value) {
  tab.value = next
  message.value = ''
}
const mode = (build: boolean) => show(build ? 'build' : 'trains')
function buildTower() {
  if (!sim.buildTower(state, spot.value)) return
  message.value = 'Signal tower built.'
  save()
}
const compass = [
  'east',
  'southeast',
  'south',
  'southwest',
  'west',
  'northwest',
  'north',
  'northeast',
]
function wayTo(p: number, q: number) {
  const turn = Math.atan2(sim.y(q) - sim.y(p), sim.x(q) - sim.x(p))
  return compass[(Math.round((turn / Math.PI) * 4) + 8) % 8]
}
// The ways out of the chosen signal.
const spotSignals = computed(() => {
  const p = spot.value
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
  if (sim.setSignal(state, spot.value, q, order)) save()
}
const spotStretches = computed(() =>
  tab.value === 'signals' && spot.value >= 0
    ? sim.stretches(state, spot.value).map((lines) => {
        const [a, b] = lines.find(
          ([a, b]) => a === spot.value || b === spot.value,
        )!
        const q = a === spot.value ? b : a
        return {
          q,
          way: wayTo(spot.value, q),
          ...sim.removalQuote(state, spot.value, q),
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
      `Take up ${lines.length} segments of track? The land brings ${money(price)}. Building them again costs the full price.`,
    )
  )
    return
  if (!sim.removeTrack(state, spot.value, q)) return
  message.value = 'Track removed.'
  save()
}
const yearSeconds = 12 * state.calendar.secondsPerMonth
const waited = (t: Train) => Math.round((100 * t.waits[1]) / yearSeconds)
const jam = computed(() => {
  const worst = state.ending ? null : sim.jam(state)
  if (!worst) return null
  const town = towns[state.stations.indexOf(worst.p)]
  return {
    ...worst,
    place: town
      ? 'at ' + town.name
      : 'at the tower near ' + sim.nearest(worst.p),
    way: wayTo(worst.p, worst.q),
  }
})
function showSignal(p: number) {
  show('signals')
  spot.value = p
}
function doubleBlock(block: (typeof spotBlocks.value)[number]) {
  if (!sim.doubleTrack(state, block.edges[0][0], block.edges[0][1])) return
  message.value = 'This block now has two tracks.'
  save()
}
function choose(p: number) {
  const i = near(p)
  message.value = ''
  if (tab.value === 'books' || tab.value === 'rivals') return
  if (tab.value === 'signals') {
    spot.value = p
    return
  }
  if (tab.value === 'markets') {
    if (i >= 0)
      document
        .getElementById('market-' + i)
        ?.scrollIntoView({ block: 'nearest' })
    return
  }
  if (tab.value === 'trains') {
    if (i < 0 || state.stations[i] < 0) {
      message.value = 'Select an operating station.'
      return
    }
    if (plan.value.at(-1)?.town === i) return
    if (plan.value.length === maxStops)
      message.value = 'A route has ' + maxStops + ' stops at most.'
    else plan.value = [...plan.value, { town: i, cars: [], wait: 'none' }]
    return
  }
  if (!points.value.length && (i < 0 || water(stakes(state, [p])[0]))) {
    message.value = 'Begin on land inside a highlighted area.'
    return
  }
  if (points.value.at(-1) !== p) points.value.push(p)
}
function construct() {
  const path = line.value
  if (!build(state, path, bridge.value)) return
  propose(near(path[0]), near(path.at(-1)!))
  points.value = []
  mode(false)
  save()
}
function buy() {
  const train = edited.value
  if (train) {
    if (!sim.reroute(state, train.id, plan.value)) return
    proposeFirst()
    message.value =
      'Train ' + train.id + ' takes its new route from the next station.'
  } else {
    if (!dispatch(state, plan.value, engine.value)) return
    message.value = 'Train ' + state.trains.at(-1)!.id + ' dispatched.'
  }
  save()
}
const result = computed(() => sim.retirement(state))
function leave() {
  if (!confirm('Retire for good? The game ends and cannot be resumed.')) return
  sim.endCareer(state)
  save()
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
    Object.assign(state, newGame())
    for (const id in swaps) delete swaps[id]
    for (const id in order) delete order[id]
    spot.value = -1
    bridge.value = 'trestle'
    points.value = []
    speed.value = 1
    mode(true)
    engine.value = shop.value[0].id
    proposeFirst()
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
  if (editing.value === id) proposeFirst()
  message.value = 'Train ' + id + ' retired.'
  save()
}
// A priority shipment asks for a class of cargo. These cars can carry it.
const priorityCars = computed(() =>
  (['Passengers', ...cargoNames] as Traffic[])
    .filter((cargo) => payClass(cargo) === state.priority?.kind)
    .map(carName)
    .join(' or '),
)
watch(
  () => state.priority,
  (now, before) => {
    if (now)
      message.value =
        'Priority shipment from ' +
        towns[now.from].name +
        ' to ' +
        towns[now.to].name +
        '.'
    else if (before && state.time)
      message.value = state.lastFee
        ? 'Priority shipment delivered for ' + money(state.lastFee) + '.'
        : 'The priority shipment was withdrawn.'
  },
)
watch(
  () => state.news,
  (now) => {
    if (!now) return
    message.value = now.text
    // A lost town takes its trains and stops with it.
    if (editing.value !== null && !edited.value) proposeFirst()
    else if (plan.value.some(({ town }) => state.stations[town] < 0))
      proposeFirst()
  },
)
// A period has closed since the Books tab was last open.
const unread = ref(false)
watch(
  () => state.sheets.length,
  (now, before) => (unread.value = now > before && tab.value !== 'books'),
)
watch(tab, (now) => {
  if (now === 'books') unread.value = false
})
// Rate wars this survey would start.
const provoked = computed(() =>
  quote.value.stops.flatMap(([i]) => {
    const rival = state.stations[i] < 0 && sim.rivalAt(state, i)
    return rival ? [{ town: towns[i].name, rival: rival.name }] : []
  }),
)
// Announce new models and drop withdrawn ones from the dispatch form.
watch(shop, (now, before) => {
  if (!now.some((m) => m.id === engine.value)) engine.value = now[0].id
  const added = now.filter((m) => !before.includes(m))
  // A new game turns the calendar back, which is not news.
  if (added.length && state.time)
    message.value =
      'New in the shop: ' + added.map((m) => m.name).join(' and ') + '.'
})
proposeFirst()
let game: ReturnType<typeof launch>, timer: number, clock: number
onMounted(() => {
  game = launch(
    sim,
    state,
    () => ({
      points: surveying.value
        ? line.value
        : tab.value === 'signals' && spot.value >= 0
          ? [spot.value]
          : [],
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
        <b>{{ goal.served }} / {{ goal.total }} towns served.</b>
        <span v-if="scenario.contract"
          >&nbsp; {{ goal.delivered }} / {{ scenario.contract.loads }}
          {{ scenario.contract.cargo.toLowerCase() }} loads delivered.</span
        >
        {{
          goal.won
            ? 'Railway complete! All objectives met.'
            : goal.served < goal.total
              ? 'Carry passengers or deliver cargo for every town.'
              : 'Finish the freight contract to win.'
        }}
      </p>

      <p v-if="state.priority || state.wars.some(Boolean)">
        On the map,
        {{
          [
            state.priority && 'P is a priority pickup and D its destination',
            state.wars.some(Boolean) && '½ is a rate war, which halves pay',
          ]
            .filter(Boolean)
            .join(', and ')
        }}.
      </p>
      <details v-if="state.news">
        <summary>
          <b>{{ dated(state.news.second) }}.</b> {{ state.news.text }}
        </summary>
        <p v-for="{ second, text } in state.papers">
          <b>{{ dated(second) }}.</b> {{ text }}
        </p>
        <p v-if="!state.papers.length">No earlier news.</p>
      </details>

      <p v-if="state.priority" class="tip">
        <b
          >Priority · {{ towns[state.priority.from].name }} →
          {{ towns[state.priority.to].name }} ·
          {{ money(sim.fee(state)) }} now</b
        ><br />
        The fee falls until it is delivered. Any train with a
        {{ priorityCars }} picks it up when it stops at
        {{
          towns
            .filter((_, i) => state.priority!.stocked[i])
            .map((town) => town.name)
            .join(' or ')
        }}.
      </p>

      <p v-if="jam" class="tip">
        <b>Trains are stuck {{ jam.place }}, going {{ jam.way }}.</b>
        Together they waited {{ jam.years.toFixed(1) }}
        {{ jam.years.toFixed(1) === '1.0' ? 'year' : 'years' }} there within one
        year.
        {{
          jam.block.double
            ? 'Both tracks ahead are busy. Divide the block with a signal tower, or run fewer trains.'
            : 'The block ahead has one track, so one train at a time. Lay a second track, divide it with a signal tower, or run fewer trains.'
        }}
        <button @click="showSignal(jam.p)">Show this signal</button>
      </p>

      <div v-for="t in state.trains" :key="t.id" class="row roster">
        <span
          ><b
            >№ {{ t.id }} ·
            {{ t.stops.map((stop) => towns[stop.town].name).join(' → ') }}</b
          ><br />{{ engineModel(t.engine)!.name }} · {{ consist(t) }}</span
        >
        <span
          >{{ status(t) }}<b v-if="t.priority"> · Priority aboard</b><br />{{
            money(t.revenue)
          }}
          earned · {{ t.trips }}
          {{ t.trips === 1 ? 'delivery' : 'deliveries' }}</span
        >
        <p v-if="sim.planError(state, t.stops)" class="tip">
          <b>Change this route.</b> {{ sim.planError(state, t.stops) }}
        </p>
        <button v-if="!state.ending" @click="edit(t)">
          Edit route and cars
        </button>
        <details v-if="!state.ending">
          <summary>
            {{ age(state, t) }}
            {{ age(state, t) === 1 ? 'year' : 'years' }} old · Upkeep
            {{ money(yearlyUpkeep(state, t)) }} a year{{
              sim.serviced(state, t) ? ', serviced' : ''
            }}
            · Earned
            {{ money(t.receipts[0]) }} this year,
            {{ money(t.receipts[1]) }} last year{{
              t.waits[1]
                ? ' · Waited ' + waited(t) + '% of it for other trains'
                : ''
            }}
          </summary>
          <label :for="'swap-' + t.id">Replace engine</label>
          <select :id="'swap-' + t.id" v-model="swaps[t.id]">
            <option :value="undefined" disabled>Choose an engine</option>
            <option
              v-for="m in shop"
              :value="m.id"
              :disabled="m.price > state.cash"
            >
              {{ m.name }} · {{ money(m.price) }} · {{ m.speed }}× · +{{
                Math.round(m.drag * 100)
              }}% time per car
            </option>
          </select>
          <button :disabled="!swaps[t.id]" @click="swap(t.id)">Replace</button>
          <button @click="sim.pause(state, t.id, !t.paused)">
            {{ t.paused ? 'Resume' : 'Pause at next signal' }}
          </button>
          <button @click="scrap(t.id)">Retire train</button>
        </details>
      </div>
    </section>
    <aside>
      <nav>
        <button
          v-for="name in [
            'build',
            'trains',
            'signals',
            'markets',
            'rivals',
            'books',
          ] as const"
          :class="{ on: tab === name }"
          @click="show(name)"
        >
          {{ name[0].toUpperCase() + name.slice(1) }}
          <span v-if="name === 'books' && unread">· new report</span>
        </button>
      </nav>
      <p role="alert" v-if="blocked" class="tip">
        {{
          unreadable
            ? 'Your saved railway could not be read. It has not been changed. Nothing you do now is saved until you choose New game, which keeps a copy of the unreadable save.'
            : 'This browser is blocking storage, so this railway will not be saved.'
        }}
      </p>
      <p role="status" v-if="message">{{ message }}</p>
      <template v-if="state.ending">
        <h2>
          {{
            state.ending === 'takeover'
              ? 'Your railway was taken over'
              : state.ending === 'retired'
                ? 'You have retired'
                : 'You have been replaced'
          }}
        </h2>
        <p v-if="state.ending === 'takeover'">
          {{ state.news?.text }} Its president has no place for you. Your books
          closed in {{ today }} with shares at
          {{ perShare(state.shares.price) }}. A treasury that holds half of the
          shares cannot be bought out.
        </p>
        <p v-else-if="state.ending === 'retired'">
          You left the chair in {{ today }}, on the
          {{ career(state.level).name }} level.
        </p>
        <p v-else>
          The stockholders met too many times without better news, and chose
          another president. Your railway closed its books in {{ today }} with
          shares at {{ perShare(state.shares.price) }}.
        </p>
        <CareerScore :result="result" :money="money" />
        <button class="buy" @click="reset">New game</button>
      </template>
      <template v-else-if="tab === 'signals'">
        <h2>Signals</h2>
        <p>
          Stations and signal towers divide the line into blocks. One train at a
          time may enter a block, or two if it has two tracks throughout. The
          rest wait at the signal.
        </p>
        <p>
          <label
            ><input
              type="checkbox"
              :checked="state.dispatcher"
              @change="
                sim.setDispatcher(
                  state,
                  ($event.target as HTMLInputElement).checked,
                )
              "
            />
            Use signals</label
          >
        </p>
        <p v-if="!state.dispatcher" class="tip">
          Signals are off, so trains pass through each other. A year in which
          they were ever off does not count them in the difficulty factor.
        </p>
        <p v-if="spot < 0">Choose a piece of track or a station on the map.</p>
        <template v-else>
          <p v-if="!spotBlocks.length">There is no track on this tile.</p>
          <div v-for="(block, i) in spotBlocks" class="market">
            <b>Block {{ i + 1 }}</b>
            <p>
              {{ block.edges.length }} segments ·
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
            <p v-if="!block.double && block.error">{{ block.error }}</p>
          </div>
          <div v-for="lines in spotBridges" class="market">
            <b>{{ bridgeType(lines[0][4]!).name }}</b>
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
                {{ stretch.lines.length }}
                {{ stretch.lines.length === 1 ? 'segment' : 'segments'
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
      <template v-else-if="tab === 'markets'">
        <h2>Station traffic</h2>
        <p>{{ economy }}</p>
        <p>
          Choose a connected destination to schedule service. Unbuilt towns show
          center estimates. Passenger queues grow every 6s. A station reaches
          two tiles and a terminal three, and both draw more passengers.
        </p>
        <details open>
          <summary>Who makes what</summary>
          <p v-for="{ name, input, output, buys } in industries">
            <b>{{ name }}</b> ·
            {{
              input ? 'turns ' + input + ' into ' + output : 'makes ' + output
            }}. Its town buys {{ buys.filter((c) => c !== 'Mail').join(', ') }}.
          </p>
          <p>
            Every town also sends and takes passengers and mail. Carry goods to
            any place that buys them. A sawmill or workshop makes nothing until
            you bring what it needs.
          </p>
        </details>
        <section
          v-for="(area, i) in industry"
          :id="'market-' + i"
          class="market"
        >
          <b>{{ towns[i].name }}</b> ·
          {{ stationSize(state.reach[i])?.name ?? 'Estimate' }}
          <p v-if="state.wars[i]">
            <b>Rate war.</b> Deliveries here pay half, and no shops can be
            built.
          </p>
          <p v-else-if="sim.doubled(state, i)">
            <b>Double rates.</b> Deliveries here pay double through
            {{ periodEnd }}.
          </p>
          <p v-if="state.engineShops[i] || state.shops[i]">
            {{ state.engineShops[i] ? 'Engine shop.' : 'Maintenance shop.' }}
            Trains that pass through pay a quarter of their upkeep through
            {{ periodEnd }}.
          </p>
          <div v-if="state.stations[i] >= 0" class="buyers">
            <button
              v-if="larger(i)"
              :disabled="!!sim.enlargeError(state, i)"
              :title="sim.enlargeError(state, i)"
              @click="
                improve(i, sim.enlarge, 'a ' + larger(i).name.toLowerCase())
              "
            >
              {{ larger(i).name }} · {{ money(larger(i).price) }}
            </button>
            <button
              v-if="!state.engineShops[i]"
              :disabled="!!state.wars[i] || state.cash < engineShopPrice"
              @click="improve(i, sim.buildEngineShop, 'an engine shop')"
            >
              Engine shop · {{ money(engineShopPrice) }}
            </button>
            <button
              v-if="!state.engineShops[i] && !state.shops[i]"
              :disabled="!!state.wars[i] || state.cash < shopPrice"
              @click="improve(i, sim.buildShop, 'a maintenance shop')"
            >
              Maintenance shop · {{ money(shopPrice) }}
            </button>
          </div>
          <p v-if="larger(i) && sim.enlargeError(state, i).includes('overlap')">
            No room for a larger station here.
          </p>
          <p v-if="towns[i].rural">
            No town here. The station only sends goods.
          </p>
          <p v-else>
            Passengers waiting · grows by {{ sim.riders(state)[i] }} for each
            destination every 6s
          </p>
          <div v-if="!towns[i].rural" class="buyers">
            <template v-for="(town, j) in towns">
              <button
                v-if="i !== j && !town.rural"
                :disabled="!connected(i, j)"
                @click="trade(i, j, 'Passengers')"
              >
                {{ town.name }} · {{ state.passengers.waiting[i][j] }}
              </button>
            </template>
          </div>
          <template v-for="site in new Set(area.sites)">
            <p>
              {{ site.name }}
              {{
                area.sites.filter((other) => other === site).length > 1
                  ? '× ' + area.sites.filter((other) => other === site).length
                  : ''
              }}
              ·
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
          <p v-if="!towns[i].rural">
            Mail in stock · {{ state.markets[i].stock.Mail }} · arrives
            {{ +(sim.mail(state)[i] * pace(state.climate)).toFixed(2) }}
            loads every 8s
          </p>
          <p v-if="!towns[i].rural">
            Orders ·
            {{
              area.buys
                .map((c) => c + ' ' + state.markets[i].orders[c])
                .join(' · ')
            }}
          </p>
          <details v-if="state.stations[i] >= 0">
            <summary>Pay for a new industry</summary>
            <p>
              Your engineers pick a site within {{ siteRadius }} tiles. Like any
              other, it can close or change later.
            </p>
            <template v-for="{ id, name, input, output, quote } in ventures(i)">
              <button :disabled="!!quote.error" @click="invest(i, id)">
                {{ name }} · {{ money(quote.price) }}
              </button>
              <p>
                {{ input ? input + ' → ' : '' }}{{ output }}.
                {{
                  quote.error ||
                  (inReach(i, quote.p)
                    ? ''
                    : 'The site is outside this station’s area.')
                }}
              </p>
            </template>
          </details>
        </section>
        <p>
          Farms, mines and logging camps replenish every 5s. Orders replenish
          every 8s, and mail orders fill up. Larger towns and stations send more
          mail.
        </p>
      </template>
      <template v-else-if="tab === 'rivals'">
        <h2>Rivals</h2>
        <p v-if="state.competition === 'off'">
          No other railroads compete here. Choose rivals beside New game.
        </p>
        <p v-else-if="!state.rivals.length">
          No other railroad has opened yet. The first may appear after a year.
        </p>
        <div v-for="rival in state.rivals" class="market">
          <b>{{ rival.name }}</b>
          <p>
            President {{ rival.president }} · {{ money(rival.cash) }} in hand ·
            {{ rival.bonds }} {{ rival.bonds === 1 ? 'bond' : 'bonds' }}
          </p>
          <p>
            Serves
            {{
              towns
                .filter((_, i) => rival.stations[i] >= 0)
                .map((town) => town.name)
                .join(', ')
            }}
          </p>
          <p>
            Shares at {{ perShare(rival.shares.price) }}. You hold
            {{ rival.held }} of {{ rival.shares.total }}, the company
            {{ rival.shares.treasury }} and the public
            {{ sim.publicShares(rival) }}.
            <template v-if="sim.controls(rival)"
              >You control this railroad.</template
            >
            <template v-else>More than half gives you control.</template>
          </p>
          <div class="buyers">
            <button
              v-if="!sim.tenderCost(rival)"
              :disabled="!!quoteStock(rival.id, true).error"
              @click="tradeShares(rival.id, rival.name, true)"
            >
              Buy {{ lot }} · {{ money(quoteStock(rival.id, true).amount) }}
            </button>
            <button
              v-else
              :disabled="sim.tenderCost(rival) > state.cash"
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
              :disabled="!rival.held"
              @click="tradeShares(rival.id, rival.name, false)"
            >
              Sell {{ lot }} · {{ money(quoteStock(rival.id, false).amount) }}
            </button>
          </div>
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
                v-if="rival.bonds"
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
                  v-for="(town, i) in towns.filter((t) => !t.rural)"
                  :value="i"
                  :disabled="rival.stations[i] < 0"
                >
                  {{ town.name }}
                </option>
              </select></label
            >
            <label
              >to<select v-model="ordered(rival).to">
                <option :value="-1" disabled>Choose a town</option>
                <option
                  v-for="(town, i) in towns.filter((t) => !t.rural)"
                  :value="i"
                  :disabled="state.stations[i] >= 0 || !!sim.rivalAt(state, i)"
                >
                  {{ town.name }}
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
        </div>
        <template v-for="(war, i) in state.wars">
          <div v-if="war" class="market">
            <b>Rate war in {{ towns[i].name }}</b>
            <p>
              Your service this period:
              {{ Math.round(playerShare(war) * 100) }}%.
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
        <template v-if="state.competition !== 'off'">
          <p>
            You cannot cross a rival's track. Building into its station starts a
            rate war. Cutthroat rivals may build into yours, or buy enough of
            your shares to take you over.
          </p>
          <p>
            In a rate war deliveries to the town pay half. The council counts
            the carloads each railroad brings and takes away. Two thirds of them
            wins the town. If you lose, everything you have within three tiles
            of the station is gone, trains included.
          </p>
        </template>
      </template>
      <template v-else-if="tab === 'books'">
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
            <tr v-for="a in financing">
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
        <PeriodReport :sim="sim" :state="state" />
        <h2>Retirement</h2>
        <p>
          {{ career(state.level).name }} level, a career of
          {{ state.years }} years. Retiring now would bring this.
        </p>
        <CareerScore :result="result" :money="money" />
        <p><button @click="leave">Retire now</button></p>
        <h2>Shares</h2>
        <p>
          <b>{{ perShare(state.shares.price) }} a share.</b> Your treasury holds
          {{ state.shares.treasury }} of {{ state.shares.total }}.
          {{ confidence }}
        </p>
        <p v-for="rival in raiders" class="tip">
          {{ rival.name }} holds {{ rival.stake }} of your shares. More than
          half would cost you the railway. Raise your treasury to
          {{ state.shares.total / 2 }} to stop it.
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
            Buy {{ lot }} · {{ money(quoteStock(player, true).amount) }}
          </button>
          <button
            :disabled="!state.shares.treasury"
            @click="tradeShares(player, 'your railway', false)"
          >
            Sell {{ lot }} · {{ money(quoteStock(player, false).amount) }}
          </button>
        </div>
        <p v-if="state.offer" class="tip">
          {{ towns[state.offer.town].name }} offers to buy {{ lot }} new shares
          at {{ perShare(state.offer.price) }}, until the end of
          {{ periodEnd }}.
          <button
            @click="deal(sim.acceptOffer(state), 'The new shares are sold.')"
          >
            Accept · {{ money(Math.round(state.offer.price * lot)) }}
          </button>
        </p>
        <h2>Bonds</h2>
        <p>
          {{ economy }} {{ state.bonds.length }}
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
          <button v-if="state.bonds.length" @click="bankrupt">
            Declare bankruptcy
          </button>
        </div>
      </template>
      <template v-else-if="tab === 'build'">
        <h2>Survey a line</h2>
        <p>
          Tap a highlighted tile to place a station. Add bends anywhere, then
          end in another highlighted area. Or pick a place below. Farms, camps
          and mines only send raw goods.
        </p>
        <p class="tip">
          {{ scenario.hint }}
          Gold tiles reach an extra industry. A new depot collects from its own
          tile and its eight neighbors. Enlarge it later from Markets.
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
          <b>{{ towns[i].name }}</b>
          <template v-if="!towns[i].rural">
            · {{ state.people[i] }} riders per destination every 6s ·
            Mail</template
          >
          <span v-for="site in coverage(p, 1, state.sites).sites">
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
          {{ economy }} {{ quote.bridges }} bridge segments ·
          {{ quote.grades }} mountain segments
        </p>
        <p v-if="quote.steepest" class="tip">
          <b>Steepest grade {{ quote.steepest.toFixed(1) }}%.</b> Trains take
          {{ climb(quote.steepest).toFixed(1) }} times as long going up it, and
          lose nothing going down. The numbers on the map are heights, so bend
          the line around the high ones.
        </p>
        <label v-if="quote.bridges"
          >Bridge<select v-model="bridge">
            <option v-for="b in sim.bridgesForSale(state)" :value="b.id">
              {{ b.name }} · {{ money(b.price) }} a segment ·
              {{ b.double ? 'one or two tracks' : 'one track only' }}
            </option>
          </select></label
        >
        <p v-if="quote.bridges">
          Floods wash out wooden trestles most often and stone arches hardly
          ever.
        </p>
        <p v-for="{ town, rival } in provoked" class="tip">
          This starts a rate war with {{ rival }} in {{ town }}.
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
        <ShipList
          v-if="!edited"
          :sim="sim"
          :state="state"
          :engine="engine"
          :areas="industry"
          @ship="ship"
        />
        <h2 id="dispatch">
          {{ edited ? 'Change train ' + edited.id : 'Dispatch a train' }}
        </h2>
        <template v-if="plan.length">
          <label v-if="!edited"
            >Engine<select v-model="engine" @change="message = ''">
              <option v-for="m in shop" :value="m.id">
                {{ m.name }} · {{ money(m.price) }} · {{ m.speed }}× · +{{
                  Math.round(m.drag * 100)
                }}% time per car
              </option>
            </select></label
          >
          <RouteEditor
            v-model="plan"
            :sim="sim"
            :state="state"
            :engine="edited?.engine ?? engine"
          />
          <p>
            One car is included. Each one after that costs
            {{ money(extraCar) }} and slows the train. You can also add a stop
            by choosing a station on the map.
          </p>
          <p v-if="!edited && !offer.error">
            Built at the {{ towns[sim.startingShop(state, plan)].name }} engine
            shop.
          </p>
          <p v-if="offer.error" role="alert">{{ offer.error }}</p>
          <button class="buy" :disabled="!!offer.error" @click="buy">
            {{ edited ? 'Change route' : 'Buy & dispatch' }} ·
            {{ money(offer.price) }}
          </button>
          <p v-if="edited">
            Loads the new route cannot deliver are lost.
            <button @click="proposeFirst">Cancel</button>
          </p>
        </template>
        <p v-else>Build a line between two places to start running trains.</p>
        <p><button @click="mode(true)">Back to construction</button></p>
      </template>
    </aside>
  </main>
  <footer>
    {{
      saved
        ? 'Autosaves in this browser'
        : 'Autosave off · existing save unavailable'
    }}<span
      ><select v-model="difficulty" aria-label="Difficulty in a new game">
        <option v-for="l in levels" :value="l.id">
          {{ l.name }}, {{ l.years }} years
        </option></select
      ><select v-model="rivalry" aria-label="Rivals in a new game">
        <option v-for="c in competitions" :value="c">
          {{ competitionNames[c] }}
        </option></select
      ><button @click="reset">New game</button></span
    >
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
.roster details,
.roster .tip {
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
  flex: 1 0 30%;
  padding: 9px 2px;
  font-size: 13px;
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
aside td {
  padding-left: 10px;
}
footer span {
  display: flex;
  gap: 8px;
}
footer select {
  width: auto;
  margin: 0;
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
