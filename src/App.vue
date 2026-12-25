<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import {
  fresh,
  build,
  tick,
  towns,
  survey,
  service,
  dispatch,
  engines,
  near,
  water,
  restore,
  upgrade,
  depot,
} from './sim'
import { launch } from './map'
const key = 'iron-valley:2'
const state = reactive(fresh()),
  speed = ref(1),
  saved = ref(true),
  blocked = ref(false)
try {
  const raw = localStorage.getItem(key),
    old = localStorage.getItem('iron-valley:1')
  if (raw) Object.assign(state, restore(raw))
  else if (old) Object.assign(state, upgrade(old))
} catch {
  blocked.value = true
  saved.value = false
}
const money = (x: number) => '$' + x.toLocaleString('en-US')
const points = ref<number[]>([]),
  building = ref(!state.trains.length),
  message = ref('')
const origin = ref(state.stations.findIndex((p) => p >= 0)),
  dest = ref(state.stations.findIndex((p, i) => p >= 0 && i !== origin.value)),
  engine = ref(0)
const quote = computed(() => survey(state, points.value))
const offer = computed(() =>
  service(state, origin.value, dest.value, engine.value),
)
const stops = computed(() =>
  towns.map((t, i) => ({ ...t, i })).filter((t) => state.stations[t.i] >= 0),
)
const served = computed(
  () => new Set(state.trains.flatMap((t) => [t.a, t.b])).size,
)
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
  building.value = build
  message.value = ''
}
function choose(p: number) {
  const i = near(p)
  message.value = ''
  if (!building.value) {
    if (i < 0 || state.stations[i] < 0) {
      message.value = 'Select an operating station.'
      return
    }
    origin.value = dest.value < 0 ? i : dest.value
    dest.value = i
    return
  }
  if (i >= 0 && state.stations[i] >= 0) p = state.stations[i]
  if (!points.value.length && (i < 0 || water(p))) {
    message.value = 'Begin on land inside a town square.'
    return
  }
  if (points.value.at(-1) !== p) points.value.push(p)
}
function construct() {
  const path = points.value
  if (!build(state, path)) return
  origin.value = near(path[0])
  dest.value = near(path.at(-1)!)
  engine.value = 0
  points.value = []
  mode(false)
  save()
}
function buy() {
  if (dispatch(state, origin.value, dest.value, engine.value)) {
    message.value = 'Train ' + state.trains.length + ' dispatched.'
    save()
  }
}
function reset() {
  if (confirm('Start over and replace your current railway?')) {
    Object.assign(state, fresh())
    points.value = []
    speed.value = 1
    mode(true)
    origin.value = dest.value = -1
    engine.value = 0
    blocked.value = false
    save()
  }
}
let game: ReturnType<typeof launch>, timer: number, clock: number
onMounted(() => {
  game = launch(
    state,
    () => ({
      points: building.value ? points.value : [],
      edges: building.value ? quote.value.edges : [],
      building: building.value,
    }),
    choose,
  )
  let last = performance.now()
  clock = window.setInterval(() => {
    const now = performance.now(),
      dt = Math.min(1, (now - last) / 1000)
    last = now
    if (speed.value && state.trains.length && !document.hidden)
      tick(state, dt * speed.value)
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
      <small>EST. 1872 &nbsp; ◆ &nbsp; FREIGHT DIVISION</small>
      <h1>Iron Valley Railway</h1>
    </div>
    <div>
      <small>Treasury</small><strong>{{ money(state.cash) }}</strong>
    </div>
    <div>
      <small>Freight income</small><strong>{{ money(state.earned) }}</strong>
    </div>
    <div>
      <small>Loads</small><strong>{{ state.loads }}</strong>
    </div>
  </header>
  <main>
    <section>
      <div class="bar">
        <b>Valley survey</b>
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
      <div id="map"></div>
      <div class="legend">
        <span>{{ stops.length }} stations</span
        ><span>{{ state.track.length }} segments</span
        ><span
          >{{ state.trains.length }}
          {{ state.trains.length === 1 ? 'train' : 'trains' }}</span
        >
      </div>
      <p>
        <b>{{ served }} / 5 towns served.</b>
        {{
          served === 5
            ? 'The entire valley has freight service!'
            : 'Run freight trains to all five towns to unite the valley.'
        }}
      </p>
      <div v-for="(t, i) in state.trains" class="row">
        <span
          >№ {{ i + 1 }} · {{ towns[t.a].name }} → {{ towns[t.b].name }}</span
        >
        <span
          >{{
            (t.elapsed / t.duration) % 2 < 1 ? towns[t.a].cargo : 'Returning'
          }}
          · {{ money(t.pay) }}</span
        >
      </div>
    </section>
    <aside>
      <nav>
        <button :class="{ on: building }" @click="mode(true)">
          Construction</button
        ><button :class="{ on: !building }" @click="mode(false)">Trains</button>
      </nav>
      <p role="status" v-if="message">{{ message }}</p>
      <template v-if="building">
        <h2>Survey a line</h2>
        <p>
          Tap a tile in a highlighted town to place a station. Add bends
          anywhere, then end in another town. Or pick town centers below.
        </p>
        <div class="towns">
          <button v-for="(t, i) in towns" @click="choose(t.p)">
            {{ state.stations[i] >= 0 ? '◆ ' : '' }}{{ t.name }}
          </button>
        </div>
        <p>
          <button
            :disabled="!points.length"
            @click="
              points.pop();
              message = ''
            "
          >
            Undo
          </button>
          <button
            :disabled="!points.length"
            @click="
              points = [];
              message = ''
            "
          >
            Clear
          </button>
          · {{ points.length }} points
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
        <p>Existing track is free to reuse. Engines start at $16,000.</p>
      </template>
      <template v-else>
        <h2>Dispatch a train</h2>
        <template v-if="stops.length">
          <label
            >From<select v-model="origin" @change="message = ''">
              <option v-for="t in stops" :value="t.i">
                {{ t.name }} · {{ t.cargo }}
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
              <option v-for="(m, i) in engines" :value="i">
                {{ m.name }} · {{ m.speed }}× · {{ money(m.price) }}
              </option>
            </select></label
          >
          <p v-if="offer.error">{{ offer.error }}</p>
          <p
            v-if="
              offer.train.path.length &&
              !state.trains.some((t) => t.a === origin && t.b === dest)
            "
          >
            {{ money(offer.train.pay) }} per delivery ·
            {{ 2 * offer.train.duration }}s round trip at 1×. Returns empty.
          </p>
          <button class="buy" :disabled="!!offer.error" @click="buy">
            Buy &amp; dispatch · {{ money(engines[engine].price) }}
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
nav,
.towns {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 16px;
}
nav button {
  flex: 1;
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
  aspect-ratio: 11/7;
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
