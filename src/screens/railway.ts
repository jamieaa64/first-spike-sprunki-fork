// Starting a railway: the map asked for, the settings of a new game, and the
// railway itself as the screen and the clock hold it.
import { ref } from 'vue'
import { createSimulation, type Simulation } from '../sim/sim'
import type { Competition } from '../rules/rivals'
import type { Level } from '../rules/career.ts'
import { scenarios, startingIn } from '../maps/scenarios'
import { live, through } from './live'

export const monthName = ({ year, month }: { year: number; month: number }) =>
  new Date(2000, month).toLocaleString('en-US', { month: 'long' }) + ' ' + year

export function useRailway() {
  const request = new URLSearchParams(location.search)
  const wholeMap =
    scenarios.find((s) => s.id === request.get('scenario')) ?? scenarios[0]
  // The year a saved railway began in, or the one asked for in the address.
  function firstYear() {
    try {
      const { start } = JSON.parse(localStorage.getItem(wholeMap.id + ':save')!)
      if (start) return Number(start)
    } catch {
      // The save is missing or damaged. Restoring it reports the damage.
    }
    return Number(request.get('start'))
  }
  const scenario = startingIn(wholeMap, firstYear())
  const engineRoom = createSimulation(scenario)
  // Chosen before a new game, as in the original.
  const rivalry = ref<Competition>('friendly')
  const mostRivals = ref(scenario.rivals)
  const difficulty = ref<Level>('branch')
  const complex = ref(true)
  // The year the next new game begins in.
  const begins = ref(scenario.year)
  const newGame = (engineRoom: Simulation) => {
    const s = engineRoom.fresh(undefined, Math.floor(Math.random() * 2 ** 32))
    s.complex = complex.value
    // The worked examples and browser checks use the maps as they were drawn.
    if (request.get('layout') !== 'standard') engineRoom.shuffleIndustries(s)
    s.competition = rivalry.value
    s.mostRivals = Math.min(mostRivals.value, engineRoom.scenario.rivals)
    engineRoom.setLevel(s, difficulty.value)
    return s
  }
  // The clock and the map use the railway itself. The rest of the screen reads it
  // through `state`, which is refreshed a few times a second and after each order.
  const railway = newGame(engineRoom)
  const link = live(railway)
  const { view: state, refresh } = link
  const sim = through(
    engineRoom,
    link,
    [
      'dispatch',
      'reroute',
      'send',
      'replaceEngine',
      'nameTrain',
      'retire',
      'pause',
      'layTrack',
      'placeStation',
      'buildTower',
      'buildShop',
      'buildAmenity',
      'buildEngineShop',
      'enlarge',
      'doubleTrack',
      'doubleAlong',
      'upgradeBridge',
      'removeTrack',
      'setSignal',
      'setDispatcher',
      'invest',
      'nameRailroad',
      'endCareer',
      'embezzle',
      'sellBond',
      'repayBond',
      'refinance',
      'repayRivalBond',
      'declareBankruptcy',
      'acceptOffer',
      'tradeStock',
      'tender',
      'takeCash',
      'orderTrack',
    ],
  )
  return {
    request,
    wholeMap,
    scenario,
    engineRoom,
    rivalry,
    mostRivals,
    difficulty,
    complex,
    begins,
    newGame,
    railway,
    state,
    refresh,
    sim,
  }
}
export type Railway = ReturnType<typeof useRailway>
