<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watchEffect } from 'vue'
import { advance, lessonOf, type Game, type Mark } from './lesson.ts'
import type { Simulation, State } from '../sim/sim.ts'

// The card of the lesson under way. It has a row of its own under the bar, and
// never stops anything.
const props = defineProps<{
  map: string
  sim: Simulation
  state: State
  tab: string
  market: number | null
  train?: number
}>()
const emit = defineEmits<{ squares: [squares: number[]] }>()

// Kept apart from the save: which lesson, which step, and what was read.
type Place = { id: string; step: number; read: string[]; after?: string }
const key = props.map + ':lesson'
function stored(): Place | null {
  try {
    const at = JSON.parse(localStorage.getItem(key)!)
    return at && lessonOf(at.id) ? at : null
  } catch {
    return null
  }
}
const place = ref(stored())
function keep(next: Place | null) {
  place.value = next
  try {
    if (next) localStorage.setItem(key, JSON.stringify(next))
    else localStorage.removeItem(key)
  } catch {
    // The lesson lasts as long as the page.
  }
}
const lesson = computed(() => place.value && lessonOf(place.value.id)!)
const step = computed(() => lesson.value?.steps[place.value!.step])
const game = computed<Game>(() => ({
  sim: props.sim,
  state: props.state,
  tab: props.tab,
  market: props.market,
  train: props.train,
  read: place.value?.read ?? [],
}))
const last = computed(
  () => !!lesson.value && place.value!.step === lesson.value.steps.length - 1,
)
// Moves to the step after the one at hand, with a word on what it achieved.
function move(to: number, done: boolean) {
  const at = place.value!
  if (to >= lesson.value!.steps.length) return keep(null)
  const { after } = lesson.value!.steps[to - 1]
  keep({
    ...at,
    step: to,
    after: done ? (typeof after === 'string' ? after : after(game.value)) : '',
  })
}
function check() {
  if (!lesson.value) return
  const to = advance(lesson.value, place.value!.step, game.value)
  if (to !== place.value!.step) move(to, true)
}
watchEffect(check)

const card = ref<HTMLElement>()
const folded = ref(false)
// A button of the card may go once it is pressed. The keyboard stays here.
async function press(act: () => void) {
  act()
  await nextTick()
  if (document.activeElement === document.body)
    card.value?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true })
}
const got = () =>
  press(() => {
    if (last.value) return keep(null)
    keep({ ...place.value!, read: [...place.value!.read, step.value!.id] })
    check()
  })
const skip = () => press(() => move(place.value!.step + 1, false))

// Draws a line around the button in question. Buttons come and go, so it looks
// again a few times a second, which also notices a lesson ended by a new game.
let marked: Element[] = []
// What is beside the map is out of reach while a page covers it.
const back = (): Mark[] =>
  document.querySelector('.page') ? [['.screens button', 'Map']] : []
function point() {
  if (place.value && !stored()) keep(null)
  for (const e of marked) e.classList.remove('lesson-mark')
  marked = []
  const mark = step.value?.mark
  const find = ([selector, words]: Mark) =>
    [...document.querySelectorAll(selector)].filter(
      (e) =>
        e.getClientRects().length &&
        !e.closest('[inert]') &&
        getComputedStyle(e).visibility !== 'hidden' &&
        e.textContent!.trim().replace(/\s+/g, ' ').startsWith(words),
    )
  // It may be on a page that is not open. Then the way to it is marked, one
  // step at a time.
  for (const way of mark ? [mark, ...(step.value!.way ?? []), ...back()] : []) {
    marked = find(way)
    if (marked.length) break
  }
  for (const e of marked) e.classList.add('lesson-mark')
  check()
}
watchEffect(() =>
  emit('squares', step.value?.squares?.(game.value) ?? []),
)

let timer = 0
onMounted(() => {
  timer = window.setInterval(point, 250)
})
onUnmounted(() => {
  clearInterval(timer)
})
</script>

<template>
  <section v-if="step" ref="card" class="lesson" aria-label="Lesson">
    <div class="words">
      <p v-if="place!.after" class="after" role="status">✓ {{ place!.after }}</p>
      <h2>
        <small>Step {{ place!.step + 1 }} of {{ lesson!.steps.length }}</small>
        {{ step.title }}
      </h2>
      <div v-show="!folded" aria-live="polite">
        <p>{{ step.what }}</p>
        <p class="why">{{ step.why }}</p>
      </div>
    </div>
    <div class="acts">
      <button v-if="step.ready" :disabled="!last && !step.ready(game)" @click="got">
        {{ last ? 'Finish the lesson' : 'Got it' }}
      </button>
      <button v-if="!last" @click="skip">Skip step</button>
      <button v-if="!last" @click="press(() => keep(null))">Stop the lesson</button>
      <button :aria-expanded="!folded" @click="folded = !folded">
        {{ folded ? 'Show words' : 'Hide words' }}
      </button>
    </div>
  </section>
</template>

<style>
.lesson {
  flex: none;
  display: flex;
  align-items: center;
  gap: 8px 24px;
  max-height: 34vh;
  max-height: 34dvh;
  overflow-y: auto;
  padding: 8px 14px;
  background: #fbefc9;
  color: #223d35;
  border-bottom: 3px solid #b44317;
}
.lesson .words {
  flex: 1;
  min-width: 0;
}
.lesson h2 {
  margin: 0;
  font: bold 17px/1.3 Georgia, serif;
}
.lesson h2 small {
  margin-right: 8px;
  font: 12px Arial, sans-serif;
}
.lesson p {
  margin: 3px 0 0;
  font-size: 14px;
  line-height: 1.4;
}
.lesson .why {
  font-size: 13px;
  color: #4a5a50;
}
.lesson .after {
  margin: 0 0 3px;
  font-weight: bold;
  color: #1d5c33;
}
.lesson .acts {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
}
.lesson button {
  padding: 6px 10px;
  font-size: 13px;
  background: #fff9e7;
}
.lesson button:disabled {
  color: #6b6b5f;
  cursor: default;
}
.lesson-mark {
  outline: 3px solid #b44317 !important;
  outline-offset: 2px;
}
@media (max-width: 900px) {
  .lesson {
    display: block;
    padding: 6px 10px;
  }
  .lesson .acts {
    justify-content: flex-start;
    margin-top: 6px;
  }
  .lesson button {
    padding-inline: 8px;
  }
}
@media (max-height: 500px) {
  .lesson p {
    font-size: 13px;
  }
}
</style>
