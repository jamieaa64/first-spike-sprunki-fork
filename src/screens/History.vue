<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import type { Simulation, State } from '../sim/sim'
import type { Item, Network } from '../sim/history'
import { date } from '../rules/books'
import { companies } from '../rules/rivals'
import { rivalColors } from '../map/map'
import { player } from '../sim/state'

const props = defineProps<{ sim: Simulation; state: State }>()
const emit = defineEmits<{ close: [] }>()
const dialog = ref<HTMLDialogElement>()
const canvas = ref<HTMLCanvasElement>()

// The clock is stopped while this is open, so these are read once.
const { sim, state } = props
const { cols, rows, x, y, towns } = sim
const first = state.history.since
const last = sim.year(state)
const changes = [...state.history.log, ...sim.historyChanges(state, last)]

const gone = '#5d5044'
const railroads = [...new Set([player, ...changes.map((c) => c[1])])].map(
  (id) => {
    if (id === player)
      return { id, name: state.name || 'Your railroad', color: '#ad391d' }
    const i = state.rivals.findIndex((r) => r.id === id)
    const company = (sim.scenario.companies ?? companies).find(
      (c) => c.id === id,
    )
    return {
      id,
      name: company?.name ?? id,
      color: rivalColors[i] ?? gone,
    }
  },
)

const year = ref(first)
const events = computed(() =>
  state.achievements.list.filter(
    (a) => date(state.calendar, a.at).year === year.value,
  ),
)
function networkAt(to: number) {
  const network: Network = new Map()
  for (const change of changes)
    if (change[0] <= to) sim.applyChange(network, change)
  return network
}

// The part of the map that any line ever reached, the same in every year.
function frame() {
  const squares = [...networkParts()].flat()
  if (!squares.length) return { left: 0, top: 0, wide: cols, tall: rows }
  const span = (of: (p: number) => number) => {
    let [low, high] = [Infinity, -Infinity]
    for (const p of squares) {
      low = Math.min(low, of(p))
      high = Math.max(high, of(p))
    }
    return { middle: (low + high + 1) / 2, size: high - low + 9 }
  }
  const [a, b] = [span(x), span(y)]
  const wide = Math.min(cols, Math.ceil(Math.max(40, a.size, b.size * 1.5)))
  const tall = Math.min(rows, Math.ceil(Math.max((wide * 2) / 3, b.size)))
  const at = (middle: number, size: number, all: number) =>
    Math.max(0, Math.min(all - size, Math.round(middle - size / 2)))
  return {
    left: at(a.middle, wide, cols),
    top: at(b.middle, tall, rows),
    wide,
    tall,
  }
}
// Every piece and station there has been.
function* networkParts(): Generator<Item> {
  const network: Network = new Map()
  for (const change of changes) {
    sim.applyChange(network, change)
    yield* network.get(change[1])!.values()
  }
}
const view = frame()
const scale = Math.max(1, Math.round(900 / view.wide))
const width = view.wide * scale
const height = view.tall * scale
const middle = (p: number): [number, number] => [
  (x(p) - view.left + 0.5) * scale,
  (y(p) - view.top + 0.5) * scale,
]

// The land in the map's colors, drawn once.
const land = document.createElement('canvas')
function drawLand() {
  land.width = width
  land.height = height
  const ctx = land.getContext('2d')!
  for (let j = 0; j < view.tall; j++)
    for (let i = 0; i < view.wide; i++) {
      const p = sim.cell(view.left + i, view.top + j)
      ctx.fillStyle = sim.sea(p)
        ? '#428da9'
        : sim.water(p)
          ? '#5aa9c0'
          : sim.hills(p)
            ? sim.terrain
              ? '#8d8160'
              : '#a3a764'
            : sim.terrain && sim.heights[p] >= 2
              ? '#a3a764'
              : '#c7bf80'
      ctx.fillRect(i * scale, j * scale, scale, scale)
    }
}

