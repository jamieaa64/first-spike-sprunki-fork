<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch, watchEffect } from 'vue'
import { advance, lessonOf, type Game } from './lesson.ts'
import type { Simulation, State } from './sim.ts'

// The card of the lesson under way. It stays at the top of the window, takes no
// room from the game's buttons and never stops anything.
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
function point() {
  if (place.value && !stored()) keep(null)
  for (const e of marked) e.classList.remove('lesson-mark')
  marked = []
  const mark = step.value?.mark
  const find = (selector: string, words: string) =>
    [...document.querySelectorAll(selector)].filter((e) =>
      e.textContent!.trim().replace(/\s+/g, ' ').startsWith(words),
    )
  if (mark) marked = find(mark[0], mark[1])
  // It may be on a tab that is not open. Then the tab is the way to it.
  if (mark && !marked.length && step.value!.tab)
    marked = find('aside nav button', step.value!.tab)
  for (const e of marked) e.classList.add('lesson-mark')
  check()
}
watchEffect(() =>
  emit('squares', step.value?.squares?.(game.value) ?? []),
)

// The page scrolls and the panel stands clear of the card by its height.
let height = -1
function measure() {
  const now = card.value?.offsetHeight ?? 0
  if (now === height) return
  height = now
  const root = document.documentElement
  root.style.setProperty('--lesson', now + 'px')
  root.classList.toggle('lesson-on', now > 0)
  // The large map fits itself to the room that is left.
  window.dispatchEvent(new Event('resize'))
}
const watcher = new ResizeObserver(measure)
watch(card, (now, before) => {
  if (before) watcher.unobserve(before)
  if (now) watcher.observe(now)
  void nextTick(measure)
})
let timer = 0
onMounted(() => {
  if (card.value) watcher.observe(card.value)
  timer = window.setInterval(point, 250)
})
onUnmounted(() => {
  clearInterval(timer)
  watcher.disconnect()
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
  position: sticky;
  top: 0;
  z-index: 6;
  display: flex;
  align-items: center;
  gap: 8px 24px;
  max-height: 45vh;
  max-height: 45dvh;
  overflow-y: auto;
  padding: 8px max(4vw, (100vw - 1320px) / 2);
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
html.lesson-on {
  scroll-padding-top: var(--lesson);
}
@media (min-width: 901px) {
  html.lesson-on aside {
    top: calc(var(--lesson) + 8px);
    max-height: calc(100vh - 72px - var(--lesson));
  }
}
@media (max-width: 900px) {
  .lesson {
    display: block;
    padding: 6px 4vw;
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
