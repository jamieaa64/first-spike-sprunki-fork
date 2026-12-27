import { nextTick, onUnmounted, ref, shallowRef } from 'vue'

// The large map: a slim header, the whole width of the window and a map down to
// its foot. Off at first, and remembered. large.css has the looks of it.
const key = 'first-spike:large'
// Narrow and short screens keep the map's usual shape, below the controls.
const wide = matchMedia('(min-width: 901px) and (min-height: 501px)')
// Room left under the map for the line about a square.
const under = 58
const lowest = 360

export function useLarge(
  usual: { width: number; height: number },
  resize: (width: number, height: number) => void,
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
      : ''
    over.value = on ? map.parentElement : null
    return on
      ? { width: map.clientWidth, height: map.clientHeight }
      : { ...usual }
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
  }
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
  }
  onUnmounted(() => {
    watcher.disconnect()
    cancelAnimationFrame(waiting)
    window.removeEventListener('resize', later)
  })
  return { large, over, fit, watchRoom, toggle }
}
