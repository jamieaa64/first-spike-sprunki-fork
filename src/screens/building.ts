// Building on the map: the tool in hand, the line being drawn, and paying for
// track, stations and industries. App.vue provides it to the build panel.
import { computed, inject, ref, watch, type InjectionKey, type Ref } from 'vue'
import type { Simulation, State } from '../sim/sim'
import { industryType } from '../rules/growth.ts'
import type { BridgeKind } from '../rules/bridges'
import { stationSize } from '../rules/stations'
import type { Traffic } from '../rules/pay'
import { perYear } from '../rules/units'
import { pace } from '../rules/finance'
import { lay } from '../map/board'
import type { launch } from '../map/map'
import type { Tab } from './pages.ts'
import type { sounds } from './sound'

export function useBuilding({
  sim,
  state,
  tab,
  message,
  sound,
  towns,
  called,
  stationAt,
  connected,
  save,
  show,
  choose,
  square,
  map,
  propose,
  planTrain,
}: {
  sim: Simulation
  state: State
  tab: Ref<Tab>
  message: Ref<string>
  sound: ReturnType<typeof sounds>
  towns: Readonly<Ref<ReturnType<Simulation['places']>>>
  called: (text: string) => string
  stationAt: (p: number) => number
  connected: (a: number, b: number) => boolean
  save: () => void
  show: (next: Tab) => void
  // A click on a square of the map.
  choose: (p: number) => void
  square: Ref<number>
  map: () => ReturnType<typeof launch> | undefined
  propose: (a: number, b: number, cargo?: Traffic) => void
  planTrain: () => void
}) {
  const { stakes, near, coverage } = sim
  const points = ref<number[]>([]),
    // The square chosen for signals.
    spot = ref(-1)
  function enlarge(town: number) {
    const { name } = larger(town)
    if (!sim.enlarge(state, town)) return
    message.value = `${towns.value[town].name} now has a ${name.toLowerCase()}.`
    save()
  }
  const larger = (town: number) => stationSize(state.reach[town] + 1)
  const surveying = computed(() => tab.value === 'build')
  // What is being built.
  const tools = { track: 'Build track', double: 'Second track', station: 'Station', industry: 'Industry' }
  // Removing track is the other half of Build track, chosen on its card.
  type Building = keyof typeof tools | 'remove'
  const tool = ref<Building>('track')
  const laying = computed(() => surveying.value && tool.value === 'track')
  const siting = computed(() => surveying.value && tool.value === 'station')
  const doubling = computed(() => surveying.value && tool.value === 'double')
  const removing = computed(() => surveying.value && tool.value === 'remove')
  // Whether a whole section of track goes, or only what is on the square.
  const whole = ref(false)
  // The track that could go from the chosen square, and the choice marked.
  const stretches = computed(() =>
    removing.value && spot.value >= 0 ? sim.stretches(state, spot.value, whole.value) : [],
  )
  const branch = ref(0)
  watch([spot, tool, whole], () => (branch.value = 0))
  // Paying for an industry: the place the player chose, and what could go there.
  const founding = computed(() => surveying.value && tool.value === 'industry')
  const plot = ref(-1)
  const ventures = computed(() =>
    founding.value
      ? sim
          .kinds(state)
          .filter(({ price }) => price)
          .map((kind) => ({ ...kind, quote: sim.investQuote(state, plot.value, kind.id) }))
      : [],
  )
  function found(kind: string) {
    const { p } = sim.investQuote(state, plot.value, kind)
    if (!sim.invest(state, plot.value, kind)) return
    sound.effect('hammer')
    plot.value = -1
    const site = industryType(kind)
    const reached = state.stations.findIndex((at, i) => at >= 0 && sim.inReach(state, i, p))
    message.value =
      reached >= 0
        ? `${called(site.name)} built. ${towns.value[reached].name} station reaches it.`
        : `${called(site.name)} built. It needs a station close by.`
    save()
  }
  // The pieces along a line of squares that could have a second track.
  const second = computed(() =>
    sim.doubleQuote(state, doubling.value ? points.value : []),
  )
  const drawing = computed(() => laying.value || doubling.value)
  watch(tool, (now, before) => {
    if (now === 'double' || before === 'double') points.value = []
  })
  const onTrack = (p: number) =>
    state.track.some(([a, b]) => a === p || b === p)
  // A second track follows the first, one square at a time.
  function follow(p: number) {
    const line = points.value
    const at = line.indexOf(p)
    if (at >= 0) return line.slice(0, at + 1)
    const end = line.at(-1)
    return state.track.some(
      ([a, b]) => (a === end && b === p) || (b === end && a === p),
    )
      ? [...line, p]
      : null
  }
  function layDouble() {
    if (!sim.doubleAlong(state, points.value)) return
    sound.effect('hammer')
    points.value = []
    message.value = 'Second track laid. Trains wait for each other where it ends.'
    save()
  }
  const stationReach = ref(1)
  const stationSpot = ref(-1)
  const bridge = ref<BridgeKind>('trestle')
  const tunnel = ref(false)
  const [surface, bored] = [false, true].map((under) =>
    computed(() =>
      sim.trackQuote(state, points.value, bridge.value, under),
    ),
  )
  const quote = computed(() => (tunnel.value ? bored.value : surface.value))
  // Each line starts over the hills.
  watch(
    () => points.value.length,
    (n) => {
      if (!n) tunnel.value = false
    },
  )
  const stationPlan = computed(() =>
    sim.stationQuote(state, stationSpot.value, stationReach.value),
  )
  // The station already at the chosen square, which can only be upgraded.
  const upgrading = computed(() => state.stations.indexOf(stationSpot.value))
  const outlineReach = computed(() => {
    const i = upgrading.value
    if (stationSpot.value < 0 || i < 0) return stationReach.value
    return state.reach[i] + (larger(i) ? 1 : 0)
  })
  // The town squares that a size takes in here, such as "2 village and 6 city
  // squares".
  function squaresIn(p: number, reach: number) {
    const { village, city } = sim.squaresWithin(state, p, reach)
    const kinds = [village && `${village} village`, city && `${city} city`].filter(Boolean)
    return kinds.length
      ? kinds.join(' and ') + (village + city === 1 ? ' square' : ' squares')
      : 'no town squares'
  }
  // What a station here would have to pick up, in carloads for each year.
  const prospect = computed(() =>
    Object.entries(
      sim.madeAt(
        stationArea.value,
        sim.squaresWithin(state, stationSpot.value, stationReach.value),
      ),
    ).map(([kind, n]) => [kind, perYear(n * pace(state.climate))]),
  )
  const stationArea = computed(() =>
    coverage(
      stationSpot.value,
      stationReach.value,
      state.sites,
      state.people,
      state.complex,
      sim.freeAt(state, stationSpot.value, stationReach.value),
    ),
  )
  // The rival whose town this station would contest.
  const provoked = computed(() => {
    const { serves, error } = stationPlan.value
    if (error) return undefined
    return serves.map((town) => sim.rivalAt(state, town)).find(Boolean)
  })
  function undo() {
    points.value.pop()
    message.value = ''
  }
  function clearSurvey() {
    points.value = []
    message.value = ''
  }
  // Two stations that the last work joined, to offer a train for.
  const joinedBy = ref<[a: number, b: number] | null>(null)
  // The building tools stand in one row with the others.
  function build(id: Building) {
    if (tab.value !== 'build') show('build')
    tool.value = id
    joinedBy.value = null
    message.value = ''
  }
  // A city picked in the list on a region, until the button beside it acts.
  const nextCity = ref<number | ''>('')
  function startAt(i: number) {
    const [p] = stakes(state, [towns.value[i].p])
    choose(p)
    square.value = p
    map()?.look(p, true)
    // The arrow keys lay track next.
    const box = document.getElementById('map')
    box?.focus({ preventScroll: true })
  }
  function surveyFrom(i: number) {
    build('track')
    startAt(i)
  }
  // A square chosen with one of the building tools, or else the start or the
  // next square of a line.
  function chooseToBuild(p: number) {
    const i = stationAt(p)
    if (removing.value) {
      spot.value = onTrack(p) ? p : -1
      if (spot.value < 0) message.value = 'Choose a piece of your own track.'
      return
    }
    if (siting.value) {
      // Anywhere in a station's area chooses that station.
      stationSpot.value = i >= 0 && state.stations[i] >= 0 ? state.stations[i] : p
      return
    }
    if (founding.value) {
      plot.value = p
      return
    }
    if (points.value.length) {
      if (!extend(p))
        message.value = doubling.value
          ? 'Follow your track one square at a time from the end of the line.'
          : 'Lay track one square at a time from the end of the line.'
      return
    }
    if (doubling.value && !onTrack(p)) message.value = 'Start on your own track.'
    else if (sim.water(p)) message.value = 'Start on land.'
    else points.value = [p]
  }
  function extend(p: number, drag = false) {
    const next = doubling.value
      ? follow(p)
      : lay(sim, points.value, p, drag)
    if (!next) return false
    if (next.length !== points.value.length || next.at(-1) !== points.value.at(-1))
      points.value = next
    message.value = ''
    return true
  }
  function construct() {
    const path = points.value
    if (!sim.layTrack(state, path, bridge.value, tunnel.value)) return
    sound.effect('hammer')
    points.value = []
    const [a, b] = [stationAt(path[0]), stationAt(path.at(-1)!)]
    const spot = nextSpot(path)
    if (spot >= 0) {
      tool.value = 'station'
      stationSpot.value = spot
      message.value = 'Track built. Now place a station on it.'
    } else if (a >= 0 && b >= 0 && a !== b && connected(a, b)) offerService(a, b)
    else message.value = 'Track built.'
    save()
  }
  // The best square on a line for a station it still lacks, last place first.
  function nextSpot(path: number[]) {
    const open = path.filter((p) => {
      const i = near(p)
      return (
        i >= 0 &&
        state.stations[i] < 0 &&
        !towns.value[i].hidden &&
        !sim.water(p) &&
        sim.straightAt(state.track, p)
      )
    })
    const last = open.at(-1)
    if (last === undefined) return -1
    const [center] = stakes(state, [towns.value[near(last)].p])
    return open.includes(center) ? center : last
  }
  function placeStation() {
    const { town } = stationPlan.value
    const before = state.stations.findIndex((p) => p >= 0)
    if (!sim.placeStation(state, stationSpot.value, stationReach.value)) return
    sound.effect('hammer')
    stationSpot.value = -1
    const other = towns.value.findIndex((_, i) => i !== town && connected(town, i))
    if (other >= 0) offerService(other, town, towns.value[town].name + ' has a station.')
    else {
      // A first line usually ends at a second place.
      if (before < 0) stationSpot.value = nextSpot(state.track.flatMap(([a, b]) => [a, b]))
      message.value = towns.value[town].name + ' has a station.'
    }
    save()
  }
  // The first line goes straight on to its first train. Later ones only offer it,
  // so that building is not broken off by a page.
  function offerService(a: number, b: number, done = 'Track built.') {
    if (!state.trains.length) return startService(a, b)
    joinedBy.value = [a, b]
    message.value = done
  }
  function startService(a: number, b: number) {
    const first = sim.opening(state)
    // Suggest the train the hint describes when this is its line.
    if (first && [a, b].includes(first.from) && [a, b].includes(first.to))
      propose(first.from, first.to, first.cargo)
    else propose(a, b)
    planTrain()
  }
  return {
    points,
    spot,
    surveying,
    tools,
    tool,
    laying,
    siting,
    doubling,
    removing,
    founding,
    drawing,
    whole,
    stretches,
    branch,
    plot,
    ventures,
    found,
    second,
    layDouble,
    stationReach,
    stationSpot,
    stationPlan,
    stationArea,
    upgrading,
    outlineReach,
    larger,
    squaresIn,
    prospect,
    provoked,
    enlarge,
    placeStation,
    bridge,
    tunnel,
    surface,
    bored,
    quote,
    undo,
    clearSurvey,
    joinedBy,
    startService,
    nextCity,
    build,
    startAt,
    surveyFrom,
    chooseToBuild,
    extend,
    construct,
  }
}
export const buildingKey: InjectionKey<ReturnType<typeof useBuilding>> = Symbol('building')
export const useBuild = () => inject(buildingKey)!