// Pieces in a row make one line, so that its dashes run evenly.
function lines(items: Item[]) {
  const from = new Map<number, number[]>()
  for (const [a, b] of items) {
    if (b === undefined) continue
    from.set(a, [...(from.get(a) ?? []), b])
    from.set(b, [...(from.get(b) ?? []), a])
  }
  const path = new Path2D()
  for (const start of [...from.keys()].sort(
    (a, b) => (from.get(a)!.length % 2 ? 0 : 1) - (from.get(b)!.length % 2 ? 0 : 1),
  ))
    while (from.get(start)!.length) {
      path.moveTo(...middle(start))
      for (let p = start; from.get(p)!.length; ) {
        const q = from.get(p)!.pop()!
        from.get(q)!.splice(from.get(q)!.indexOf(p), 1)
        path.lineTo(...middle((p = q)))
      }
    }
  return path
}

function draw() {
  const ctx = canvas.value!.getContext('2d')!
  ctx.drawImage(land, 0, 0)
  const network = networkAt(year.value)
  // One pixel of the screen in the canvas's own, so that lines and names are
  // the same size on a phone.
  const dot = width / (canvas.value!.clientWidth || width)
  // The player's line goes on top.
  for (const { id, color } of [...railroads].reverse()) {
    const items = [...(network.get(id)?.values() ?? [])]
    const path = lines(items)
    ctx.lineJoin = 'round'
    ctx.setLineDash([])
    ctx.strokeStyle = '#fff4cf'
    ctx.lineWidth = 5 * dot
    ctx.stroke(path)
    ctx.setLineDash(id === player ? [] : [6 * dot, 4 * dot])
    ctx.strokeStyle = color
    ctx.lineWidth = 3 * dot
    ctx.stroke(path)
  }
  ctx.setLineDash([])
  for (const town of towns) {
    if (town.rural) continue
    const [a, b] = middle(town.p)
    ctx.fillStyle = '#fff4cf'
    ctx.fillRect(a - 2 * dot, b - 2 * dot, 4 * dot, 4 * dot)
    ctx.fillStyle = '#243c34'
    ctx.fillRect(a - dot, b - dot, 2 * dot, 2 * dot)
  }
  const stations: [number, string][] = []
  for (const { id, color } of railroads)
    for (const [p, q] of network.get(id)?.values() ?? [])
      if (q === undefined) stations.push([p, color])
  for (const [p, color] of stations) {
    const [a, b] = middle(p)
    ctx.fillStyle = '#fff4cf'
    ctx.fillRect(a - 4.5 * dot, b - 4.5 * dot, 9 * dot, 9 * dot)
    ctx.fillStyle = color
    ctx.fillRect(a - 3.5 * dot, b - 3.5 * dot, 7 * dot, 7 * dot)
  }
  // Names for the stations, where there is room.
  ctx.font = `bold ${12 * dot}px Georgia, serif`
  ctx.textAlign = 'center'
  const taken: [number, number, number][] = []
  for (const [p] of stations) {
    const town = towns.find((t) => sim.gap(t.p, p) <= 1)
    if (!town) continue
    const half = ctx.measureText(town.name).width / 2 + 2 * dot
    const [a, b] = middle(p)
    const at = Math.max(half, Math.min(width - half, a))
    const top = b > 22 * dot ? b - 8 * dot : b + 16 * dot
    if (
      taken.some(
        ([u, v, w]) => Math.abs(u - at) < w + half && Math.abs(v - top) < 13 * dot,
      )
    )
      continue
    taken.push([at, top, half])
    ctx.lineWidth = 3 * dot
    ctx.strokeStyle = '#fff4cf'
    ctx.strokeText(town.name, at, top)
    ctx.fillStyle = '#243c34'
    ctx.fillText(town.name, at, top)
  }
}

