// Joins the parts of the simulation in ./sim and runs the clock. Each part may use
// only those created before it, so there are no circles.
import { carSize, shuttle } from '../rules/trains.ts'
import { date, months, periodMonths, noWork } from '../rules/books.ts'
import { circus, circusCrowd, oddNews, solemn } from '../rules/surprises.ts'
import { smallestFee } from '../rules/priority.ts'
import { pace } from '../rules/finance.ts'
import { count, supply } from '../rules/supply.ts'
import { amenities, amenityKinds } from '../rules/stations.ts'
import { reorder, type Cargo } from '../rules/market.ts'
import type { State } from './state.ts'
import type { Arrival } from '../rules/arrivals.ts'
import type { Closing } from '../rules/periodcard.ts'
import { createLand } from './land.ts'
import { createCoverage } from './coverage.ts'
import { createState } from './state.ts'
import { createPlaces } from './places.ts'
import { createRoutes } from './routes.ts'
import { createSignals } from './signals.ts'
import { createTrack } from './track.ts'
import { createStations } from './stations.ts'
import { createIndustries } from './industries.ts'
import { createSchedules } from './schedules.ts'
import { createPriority } from './priority.ts'
import { createTrains } from './trains.ts'
import { createRemoval } from './removal.ts'
import { createFinance } from './finance.ts'
import { createRivals } from './rivals.ts'
import { createAccidents } from './accidents.ts'
import { createSaves } from './saves.ts'
import { createHistory } from './history.ts'
import { engines } from '../engines/engines.ts'
import { valley, type Scenario } from '../maps/scenarios.ts'

export { engines, shuttle }
export { depot } from '../rules/stations.ts'
export { landShare } from './removal.ts'
export { player, version } from './state.ts'
export type { Edge, State } from './state.ts'
export type { News } from '../rules/press.ts'

// What the clock tells whoever is watching, as it happens. None of it is saved.
export type Hear = {
  arrived?: (arrival: Arrival) => void
  closed?: (closing: Closing) => void
}

