// The scenes that play as the clock runs, over the map or beside it.
import { computed, shallowRef, type Ref } from 'vue'
import type { Simulation, State } from '../sim/sim'
import { moments } from './moments'

export function useScenes({
  sim,
  railway,
  surveying,
  points,
}: {
  sim: Simulation
  railway: State
  // Whether track is being drawn, and the squares of the line so far.
  surveying: Readonly<Ref<boolean>>
  points: Readonly<Ref<number[]>>
}) {
  let reel = moments(sim, railway)
  const frame = shallowRef<ReturnType<typeof reel.advance>>(null)
  const advance = (dt: number) => reel.advance(dt)
  const crossing = (...crossed: Parameters<typeof reel.crossing>) => reel.crossing(...crossed)
  function skipMoment() {
    reel.skip()
    frame.value = null
  }
  // For a new game.
  function rewind() {
    reel = moments(sim, railway)
    frame.value = null
  }
  // While track is drawn a scene plays in the column, clear of the map.
  const docked = computed(
    () =>
      surveying.value &&
      (frame.value?.scene.kind !== 'debut' || points.value.length > 1),
  )
  return { frame, advance, crossing, skipMoment, rewind, docked }
}
