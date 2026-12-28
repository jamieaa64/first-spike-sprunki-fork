// What the station page and the station card both work out.
import { computed } from 'vue'
import { playerShare } from '../rules/rivals'
import type { Ui } from './ui'

// Every train that calls at a station, wherever it is now.
export const useCallers = ({ sim, state }: Ui, at: () => number) =>
  computed(() => {
    const i = at()
    return state.stations[i] < 0
      ? []
      : state.trains.filter((t) =>
          sim.callsOn(state, t.stops, t.type).some(({ town }) => town === i),
        )
  })

export function warShare({ state, periodEnd }: Ui, i: number) {
  const war = state.wars[i]
  if (!war) return ''
  return (
    `You give ${Math.round(playerShare(war) * 100)}% of the service this period. ` +
    (war.periods
      ? `The council can decide at the end of ${periodEnd.value}.`
      : `The council first votes at the end of ${periodEnd.value}, but cannot decide until the period after.`)
  )
}
