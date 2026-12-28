import { onUnmounted, shallowRef } from 'vue'

// The map takes the room its box has, and the view drawn follows it.
// Narrow and short screens draw a view as wide as the usual one and shrink it,
// so that as many squares are in sight and names keep their size.
const wide = matchMedia('(min-width: 901px) and (min-height: 501px)')

export function useFit(
  usual: { width: number; height: number },
  resize: (width: number, height: number) => void,
  // Closes in as the map opens. A tall view keeps no margin.
  open: (wide: boolean) => void,
) {
  // Where the notices lie over the map.
  const over = shallowRef<HTMLElement | null>(null)
  const box = () => document.getElementById('map')!
  // The size of the view that goes with the box.
  function fit() {
    const map = box()
    over.value = map.parentElement
    const across = Math.max(1, map.clientWidth)
    const down = Math.max(1, map.clientHeight)
    return wide.matches
      ? { width: across, height: down }
      : { width: usual.width, height: Math.round((usual.width * down) / across) }
  }
  function refit() {
    const { width, height } = fit()
    resize(width, height)
  }
  // The window, the lesson or the tools may leave the map more room or less.
  let waiting = 0
  const later = () => {
    cancelAnimationFrame(waiting)
    waiting = requestAnimationFrame(refit)
  }
  const watcher = new ResizeObserver(later)
  function watchRoom() {
    watcher.observe(box())
    window.addEventListener('resize', later)
    open(wide.matches)
  }
  onUnmounted(() => {
    watcher.disconnect()
    cancelAnimationFrame(waiting)
    window.removeEventListener('resize', later)
  })
  return { over, fit, watchRoom }
}
