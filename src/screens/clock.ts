// The clock: it moves the railway on, plays what it sounds like, and saves it as
// time passes.
import { ref, type Ref, type ShallowRef } from 'vue'
import type { Train } from '../rules/trains'
import { isSteam, profile } from '../engines/locomotives'
import { clockSpeed } from './pages.ts'
import type { Railway } from './railway.ts'
import type { sounds } from './sound'
import type { useArriving } from './arriving.ts'
import type { useScenes } from './scenes.ts'

type Scenes = ReturnType<typeof useScenes>

export function useClock({
  game,
  speed,
  sound,
  hear,
  frame,
  advance,
  held,
  page,
  save,
  copyYear,
}: {
  game: Railway
  speed: Ref<number>
  sound: ReturnType<typeof sounds>
  hear: ReturnType<typeof useArriving>['hear']
  frame: ShallowRef<Scenes['frame']['value']>
  advance: Scenes['advance']
  // Whether something over the whole screen holds the clock.
  held: () => boolean
  // Whether a page is open.
  page: () => boolean
  save: () => void
  copyYear: () => void
}) {
  const { engineRoom, railway, state, refresh } = game
  // Moves with every step of the clock, for what has to run smoothly.
  const clockTime = ref(railway.time)
  // What the railway sounds like. Each sound waits its turn, so that a large
  // railway is no noisier than a small one.
  const running = new WeakMap<Train, boolean>()
  const whistle = (id: string) =>
    isSteam(id) ? 'steam' : profile(id).electric ? 'electric' : 'diesel'
  let takings0 = railway.earned + railway.passengers.fares
  function listen() {
    let leaving: Train | undefined
    for (const t of railway.trains) {
      const now = t.moving && t.held === null
      if (now && running.get(t) === false && t.last === t.path[0]) leaving = t
      running.set(t, now)
    }
    const takings = railway.earned + railway.passengers.fares
    if (takings > takings0) sound.effect('cash', 3)
    takings0 = takings
    if (leaving) sound.effect(whistle(leaving.engine), 9, 'whistle')
  }
  let timer: number, clock: number
  function startClock() {
    let last = performance.now(),
      drawn = 0
    clock = window.setInterval(() => {
      const now = performance.now(),
        dt = Math.min(1, (now - last) / 1000)
      last = now
      if (held() || document.hidden) return
      const rate = clockSpeed(speed.value, page())
      if (rate && !state.ending) {
        engineRoom.tick(railway, dt * rate, hear)
        clockTime.value = railway.time
        if (now - drawn >= 250 || railway.ending) {
          drawn = now
          refresh()
          listen()
        }
      }
      // A scene that has begun also ends while the game is paused.
      if (!page() && (speed.value || frame.value)) {
        const scene = frame.value?.scene
        frame.value = state.ending ? null : advance(dt)
        const next = frame.value?.scene
        if (next && next !== scene && next.kind === 'debut')
          sound.effect(whistle(next.engine), 9, 'whistle')
      }
    }, 40)
    timer = window.setInterval(() => {
      save()
      copyYear()
    }, 2000)
  }
  function stopClock() {
    clearInterval(timer)
    clearInterval(clock)
  }
  return { clockTime, startClock, stopClock }
}
