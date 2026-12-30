<script setup lang="ts">
const source = 'https://github.com/jamieaa64/first-spike-sprunki-fork/tree/' +
  (import.meta.env.VITE_SOURCE_REVISION || 'sprunki-rail')
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { blows, landings, lengths, painter, screen, studio } from './intro'
import Carry from './Carry.vue'
import { lessons } from './lesson.ts'
import { levels, type Level } from '../rules/career.ts'
import { competitions, numbers, type Competition } from '../rules/rivals'
import type { sounds } from './sound'

const props = defineProps<{
  // Straight to the menu, when the opening has been seen.
  menuOnly: boolean
  // Straight to this page of it.
  start?: 'new' | 'carry'
  sound: ReturnType<typeof sounds>
  quiet: boolean
  current: string
  // Railways that are under way.
  saved: { id: string; title: string; year: number }[]
  // The date in the game when it was last saved to a file, if ever.
  filed: string
  // For carrying a railway to another device. See Carry.vue.
  sending: { about: string; data: () => string } | null
  describe: (data: string) => string
  // Earlier copies of railways, newest first.
  copies: { key: number; title: string; name: string; when: string; why: string }[]
  maps: { id: string; title: string; year: number; starts?: number[]; rivals: number }[]
  names: Record<Competition, string>
  level: Level
  rivals: Competition
  most: number
  complex: boolean
}>()
const emit = defineEmits<{
  close: []
  mute: []
  saveFile: []
  loadFile: []
  restore: [key: number]
  learn: [lesson: string]
  sent: []
  receive: [data: string, code: string]
  open: [id: string]
  engines: []
  handbook: []
  begin: [
    map: string,
    year: number,
    level: Level,
    rivals: Competition,
    most: number,
    complex: boolean,
  ]
}>()
type Scene = 'wait' | 'card' | 'title' | 'spike' | 'menu'
const scene = ref<Scene>(props.menuOnly ? 'menu' : 'wait')
const page = ref<'main' | 'lessons' | 'new' | 'saved' | 'copies' | 'carry' | 'sound' | 'credits'>('main')
const dialog = ref<HTMLDialogElement>()
const canvas = ref<HTMLCanvasElement>()
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

const map = ref(props.current)
const chosen = computed(() => props.maps.find(({ id }) => id === map.value)!)
const year = ref(chosen.value.year)
function pickMap() {
  year.value = chosen.value.year
  most.value = chosen.value.rivals
}
const level = ref(props.level)
const rivals = ref(props.rivals)
const most = ref(props.most)
const complex = ref(props.complex)
const settings = ref({ ...props.sound.settings })
function change() {
  props.sound.wake()
  const before = props.sound.settings
  const restart =
    before.music !== settings.value.music ||
    before.speaker !== settings.value.speaker
  props.sound.set(settings.value)
  if (restart) {
    props.sound.stop()
    props.sound.start()
  }
  props.sound.effect('steam')
}