export function createSimulation(scenario: Scenario) {
  const land = createLand(scenario)
  const coverage = createCoverage(scenario, land)
  const state = createState(scenario, { ...land, ...coverage })
  const places = createPlaces({ ...land, ...coverage })
  const routes = createRoutes(land)
  const signals = createSignals({ ...land, ...state, ...routes })
  const track = createTrack({ ...land, ...coverage, ...state, ...routes, ...signals })
  const stations = createStations({
    ...land,
    ...coverage,
    ...state,
    ...places,
    ...routes,
    ...signals,
    ...track,
  })
  const industries = createIndustries(scenario, {
    ...land,
    ...coverage,
    ...state,
    ...places,
    ...stations,
  })
  const schedules = createSchedules({ ...land, ...state, ...places, ...routes })
  const priority = createPriority(scenario, {
    ...land,
    ...state,
    ...places,
    ...schedules,
  })
  const trains = createTrains({
    ...land,
    ...state,
    ...places,
    ...routes,
    ...signals,
    ...schedules,
    ...priority,
  })
  const removal = createRemoval({
    ...land,
    ...state,
    ...routes,
    ...signals,
    ...track,
    ...schedules,
  })
  const finance = createFinance(scenario, {
    ...land,
    ...state,
    ...places,
    ...track,
    ...trains,
  })
  const rivals = createRivals(scenario, {
    ...land,
    ...coverage,
    ...state,
    ...places,
    ...routes,
    ...signals,
    ...track,
    ...stations,
    ...schedules,
    ...priority,
    ...trains,
    ...finance,
  })
  const accidents = createAccidents({
    ...land,
    ...state,
    ...places,
    ...routes,
    ...signals,
    ...track,
    ...trains,
  })
  const history = createHistory(land)
  const saves = createSaves(scenario, {
    ...land,
    ...history,
    ...state,
    ...routes,
    ...signals,
    ...schedules,
    ...finance,
  })
  const { areasOf, crowd, makes } = places
  const { closeMonth, moveClimate, holdings, meet, serveYear, joinSides } = finance
  const { seekPriority, fee, closePriority } = priority
  const { runRivals, windUp, concede } = rivals
  const { flood, breakDown, plunges, wreck, collision } = accidents
  const { develop } = industries
  const { report } = state
  const { advance, stand } = trains
  const { signalTrains, countWaits } = signals
  const { towns, terrain } = land

  const circusAt = (s: State, second: number) => {
    const { year, month } = date(s.calendar, second)
    return solemn(scenario.id, year)
      ? -1
      : circus(year, month, s.people, s.stations)
  }
  // A second of supply everywhere. Only the player's own stations count what goes
  // to waste.
  function supplyAll(s: State, second: number) {
    const areas = areasOf(s)
    const tent = circusAt(s, second)
    areas.forEach((area, i) => {
      const made = makes(s, i, area)
      if (i === tent && made.Passengers) made.Passengers *= circusCrowd
      const lost = supply(
        s.markets[i],
        s.passengers.waiting,
        i,
        made,
        second,
        pace(s.climate),
        (traffic) =>
          amenityKinds.some(
            (kind) =>
              s[kind][i] && amenities[kind].keeps?.includes(traffic as Cargo),
          ),
      )
      if (s.stations[i] < 0) return
      count(s.tally[i].lost[0], lost)
      for (const n of Object.values(lost)) {
        s.work[0].lost += n
        concede(s, i, n)
      }
    })
    if (second % 8 === 0) reorder(areas, s.markets)
  }

  function tick(s: State, seconds: number, hear?: Hear) {
    if (!Number.isFinite(seconds) || seconds <= 0 || s.ending) return
    const start = Math.floor(s.time)
    s.time = Math.round((s.time + seconds) * 1e9) / 1e9
    // Advance in economic seconds. Process all arrivals before new departures.
    for (let i = start + 1; i <= Math.floor(s.time); i++) {
      // The first second of a month closes the last one before anything else.
      if ((i - s.calendar.epoch) % s.calendar.secondsPerMonth === 0) {
        const earnings = closeMonth(s)
        // Before the new year's building, so that the old year's is its own.
        if (months(s.calendar, i) % 12 === 0)
          history.recordHistory(s, date(s.calendar, i).year - 1)
        seekPriority(s, i)
        runRivals(s, i)
        const month = months(s.calendar, i)
        if (month % 12 === 0) {
          moveClimate(s, i)
          s.tally = s.tally.map(({ taken, lost }, i) => ({
            taken: [{}, taken[0]],
            lost: [{}, lost[0]],
            crowd: crowd(s, i),
          }))
        }
        if (month % 12 === 0 && !s.ending) flood(s, i)
        if (month % 12 === 0 && !s.ending) develop(s, i)
        if (!s.ending) breakDown(s, i)
        if (month % periodMonths === 0) {
          // As the stockholders see it, before they set the new price.
          s.sheets.push(holdings(s))
          s.work = [noWork(), s.work[0]]
          if (!s.ending) {
            // They meet whether or not anyone is listening.
            const meeting = meet(s, i, month)
            windUp(s, i)
            hear?.closed?.({ ...meeting, trains: earnings })
          }
        }
        if (month % 12 === 0) serveYear(s)
        if (!s.ending && month >= 12 * s.years) {
          s.ending = 'retired'
          report(s, `Your ${s.years} years are up. You have retired.`, i, 'notes')
        }
        const now = date(s.calendar, i)
        const served = s.stations.flatMap((p, t) =>
          p >= 0 && towns[t] ? [towns[t].name] : [],
        )
        const odd = !s.ending && oddNews(scenario.id, now.year, now.month, served)
        if (odd) report(s, odd, i, 'world')
        const tent = s.ending ? -1 : circusAt(s, i)
        if (tent >= 0)
          report(
            s,
            `The circus is in ${towns[tent].name}, and everyone wants to go. An elephant asked for a window seat.`,
            i,
          )
        if (s.ending) {
          s.time = i
          return
        }
      }
      joinSides(s, i)
      if (s.priority && fee(s, i) < smallestFee) closePriority(s, 0)
      supplyAll(s, i)
      for (const t of s.trains.filter((t) => plunges(s, t)))
        wreck(s, [t], `Train ${t.id} is lost at the washed out bridge.`, i)
      for (let hit = collision(s); hit.length; hit = collision(s))
        wreck(
          s,
          hit,
          `Trains ${hit.map(({ id }) => id).join(' and ')} have collided and are lost.`,
          i,
        )
      for (const t of s.trains)
        if (t.moving && t.held === null) advance(s, t, i, hear?.arrived)
      for (const t of s.trains) if (!t.moving) stand(s, t, i)
      signalTrains(s, i)
      countWaits(s)
    }
  }

  function objective(s: State) {
    const served = towns.filter(({ rural }, i) => !rural && s.served[i]).length
    // A region has more towns than a railway can serve, and no last goal.
    const total = terrain ? 0 : scenario.towns.length
    const contract = scenario.contract
    const delivered = contract
      ? s.markets.reduce((n, m) => n + m.delivered[contract.cargo], 0)
      : 0
    return {
      served,
      total,
      delivered,
      won:
        !terrain &&
        served === total &&
        (!contract || delivered >= contract.loads),
    }
  }

  return {
    scenario,
    ...land,
    ...coverage,
    ...state,
    ...places,
    ...routes,
    ...signals,
    ...track,
    ...stations,
    ...industries,
    ...schedules,
    ...priority,
    ...trains,
    ...removal,
    ...finance,
    ...rivals,
    ...accidents,
    ...saves,
    ...history,
    tick,
    objective,
  }
}
export type Simulation = ReturnType<typeof createSimulation>
export const {
  cols,
  rows,
  size,
  x,
  y,
  cell,
  towns,
  river,
  water,
  isBridge,
  bridges,
  bridgesForSale,
  washed,
  upgradeQuote,
  upgradeBridge,
  hills,
  near,
  industry,
  options,
  fresh,
  valid,
  restore,
  survey,
  build,
  pathBetween,
  service,
  available,
  dispatch,
  tick,
  position,
  objective,
} = createSimulation(valley)