const playing = ref(false)
let timer: number | undefined
function pause() {
  playing.value = false
  clearInterval(timer)
}
function play() {
  if (year.value >= last) year.value = first
  playing.value = year.value < last
  clearInterval(timer)
  timer = window.setInterval(() => {
    if (year.value < last) year.value++
    if (year.value >= last) pause()
  }, 1200)
}
function seek(event: Event) {
  pause()
  year.value = Number((event.target as HTMLInputElement).value)
}
watch(year, draw)
onMounted(() => {
  dialog.value!.showModal()
  drawLand()
  draw()
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) play()
})
onUnmounted(pause)
</script>

<template>
  <dialog ref="dialog" aria-labelledby="history-title" @close="emit('close')">
    <div class="mast">
      <div>
        <small>{{ state.name || 'New railroad' }} · Paused</small>
        <h2 id="history-title">Your history</h2>
      </div>
      <button @click="dialog?.close()">Close</button>
    </div>
    <div class="controls">
      <button class="play" autofocus @click="playing ? pause() : play()">
        {{ playing ? 'Pause' : 'Play' }}
      </button>
      <input
        type="range"
        :min="first"
        :max="last"
        :value="year"
        :disabled="first === last"
        aria-label="Year"
        @input="seek"
      />
    </div>
    <div class="spread">
      <div>
        <canvas
          ref="canvas"
          :width="width"
          :height="height"
          role="img"
          :aria-label="'Map of the lines in ' + year"
        ></canvas>
        <ul class="legend">
          <li v-for="r in railroads" :key="r.id">
            <svg viewBox="0 0 34 8" aria-hidden="true">
              <path
                d="M0 4h34"
                :stroke="r.color"
                stroke-width="4"
                :stroke-dasharray="r.id === player ? undefined : '8 5'"
              />
            </svg>
            {{ r.name }}{{ r.id === player ? '' : ' · rival, dashed' }}
          </li>
        </ul>
        <p v-if="first > state.start">
          The replay begins in {{ first }}. What stood then is shown as already
          there.
        </p>
      </div>
      <div class="events">
        <output :aria-live="playing ? 'off' : 'polite'">{{ year }}</output>
        <p v-if="!events.length">No achievements this year.</p>
        <ul v-else>
          <li v-for="e in events" :key="e.text">{{ e.text }}</li>
        </ul>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
dialog {
  width: min(940px, 96vw);
  max-height: 94dvh;
  padding: 0;
  border: 2px solid #173b32;
  color: #203c33;
  background: #fff9e7;
  overscroll-behavior: contain;
}
dialog::backdrop {
  background: #102721aa;
}
.mast,
.controls {
  display: flex;
  align-items: center;
  gap: 10px;
}
.mast {
  justify-content: space-between;
  background: #173b32;
  color: #fff4cf;
  padding: 14px 22px;
  border-bottom: 3px solid #bc8648;
}
.mast small {
  color: #eabc73;
}
.mast button {
  border-color: #bfa872;
}
h2 {
  margin: 3px 0 0;
  font-size: 26px;
}
.controls {
  padding: 12px 18px 0;
}
.play {
  min-width: 5.5em;
}
input {
  flex: 1;
  min-width: 0;
  accent-color: #963d20;
}
.spread {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 30%;
  gap: 16px;
  padding: 12px 18px 18px;
}
canvas {
  display: block;
  width: 100%;
  height: auto;
  border: 1px solid #cbb98d;
}
.legend {
  list-style: none;
  padding: 0;
  margin: 8px 0;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  font-size: 13px;
}
.legend svg {
  width: 34px;
  height: 8px;
}
output {
  display: block;
  font: bold 56px Georgia, serif;
}
.events ul {
  padding-left: 18px;
}
.events li {
  margin: 4px 0;
}
p {
  font-size: 14px;
}
@media (max-width: 700px) {
  .mast {
    padding: 10px 12px;
  }
  h2 {
    font-size: 21px;
  }
  .controls {
    padding: 10px 12px 0;
  }
  .spread {
    grid-template-columns: minmax(0, 1fr);
    padding: 10px 12px 14px;
  }
  output {
    font-size: 40px;
  }
}
</style>
