import { nextTick, onUnmounted, ref, shallowRef } from 'vue'

// The large map: a slim header, the whole width of the window and a map down to
// its foot. Off at first, and remembered. large.css has the looks of it.
const key = 'first-spike:large'
// Narrow and short screens keep the page's order, and get a taller map in it.
const wide = matchMedia('(min-width: 901px) and (min-height: 501px)')
// Room left under the map for the line about a square.
const under = 58
const lowest = 360
// A phone: most of the screen, with some left to scroll the page by. `svh` does
// not change as the browser's own bars come and go.
const tall = 'min(72svh, 100svh - 58px)'

export function useLarge(
  usual: { width: number; height: number },
  resize: (width: number, height: number) => void,
  // Closes in until the map leaves no margin in a tall view.
  fill: () => void,
) {
  const large = ref(false)
  try {
    large.value = localStorage.getItem(key) === 'on'
  } catch {
    // Without storage it is off each time.
  }
  // Where the notices lie over the map, when they do.
  const over = shallowRef<HTMLElement | null>(null)
  const mark = () =>
    document.documentElement.classList.toggle('large', large.value)
  mark()
  // Gives the map its height and returns the size of view that goes with it.
  function fit() {
    const map = document.getElementById('map')!
    const on = large.value && wide.matches
    const top = map.getBoundingClientRect().top + scrollY
    map.style.height = on
      ? Math.max(lowest, Math.floor(innerHeight - top - under)) + 'px'
      : large.value
        ? tall
        : ''
    over.value = on ? map.parentElement : null
    if (!large.value) return { ...usual }
    const { clientWidth: across, clientHeight: down } = map
    if (on) return { width: across, height: down }
    // As wide as usual, so that names and squares are drawn as large.
    return { width: usual.width, height: Math.round((usual.width * down) / across) }
  }
  function refit() {
    const { width, height } = fit()
    resize(width, height)
  }
  async function toggle() {
    large.value = !large.value
    mark()
    try {
      localStorage.setItem(key, large.value ? 'on' : 'off')
    } catch {
      // It still changes for this visit.
    }
    await nextTick()
    refit()
    if (!small()) return
    fill()
    document.getElementById('map')!.scrollIntoView({ block: 'center' })
  }
  const small = () => large.value && !wide.matches
  // A change above the map or in the window changes the room it has.
  let waiting = 0
  const later = () => {
    cancelAnimationFrame(waiting)
    waiting = requestAnimationFrame(refit)
  }
  const watcher = new ResizeObserver(later)
  function watchRoom() {
    document
      .querySelectorAll('header, .controls, #map')
      .forEach((element) => watcher.observe(element))
    window.addEventListener('resize', later)
    if (small()) fill()
  }
  onUnmounted(() => {
    watcher.disconnect()
    cancelAnimationFrame(waiting)
    window.removeEventListener('resize', later)
  })
  return { large, over, fit, watchRoom, toggle }
}