let began = 0
let struck = 0
function enter(next: Scene) {
  scene.value = next
  began = performance.now()
  struck = 0
  if (next === 'title') props.sound.start()
  if (next === 'menu') show('main')
}
function show(next: typeof page.value) {
  page.value = next
  void nextTick(() =>
    dialog.value?.querySelector<HTMLElement>('.panel button, .panel select')?.focus(),
  )
}
function press() {
  props.sound.wake()
  if (scene.value === 'wait') enter(still ? 'menu' : 'card')
  else if (scene.value !== 'menu') enter('menu')
  if (scene.value === 'menu') props.sound.start()
}
function key(event: KeyboardEvent) {
  if (scene.value === 'menu') {
    // The locomotive guide may lie over the menu.
    if (document.querySelector('dialog[open]:not(.intro)')) return
    // The arrow keys walk a menu, as they did then.
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (!step || (event.target as Element).tagName === 'SELECT') return
    event.preventDefault()
    const all = [
      ...dialog.value!.querySelectorAll<HTMLElement>(
        '.panel button, .panel select, .panel input, .panel a',
      ),
    ]
    const at = all.indexOf(document.activeElement as HTMLElement)
    all[(at + step + all.length) % all.length]?.focus()
    return
  }
  if (['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(event.key)) return
  if (event.ctrlKey || event.metaKey || event.altKey) return
  // M silences the sound and skips nothing. Enter and space press a button.
  if (event.key.toLowerCase() === 'm') return
  if (
    ['Enter', ' '].includes(event.key) &&
    (event.target as Element).closest?.('.mute')
  )
    return
  event.preventDefault()
  if (!event.repeat) press()
}
function cancel() {
  if (scene.value !== 'menu') press()
  else if (page.value !== 'main') show('main')
  else emit('close')
}
const go = () =>
  props.saved.length > 1
    ? show('saved')
    : props.saved[0]
      ? emit('open', props.saved[0].id)
      : emit('close')

let frame = 0
onMounted(() => {
  dialog.value!.showModal()
  // On the window, since a button that has just gone takes the focus with it.
  window.addEventListener('keydown', key)
  const paint = painter(canvas.value!.getContext('2d')!)
  const start = performance.now()
  began = start
  if (scene.value === 'menu') {
    show(props.start ?? 'main')
    props.sound.start()
  }
  const step = (now: number) => {
    const t = (now - began) / 1000
    if (scene.value === 'card') {
      paint.card(t)
      if (t > lengths.card) enter('title')
    } else if (scene.value === 'title') {
      paint.title(t)
      if (struck < landings.length && t >= landings[struck]) {
        struck++
        props.sound.effect('hammer')
      }
      if (t > lengths.title) enter('spike')
    } else if (scene.value === 'spike') {
      paint.spike(t)
      if (struck < blows.length && t >= blows[struck]) {
        struck++
        props.sound.effect('hammer')
      }
      if (t > lengths.spike) enter('menu')
    } else if (scene.value === 'menu') paint.title(still ? 7 : 5 + t)
    if (!still || scene.value !== 'menu') frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
})
onUnmounted(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('keydown', key)
  props.sound.stop()
})
</script>
<template>
  <dialog
    ref="dialog"
    class="intro"
    :aria-label="scene === 'menu' ? 'First Spike, main menu' : 'First Spike'"
    @cancel.prevent="cancel"
  >
    <div class="tube" @click="scene !== 'menu' && press()">
      <canvas
        ref="canvas"
        :width="screen.width"
        :height="screen.height"
        aria-hidden="true"
        v-show="scene !== 'wait'"
      ></canvas>
      <div v-if="scene === 'wait'" class="boot">
        <p>{{ studio.toUpperCase() }}</p>
        <p>
          Checking boiler pressure ... OK<br />
          Checking sound card ........ OK<br />
          Checking the timetable ..... LATE
        </p>
        <button autofocus @click.stop="press">Press any key</button>
      </div>
      <button v-else-if="scene !== 'menu'" class="skip" @click.stop="press">
        Skip
      </button>
      <div v-else class="panel">
        <template v-if="page === 'main'">
          <button v-if="saved.length" @click="go">Continue</button>
          <button @click="show('new')">New railroad</button>
          <button @click="show('lessons')">Lessons</button>
          <button v-if="menuOnly" @click="emit('saveFile')">
            Save to file<br />
            <small>{{
              filed ? 'Last file: ' + filed : 'No file of this railway yet'
            }}</small>
          </button>
          <button @click="emit('loadFile')">Load from file</button>
          <button @click="show('carry')">Continue on another device</button>
          <button v-if="copies.length" @click="show('copies')">
            Earlier copies
          </button>
          <button class="engines" @click="emit('engines')">Locomotives</button>
          <button @click="emit('handbook')">Handbook</button>
          <button @click="show('sound')">Sound</button>
          <button @click="show('credits')">Credits</button>
          <button v-if="menuOnly" @click="emit('close')">Back to the game</button>
        </template>
        <template v-else-if="page === 'lessons'">
          <h2>Lessons</h2>
          <p>Each starts a railroad of its own in Iron Valley.</p>
          <button v-for="l in lessons" :key="l.id" @click="emit('learn', l.id)">
            {{ l.title }}<br />
            <small>{{ l.about }}</small>
          </button>
          <button @click="show('main')">Back</button>
        </template>
        <template v-else-if="page === 'saved'">
          <h2>Continue</h2>
          <button v-for="s in saved" :key="s.id" @click="emit('open', s.id)">
            {{ s.title }}, {{ s.year }}
          </button>
          <button @click="show('main')">Back</button>
        </template>
        <Carry
          v-else-if="page === 'carry'"
          :sending="sending"
          :describe="describe"
          @sent="emit('sent')"
          @receive="(data, code) => emit('receive', data, code)"
          @back="show('main')"
        />
        <template v-else-if="page === 'copies'">
          <h2>Earlier copies</h2>
          <p>
            One is kept as each year begins, and one whenever another railway
            takes the place of yours. They are in this browser only.
          </p>
          <div class="copies">
            <button v-for="c in copies" :key="c.key" @click="emit('restore', c.key)">
              {{ c.title }}, {{ c.when }}<br />
              <small
                >{{ c.name || 'New railroad'
                }}{{ c.why === 'replaced' ? ' · replaced' : '' }}</small
              >
            </button>
          </div>
          <button @click="show('main')">Back</button>
        </template>
        <form
          v-else-if="page === 'new'"
          @submit.prevent="emit('begin', map, year, level, rivals, most, complex)"
        >
          <h2>New railroad</h2>
          <label
            >Map<select v-model="map" @change="pickMap">
              <option v-for="m in maps" :key="m.id" :value="m.id">
                {{ m.title }}
              </option>
            </select></label
          >
          <label v-if="chosen.starts"
            >First year<select v-model.number="year">
              <option v-for="y in chosen.starts" :key="y" :value="y">
                {{ y }}
              </option>
            </select></label
          >
          <label
            >Difficulty<select v-model="level">
              <option v-for="l in levels" :key="l.id" :value="l.id">
                {{ l.name }}, {{ l.years }} years
              </option>
            </select></label
          >
          <label
            >Rivals<select v-model="rivals">
              <option v-for="c in competitions" :key="c" :value="c">
                {{ names[c] }}
              </option>
            </select></label
          >
          <label v-if="rivals !== 'off' && chosen.rivals > 1"
            >How many<select v-model.number="most">
              <option v-for="n in chosen.rivals" :key="n" :value="n">
                {{ numbers[n - 1] }}
              </option>
            </select></label
          >
          <label
            >Economy<select v-model="complex">
              <option :value="false">Basic economy</option>
              <option :value="true">Complex economy</option>
            </select></label
          >
          <p>
            {{
              complex
                ? 'Towns buy only what they and their industries need.'
                : 'Larger towns buy every kind of cargo.'
            }}
          </p>
          <button>Lay the first rail</button>
          <button type="button" @click="show('main')">Back</button>
        </form>
        <template v-else-if="page === 'sound'">
          <h2>Sound</h2>
          <p v-if="quiet">The sound is off. Press M or Sound off to hear it.</p>
          <label class="tick"
            ><input v-model="settings.music" type="checkbox" @change="change" />
            Music</label
          >
          <label class="tick"
            ><input v-model="settings.effects" type="checkbox" @change="change" />
            Whistles and bells</label
          >
          <label class="tick"
            ><input v-model="settings.speaker" type="checkbox" @change="change" />
            I have no sound card</label
          >
          <button @click="show('main')">Back</button>
        </template>
        <template v-else>
          <h2>Credits</h2>
          <p>
            {{ studio }} does not exist, and still ships late. Codex and
            Claude Code wrote much of the code, art and music, as the owner directed.
          </p>
          <p>
            Maps from Natural Earth and NOAA. City figures from census offices
            and citypopulation.de. Made with Vue and Phaser. Free
            software under the GNU GPL, with no warranty.
            <a :href="source" target="_blank" rel="noopener">Source for this fork</a>
            <a href="./licenses.txt" target="_blank">Licenses</a>
          </p>
          <button @click="show('main')">Back</button>
        </template>
      </div>
      <button
        class="mute"
        title="Sound on or off (M)"
        @click.stop="emit('mute')"
      >
        {{ quiet ? 'Sound off' : 'Sound on' }}
      </button>
    </div>
  </dialog>
</template>
<style>
html:has(.intro[open]) {
  overflow: hidden;
}
.intro {
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: #000;
  color: #ffe7a8;
  overflow: auto;
}
.intro[open] {
  display: grid;
  place-items: center;
}
.tube {
  position: relative;
  width: min(100%, 160vh);
  width: min(100%, 160dvh);
}
.tube canvas {
  display: block;
  width: 100%;
  image-rendering: pixelated;
}
.intro button,
.intro select,
.intro a,
.intro label,
.intro p,
.intro h2 {
  font-family: 'Courier New', monospace;
}
.panel small {
  font: 13px 'Courier New', monospace;
  letter-spacing: 0;
  text-transform: none;
  color: inherit;
}
.copies {
  display: grid;
  gap: 6px;
}
.boot {
  padding: 24px;
  color: #a8b8a8;
}
.boot p {
  font-size: 16px;
}
.boot button {
  color: #fff;
  border-color: transparent;
  padding-left: 0;
}
.mute {
  top: 10px;
}
.skip {
  bottom: 10px;
}
.skip,
.mute {
  position: absolute;
  right: 10px;
  color: #fff6d5;
  background: #0d0916aa;
  border-color: #fff6d566;
}
.panel {
  position: absolute;
  left: 50%;
  bottom: 4%;
  width: min(360px, 90%);
  max-height: 52%;
  overflow: auto;
  transform: translateX(-50%);
  padding: 12px;
  background: #120b1cf2;
  border: 3px double #e8a94c;
}
.panel,
.panel form {
  display: grid;
  gap: 6px;
}
.panel h2 {
  margin: 0;
  font-size: 18px;
}
.panel p {
  margin: 0;
  font-size: 14px;
}
.panel a {
  color: #ffd15c;
}
.panel button {
  padding: 7px;
  border-color: transparent;
  color: #ffe7a8;
  font-size: 16px;
}
.panel button:hover,
.panel button:focus-visible {
  background: #b9521f;
  color: #fff;
  outline: none;
  border-color: #ffd15c;
}
.panel label {
  display: grid;
  grid-template-columns: 100px 1fr;
  align-items: center;
  font-size: 14px;
}
.panel .tick {
  grid-template-columns: 28px 1fr;
  min-height: 32px;
}
.panel select:focus-visible,
.panel input:focus-visible {
  outline: 2px solid #ffd15c;
}
.panel select {
  margin: 0;
  padding: 5px;
  background: #2b1830;
  color: #ffe7a8;
  border: 1px solid #e8a94c;
}
/* Upright phones have room below the picture. */
@media (max-aspect-ratio: 1/1) {
  .panel {
    position: static;
    width: 100%;
    max-height: none;
    margin-top: 12px;
    transform: none;
  }
  .mute {
    position: static;
    display: block;
    margin: 12px auto 0;
  }
}
/* A phone on its side has room only beside the letters. */
@media (max-height: 560px) {
  .panel {
    bottom: 0;
    max-height: 100%;
    width: min(340px, 90%);
  }
}
</style>
