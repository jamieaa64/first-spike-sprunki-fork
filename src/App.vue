<script setup lang="ts">
import { industryType, siteRadius } from './growth.ts'
import type { BridgeKind } from './bridges'
import {
  watch,
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  provide,
  reactive,
  ref,
  shallowRef,
} from 'vue'
import { createSimulation, shuttle, type Simulation } from './sim'
import { live, through } from './live'
import TrainList from './TrainList.vue'
import TrainStrip from './TrainStrip.vue'
import { services } from './roster'
import StationList from './StationList.vue'
import { nameLimit } from './sim/state.ts'
import {
  carSize,
  copyStops,
  type TrainType,
  maxStops,
  titleOf,
  type Stop,
  type Train,
} from './trains'
import type { Competition } from './rivals'
import EngineGuide from './EngineGuide.vue'
import History from './History.vue'
import Handbook from './Handbook.vue'
import { tabHelp } from './handbook.ts'
import Intro from './Intro.vue'
import { sounds } from './sound'
import { fileName, largest, readFile } from './files'
import { solemn } from './surprises'
import Locomotive from './Locomotive.vue'
import { isSteam, profile } from './locomotives'
import RouteEditor from './RouteEditor.vue'
import ShipList from './ShipList.vue'
import CareerScore from './CareerScore.vue'
import { career, type Level } from './career.ts'
import { catalog, engineModel, type Stock } from './engines'
import { averageMph, miles, perYear, speeds } from './units'
import {
  stationSize,
  stationSizes,
} from './stations'
import { payClass, type Traffic } from './pay'
import {
  date,
  embezzled,
} from './books'
import {
  climates,
  lot,
  normalClimate,
  pace,
} from './finance'
import { scenarios, startingIn } from './scenarios'
import { launch, viewSize, type MapTarget } from './map'
import { board, lay, squareInfo } from './board'
import { moments } from './moments'
import Arrivals from './Arrivals.vue'
import {
  cargoText,
  noticeSpeed,
  noticeSpeeds,
  type Arrival,
  type NoticeSpeed,
} from './arrivals'
import PeriodCard from './PeriodCard.vue'
import { periodNews, type Closing, type PeriodNews } from './periodcard'
import RailwayMoment from './RailwayMoment.vue'
import Newspaper from './Newspaper.vue'
import Lesson from './Lesson.vue'
import { lessonOf } from './lesson.ts'
import Notices from './Notices.vue'
import { useFit } from './fit.ts'
import {
  clockSpeed,
  isPage,
  pageOf,
  pages,
  trail,
  type Page,
  type Tab,
  type Tool,
} from './pages.ts'
import { uiKey } from './ui.ts'
import PageShell from './screens/Page.vue'
import BooksPage from './screens/BooksPage.vue'
import RivalsPage from './screens/RivalsPage.vue'
import SharesPage from './screens/SharesPage.vue'
import SignalsCard from './screens/SignalsCard.vue'
import StationDetail from './screens/StationDetail.vue'
import Stepper from './screens/Stepper.vue'
import TownCard from './screens/TownCard.vue'
import TrainCard from './screens/TrainCard.vue'
import TrainDetail from './screens/TrainDetail.vue'
import WhoMakes from './screens/WhoMakes.vue'
import ResourceLegend from './ResourceLegend.vue'
import Trade from './Trade.vue'
import Chain from './Chain.vue'
import { copies, keepCopy, type Copy } from './copies'
import { collected, linked } from './carry'
import { desks, frontPage, type Desk, type Story } from './press'
import {
  type Cargo,
  cargoNames,
  goods,
} from './market'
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
const competitionNames: Record<Competition, string> = {
  off: 'No rivals',
  friendly: 'Friendly rivals',
  cutthroat: 'Cutthroat rivals',
}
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
const key = scenario.id + ':save'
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
const {
  stakes,
  networks,
  service,
  dispatch,
  near,
  coverage,
  options,
  replaceEngine,
} = sim
// Paused at first, so there is time to look at the map.
const speed = ref(0),
  saved = ref(true),
  blocked = ref(false)
let unreadable = false
try {
  const raw = localStorage.getItem(key)
  unreadable = raw !== null
  if (raw) Object.assign(railway, engineRoom.restore(raw))
} catch {
  blocked.value = true
  saved.value = false
}
// Two tabs with the same map would save over each other, so the one opened last
// has it. The other stops, and leaves the save alone.
const elsewhere = ref(false)
const tabs = 'BroadcastChannel' in window ? new BroadcastChannel('first-spike') : null
const claim = (id: string) => tabs?.postMessage(id)
if (tabs)
  tabs.onmessage = ({ data }) => {
    if (data !== scenario.id || elsewhere.value) return
    elsewhere.value = blocked.value = true
    speed.value = 0
  }
claim(scenario.id)
const playHere = () => location.reload()
// A page brought back by the Back button is as old as when it was left.
function revive(event: PageTransitionEvent) {
  if (event.persisted) location.reload()
}
// Asks the browser not to clear the save when it runs out of room. Asked at a
// click and only with a railway to lose, since some browsers ask the player.
async function hold() {
  if (!state.track.length) return
  window.removeEventListener('click', hold)
  try {
    if (!(await navigator.storage.persisted())) await navigator.storage.persist()
  } catch {
    // The save stays as safe as it was.
  }
}
rivalry.value = state.competition
mostRivals.value = state.mostRivals ?? scenario.rivals
complex.value = state.complex
difficulty.value = state.level
const { money } = sim
const year = computed(() => sim.year(state))
const shop = computed(() => catalog(year.value, sim.stock))
const monthName = ({ year, month }: { year: number; month: number }) =>
  new Date(2000, month).toLocaleString('en-US', { month: 'long' }) + ' ' + year
const today = computed(() => {
  return monthName(date(state.calendar, state.time))
})
const dated = (second: number) => monthName(date(state.calendar, second))
const periodEnd = computed(() => monthName(sim.periodEnd(state)))
const perShare = (price: number) => (scenario.currency ?? '$') + price.toFixed(2)
// Runs a deal with a bank, the public or another railroad.
function deal(done: boolean, text: string) {
  message.value = done ? text : 'That deal is no longer possible.'
  save()
}
const quoteStock = (id: string, buying: boolean) =>
  sim.stockQuote(state, id, buying)
function tradeShares(id: string, name: string, buying: boolean) {
  const { price } = quoteStock(id, buying)
  deal(
    sim.tradeStock(state, id, buying),
    (buying ? 'Bought ' : 'Sold ') +
      lot +
      ' shares of ' +
      name +
      ' at ' +
      perShare(price) +
      '.',
  )
}
// Such as "Boom: track costs 33% more, and there is 33% more cargo."
const economy = computed(() => {
  const change = Math.round(Math.abs(pace(state.climate) - 1) * 100)
  const more = state.climate > normalClimate ? 'more' : 'less'
  return state.climate === normalClimate
    ? climates[state.climate] + '.'
    : `${climates[state.climate]}: track costs ${change}% ${more}, and there is ${change}% ${more} cargo.`
})
// Towns, farms, camps and mines, then stations in open country.
const towns = computed(() => sim.places(state))
// A region has too many cities to list with every other one.
const region = !!scenario.terrain
const settled = computed(() =>
  sim.towns
    .map(({ name, rural }, i) => ({ name, rural, i }))
    .filter(({ rural, i }) => !rural && sim.settled(state, i)),
)
const byName = computed(() =>
  [...settled.value].sort((a, b) => a.name.localeCompare(b.name)),
)
// The station whose area takes in a square, or the place beside it.
function stationAt(p: number) {
  const i = state.stations.findIndex((_, i) => sim.inReach(state, i, p))
  return i >= 0 ? i : near(p)
}
function enlarge(town: number) {
  const { name } = larger(town)
  if (!sim.enlarge(state, town)) return
  message.value = `${towns.value[town].name} now has a ${name.toLowerCase()}.`
  save()
}
const larger = (town: number) => stationSize(state.reach[town] + 1)
const points = ref<number[]>([]),
  tab = ref<
    | 'inspect'
    | 'build'
    | 'trains'
    | 'markets'
    | 'books'
    | 'shares'
    | 'signals'
    | 'rivals'
  >(state.trains.length ? 'inspect' : 'build'),
  // The square chosen for signals.
  spot = ref(-1),
  message = ref('')
// The route on the Trains tab: a new train's, or the one being changed.
const planType = ref<TrainType>('local')
const plan = ref<Stop[]>([]),
  editing = ref<number | null>(null),
  // The other trains that will change with it.
  others = ref<number[]>([]),
  engine = ref<string>(catalog(sim.year(state), sim.stock)[0].id)
const selectedId = ref<number | undefined>(state.trains[0]?.id)
const selected = computed(() =>
  state.trains.find((t) => t.id === selectedId.value),
)
const market = ref<number | null>(null)
// The kinds of industry on the map, and what they make. Towns would also buy
// goods that nobody makes yet, so those stay out of sight.
const present = computed(() => {
  const ids = new Set(state.sites.map(({ kind }) => kind))
  return [...ids].map(industryType)
})
const routeTrouble = ({ stops, type }: Train) =>
  sim.planError(state, stops, type) ||
  sim.idleCars(state, stops, type).flat().join(' ')
const traded = computed(() =>
  cargoNames.filter(
    (c) => c !== 'Mail' && present.value.some(({ output }) => output === c),
  ),
)
// Who buys a cargo, as places to look for and not as a list of cities.
const names = (list: { name: string }[], word = 'or') => {
  const all = [...new Set(list.map(({ name }) => name.toLowerCase()))]
  const last = all.pop()
  return all.length ? `${all.join(', ')} ${word} ${last}` : (last ?? '')
}
const a = (text: string) => (/^[aeiou]/.test(text) ? 'an ' : 'a ') + text
function lookFor(c: Cargo) {
  const works = present.value.filter(
    ({ input, takes }) => input === c || takes?.includes(c),
  )
  const anywhere = scenario.wants.includes(c)
  const said = [
    works.length && `Look for ${a(names(works))}.`,
    anywhere &&
      `${region ? 'Larger towns buy' : 'Every town buys'} it${works.length ? ' too' : ''}.`,
    !anywhere && !state.complex && 'Larger towns buy it.',
  ].filter(Boolean)
  return said.join(' ') || 'Nobody here buys it yet.'
}
const madeBy = (c: Cargo) =>
  present.value.filter(({ output }) => output === c)
const madeFrom = (c: Cargo) => {
  const inputs = madeBy(c).flatMap(({ input }) => input ?? [])
  return inputs.length ? ', out of ' + names(inputs.map((name) => ({ name }))) : ''
}
const orderly = (c: Cargo) => c === 'Mail' || traded.value.includes(c)
const cargo = ref<Cargo | null>(null)
const siteTile = ref<number | null>(null)
const selectedSite = computed(() => {
  const site = state.sites.find((site) => site.p === siteTile.value)
  return site && industryType(site.kind)
})
// Where to begin, from the industries on this map.
const hint = computed(() => {
  const first = sim.opening(state)
  if (!first) return ''
  const { from, to, cargo, product, next } = first
  const start = `Start with ${cargo.toLowerCase()} from ${towns.value[from].name} to ${towns.value[to].name}.`
  if (!next) return start
  const on = `${start} Take ${product.toLowerCase()} on to ${towns.value[next.town].name}`
  return next.makes ? `${on} to make ${next.makes.toLowerCase()}.` : `${on}, which buys it.`
})
const inspecting = computed(() => tab.value === 'inspect')
// The opening plays once a visit. After that, Menu opens straight to its menu.
const seen = 'first-spike:seen'
const intro = ref<'opening' | 'menu' | null>(null)
try {
  if (!sessionStorage.getItem(seen)) intro.value = 'opening'
} catch {
  intro.value = 'opening'
}
// The page of the menu to open on, if not the first.
const menuPage = ref<'new' | 'carry'>()
// Sent here by the picture on the player's other device.
if (linked(location.hash)) {
  intro.value = 'menu'
  menuPage.value = 'carry'
}
const sound = sounds()
const quiet = ref(sound.settings.quiet)
function mute() {
  quiet.value = !quiet.value
  sound.wake()
  sound.hush(quiet.value)
  if (intro.value && !quiet.value) sound.start()
}
function muteKey(event: KeyboardEvent) {
  if (event.key.toLowerCase() !== 'm' || event.repeat) return
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if ((event.target as Element).closest?.('input, select, textarea')) return
  mute()
}
function openMenu(page?: 'new' | 'carry') {
  menuPage.value = page
  sound.wake()
  save()
  listCopies()
  speed.value = 0
  intro.value = 'menu'
}
function closeMenu() {
  intro.value = null
  try {
    sessionStorage.setItem(seen, '1')
  } catch {
    // Without storage it plays again next time.
  }
}
// Earlier copies, for the menu. A browser may have no room for them.
const earlier = ref<Copy[]>([])
async function listCopies() {
  earlier.value = await copies().catch(() => [])
}
listCopies()
// Copies the railway saved on a map, if there is one worth it. Returns whether
// the player may go on and replace it.
async function setAside(id: string) {
  // One that cannot be read is kept apart, by `reset`.
  if (id === scenario.id && unreadable && blocked.value) return true
  const s = storedOn(id)
  if (!s) return true
  try {
    await keepCopy({ ...described(s), map: id, why: 'replaced', data: JSON.stringify(s) })
    return true
  } catch {
    return confirm('This browser cannot keep a copy of your present railway. Replace it anyway?')
  }
}
const described = (s: typeof railway) => ({
  name: s.name,
  when: monthName(date(s.calendar, s.time)),
})
// One copy as each year begins.
let copied = sim.year(state)
function copyYear() {
  const now = sim.year(state)
  if (now === copied) return
  copied = now
  if (now > scenario.year && state.track.length)
    keepCopy({
      ...described(railway),
      map: scenario.id,
      why: 'year',
      data: JSON.stringify(railway),
    }).catch(() => {
      // The next year tries again. The railway itself is saved as usual.
    })
}
async function restoreCopy(key: number) {
  const copy = earlier.value.find((c) => c.key === key)
  if (copy)
    await replaceWith(
      copy.data,
      (title) => `Go back to ${copy.when} in ${title}? Your present railway there is kept as a copy.`,
      'This copy was made by another version of the game and cannot be opened.',
    )
}
// The railway saved on a map, unless there is none or nothing has been done.
function storedOn(id: string): typeof railway | null {
  try {
    const s = JSON.parse(localStorage.getItem(id + ':save')!)
    return s && (s.time || s.track.length) ? s : null
  } catch {
    return null
  }
}
// The railways under way, this map's first.
function underWay() {
  return scenarios
    .flatMap(({ id, title }) => {
      const s = storedOn(id)
      return s ? [{ id, title, year: date(s.calendar, s.time).year }] : []
    })
    .sort((a, b) => +(b.id === scenario.id) - +(a.id === scenario.id))
}
function openRailway(id: string) {
  closeMenu()
  if (id === scenario.id) return
  save()
  visit(id)
}
function visit(id: string, start?: number) {
  const url = new URL(location.href)
  url.searchParams.set('scenario', id)
  if (start) url.searchParams.set('start', String(start))
  else url.searchParams.delete('start')
  location.assign(url)
}
// Keeps a copy of this railway as a file.
function saveFile() {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(railway)], { type: 'application/json' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = fileName(railway)
  link.click()
  noteFile(scenario.id, described(railway).when)
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
// How far the railway had come when it was last saved to a file, for the menu.
const filedKey = (id: string) => id + ':filed'
const filed = ref('')
// When the railway was sent to another device, so that the player does not go on
// with the older of the two by mistake.
const carriedKey = (id: string) => id + ':carried'
const carried = ref('')
function readNote() {
  try {
    filed.value = localStorage.getItem(filedKey(scenario.id)) ?? ''
    carried.value = localStorage.getItem(carriedKey(scenario.id)) ?? ''
  } catch {
    filed.value = carried.value = ''
  }
}
readNote()
// Another railway on the map has no file yet, and has not been sent anywhere.
function noteFile(id: string, when = '') {
  try {
    if (when) localStorage.setItem(filedKey(id), when)
    else {
      localStorage.removeItem(filedKey(id))
      localStorage.removeItem(carriedKey(id))
      // Nor does a lesson go on with another railway.
      localStorage.removeItem(id + ':lesson')
    }
  } catch {
    // The menu then says that there is no file.
  }
  readNote()
}
function noteCarried(when: string) {
  carried.value = when
  try {
    if (when) localStorage.setItem(carriedKey(scenario.id), when)
    else localStorage.removeItem(carriedKey(scenario.id))
  } catch {
    // The reminder lasts as long as the page.
  }
}
const aboutRailway = (title: string, s: typeof railway) =>
  [title, described(s).when, s.trains.length === 1 ? '1 train' : `${s.trains.length} trains`].join(', ')
// Nothing to send without track, nor from a page that no longer saves.
const sending = computed(() =>
  state.track.length && !blocked.value
    ? {
        about: aboutRailway(scenario.title, railway),
        data: () => JSON.stringify(railway),
      }
    : null,
)
function describe(text: string) {
  const { title, data } = readFile(text)
  return aboutRailway(title, JSON.parse(data))
}
const receive = (text: string, code: string) =>
  replaceWith(
    text,
    (title) =>
      `Replace your railway in ${title} with the one from the other device? Your present one is kept as a copy.`,
    'This railway was made by another version of the game and cannot be opened.',
    () => collected(code),
  )
const picker = ref<HTMLInputElement>()
async function loadFile() {
  const input = picker.value!
  const file = input.files?.[0]
  if (!file) return
  const text = file.size > largest ? '' : await file.text().catch(() => '')
  // So that the same file can be picked again.
  input.value = ''
  await replaceWith(
    text,
    (title) => `Replace your railway in ${title} with the one in the file?`,
    'This file is not a railway that this game can open. Nothing has changed.',
    (id, s) => noteFile(id, described(s).when),
  )
}
// Opens a railway from elsewhere in place of the one on its map.
async function replaceWith(
  text: string,
  question: (title: string) => string,
  refusal: string,
  // Once it is safely stored.
  opened?: (id: string, s: typeof railway) => void,
) {
  let found: ReturnType<typeof readFile>
  try {
    found = readFile(text)
  } catch {
    alert(refusal)
    return
  }
  const { id, title, data } = found
  save()
  const damaged = id === scenario.id && unreadable && blocked.value
  if (
    (damaged || underWay().some((s) => s.id === id)) &&
    !confirm(question(title))
  )
    return
  if (!(await setAside(id))) return
  claim(id)
  try {
    localStorage.setItem(id + ':save', data)
    noteFile(id)
  } catch {
    alert('This browser has no room to keep the railway. Nothing has changed.')
    return
  }
  // Nothing may save the old railway over it on the way out.
  blocked.value = true
  opened?.(id, JSON.parse(data))
  closeMenu()
  visit(id)
}
// A lesson starts from a railway of its own, in place of the one on its map.
const lessonSquares = ref<number[]>([])
const learn = (lesson: string) =>
  replaceWith(
    JSON.stringify(lessonOf(lesson)!.prepare()),
    (title) =>
      `Start the lesson in place of your railway in ${title}? Your present one is kept as a copy.`,
    'The lesson could not be started.',
    (map) =>
      localStorage.setItem(
        map + ':lesson',
        JSON.stringify({ id: lesson, step: 0, read: [] }),
      ),
  )
// A new game from the menu, on this map or another.
async function begin(
  id: string,
  first: number,
  level: Level,
  rivals: Competition,
  most: number,
  needs: boolean,
) {
  complex.value = needs
  difficulty.value = level
  rivalry.value = rivals
  mostRivals.value = most
  if (id === scenario.id) {
    begins.value = first
    // An untouched railway needs no question.
    if (await reset(!state.time && !state.track.length)) closeMenu()
    return
  }
  const other = scenarios.find((s) => s.id === id)!
  let raw: string | null = null
  try {
    raw = localStorage.getItem(id + ':save')
  } catch {
    // Without storage there is nothing to replace.
  }
  if (
    raw &&
    underWay().some((s) => s.id === id) &&
    !confirm(`Start over and replace your railway in ${other.title}?`)
  )
    return
  save()
  if (!(await setAside(id))) return
  claim(id)
  noteFile(id)
  try {
    localStorage.setItem(
      id + ':save',
      JSON.stringify(newGame(createSimulation(startingIn(other, first)))),
    )
  } catch {
    message.value = 'This browser has no room to save another railway.'
    closeMenu()
    return
  }
  closeMenu()
  visit(id, first)
}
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
// Straight to the newest one that the player has not looked at.
function seeLocomotives() {
  const newest = novelties.value.at(-1)
  if (newest) seeNovelty(newest.id)
  else guide.value = { initial: engine.value }
}
const guide = ref<{
  initial: string
  stops?: Stop[]
  type?: TrainType
  train?: Train
} | null>(null)
// The history replay, which stops the clock as the guide does.
const replaying = ref(false)
// The Handbook's open chapter, or '' for its contents. It stops the clock too.
const booklet = ref<string | null>(null)
// The menu shows the locomotives of every region, each at its first map's prices.
const regionNames: Record<Stock, string> = {
  america: 'America',
  britain: 'Britain',
  europe: 'Europe',
  japan: 'Japan',
  africa: 'South Africa',
  australia: 'Australia',
  southamerica: 'South America',
  india: 'India',
}
const regions = Object.entries(regionNames).map(([id, title]) => ({ id, title }))
const shownRegion = ref<string | null>(null)
const showroom = computed(() => {
  const map = scenarios.find((s) => (s.stock ?? 'america') === shownRegion.value)
  if (!map) return null
  const sim = createSimulation(map)
  return { sim, state: sim.fresh(), initial: sim.stock[0].id }
})
function closeShowroom() {
  shownRegion.value = null
  nextTick(() => document.querySelector<HTMLElement>('.intro .engines')?.focus())
}
function compareEngines(train?: Train) {
  guide.value = train
    ? { initial: train.engine, train, stops: train.stops, type: train.type }
    : { initial: engine.value, stops: plan.value, type: planType.value }
}
function useEngine(id: string) {
  engine.value = id
  message.value = ''
  guide.value = null
  nextTick(() => document.getElementById('engine')?.focus())
}
const surveying = computed(() => tab.value === 'build')
// What is being built.
const tools = { track: 'Build track', double: 'Second track', station: 'Station', industry: 'Industry' }
const tool = ref<keyof typeof tools>('track')
const laying = computed(() => surveying.value && tool.value === 'track')
const siting = computed(() => surveying.value && tool.value === 'station')
const doubling = computed(() => surveying.value && tool.value === 'double')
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
      ? `${site.name} built. ${towns.value[reached].name} station reaches it.`
      : `${site.name} built. It needs a station close by.`
  save()
}
// Whether a click on the map chooses a piece of track already built.
const choosing = computed(() => tab.value === 'signals')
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
// Lists worked out from them stay as they are until something here changes.
const industry = computed<ReturnType<typeof sim.areasOf>>((before) => {
  const now = sim.areasOf(state)
  return before?.length === now.length && now.every((a, i) => a === before[i])
    ? before
    : now
})
// Highlight only routes that can actually carry the selected freight.
const freightPaths = computed(() => {
  const c = inspecting.value && cargo.value
  if (!c) return []
  const paths: number[][] = []
  industry.value.forEach((area, a) => {
    if (!area.outputs.includes(c)) return
    industry.value.forEach((buyer, b) => {
      if (a !== b && buyer.buys.includes(c) && connected(a, b)) {
        const path = sim.pathBetween(state, a, b)
        if (path.length) paths.push(path)
      }
    })
  })
  return paths
})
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
  ),
)
const network = computed(() => networks(state))
const connected = (a: number, b: number) =>
  network.value[a] >= 0 && network.value[a] === network.value[b]
const edited = computed(() => state.trains.find((t) => t.id === editing.value))
const changing = computed(() => {
  const ids = new Set([editing.value, ...others.value])
  return state.trains.filter((t) => ids.has(t.id))
})
const offer = computed(() => {
  const train = edited.value
  if (!train) return service(state, plan.value, engine.value, planType.value)
  if (changing.value.length > 1) {
    // Those that cannot change now keep their route.
    const errors = changing.value.map((t) =>
      sim.rerouteError(state, t, plan.value, planType.value),
    )
    return { price: 0, error: errors.every(Boolean) ? errors[0] : '' }
  }
  return {
    price: 0,
    error: sim.rerouteError(state, train, plan.value, planType.value),
  }
})
function propose(a: number, b: number, cargo?: Traffic) {
  editing.value = null
  others.value = []
  engine.value = shop.value[0].id
  const goods = (from: number, to: number) =>
    options(
      from,
      to,
      state.stations,
      state.reach,
      state.sites,
      state.people,
      state.complex,
    )[0]
  // A farm or mine only sends goods, so the train loads there first.
  const back = !cargo && !goods(a, b) && goods(b, a)
  const load = back || cargo || goods(a, b) || 'Mail'
  const [from, to] = back ? [b, a] : [a, b]
  const { riders, buys } = industry.value[from]
  const returns =
    industry.value[to].town &&
    (load === 'Passengers' ? riders : load === 'Mail' && buys.includes('Mail'))
  plan.value = shuttle(from, to, load, 1, returns)
  // New trains are Locals, as in the original, but freight goes to its buyer.
  planType.value =
    load === 'Passengers' || load === 'Mail' ? 'local' : 'limited'
}
function proposeFirst() {
  const n = state.stations.length
  for (let a = 0; a < n; a++)
    for (let b = a + 1; b < n; b++) if (connected(a, b)) return propose(a, b)
  editing.value = null
  others.value = []
  plan.value = []
}
const stops = computed(() =>
  towns.value.map((t, i) => ({ ...t, i })).filter((t) => state.stations[t.i] >= 0),
)
const grid = ref(true)
// Whether the map draws what waits at each station. Remembered, but off at
// first, since the map should be easy to read.
const loadsKey = 'first-spike:loads'
const loads = ref(false)
try {
  loads.value = localStorage.getItem(loadsKey) === 'on'
} catch {
  // Without storage it is off each time.
}
function showLoads() {
  loads.value = !loads.value
  try {
    localStorage.setItem(loadsKey, loads.value ? 'on' : 'off')
  } catch {
    // It still changes for this visit.
  }
}
// The notice of a paid train, and how long it stays.
const arrivalsKey = 'first-spike:arrivals'
const arrivals = ref<NoticeSpeed>('fast')
try {
  arrivals.value = noticeSpeed(localStorage.getItem(arrivalsKey))
} catch {
  // Without storage it starts fast each time.
}
watch(arrivals, (now) => {
  try {
    localStorage.setItem(arrivalsKey, now)
  } catch {
    // It still changes for this visit.
  }
})
const notices = ref<InstanceType<typeof Arrivals>>()
// The card for the fiscal period that closed last, until it is closed.
const periodCard = ref<PeriodNews | null>(null)
const hear = {
  arrived({ train, station, delivered, paid }: Arrival) {
    const t = railway.trains.find(({ id }) => id === train)!
    const where = engineRoom.nameOf(railway, station)
    notices.value?.add({
      train,
      paid,
      text: `${titleOf(t)} at ${where} · ${cargoText(delivered)} · ${money(paid)}`,
    })
  },
  closed(closing: Closing) {
    periodCard.value = periodNews(railway, closing, engineRoom.age)
  },
}
// Whether the map marks what every place makes and buys. Kept like Loads.
const resourcesKey = 'first-spike:resources'
const resources = ref(false)
try {
  resources.value = localStorage.getItem(resourcesKey) === 'on'
} catch {
  // Without storage it is off each time.
}
function showResources() {
  resources.value = !resources.value
  try {
    localStorage.setItem(resourcesKey, resources.value ? 'on' : 'off')
  } catch {
    // It still changes for this visit.
  }
}
let reel = moments(engineRoom, railway)
// Moves with every step of the clock, for what has to run smoothly.
const clockTime = ref(railway.time)
const frame = shallowRef<ReturnType<typeof reel.advance>>(null)
function skipMoment() {
  reel.skip()
  frame.value = null
}
// The ground takes long to draw, so it stays until a town or industry changes.
const ground = computed(() =>
  [
    state.sites.map(({ p, kind }) => p + kind),
    state.people,
    sim.towns.map((_, i) => +sim.settled(state, i)),
  ].join('|'),
)
const tiles = computed(() => (void ground.value, board(engineRoom, railway)))
const square = ref(-1)
const description = computed(() =>
  square.value < 0 ? '' : squareInfo(sim, state, tiles.value, square.value),
)
// The original's keys: a direction moves the cursor, and Shift lays track.
const directions: Record<string, [col: number, row: number]> = {
  arrowleft: [-1, 0],
  arrowright: [1, 0],
  arrowup: [0, -1],
  arrowdown: [0, 1],
  q: [-1, -1],
  e: [1, -1],
  z: [-1, 1],
  c: [1, 1],
}
function moveSquare(event: KeyboardEvent) {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if (event.key === 'Enter' && square.value >= 0) {
    event.preventDefault()
    mapClick({ p: square.value })
    return
  }
  if (['+', '=', '-', '0'].includes(event.key)) {
    event.preventDefault()
    if (event.key === '0') map?.showAll()
    else if (event.key === '-') map?.zoomOut()
    else map?.zoomIn()
    return
  }
  const step = directions[event.key.toLowerCase()]
  if (!step) return
  event.preventDefault()
  const extending = event.shiftKey && drawing.value
  if (extending && !points.value.length) choose(Math.max(0, square.value))
  if (extending && !points.value.length) return
  const p = extending ? points.value.at(-1)! : Math.max(0, square.value)
  const col = sim.x(p) + step[0],
    row = sim.y(p) + step[1]
  if (col < 0 || col >= sim.cols || row < 0 || row >= sim.rows) return
  square.value = sim.cell(col, row)
  map?.look(square.value)
  if (extending) extend(square.value)
}
const goal = computed(() => sim.objective(state))
// Choosing in a list only picks a map or city. A button beside it acts, since
// typing a letter in a list already changes the choice.
const nextMap = ref(scenario.id)
const nextCity = ref<number | ''>('')
function switchMap() {
  const url = new URL(location.href)
  url.searchParams.set('scenario', nextMap.value)
  url.searchParams.delete('start')
  save()
  if (
    !saved.value &&
    !confirm('This railway could not be saved. Leave anyway?')
  ) {
    nextMap.value = scenario.id
    return
  }
  location.assign(url)
}
const carName = (cargo: Traffic) =>
  cargo === 'Passengers' ? 'Coach' : goods[cargo].car
// Such as "2 Mail car, 1 Coach".
function consist(t: Train) {
  const counts = new Map<Traffic, number>()
  for (const { cargo } of t.cars)
    counts.set(cargo, (counts.get(cargo) ?? 0) + 1)
  return (
    [...counts].map(([cargo, n]) => n + ' × ' + carName(cargo)).join(', ') ||
    'Engine only'
  )
}
function aboard(t: Train) {
  const counts = new Map<Traffic, number>()
  for (const { cargo, load } of t.cars)
    if (load) counts.set(cargo, (counts.get(cargo) ?? 0) + load.amount)
  return (
    [...counts]
      .map(([c, n]) => n + ' ' + (c === 'Passengers' ? 'riders' : c))
      .join(', ') || 'Empty'
  )
}
// The same for the card, such as "1 coach · Passengers".
function carrying(t: Train) {
  const cars = consist(t).replaceAll(' × ', ' ').toLowerCase()
  const loads = new Set(t.cars.flatMap(({ cargo, load }) => (load ? [cargo] : [])))
  return t.cars.length ? `${cars} · ${[...loads].join(', ') || 'Empty'}` : cars
}
// Where it is, for the card. What holds it up is told in full.
const whereabouts = (t: Train) =>
  t.moving && t.held === null && !t.broken && !t.aside
    ? `Running to ${bound(t)}.`
    : status(t)
function status(t: Train) {
  if (t.held !== null) {
    const town = towns.value[state.stations.indexOf(t.last)]?.name
    const where = town ? 'at ' + town : 'at a signal tower'
    return aboard(t) + ' · ' + (t.paused ? 'Paused ' : 'Held ') + where
  }
  if (t.moving) {
    const next = towns.value[state.stations.indexOf(t.path.at(-1)!)].name
    if (t.broken) return `${aboard(t)} · Broken down on the way to ${next}`
    if (t.aside) return `${aboard(t)} · Pulled over for another train, bound for ${next}`
    const speed = averageMph(sim.pathLength(t.path), t.duration)
    return `${aboard(t)} · ${speed} mph, bound for ${next}`
  }
  if (t.paused) return aboard(t) + ' · Paused'
  if (t.sent >= 0) return aboard(t) + ' · Leaving for ' + sim.nameOf(state, t.sent)
  if (t.at < 0) return 'Changing route'
  const { calls, i } = sim.itinerary(state, t)
  const { town, via } = calls[i]
  const short = t.cars.find(
    ({ cargo, load }) => (load?.amount ?? 0) < carSize(cargo),
  )
  if (t.changing)
    return towns.value[town].name + (via ? ' · Calling' : ' · At the platform')
  if (!short) return 'Leaving ' + towns.value[town].name
  const { cargo } = short
  const to = short.load?.to ?? sim.destination(state, calls, i, cargo)
  if (to < 0)
    return towns.value[town].name + ' · ' + aboard(t) + ' · No buyer for ' + cargo
  const reason =
    cargo === 'Passengers' || !state.markets[town].stock[cargo]
      ? cargo
      : !state.markets[to].orders[cargo]
        ? cargo + ' orders from ' + towns.value[to].name
        : 'warehouse space at ' + towns.value[to].name
  return towns.value[town].name + ' · ' + aboard(t) + ' · Waiting for ' + reason
}
function trade(a: number, b: number, cargo: Traffic) {
  propose(a, b, cargo)
  planTrain()
}
async function ship(a: number, b: number, cargo: Traffic) {
  const chosen = engine.value
  trade(a, b, cargo)
  engine.value = chosen
  await nextTick()
  document.getElementById('dispatch')?.scrollIntoView({ block: 'start' })
}
function edit(t: Train, all: number[] = []) {
  editing.value = t.id
  others.value = all.filter((id) => id !== t.id)
  plan.value = copyStops(t.stops)
  planType.value = t.type
  planTrain()
}
function undo() {
  points.value.pop()
  message.value = ''
}
function clearSurvey() {
  points.value = []
  message.value = ''
}
function save() {
  // The player has just changed something, or time has passed.
  refresh()
  if (blocked.value) return
  try {
    localStorage.setItem(key, JSON.stringify(railway))
    saved.value = true
  } catch {
    saved.value = false
  }
}
// The tool or page to go to. A page leaves what is beside the map as it is.
function show(next: Tab) {
  picking.value = false
  if (isPage(next)) joinedBy.value = null
  else {
    market.value = null
    siteTile.value = null
    stack.value = []
  }
  shut.value = false
  ordered.value = null
  if (next === 'trains') {
    planning.value = deep.value = false
    if (!selected.value) selectedId.value = state.trains[0]?.id
  }
  tab.value = next
  message.value = ''
}
// On a phone: whether the panel is folded away, whether the Trains page shows
// what was chosen in its list, and whether Stations says who makes what.
const shut = ref(false)
const deep = ref(false)
const makers = ref(false)
// The page that is open, if any. It lies over the map and holds the clock.
const picking = ref(false)
const page = computed(() => pageOf(tab.value, picking.value))
// The tool that was in use before a page opened, to return to.
const lastTool = ref<Tool>(tab.value === 'build' ? 'build' : 'inspect')
watch(tab, (now) => {
  if (!isPage(now)) lastTool.value = now
})
function closePage() {
  picking.value = false
  if (isPage(tab.value)) tab.value = lastTool.value
}
const toggle = (id: Page) => (page.value === id ? closePage() : show(id))
const back = trail(history, show, closePage)
watch(
  () => (isPage(tab.value) ? tab.value : null),
  (now) => back.moved(now),
)
const popped = (event: PopStateEvent) => back.popped(event.state)
// A page takes the keyboard, and gives it back to what it had when it closes.
let before: Element | null = null
watch(
  page,
  (now, then) => {
    if (now && !then) before = document.activeElement
    else if (!now && then) {
      const to = before
      nextTick(() => {
        if (document.activeElement !== document.body) return
        if (to instanceof HTMLElement && to.isConnected) to.focus({ preventScroll: true })
      })
    }
  },
  { flush: 'sync' },
)
// Whether the Trains page plans a train in place of showing one.
const planning = ref(false)
const drafting = computed(
  () => planning.value || !!edited.value || !state.trains.length,
)
function planTrain() {
  show('trains')
  planning.value = deep.value = true
  reveal()
}
function stopPlanning() {
  if (edited.value) proposeFirst()
  else deep.value = false
  planning.value = false
  reveal()
}
function pickStops() {
  picking.value = true
  reveal()
}
function donePicking() {
  picking.value = false
  reveal()
}
// Two stations that the last work joined, to offer a train for.
const joinedBy = ref<[a: number, b: number] | null>(null)
// The building tools stand in one row with the others.
function build(id: keyof typeof tools) {
  if (tab.value !== 'build') show('build')
  tool.value = id
  joinedBy.value = null
  message.value = ''
}
function useSignals(on: boolean) {
  sim.setDispatcher(state, on)
  message.value = on
    ? 'Signals are on. One train at a time on each stretch of single track.'
    : 'Signals are off. Trains pull over for each other instead.'
  save()
}
const compass = [
  'east',
  'southeast',
  'south',
  'southwest',
  'west',
  'northwest',
  'north',
  'northeast',
]
function wayTo(p: number, q: number) {
  const turn = Math.atan2(sim.y(q) - sim.y(p), sim.x(q) - sim.x(p))
  return compass[(Math.round((turn / Math.PI) * 4) + 8) % 8]
}
const trackMiles = (lines: readonly (readonly [number, number, ...unknown[]])[]) =>
  miles(
    lines.reduce((sum, [a, b]) => sum + sim.distance(a, b), 0),
    scenario.milesPerSquare,
  )
const jam = computed(() => {
  const [worst, ...others] = state.ending ? [] : sim.jams(state)
  if (!worst) return null
  const town = towns.value[state.stations.indexOf(worst.p)]
  return {
    others: others.length,
    ...worst,
    place: town
      ? 'at ' + town.name
      : 'at the tower near ' + sim.nearest(state, worst.p),
    way: wayTo(worst.p, worst.q),
  }
})
function showSignal(p: number) {
  map?.look(p)
  show('signals')
  spot.value = p
  reveal()
}
// Goes on from the top of what has just come up, beside the map or on a page.
function reveal() {
  nextTick(() => {
    document
      .querySelectorAll('.card, .detail')
      .forEach((element) => (element.scrollTop = 0))
    focusPanel()
  })
}
function focusPanel() {
  const heading = document.querySelector<HTMLElement>(
    page.value ? '.detail h2, .page h2' : '.card h2',
  )
  if (heading) heading.tabIndex = -1
  heading?.focus({ preventScroll: true })
}
// Many buttons vanish or go gray once they have done their work, which would
// leave the keyboard nowhere.
async function keepFocus(event: MouseEvent) {
  const button = (event.target as Element).closest('button')
  if (!button) return
  await nextTick()
  if (button.isConnected && !button.disabled) return
  const now = document.activeElement
  if (!now || now === document.body || now === button) focusPanel()
}
function planAnother() {
  proposeFirst()
  planTrain()
  // What to ship comes first.
  deep.value = false
}
// Shows a train on the map, with its card.
function inspectTrain(id: number) {
  show('inspect')
  selectedId.value = id
  const train = selected.value
  if (train) {
    const { from } = sim.position(state, train)
    map?.look(from)
  }
  reveal()
}
// Opens a train's page, or shows it there.
function openTrain(id: number) {
  show('trains')
  market.value = null
  siteTile.value = null
  stack.value = []
  selectedId.value = id
  deep.value = true
  reveal()
}
// The train before or after the one shown, by number and around the end.
function stepTrain(step: number) {
  const { trains } = state
  if (!trains.length) return
  const at = trains.findIndex(({ id }) => id === selectedId.value)
  const shown = at >= 0 && (page.value === 'trains' || (inspecting.value && market.value === null))
  const next = shown ? (at + step + trains.length) % trains.length : Math.max(at, 0)
  if (page.value === 'trains') selectedId.value = trains[next].id
  else pickTrain(trains[next].id)
}
// Chooses a train and leaves the keyboard where it is.
function pickTrain(id: number) {
  show('inspect')
  selectedId.value = id
  map?.look(sim.position(state, selected.value!).from)
}
const groups = computed(() => services(sim, state))
// Where a train is going now, or calls next.
const heading = (t: Train) =>
  t.moving
    ? state.stations.indexOf(t.path.at(-1)!)
    : t.sent >= 0
      ? t.sent
      : t.stops[t.at >= 0 ? (t.at + 1) % t.stops.length : 0].town
const bound = (t: Train) => sim.nameOf(state, heading(t))
// The train to be sent to the next station chosen on the map.
const ordered = ref<number | null>(null)
const sendee = computed(() => state.trains.find(({ id }) => id === ordered.value))
function pickTarget(id: number) {
  inspectTrain(id)
  ordered.value = id
}
function sendTrain(id: number, town: number) {
  const train = state.trains.find((t) => t.id === id)
  const refused = train ? sim.sendError(state, train, town) : 'That train is gone.'
  if (refused || !sim.send(state, id, town)) {
    message.value = refused
    return
  }
  ordered.value = null
  message.value = `Train ${id} goes to ${sim.nameOf(state, town)} now, and then back to its route.`
  save()
}
// The station before or after the open one, by name and around the end.
const stopList = computed(() =>
  [...stops.value].sort((a, b) => a.name.localeCompare(b.name)),
)
const openStop = computed(() =>
  tab.value === 'markets' || inspecting.value
    ? stopList.value.findIndex(({ i }) => i === market.value)
    : -1,
)
function stepStation(step: number) {
  const n = stopList.value.length
  const { i } = stopList.value[(openStop.value + step + n) % n]
  if (page.value) {
    market.value = i
    return
  }
  show('inspect')
  market.value = i
  map?.look(state.stations[i])
}
// Escape closes a page, and [ and ] show the train or station before and after.
function screenKey(event: KeyboardEvent) {
  if (event.defaultPrevented || event.repeat) return
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if (intro.value || document.querySelector('dialog[open]')) return
  const field = (event.target as Element).closest?.<HTMLElement>('input, select, textarea')
  if (field) {
    // Escape leaves a field first, and the page only when pressed again.
    if (event.key === 'Escape') field.blur()
    return
  }
  if (event.key === 'Escape') {
    if (menu.value) return closeOptions()
    if (ordered.value !== null) return pickTrain(ordered.value)
    if (picking.value) return donePicking()
    if (page.value) closePage()
    return
  }
  const step = { '[': -1, ']': 1 }[event.key]
  if (step) {
    // A route being changed would be lost.
    if (tab.value === 'trains' && drafting.value) return
    if (openStop.value >= 0) stepStation(step)
    else if (!page.value || page.value === 'trains') stepTrain(step)
    return
  }
}
// What can still be read when the game is over.
const afterEnding = (id: Tab) => ['trains', 'markets', 'books'].includes(id)
// The small menu at the end of the bar.
const menu = ref(false)
const menuBox = ref<HTMLElement>()
function closeOptions() {
  menu.value = false
  menuBox.value?.querySelector('button')?.focus({ preventScroll: true })
}
function outside(event: Event) {
  if (menu.value && !menuBox.value?.contains(event.target as Node)) menu.value = false
}
// Shows a town or station on the map, with its card.
function inspectTown(i: number) {
  show('inspect')
  market.value = i
  map?.look(state.stations[i] >= 0 ? state.stations[i] : towns.value[i].p)
  reveal()
}
// Opens the page of a station or town, or the page with all of them.
function openStation(i: number | null) {
  show('markets')
  market.value = i
  reveal()
}
// Towns the player has no station in, which the list of stations leaves out.
const unbuilt = computed(() =>
  towns.value
    .map(({ name, hidden }, i) => ({ name, hidden, i }))
    .filter(({ hidden, i }) => !hidden && state.stations[i] < 0)
    .sort((a, b) => a.name.localeCompare(b.name)),
)
function inspectCargo(c: Cargo | null) {
  siteTile.value = null
  cargo.value = c
  if (c) {
    show('inspect')
    selectedId.value = undefined
    reveal()
  }
}
function startAt(i: number) {
  const [p] = stakes(state, [towns.value[i].p])
  choose(p)
  square.value = p
  map?.look(p, true)
  // The arrow keys lay track next.
  const box = document.getElementById('map')
  box?.focus({ preventScroll: true })
}
function surveyFrom(i: number) {
  build('track')
  startAt(i)
}
// The trains that shared the spot where the map was clicked.
const stack = ref<number[]>([])
function openStacked(id: number, trains: number[]) {
  inspectTrain(id)
  stack.value = [...trains].sort((a, b) => a - b)
}
// Whether a click on a train opens it. Stations, signals and work under way on
// a line or a route come first.
const opensTrains = (p: number) =>
  inspecting.value ||
  (!state.stations.includes(p) &&
    ((tab.value === 'signals' && !sim.signalled(state).includes(p)) ||
      (laying.value && !points.value.length)))
function mapClick({ p, train, trains = [], town, cargo: product }: MapTarget) {
  if (state.ending) return
  if (ordered.value !== null) {
    const i = town ?? stationAt(p)
    if (i >= 0 && state.stations[i] >= 0) sendTrain(ordered.value, i)
    else message.value = 'Select one of your stations.'
    return
  }
  if (train !== undefined && opensTrains(p)) return openStacked(train, trains)
  if (!inspecting.value) return choose(p)
  if (town !== undefined) {
    if (product) cargo.value = product
    return inspectTown(town)
  }
  if (product) {
    inspectCargo(product)
    siteTile.value = p
  } else if (sim.blocksAt(state, p).length) {
    showSignal(p)
  } else if (stationAt(p) >= 0) inspectTown(stationAt(p))
}
function choose(p: number) {
  const i = stationAt(p)
  message.value = ''
  if (choosing.value) {
    spot.value = p
    return
  }
  if (tab.value === 'trains') {
    if (i < 0 || state.stations[i] < 0) {
      message.value = 'Select an operating station.'
      return
    }
    if (plan.value.at(-1)?.town === i) return
    if (plan.value.length === maxStops)
      message.value = 'A route has ' + maxStops + ' stops at most.'
    else plan.value = [...plan.value, { town: i, cars: [], wait: 'none' }]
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
    return i >= 0 && state.stations[i] < 0 && !towns.value[i].hidden && !sim.water(p)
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
function changeAll() {
  const all = changing.value.map(({ id }) => id)
  const failed = all.filter((id) => !sim.reroute(state, id, plan.value, planType.value))
  proposeFirst()
  planning.value = false
  message.value =
    all.length -
    failed.length +
    ' trains take their new route from the next station.' +
    (failed.length
      ? ' These could not change: № ' + failed.slice(0, 10).join(', ') + (failed.length > 10 ? ' and others.' : '.')
      : '')
  save()
}
function editTrains(ids: number[]) {
  const first = state.trains.find((t) => t.id === ids[0])
  if (first) edit(first, ids)
}
// Plans one more train for the same service.
function another(t: Train) {
  proposeFirst()
  plan.value = copyStops(t.stops)
  planType.value = t.type
  if (shop.value.some(({ id }) => id === t.engine)) engine.value = t.engine
  planTrain()
}
function replaceAll(ids: number[], model: string) {
  const done = ids.filter((id) => replaceEngine(state, id, model)).length
  message.value =
    done + (done === 1 ? ' train now has a ' : ' trains now have a ') + engineModel(model)!.name + '.'
  save()
}
function buy() {
  const train = edited.value
  if (train) {
    if (changing.value.length > 1) return changeAll()
    if (!sim.reroute(state, train.id, plan.value, planType.value)) return
    proposeFirst()
    openTrain(train.id)
    message.value =
      'Train ' + train.id + ' takes its new route from the next station.'
  } else {
    if (!dispatch(state, plan.value, engine.value, planType.value)) return
    inspectTrain(state.trains.at(-1)!.id)
    cargo.value = null
  }
  save()
}
const unnamed = 'New railroad'
// The name being typed, or null.
const renaming = ref<string | null>(null)
const nameField = ref<HTMLInputElement>()
function startRenaming() {
  renaming.value = state.name
  nextTick(() => nameField.value?.select())
}
function rename(keep: boolean) {
  // Leaving the field after Enter or Escape comes here again.
  if (renaming.value === null) return
  if (keep) sim.nameRailroad(state, renaming.value)
  renaming.value = null
  if (keep) save()
}
const result = computed(() => sim.retirement(state))
const takings = computed(() => embezzled(state.books))
// A key the game never mentions.
function secretKey(event: KeyboardEvent) {
  if (!event.shiftKey || event.code !== 'Digit4' || event.repeat) return
  if (event.ctrlKey || event.metaKey || event.altKey || guide.value || replaying.value || booklet.value !== null) return
  if (intro.value) return
  if ((event.target as Element).closest?.('input, select, textarea')) return
  if (!sim.embezzle(state)) return
  sound.effect('cash')
  message.value = 'Nobody saw that.'
  save()
}
function leave() {
  if (!confirm('Retire for good? The game ends and cannot be resumed.')) return
  closePage()
  sim.endCareer(state)
  save()
}
// Returns whether a new game began.
async function reset(sure = false) {
  if (sure || confirm('Start over and replace your current railway?')) {
    save()
    if (!(await setAside(scenario.id))) return false
    claim(scenario.id)
    noteFile(scenario.id)
    let backup = ''
    if (unreadable)
      try {
        const raw = localStorage.getItem(key)
        if (raw) {
          backup = key + ':backup-' + Date.now()
          localStorage.setItem(backup, raw)
        }
      } catch {
        // Without storage there is nothing to overwrite. With it, a failed
        // copy must leave the original save alone.
        if (unreadable) {
          message.value =
            'Could not back up the unreadable save, so nothing was replaced.'
          return false
        }
      }
    if (begins.value !== scenario.year) {
      // Cities, industries and prices all differ, so the page starts over.
      const later = newGame(createSimulation(startingIn(wholeMap, begins.value)))
      // Nothing may save the old railway over it on the way out.
      blocked.value = true
      try {
        localStorage.setItem(key, JSON.stringify(later))
      } catch {
        // Without storage the address alone carries the year.
      }
      request.set('scenario', wholeMap.id)
      request.set('start', String(begins.value))
      location.search = request.toString()
      return true
    }
    Object.assign(state, newGame(engineRoom))
    notices.value?.clear()
    periodCard.value = null
    copied = sim.year(state)
    square.value = -1
    reel = moments(engineRoom, railway)
    frame.value = null
    joinedBy.value = null
    spot.value = -1
    selectedId.value = undefined
    cargo.value = null
    bridge.value = 'trestle'
    points.value = []
    stationSpot.value = -1
    plot.value = -1
    tool.value = 'track'
    speed.value = 0
    show('build')
    engine.value = shop.value[0].id
    meet()
    proposeFirst()
    blocked.value = unreadable = elsewhere.value = false
    if (backup)
      message.value = 'The unreadable save was kept as ' + backup + '.'
    save()
    return true
  }
  return false
}
// Locomotives that came on sale and that the player has not looked at yet. A
// reload brings back those of this year and the last.
const met = ref<string[]>([])
const meet = (all = false) =>
  (met.value = shop.value
    .filter((e) => all || e.year < year.value - 1 || e.year <= scenario.year)
    .map(({ id }) => id))
meet()
const novelties = computed(() =>
  shop.value.filter(({ id }) => !met.value.includes(id)),
)
function seeNovelty(id: string) {
  guide.value = { initial: id }
  meet(true)
}
// The latest train that has earned a name and has none yet.
const famous = computed(() => state.trains.filter((t) => t.nameable).at(-1))
function christen(id: number, name: string) {
  sim.nameTrain(state, id, name)
  save()
}
// A train retired on its page leaves the next one there.
function retired(id: number) {
  if (editing.value === id) proposeFirst()
  selectedId.value = (state.trains.find((t) => t.id > id) ?? state.trains.at(-1))?.id
}
// A priority shipment asks for a class of cargo. These cars can carry it.
const priorityCars = computed(() =>
  (['Passengers', ...cargoNames.filter(orderly)] as Traffic[])
    .filter((cargo) => payClass(cargo) === state.priority?.kind)
    .map(carName)
    .join(' or '),
)
watch(
  () => state.priority,
  (now, before) => {
    if (now)
      message.value =
        'Priority shipment from ' +
        towns.value[now.from].name +
        ' to ' +
        towns.value[now.to].name +
        '.'
    else if (before && state.time)
      message.value = state.lastFee
        ? 'Priority shipment delivered for ' + money(state.lastFee) + '.'
        : 'The priority shipment was withdrawn.'
  },
)
// The newspaper on the map. Several items of news can come between two looks.
const papersKey = 'first-spike:papers'
const wanted = reactive<Record<string, boolean>>(
  Object.fromEntries(Object.keys(desks).map((desk) => [desk, true])),
)
try {
  Object.assign(wanted, JSON.parse(localStorage.getItem(papersKey) ?? '{}'))
} catch {
  // Every kind of news, then.
}
watch(wanted, () => {
  try {
    localStorage.setItem(papersKey, JSON.stringify(wanted))
  } catch {
    // The choice lasts as long as the page.
  }
})
// How long a paper lies on the map, in milliseconds.
const reading = 7000
const paper = shallowRef<{ second: number; stories: Story[] }>()
let read = state.news?.second ?? -1
let folded = 0
function printPaper() {
  const fresh = [state.news, ...state.papers].filter(
    (item) => item && item.second > read,
  )
  read = state.news!.second
  const stories = frontPage(
    fresh.flatMap((item) => item!.stories ?? []),
    (desk: Desk) => wanted[desk],
  )
  if (!stories.length || state.ending) return
  clearTimeout(folded)
  paper.value = { second: read, stories }
  folded = window.setTimeout(foldPaper, reading)
}
function foldPaper() {
  clearTimeout(folded)
  paper.value = undefined
}
onUnmounted(foldPaper)
// The latest news, for screen readers.
const heard = ref('')
// Named after the first town with a station.
const paperTown = computed(
  () =>
    towns.value[state.stations.findIndex((p) => p >= 0)]?.name ?? 'Railroad',
)
watch(
  () => state.news,
  (now) => {
    if (!now) {
      read = -1
      foldPaper()
      return
    }
    printPaper()
    heard.value = now.text
    // Wars get no jingle. Losses also go in the message line, which is in sight
    // wherever the page is scrolled. Other news has the paper and the news line.
    if (/flood has washed out|are lost|is lost/.test(now.text)) {
      message.value = now.text
      sound.effect('rumble')
    } else if (!solemn(scenario.id, year.value)) sound.effect('bell', 4)
    // A lost town takes its trains and stops with it.
    if (editing.value !== null && !edited.value) proposeFirst()
    else if (plan.value.some(({ town }) => state.stations[town] < 0))
      proposeFirst()
  },
)
// A period has closed since the Books were last open.
const unread = ref(false)
watch(
  () => state.sheets.length,
  (now, before) => (unread.value = now > before && tab.value !== 'books'),
)
watch(tab, (now) => {
  if (now === 'books') unread.value = false
})
// The rival whose town this station would contest.
const provoked = computed(() => {
  const { serves, error } = stationPlan.value
  if (error) return undefined
  return serves.map((town) => sim.rivalAt(state, town)).find(Boolean)
})
// Drop withdrawn models from the dispatch form.
watch(shop, (now) => {
  if (!now.some((m) => m.id === engine.value)) engine.value = now[0].id
})
proposeFirst()
const display = viewSize(sim)
let map: ReturnType<typeof launch> | undefined, timer: number, clock: number
const { over, fit, watchRoom } = useFit(
  display,
  (width, height) => map?.resize(width, height),
  // A railway opens near its own line, and a new one on the whole map.
  (wide) => {
    if (!wide) map?.fill()
    else if (state.track.length) map?.fill(0.33)
  },
)
const noticed = computed(() =>
  [
    carried.value && !state.ending && 'carried',
    state.news && 'news',
    periodCard.value && !state.ending && 'period',
    novelties.value.length && !state.ending && 'novelty',
    famous.value && !state.ending && 'famous',
    state.priority && 'priority',
    jam.value && 'jam',
  ].filter((item): item is string => !!item),
)
// The train whose card or page is open.
const shownTrain = computed(() =>
  page.value === 'trains'
    ? drafting.value
      ? undefined
      : selected.value?.id
    : inspecting.value && market.value === null
      ? selected.value?.id
      : undefined,
)
// How many trains and stations there are, on their buttons.
const counts = computed<Partial<Record<Page, number>>>(() => ({
  trains: state.trains.length,
  markets: stops.value.length,
}))
const pageName = computed(() => pages.find(({ id }) => id === page.value)?.name ?? '')
const helpName = computed(
  () =>
    ({ inspect: 'the map', build: 'building', signals: 'Signals' })[tab.value as Tool] ??
    'Trains',
)
// While track is drawn a scene plays in the column, clear of the map.
const docked = computed(
  () =>
    surveying.value &&
    (frame.value?.scene.kind !== 'debut' || points.value.length > 1),
)
const goalText = computed(() => {
  const { served, total, delivered, won } = goal.value
  const { contract, frontier } = scenario
  return [
    region ? `${served} cities served.` : `${served} of ${total} towns served.`,
    contract &&
      `${delivered} of ${contract.loads} ${contract.cargo.toLowerCase()} loads delivered.`,
    region
      ? 'Build the best railway you can before you retire.'
      : won
        ? 'Railway complete! All objectives met.'
        : served < total
          ? 'Carry passengers or deliver cargo for every town.'
          : 'Finish the freight contract to win.',
    frontier && 'Trips east and west pay double, and trips north and south pay half.',
    frontier &&
      (state.joined
        ? 'Your line joins the two sides.'
        : `Join a city east of the Mississippi to one on the Pacific for ${money(frontier.bonus)}.`),
  ]
    .filter(Boolean)
    .join(' ')
})
provide(uiKey, {
  sim,
  state,
  money,
  perShare,
  trackMiles,
  wayTo,
  names,
  a,
  status,
  whereabouts,
  consist,
  carrying,
  bound,
  routeTrouble,
  lookFor,
  madeBy,
  madeFrom,
  orderly,
  towns,
  settled,
  areas: industry,
  heading,
  sendTrain,
  pickTarget,
  groups,
  shop,
  traded,
  economy,
  periodEnd,
  jam,
  connected,
  save,
  say: (text) => (message.value = text),
  deal,
  viewTrain: inspectTrain,
  openTrain,
  viewTown: inspectTown,
  openStation,
  viewCargo: inspectCargo,
  viewSignal: showSignal,
  buildFrom: surveyFrom,
  planTrade: trade,
  planLike: another,
  compareEngines,
})
onMounted(() => {
  map = launch(
    engineRoom,
    railway,
    () => ({
      marks: lessonSquares.value,
      grid: grid.value,
      loads: loads.value,
      resources: resources.value,
      tiles: tiles.value,
      square: square.value,
      points: drawing.value
        ? points.value
        : choosing.value && spot.value >= 0
          ? [spot.value]
          : [],
      tunnels: laying.value ? quote.value.tunnels : [],
      steep: laying.value ? quote.value.steep : [],
      edges: laying.value
        ? quote.value.edges
        : doubling.value
          ? second.value.lines.map(([a, b]): [number, number] => [a, b])
          : [],
      building: laying.value || siting.value,
      laying: laying.value,
      doubling: doubling.value,
      siting: siting.value,
      site: siting.value ? stationSpot.value : founding.value ? plot.value : -1,
      reach: founding.value ? siteRadius : outlineReach.value,
      inspecting: inspecting.value,
      selected: shownTrain.value,
      cargo: inspecting.value ? cargo.value : null,
      jam: surveying.value ? [] : (jam.value?.block.edges ?? []),
      freightPaths: freightPaths.value,
    }),
    mapClick,
    (p) => (square.value = p),
    (p) => {
      if (drawing.value) extend(p, true)
    },
    (t, a, b) => reel.crossing(t, a, b),
    fit(),
  )
  // Wrapping controls move the canvas without resizing it, and the next tap
  // must still find its square, even on a paused railway.
  watchRoom()
  let last = performance.now(),
    drawn = 0
  clock = window.setInterval(() => {
    const now = performance.now(),
      dt = Math.min(1, (now - last) / 1000)
    last = now
    if (elsewhere.value || guide.value || replaying.value || booklet.value !== null || intro.value || document.hidden) return
    const rate = clockSpeed(speed.value, !!page.value)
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
    if (!page.value && (speed.value || frame.value)) {
      const scene = frame.value?.scene
      frame.value = state.ending ? null : reel.advance(dt)
      const next = frame.value?.scene
      if (next && next !== scene && next.kind === 'debut')
        sound.effect(whistle(next.engine), 9, 'whistle')
    }
  }, 40)
  timer = window.setInterval(() => {
    save()
    copyYear()
  }, 2000)
  window.addEventListener('pagehide', save)
  window.addEventListener('pageshow', revive)
  window.addEventListener('click', hold)
  window.addEventListener('keydown', secretKey)
  // Browsers allow sound only after a key or click.
  window.addEventListener('pointerdown', sound.wake)
  window.addEventListener('keydown', sound.wake)
  window.addEventListener('keydown', muteKey)
  window.addEventListener('keydown', screenKey)
  window.addEventListener('popstate', popped)
  window.addEventListener('pointerdown', outside)
})
onUnmounted(() => {
  map?.game.destroy(true)
  clearInterval(timer)
  clearInterval(clock)
  window.removeEventListener('pagehide', save)
  window.removeEventListener('pageshow', revive)
  window.removeEventListener('click', hold)
  tabs?.close()
  window.removeEventListener('keydown', secretKey)
  window.removeEventListener('pointerdown', sound.wake)
  window.removeEventListener('keydown', sound.wake)
  window.removeEventListener('keydown', muteKey)
  window.removeEventListener('keydown', screenKey)
  window.removeEventListener('popstate', popped)
  window.removeEventListener('pointerdown', outside)
})
</script>

<template>
  <div class="app">
    <header>
      <form v-if="renaming !== null" @submit.prevent="rename(true)">
        <input
          ref="nameField"
          v-model="renaming"
          aria-label="Name of your railroad"
          :placeholder="unnamed"
          :maxlength="nameLimit"
          @keydown.esc="rename(false)"
          @blur="rename(true)"
        />
      </form>
      <h1 v-else>
        <button
          :title="`${state.name || unnamed} · Rename your railroad`"
          @click="startRenaming"
        >
          {{ state.name || unnamed }}
        </button>
      </h1>
      <small class="date">{{ today }}</small>
      <div class="cash">
        <small>Treasury</small><strong>{{ money(state.cash) }}</strong>
      </div>
      <div class="speeds" role="group" aria-label="Game speed">
        <button
          v-for="v in [0, 1, 2, 5]"
          :key="v"
          :class="{ on: speed === v }"
          :aria-pressed="speed === v"
          @click="speed = v"
        >
          {{ v ? v + '×' : 'Pause' }}
        </button>
      </div>
      <span class="break"></span>
      <nav class="screens" aria-label="Pages">
        <button :class="{ on: !page }" :aria-pressed="!page" @click="closePage">
          Map
        </button>
        <button
          v-for="p in pages"
          :key="p.id"
          :class="{ on: page === p.id }"
          :aria-pressed="page === p.id"
          :disabled="!!state.ending && !afterEnding(p.id)"
          @click="toggle(p.id)"
        >
          {{ p.id === 'shares' ? 'Shares' : p.name
          }}<span v-if="p.id === 'shares'" class="long">&nbsp;&amp; bonds</span
          ><span v-if="counts[p.id]" class="long">&nbsp;· {{ counts[p.id] }}</span
          ><i v-if="p.id === 'books' && unread" class="new" title="New report"
            >new</i
          >
        </button>
      </nav>
      <div ref="menuBox" class="options">
        <button :aria-expanded="menu" @click="menu = !menu">Menu</button>
        <div v-if="menu" class="choices">
          <button aria-haspopup="dialog" @click="((menu = false), openMenu())">
            Main menu
          </button>
          <button aria-haspopup="dialog" @click="((menu = false), openMenu('new'))">
            New game
          </button>
          <button @click="((menu = false), saveFile())">Save to file</button>
          <button @click="((menu = false), picker?.click())">Load from file</button>
          <button
            :class="{ fresh: novelties.length }"
            aria-haspopup="dialog"
            @click="((menu = false), seeLocomotives())"
          >
            Locomotives{{ novelties.length ? ' · ' + novelties.length + ' new' : '' }}
          </button>
          <button aria-haspopup="dialog" @click="((menu = false), (booklet = ''))">
            Handbook
          </button>
          <button title="Sound on or off (M)" @click="mute">
            {{ quiet ? 'Sound off' : 'Sound on' }}
          </button>
          <label
            >Map
            <select v-model="nextMap" class="scenario">
              <option v-for="s in scenarios" :value="s.id">
                {{ s.title }}{{ s.terrain ? '' : ` · ${s.towns.length} towns` }}
              </option>
            </select></label
          >
          <button v-if="nextMap !== scenario.id" @click="switchMap">
            Open map
          </button>
          <p>
            {{
              elsewhere
                ? 'Autosave off · open in another tab'
                : saved
                  ? 'Autosaves in this browser'
                  : 'Autosave off · existing save unavailable'
            }}
          </p>
        </div>
      </div>
      <div class="tools" :class="{ away: page }">
        <div class="view" role="group" aria-label="Build">
        <button
          :class="{ on: inspecting }"
          :aria-pressed="inspecting"
          @click="show('inspect')"
        >
          Inspect
        </button>
        <button
          v-for="(name, id) in tools"
          :key="id"
          :class="{ on: surveying && tool === id }"
          :aria-pressed="surveying && tool === id"
          @click="build(id)"
        >
          {{ name }}
        </button>
        <button
          class="signals"
          :class="{ on: tab === 'signals' }"
          :aria-pressed="tab === 'signals'"
          :title="
            state.dispatcher
              ? 'Signals are on. Trains wait at red signals'
              : 'Signals are off. Trains pass without them'
          "
          @click="show('signals')"
        >
          Signals
        </button>
        </div>
        <div class="view" role="group" aria-label="View">
        <button :class="{ on: grid }" :aria-pressed="grid" @click="grid = !grid">
          Grid
        </button>
        <button
          :class="{ on: loads }"
          :aria-pressed="loads"
          title="Draw what waits at each of your stations"
          @click="showLoads"
        >
          Loads
        </button>
        <button
          :class="{ on: resources }"
          :aria-pressed="resources"
          title="Mark what every place makes and buys"
          @click="showResources"
        >
          Resources
        </button>
        <select
          aria-label="Highlight freight"
          :value="inspecting ? (cargo ?? '') : ''"
          @change="
            inspectCargo(
              (($event.target as HTMLSelectElement).value as Cargo) || null,
            )
          "
        >
          <option value="">All freight</option>
          <option v-for="c in traded" :value="c">{{ c }}</option>
        </select>
        <span class="zoom" role="group" aria-label="Map zoom">
          <button aria-label="Zoom out" title="Zoom out" @click="map?.zoomOut()">
            −
          </button>
          <button aria-label="Zoom in" title="Zoom in" @click="map?.zoomIn()">
            +
          </button>
          <button @click="map?.showAll()">Whole map</button>
        </span>
        </div>
      </div>
      <input
        ref="picker"
        type="file"
        accept=".json,application/json"
        hidden
        @change="loadFile"
      />
    </header>
    <p v-if="elsewhere" role="alert" class="tip alarm">
      <b>This map is open in another tab or window.</b> This one has stopped, and
      saves nothing, so that the two do not overwrite each other.
      <button @click="playHere">Play here instead</button>
    </p>
    <p v-else-if="blocked" role="alert" class="tip alarm">
      {{
        unreadable
          ? 'Your saved railway could not be read. It has not been changed. Nothing you do now is saved until you choose New game, which keeps a copy of the unreadable save.'
          : 'This browser is blocking storage, so this railway will not be saved.'
      }}
    </p>
    <Lesson
      :map="scenario.id"
      :sim="sim"
      :state="state"
      :tab="tab"
      :market="market"
      :train="shownTrain"
      @squares="lessonSquares = $event"
    />
    <div class="stage">
      <main :inert="!!page" :class="{ shut }">
        <section class="field">
          <ResourceLegend
            v-if="resources"
            :cargos="traded"
            :basic="!state.complex"
          />
          <div class="sheet">
            <div
              id="map"
              tabindex="0"
              role="application"
              aria-label="Railway map. Use arrow keys to inspect squares."
              aria-describedby="square-key"
              :class="{ inspect: inspecting }"
              @keydown="moveSquare"
              @focus="square < 0 && (square = 0)"
            ></div>
            <Newspaper
              v-if="paper"
              :key="paper.second"
              :place="paperTown"
              :date="dated(paper.second)"
              :stories="paper.stories"
              :plain="solemn(scenario.id, year)"
              @close="foldPaper"
            />
            <Arrivals
              ref="notices"
              :speed="arrivals"
              :below="() => map?.underOverview() ?? 0"
              @open="inspectTrain"
            />
            <RailwayMoment
              v-if="frame && !state.ending && !docked"
              v-bind="frame"
              @skip="skipMoment"
            />
          </div>
          <div id="square-key">
            <span class="square" aria-live="polite">
              <template v-if="square >= 0"
                ><b>Square {{ sim.x(square) }}, {{ sim.y(square) }}</b>
                {{ description }}</template
              >
              <template v-else>
                Point to a square or use the arrow keys to explore.
              </template>
              <span v-if="laying && points.length > 1">
                · <b>Line so far {{ money(quote.cost) }}</b
                ><b v-if="quote.steep.length">
                  · Steep grade, {{ quote.steepest.toFixed(1) }}%</b
                ></span
              >
              <span v-if="doubling && points.length > 1">
                · <b>Second track so far {{ money(second.cost) }}</b></span
              >
            </span>
            <span class="totals">
              <b v-if="state.ending">Game over</b>
              <span
                >{{ stops.length }}
                {{ stops.length === 1 ? 'station' : 'stations' }} ·
                {{ trackMiles(state.track) }} of track</span
              >
            </span>
          </div>
          <Notices :items="noticed" :over="over">
            <template #carried>
              <div v-if="carried && !state.ending" class="novelty" role="status">
                <b>Sent to another device</b>
                <p>
                  This railway was sent in {{ carried }}. If you went on with it
                  there, bring it back before you play here.
                </p>
                <button @click="openMenu('carry')">Bring it back</button>
                <button @click="noteCarried('')">Go on here</button>
              </div>
            </template>
            <template #news>
              <div v-if="state.news" class="novelty">
                <b>{{ dated(state.news.second) }}</b>
                <p>{{ state.news.text }}</p>
              <details>
                <summary>Earlier news</summary>
                <p v-for="{ second, text } in state.papers">
                  <b>{{ dated(second) }}.</b> {{ text }}
                </p>
                <p v-if="!state.papers.length">No earlier news.</p>
                <fieldset class="desks">
                  <legend>Newspapers on the map</legend>
                  <label v-for="(name, desk) in desks" :key="desk">
                    <input v-model="wanted[desk]" type="checkbox" /> {{ name }}
                  </label>
                </fieldset>
                <fieldset class="desks">
                  <legend>Arrival notices</legend>
                  <label v-for="s in noticeSpeeds" :key="s">
                    <input v-model="arrivals" type="radio" :value="s" />
                    {{ s[0].toUpperCase() + s.slice(1) }}
                  </label>
                </fieldset>
              </details>
              </div>
            </template>
            <template #period>
              <PeriodCard
                v-if="periodCard && !state.ending"
                :news="periodCard"
                :money="money"
                :currency="scenario.currency ?? '$'"
                @train="openTrain"
                @books="show('books')"
                @shares="show('shares')"
                @close="periodCard = null"
              />
            </template>
            <template #novelty>
              <div
                v-if="novelties.length && !state.ending"
                class="novelty"
                role="status"
              >
                <b>{{
                  novelties.length > 1 ? 'New locomotives on sale' : 'New locomotive on sale'
                }}</b>
                <template v-for="(e, i) in novelties" :key="e.id">
                  <p>{{ e.name }} · {{ profile(e.id).role }} · {{ money(e.price) }}</p>
                  <button @click="seeNovelty(e.id)">Have a look</button>
                  <button v-if="i === novelties.length - 1" @click="meet(true)">
                    Not now
                  </button>
                </template>
              </div>
            </template>
            <template #famous>
              <div v-if="famous && !state.ending" class="novelty" role="status">
                <b>{{ titleOf(famous) }} set a speed record</b>
                <p>It has earned a {{ famous.name ? 'new name' : 'name' }}.</p>
                <button @click="openTrain(famous.id)">Name this train</button>
                <button @click="christen(famous.id, '')">
                  {{ famous.name ? 'Keep its name' : 'Not now' }}
                </button>
              </div>
            </template>
            <template #priority>
              <div v-if="state.priority" class="novelty" role="status">
                <b>Priority shipment · {{ money(sim.fee(state)) }}</b>
                <p>
                  {{ towns[state.priority.from].name }} (P) →
                  {{ towns[state.priority.to].name }} (D). The fee falls until it
                  is delivered. Any train with a {{ priorityCars }} picks it up
                  when it stops at
                  {{
                    towns
                      .filter((_, i) => state.priority!.stocked[i])
                      .map((town) => town.name)
                      .join(' or ')
                  }}.
                </p>
              </div>
            </template>
            <template #jam>
              <div v-if="jam" class="novelty" role="status">
                <b>Trains are stuck</b>
                <p>
                  They wait {{ jam.place }}, going {{ jam.way }}.
                  {{
                    jam.block.double
                      ? 'Both tracks ahead are busy. Divide the block with a signal tower, or run fewer trains.'
                      : 'The block ahead has one track, so one train at a time. Lay a second track, divide it with a signal tower, or run fewer trains.'
                  }}
                  {{
                    jam.others
                      ? `Trains are also stuck at ${jam.others} other ${jam.others === 1 ? 'signal' : 'signals'}${region ? '. The whole map shows those lines as red dashes.' : '.'}`
                      : ''
                  }}
                </p>
                <button @click="showSignal(jam.p)">Show this signal</button>
              </div>
            </template>
          </Notices>
        </section>
        <aside @click="keepFocus">
          <button class="fold-card" :aria-expanded="!shut" @click="shut = !shut">
            {{ shut ? '▴ Show the panel' : '▾ Hide the panel' }}
          </button>
          <RailwayMoment
            v-if="frame && !state.ending && docked"
            v-bind="frame"
            class="docked"
            @skip="skipMoment"
          />
          <TrainStrip
            v-if="state.trains.length && !state.ending"
            :trains="state.trains"
            :groups="groups"
            :selected="shownTrain"
            :bound="bound"
            :status="status"
            @view="pickTrain"
          />
          <div class="card">
            <button
              v-if="!inspecting || !shownTrain"
              class="help"
              aria-haspopup="dialog"
              :aria-label="'Help on ' + helpName"
              :title="'Help on ' + helpName"
              @click="booklet = tabHelp[tab].chapter"
            >
              ?
            </button>
            <template v-if="state.ending">
              <h2>
                {{
                  state.ending === 'takeover'
                    ? 'Your railway was taken over'
                    : state.ending === 'retired'
                      ? 'You have retired'
                      : 'You have been replaced'
                }}
              </h2>
              <p v-if="state.ending === 'takeover'">
                {{ state.news?.text }} Its president has no place for you. Your books
                closed in {{ today }} with shares at
                {{ perShare(state.shares.price) }}. A treasury that holds half of the
                shares cannot be bought out.
              </p>
              <p v-else-if="state.ending === 'retired'">
                You left the chair in {{ today }}, on the
                {{ career(state.level).name }} level.
              </p>
              <p v-else>
                The stockholders met too many times without better news, and chose
                another president. Your railway closed its books in {{ today }} with
                shares at {{ perShare(state.shares.price) }}.
              </p>
              <CareerScore :result="result" :money="money" :takings="takings" />
              <p><button @click="replaying = true">Replay your history</button></p>
              <button class="buy" @click="reset()">New game</button>
            </template>
            <template v-else-if="sendee">
              <h2 tabindex="-1">Send train {{ sendee.id }}</h2>
              <p>Choose one of your stations on the map.</p>
              <button @click="pickTrain(sendee.id)">Cancel</button>
            </template>
            <template v-else-if="picking">
              <h2 tabindex="-1">Choose stops on the map</h2>
              <p>
                Choose one of your stations to add it at the end of the route. A
                route has {{ maxStops }} stops at most.
              </p>
              <div v-for="(stop, i) in plan" :key="i" class="fact">
                {{ i + 1 }} · {{ towns[stop.town].name }}
                <button
                  :aria-label="'Remove stop ' + (i + 1)"
                  @click="plan = plan.filter((_, k) => k !== i)"
                >
                  ×
                </button>
              </div>
              <button class="buy" @click="donePicking">Done</button>
            </template>
            <SignalsCard
              v-else-if="tab === 'signals'"
              :spot="spot"
              @signals="useSignals"
            />
            <template v-else-if="surveying">
              <p v-if="joinedBy" class="tip">
                <b>{{ towns[joinedBy[0]].name }} and {{ towns[joinedBy[1]].name }} are joined.</b>
                <button @click="startService(joinedBy[0], joinedBy[1])">Plan a train</button>
              </p>
              <p v-if="hint && !state.trains.length" class="tip">{{ hint }}</p>
              <template v-if="siting && upgrading >= 0 && stationSpot >= 0">
                <h2>
                  {{ towns[upgrading].name }}
                  {{ stationSize(state.reach[upgrading]).name.toLowerCase() }}
                </h2>
                <template v-if="larger(upgrading)">
                  <p>
                    The blue outline shows what a
                    {{ larger(upgrading).name.toLowerCase() }} would take in:
                    <b>{{ squaresIn(stationSpot, state.reach[upgrading] + 1) }}</b>,
                    where it now takes in
                    {{ squaresIn(stationSpot, state.reach[upgrading]) }}. Upkeep
                    rises from
                    {{ money(stationSize(state.reach[upgrading]).upkeep) }} to
                    {{ money(larger(upgrading).upkeep) }} a year.
                  </p>
                  <p v-if="sim.enlargeError(state, upgrading)">
                    {{ sim.enlargeError(state, upgrading) }}
                  </p>
                  <button
                    class="buy"
                    :disabled="!!sim.enlargeError(state, upgrading)"
                    @click="enlarge(upgrading)"
                  >
                    Upgrade to {{ larger(upgrading).name.toLowerCase() }} ·
                    {{ money(larger(upgrading).price) }}
                  </button>
                </template>
                <p v-else>This is the largest size.</p>
                <p>
                  <button @click="stationSpot = -1">Place another station</button>
                </p>
              </template>
              <template v-else-if="siting">
                <h2>Place a station</h2>
                <p>
                  Choose a size, then any square of your track. The blue outline
                  shows what it would take in. Passengers and mail come only from
                  the village and city squares inside it. Choose a station you own to
                  upgrade it.
                </p>
                <div class="buyers" role="group" aria-label="Station size">
                  <button
                    v-for="(size, i) in stationSizes"
                    :key="size.name"
                    :class="{ on: stationReach === i + 1 }"
                    :aria-pressed="stationReach === i + 1"
                    @click="stationReach = i + 1"
                  >
                    {{ size.name }} · {{ money(size.price) }}
                  </button>
                </div>
                <p>
                  Upkeep {{ money(stationSize(stationReach)!.upkeep) }} a year. Larger
                  stations draw more passengers and mail, and may not overlap another
                  station's area.
                </p>
                <template v-if="stationSpot >= 0">
                  <p role="status">
                    This {{ stationSize(stationReach)!.name.toLowerCase() }} takes in
                    <b>{{ squaresIn(stationSpot, stationReach) }}</b>.
                  </p>
                  <p v-if="stationPlan.town >= 0">
                    <b>{{ stationPlan.name }}</b>
                    <template v-if="stationPlan.serves.length > 1">
                      · Serves
                      {{ stationPlan.serves.map((i) => towns[i].name).join(' and ') }}
                    </template>
                  </p>
                  <p v-if="prospect.length && upgrading < 0">
                    <b>To pick up each year, in carloads:</b>
                    {{ prospect.map(([kind, n]) => `${kind} ${n}`).join(' · ') }}.
                  </p>
                  <Trade
                    v-if="stationPlan.serves.length || stationArea.sites.length"
                    :sites="stationArea.sites"
                    :buys="stationArea.buys.filter(orderly)"
                    :riders="stationArea.riders"
                    :town="stationArea.town"
                  />
                  <p
                    v-if="
                      !stationPlan.error &&
                      !stationPlan.serves.length &&
                      !stationArea.sites.length
                    "
                    class="tip"
                  >
                    Nothing to pick up here. A larger station may reach a town or an
                    industry.
                  </p>
                  <p v-if="provoked" class="tip">
                    This starts a rate war with {{ provoked.name }}.
                  </p>
                  <p v-if="stationPlan.error">{{ stationPlan.error }}</p>
                </template>
                <button
                  class="buy"
                  :disabled="stationSpot < 0 || !!stationPlan.error"
                  @click="placeStation"
                >
                  Build {{ stationSize(stationReach)!.name.toLowerCase() }} ·
                  {{ money(stationSize(stationReach)!.price) }}
                </button>
              </template>
              <template v-else-if="founding">
                <h2>Pay for an industry</h2>
                <p>
                  Choose a place on the map. Your engineers find a site inside the blue
                  outline. Farms and mines stand on open land, and works beside a town. Like
                  any other, it can close or change later.
                </p>
                <p v-if="plot < 0" class="tip">No place chosen yet.</p>
                <div v-for="v in ventures" :key="v.id">
                  <button :disabled="!!v.quote.error" @click="found(v.id)">
                    {{ v.name }} · {{ money(v.quote.price) }}
                  </button>
                  <p>
                    {{
                      v.input
                        ? `Turns ${v.input.toLowerCase()} into ${v.output!.toLowerCase()}.`
                        : v.output
                          ? `Makes ${v.output.toLowerCase()}.`
                          : `Buys ${v.takes?.filter(orderly).join(', ').toLowerCase()}.`
                    }}
                    {{ plot >= 0 ? v.quote.error : '' }}
                  </p>
                </div>
              </template>
              <template v-else-if="doubling">
                <h2>Lay a second track</h2>
                <p v-if="!points.length">Start anywhere on your own track.</p>
                <p v-else>
                  Drag along your track from the end of the line, or tap the next
                  square. Go back over the line to take it up. Drag anywhere else to
                  move the map.
                </p>
                <p>
                  <button :disabled="!points.length" @click="undo">Undo</button>
                  <button :disabled="!points.length" @click="clearSurvey">Clear</button>
                </p>
                <div class="row">
                  Second track · {{ trackMiles(second.lines) }}<b>{{ money(second.cost) }}</b>
                </div>
                <p>
                  Wooden bridges, tunnels and ferries keep one track. Trains can meet
                  or pass where there are two, and wait for each other where the
                  second one ends.
                </p>
                <p v-if="points.length > 1 && second.error">{{ second.error }}</p>
                <button
                  class="buy"
                  :disabled="points.length < 2 || !!second.error"
                  @click="layDouble"
                >
                  Build second track
                </button>
              </template>
              <template v-else>
              <h2>Lay track</h2>
              <p v-if="!points.length">
                Start on any land, or branch off your own track. Stations come
                afterwards.
              </p>
              <p v-else>
                Drag from the end of the line, or tap the next square. Go back over
                the line to take it up. Drag anywhere else to move the map.
              </p>
              <p>
                On a keyboard, move with the arrow keys and Q, E, Z, C. Hold Shift to
                lay track.
              </p>
              <h3 v-if="!points.length">Start at</h3>
              <select
                v-if="!points.length && region"
                aria-label="City to start at"
                v-model="nextCity"
              >
                <option value="" disabled>Choose a city</option>
                <option v-for="{ name, i } in byName" :key="i" :value="i">
                  {{ state.stations[i] >= 0 ? '◆ ' : '' }}{{ name }}
                </option>
              </select>
              <button
                v-if="!points.length && region"
                :disabled="nextCity === ''"
                @click="nextCity !== '' && startAt(nextCity)"
              >
                Start here
              </button>
              <div v-else-if="!points.length" class="towns">
                <button
                  v-for="(t, i) in towns"
                  v-show="!t.hidden"
                  :key="i"
                  @click="startAt(i)"
                >
                  {{ state.stations[i] >= 0 ? '◆ ' : '' }}{{ t.name }}
                </button>
              </div>
              <p>
                <button :disabled="!points.length" @click="undo">Undo</button>
                <button :disabled="!points.length" @click="clearSurvey">Clear</button>
              </p>
              <div class="row">
                New track · {{ trackMiles(quote.edges)
                }}<b>{{ money(quote.cost) }}</b>
              </div>
              <p>
                {{ economy }} {{ quote.bridges }} bridge
                {{ quote.bridges === 1 ? 'section' : 'sections' }} ·
                {{ quote.grades }} mountain
                {{ quote.grades === 1 ? 'section' : 'sections' }}
              </p>
              <p v-if="quote.land" class="tip">
                Land in towns adds {{ money(quote.land) }}. The middle of a large town
                costs the most.
              </p>
              <p v-if="quote.steep.length" class="tip warning" role="status">
                <b
                  >Steep grade: {{ quote.steepest.toFixed(1) }}% on
                  {{ quote.steep.length }}
                  {{ quote.steep.length === 1 ? 'section' : 'sections' }}.</b
                >
                Long trains and weak engines will crawl up the parts marked red on the
                map. The numbers there are heights, so bend the line around the high
                ones.
              </p>
              <p v-else-if="quote.steepest" class="tip">
                <b>Steepest grade {{ quote.steepest.toFixed(1) }}%.</b> Trains slow
                down a little going up it.
              </p>
              <label v-if="bored.tunnels.length"
                >Hills<select v-model="tunnel">
                  <option :value="false">
                    Track over the top · {{ money(surface.cost) }} for the line
                  </option>
                  <option :value="true">
                    {{
                      bored.tunnels.length === 1
                        ? 'Tunnel'
                        : bored.tunnels.length + ' tunnels'
                    }}
                    · {{ money(bored.cost) }} for the line
                  </option>
                </select></label
              >
              <p v-if="bored.tunnels.length">
                A tunnel is level, so trains keep their speed. It carries one track,
                and nothing can join it inside.
              </p>
              <p v-else-if="quote.grades">
                To tunnel, run straight at the mountain and come out on ground no
                higher than one of the ends.
              </p>
              <label v-if="quote.bridges"
                >Bridge<select v-model="bridge">
                  <option v-for="b in sim.bridgesForSale(state)" :value="b.id">
                    {{ b.name }} · {{ money(b.price) }} a section ·
                    {{ b.double ? 'one or two tracks' : 'one track only' }}
                  </option>
                </select></label
              >
              <p v-if="quote.ferries" class="tip">
                <b
                  >{{ quote.ferries }} ferry
                  {{ quote.ferries === 1 ? 'section' : 'sections' }}.</b
                >
                Trains cross open water by ferry. It is very slow, whatever the
                engine, and carries one track.
              </p>
              <p v-if="quote.bridges">
                Floods wash out wooden trestles most often and stone arches hardly
                ever.
              </p>
              <p v-if="points.length > 1 && quote.error">{{ quote.error }}</p>
              <button class="buy" :disabled="!!quote.error" @click="construct">
                Build track · {{ money(quote.cost) }}
              </button>
              <p>Running over your own track again is free.</p>
              </template>
            </template>
            <template v-else-if="market !== null">
              <Stepper
                v-if="openStop >= 0"
                what="station"
                :only="stopList.length < 2"
                @step="stepStation"
              >
                Station {{ openStop + 1 }} of {{ stopList.length }}
              </Stepper>
              <TownCard :i="market" :cargo="cargo" :surveying="points.length > 0" />
            </template>
            <template v-else-if="selected">
              <Stepper
                what="train"
                :only="state.trains.length < 2"
                @step="stepTrain"
              >
                Train № {{ selected.id }} ·
                {{ state.trains.indexOf(selected) + 1 }} of
                {{ state.trains.length }}
              </Stepper>
              <TrainCard
                :train="selected"
                :stack="stack"
                @pick="openStacked($event, stack)"
              />
            </template>
            <template v-else>
                <h2>{{ selectedSite?.name ?? cargo ?? 'Inspect the railway' }}</h2>
                <p v-if="selectedSite">
                  {{
                    selectedSite.input
                      ? 'Turns ' + selectedSite.input + ' into ' + selectedSite.output
                      : selectedSite.output
                        ? 'Makes ' + selectedSite.output
                        : 'Buys ' + selectedSite.takes?.join(', ')
                  }}.
                  <button
                    v-if="selectedSite.input"
                    @click="inspectCargo(selectedSite.input)"
                  >
                    Find {{ selectedSite.input }}
                  </button>
                </p>
                <Chain
                  v-if="selectedSite && siteTile !== null"
                  :sim="sim"
                  :state="state"
                  :site="selectedSite"
                  :from="siteTile"
                  :areas="industry"
                  @view="inspectTown"
                />
                <p v-if="!cargo">
                  Choose a train, a town, an industry or your track on the map.
                </p>
                <p v-else>
                  Comes from {{ a(names(madeBy(cargo))) }}{{ madeFrom(cargo) }}.
                  {{ lookFor(cargo) }} Gold marks suppliers on the map and blue marks
                  buyers.
                </p>
                <template v-for="c in traded">
                  <button v-if="c !== cargo" class="row" @click="inspectCargo(c)">
                    {{ c }} <span>{{ names(madeBy(c)) }}</span>
                  </button>
                </template>
              <template v-if="!cargo && !selectedSite">
                <h3>The goal</h3>
                <p>{{ goalText }}</p>
              </template>
            </template>
          </div>
        </aside>
      </main>
      <PageShell
        v-if="page"
        :title="pageName"
        @close="closePage"
        @help="booklet = tabHelp[page].chapter"
      >
        <div v-if="page === 'trains'" class="split" :class="{ deep }" @click="keepFocus">
          <div class="pane list">
            <template v-if="drafting && !edited && !state.ending">
              <p v-if="state.trains.length">
                <button @click="stopPlanning">‹ All trains</button>
              </p>
              <p v-else-if="plan.length" class="tip">
                Your first train is ready to plan. {{ hint }} Choose a shipment,
                then review the stops and buy the train.
              </p>
              <p v-if="plan.length" class="narrow">
                <button @click="((deep = true), reveal())">
                  Review the train planned ›
                </button>
              </p>
              <ShipList
                :sim="sim"
                :state="state"
                :engine="engine"
                :areas="industry"
                @ship="ship"
              />
            </template>
            <template v-else-if="state.trains.length">
              <p v-if="!state.ending" class="above">
                <button @click="planAnother">Plan a train</button>
              </p>
              <TrainList
                :sim="sim"
                :state="state"
                :groups="groups"
                :shop="shop"
                :selected="shownTrain"
                :money="money"
                :status="status"
                :consist="consist"
                @view="openTrain"
                @locate="inspectTrain"
                @edit="editTrains"
                @another="another"
                @replace="replaceAll"
              />
            </template>
          </div>
          <div class="pane detail">
            <p class="narrow">
              <button @click="deep = false">
                ‹ {{ drafting && !edited ? 'What to ship' : 'All trains' }}
              </button>
            </p>
            <p v-if="state.ending">The game is over, and your trains have stopped.</p>
            <template v-else-if="drafting">
              <h2 id="dispatch">
                {{
                  changing.length > 1
                    ? 'Change ' + changing.length + ' trains'
                    : edited
                      ? 'Change train ' + edited.id
                      : 'Dispatch a train'
                }}
              </h2>
              <template v-if="plan.length">
                <template v-if="!edited">
                  <label for="engine">Engine</label>
                  <select id="engine" v-model="engine" @change="message = ''">
                    <option v-for="m in shop" :value="m.id">
                      {{ m.name }} · {{ money(m.price) }} · {{ profile(m.id).role }}
                    </option>
                  </select>
                  <button class="guide-link preview" @click="compareEngines()">
                    <Locomotive :id="engine" />
                    <span
                      >{{ speeds(engineModel(engine)!) }}<br /><b>Compare locomotives</b></span
                    >
                  </button>
                </template>
                <RouteEditor
                  v-model="plan"
                  v-model:type="planType"
                  :sim="sim"
                  :state="state"
                  :engine="edited?.engine ?? engine"
                  :train="edited"
                  :cargos="['Passengers', 'Mail', ...traded]"
                />
                <p>
                  Cars are free, but each one slows the train. Trains stand at every
                  stop, and longer when their cars change.
                </p>
                <p><button @click="pickStops">Choose stops on the map</button></p>
                <p v-if="!edited && !offer.error">
                  Built at the {{ towns[sim.startingShop(state, plan)].name }} engine
                  shop.
                </p>
                <p v-if="offer.error" role="alert">{{ offer.error }}</p>
                <button
                  class="buy dispatching"
                  :disabled="!!offer.error"
                  @click="buy"
                >
                  {{
                    edited
                      ? 'Change route'
                      : 'Buy & dispatch · ' + money(offer.price)
                  }}
                </button>
                <p v-if="edited">
                  Loads the new route cannot deliver are lost.
                  <button @click="stopPlanning">Cancel</button>
                </p>
              </template>
              <p v-else>Build a line between two places to start running trains.</p>
            </template>
            <template v-else-if="selected">
              <Stepper
                what="train"
                :only="state.trains.length < 2"
                @step="stepTrain"
              >
                Train № {{ selected.id }} ·
                {{ state.trains.indexOf(selected) + 1 }} of
                {{ state.trains.length }}
              </Stepper>
              <TrainDetail :train="selected" :time="clockTime" @retired="retired" />
            </template>
          </div>
        </div>
        <div
          v-else-if="page === 'markets'"
          class="split"
          :class="{ deep: market !== null }"
          @click="keepFocus"
        >
          <div class="pane list">
            <StationList
              v-if="stops.length"
              :sim="sim"
              :state="state"
              :areas="industry"
              :selected="market ?? undefined"
              @view="openStation"
              @locate="inspectTown"
            />
            <p v-else>
              You have no stations yet. Build track, then place a station on it.
            </p>
            <template v-if="unbuilt.length">
              <h3>Towns without your station</h3>
              <select
                v-if="region"
                aria-label="Look up a town"
                :value="market !== null && state.stations[market] < 0 ? market : ''"
                @change="openStation(+($event.target as HTMLSelectElement).value)"
              >
                <option value="" disabled>Look up a town</option>
                <option v-for="t in unbuilt" :key="t.i" :value="t.i">
                  {{ t.name }}
                </option>
              </select>
              <div v-else class="buyers">
                <button
                  v-for="t in unbuilt"
                  :key="t.i"
                  :class="{ on: t.i === market }"
                  :aria-pressed="t.i === market"
                  @click="openStation(t.i)"
                >
                  {{ t.name }}
                </button>
              </div>
            </template>
            <p class="narrow">
              <button @click="makers = !makers" :aria-expanded="makers">
                Who makes what
              </button>
            </p>
            <WhoMakes v-if="makers" class="narrow" />
          </div>
          <div class="pane detail">
            <template v-if="market !== null">
              <Stepper
                v-if="openStop >= 0"
                what="station"
                :only="stopList.length < 2"
                @step="stepStation"
              >
                {{ stationSize(state.reach[market])!.name }} · {{ openStop + 1 }} of
                {{ stopList.length }}
              </Stepper>
              <h2 tabindex="-1">{{ towns[market].name }}</h2>
              <div class="buyers">
                <button class="narrow" @click="openStation(null)">‹ All stations</button>
                <button class="broad" @click="openStation(null)">Who makes what</button>
                <button @click="inspectTown(market)">Show on map</button>
                <template v-if="!state.ending">
                  <button v-if="!points.length" @click="surveyFrom(market)">
                    Build from here
                  </button>
                  <button
                    v-if="state.stations[market] >= 0"
                    @click="showSignal(state.stations[market])"
                  >
                    Signals
                  </button>
                </template>
              </div>
              <p v-if="state.stations[market] < 0">
                You have no station here. These are estimates for the middle of
                town.
              </p>
              <StationDetail v-if="!state.ending" :i="market" />
            </template>
            <template v-else>
              <h2 tabindex="-1">Who makes what</h2>
              <WhoMakes />
            </template>
          </div>
        </div>
        <RivalsPage
          v-else-if="page === 'rivals'"
          :quote-stock="quoteStock"
          :trade-shares="tradeShares"
        />
        <SharesPage
          v-else-if="page === 'shares'"
          :quote-stock="quoteStock"
          :trade-shares="tradeShares"
        />
        <BooksPage v-else :goal="goalText" @replay="replaying = true" @retire="leave" />
      </PageShell>
      <!-- Always here, so that screen readers notice a new message. -->
      <div class="message" :class="{ empty: !message, paged: page }">
        <span role="status">{{ message }}</span>
        <button v-if="message" aria-label="Dismiss message" @click="message = ''">
          ×
        </button>
      </div>
    </div>
    <p class="heard" role="status">{{ message === heard ? '' : heard }}</p>
  </div>
  <Intro
    v-if="intro"
    :menu-only="intro === 'menu'"
    :start="menuPage"
    :sound="sound"
    :quiet="quiet"
    @mute="mute"
    :current="scenario.id"
    :saved="underWay()"
    :maps="scenarios"
    :names="competitionNames"
    :level="difficulty"
    :rivals="rivalry"
    :most="mostRivals"
    :complex="complex"
    @close="closeMenu"
    @open="openRailway"
    @save-file="saveFile"
    @load-file="picker?.click()"
    :copies="
      earlier.map((c) => ({
        ...c,
        title: scenarios.find(({ id }) => id === c.map)?.title ?? c.map,
      }))
    "
    @restore="restoreCopy"
    :sending="sending"
    :describe="describe"
    @sent="noteCarried(described(railway).when)"
    @receive="receive"
    :filed="filed"
    @begin="begin"
    @learn="learn"
    @engines="shownRegion = scenario.stock ?? 'america'"
    @handbook="booklet = ''"
  />
  <EngineGuide
    v-if="showroom"
    :key="shownRegion!"
    v-bind="showroom"
    :regions="regions"
    :region="shownRegion!"
    @region="shownRegion = $event"
    @close="closeShowroom"
  />
  <EngineGuide
    v-if="guide"
    :sim="sim"
    :state="state"
    v-bind="guide"
    @close="guide = null"
    @choose="useEngine"
  />
  <History
    v-if="replaying"
    :sim="sim"
    :state="state"
    @close="replaying = false"
  />
  <Handbook
    v-if="booklet !== null"
    :sim="sim"
    :state="state"
    :chapter="booklet"
    @close="booklet = null"
  />
</template>
<style>
* {
  box-sizing: border-box;
}
body {
  background: #eee7d4;
  color: #223d35;
  font:
    15px Arial,
    sans-serif;
}
/* The whole game is one window high. Only a pane, the card and the list of
   trains scroll, each by itself. */
html,
body {
  height: 100%;
  overflow: hidden;
}
.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
}
.stage {
  position: relative;
  flex: 1;
  min-height: 0;
}

/* The bar, in two rows: the railway and its clock, then the pages. */
header {
  position: relative;
  z-index: 7;
  flex: none;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 14px;
  min-height: 58px;
  padding: 6px 14px;
  background: #163b32;
  color: #fff4ce;
  border-bottom: 4px solid #bd8a43;
}
header h1,
header form {
  flex: 1 1 150px;
  min-width: 0;
  margin: 0;
  font: bold 22px/1.3 Georgia, serif;
}
header h1 button,
header form input {
  display: block;
  width: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 0;
  border-bottom: 2px dashed transparent;
  font: inherit;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: inherit;
  background: none;
}
header h1 button {
  cursor: text;
}
header h1 button:hover,
header h1 button:focus-visible,
header form input {
  border-bottom-color: #d59944;
}
header small {
  color: #efc578;
  white-space: nowrap;
}
.cash strong {
  margin: 1px 0 0;
  font-size: 17px;
}
/* Ends the first row. */
.break {
  flex: 0 0 100%;
}
.speeds,
.screens {
  display: flex;
  gap: 3px;
}
.speeds button,
.screens button,
.options > button,
.tools button,
.tools select {
  padding: 8px 7px;
  border: 1px solid #bfa872;
  font: bold 13px Arial;
  white-space: nowrap;
}
header .speeds .on,
header .screens .on,
header .tools .on {
  background: #fff4ce;
  color: #163b32;
}
.screens button:disabled {
  opacity: 0.45;
}
.new {
  margin-left: 5px;
  padding: 1px 4px;
  background: #f0c04a;
  color: #28382d;
  font: bold 11px Arial;
}
.options {
  position: relative;
}
.choices {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  display: grid;
  gap: 4px;
  width: 250px;
  max-height: calc(100vh - 116px);
  max-height: calc(100dvh - 116px);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 10px;
  background: #fff9e7;
  color: #223d35;
  border: 2px solid #173b32;
  box-shadow: 0 6px 18px #14231d80;
}
.choices > button {
  text-align: left;
}
.choices select {
  margin: 4px 0 0;
  padding: 7px;
  font: bold 14px Georgia, serif;
}
.choices p {
  margin: 2px 0 0;
  font-size: 13px;
}
.alarm {
  flex: none;
  margin: 0;
  padding: 8px 14px;
}

/* The map, and the column beside it. */
main {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  grid-template-rows: minmax(0, 1fr);
  gap: 10px;
  height: 100%;
  padding: 8px 10px 12px;
}
main[inert] {
  visibility: hidden;
}
.field {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
/* The map's tools, beside the pages or in a row of their own. A page puts them
   out of sight, and the bar keeps its height. */
.tools,
.view,
.zoom {
  display: flex;
  gap: 3px;
}
.tools {
  gap: 14px;
}
.tools.away {
  visibility: hidden;
}
.tools select {
  width: 104px;
  margin: 0;
  color: inherit;
  background: #163b32;
}
.field > .marks {
  flex: none;
  margin-bottom: 9px;
}
.sheet {
  position: relative;
  flex: 1;
  min-height: 0;
  margin: 0 3px;
  background: #203f36;
  outline: 3px solid #534735;
}
#map {
  position: absolute;
  inset: 0;
  overflow: hidden;
  cursor: crosshair;
}
#map.inspect {
  cursor: pointer;
}
#map:focus-visible {
  outline: 5px solid #b44317;
}
#map canvas {
  display: block;
}
#square-key {
  flex: none;
  display: flex;
  justify-content: space-between;
  gap: 4px 16px;
  margin: 3px 3px 0;
  padding: 7px 12px;
  background: #203f36;
  color: #fff6db;
  outline: 3px solid #534735;
  font: 13px/1.3 Arial;
}
#square-key b {
  color: #ffd47c;
}
.square {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.totals {
  flex: none;
  display: flex;
  gap: 12px;
}
aside {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: #fff9e7;
  border: 1px solid #cab993;
  box-shadow: 0 4px 0 #d8cbb0;
}
aside > .strip.tall {
  margin: 4px 10px 0;
}
.card {
  flex: 0 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 10px 14px 14px;
}
.strip + .card {
  margin-top: 10px;
  border-top: 3px double #bc8648;
}
.card .help + .tip {
  display: flow-root;
  margin-top: 0;
}
.card h2 {
  font-size: 21px;
}
.card h2,
.pane h2 {
  margin: 4px 0 8px;
}
.card h2:focus,
.pane h2:focus {
  outline: none;
}
.card h3 {
  margin: 12px 0 4px;
}
.card p {
  margin: 7px 0;
  font-size: 14px;
  line-height: 1.42;
}
.card select {
  margin: 5px 0 9px;
  padding: 8px;
}
/* The button that does the work stays in sight below what is read. */
.card .buy {
  position: sticky;
  bottom: -14px;
  z-index: 1;
  padding: 11px;
}
.card .row {
  padding: 9px 4px;
}
.fold-card {
  display: none;
}
.fact {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 0;
  border-bottom: 1px solid #dacdae;
  font-size: 14px;
}
.fact button {
  padding: 3px 9px;
}
.fact + .buyers,
.fact + .buy,
.buyers + .buy {
  margin-top: 10px;
}

/* On its line over the foot of the map or of a page. */
.message {
  position: absolute;
  bottom: 56px;
  left: 24px;
  z-index: 6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  max-width: min(560px, calc(100% - 48px));
  padding: 8px 12px;
  background: #f5e8c6;
  border: 1px solid #cab993;
  border-left: 3px solid #ba792f;
  box-shadow: 0 4px 14px #14231d66;
}
.message.paged {
  bottom: 22px;
}
.message.empty {
  padding: 0;
  border: 0;
  box-shadow: none;
}
.message button {
  padding: 4px 10px;
}
.heard {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip-path: inset(50%);
}

/* Always in sight, so that it shows there is more below. */
.pane::-webkit-scrollbar,
.card::-webkit-scrollbar {
  width: 10px;
}
.pane::-webkit-scrollbar-thumb,
.card::-webkit-scrollbar-thumb {
  background: #b8a57c;
  border: 2px solid #fff9e7;
}

/* Parts that the cards and the pages share. */
.swatch {
  display: inline-block;
  width: 14px;
  height: 14px;
  margin-right: 8px;
  border: 1px solid #28382d;
}
summary {
  padding: 6px 0;
}
.tip {
  background: #f5e8c6;
  padding: 10px;
  border-left: 3px solid #ba792f;
}
.warning {
  background: #f8d9cf;
  border-left-color: #a3150d;
}
.market {
  border-top: 1px solid #c9b48e;
  padding: 14px 0;
}
.market b {
  font: bold 18px Georgia;
}
.market p {
  font-size: 14px;
  margin: 5px 0;
}
.buyers {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.buyers button {
  padding: 6px 8px;
  font-size: 13px;
}
.buyers + .buyers {
  margin-top: 6px;
}

.waiting {
  list-style: none;
  margin: 4px 0 10px;
  padding: 0;
  font-size: 14px;
}
.waiting li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
}
.waiting i {
  width: 12px;
  height: 12px;
  flex: none;
}
.waiting strong {
  font: inherit;
  font-weight: bold;
  margin-left: auto;
  text-align: right;
}
.waiting .none strong {
  font-weight: normal;
}

table {
  width: 100%;
  border-collapse: collapse;
}
th,
aside td,
.pane td {
  padding: 8px 0;
  border-bottom: 1px solid #dacdae;
  text-align: right;
}
aside td,
.pane td {
  padding-left: 10px;
}
tbody th {
  text-align: left;
  font-weight: normal;
}
.total > * {
  font-weight: bold;
}
.towns {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 16px;
}
select {
  display: block;
  width: 100%;
  margin: 6px 0 15px;
  padding: 10px;
  background: #fffdf3;
  color: inherit;
  font: 15px Arial;
}
button:disabled {
  opacity: 0.65;
  cursor: default;
}
label {
  font: bold 13px Arial;
}
h1,
h2,
strong {
  font-family: Georgia, serif;
}
h1,
h2 {
  margin: 5px 0 12px;
}
small {
  font: bold 11px monospace;
  text-transform: uppercase;
  letter-spacing: 1.6px;
  color: #996121;
}
.christen {
  display: grid;
  gap: 8px;
  margin-bottom: 14px;
}
.christen input {
  width: 100%;
  margin-top: 6px;
  padding: 9px;
  border: 1px solid #b4ad94;
  background: #fffdf3;
  color: inherit;
  font: 15px Arial;
}
.desks {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  margin: 10px 0;
  border: 1px solid #cab993;
}
strong {
  display: block;
  font-size: 23px;
  margin-top: 6px;
}
button {
  cursor: pointer;
  color: inherit;
  background: transparent;
  font: bold 14px Arial;
  border: 1px solid #b4ad94;
  padding: 9px 12px;
}
.on {
  background: #224439;
  color: white;
}
/* A finger leaves the last button it touched in this state. */
@media (hover: hover) {
  button:hover:not(:disabled) {
    background: #224439;
    color: white;
  }
  header button:hover:not(:disabled, .on) {
    background: #2c5b4c;
    color: #fff4ce;
  }
  header .on:hover:not(:disabled) {
    background: #fff4ce;
    color: #163b32;
  }
  .choices button:hover:not(:disabled) {
    background: #224439;
  }
}
.guide-link {
  width: 100%;
  font-size: 13px;
  background: #f4e8c8;
  margin-bottom: 10px;
}
.preview {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px;
  text-align: left;
  font-weight: normal;
  line-height: 1.45;
}
.preview svg {
  width: 92px;
  flex: none;
}
.ledger {
  font-size: 13px;
  margin-top: 12px;
}
.ledger th:first-child {
  text-align: left;
}
.card .help {
  float: right;
}
.help {
  width: 30px;
  height: 30px;
  margin: 0 0 4px 8px;
  padding: 0;
  border-radius: 50%;
  font: bold 16px Georgia;
}
.stack {
  max-height: 120px;
  overflow-y: auto;
}
.stepper {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.stepper button {
  padding: 2px 14px;
  font-size: 20px;
}
.fresh {
  background: #f0c04a;
  color: #28382d;
}
.novelty {
  margin: 14px 0;
  padding: 12px 16px;
  background: #f0c04a;
  color: #28382d;
  border: 2px solid #87341a;
}
.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  border: none;
  border-bottom: 1px solid #dacdae;
  padding: 14px 7px;
  text-align: left;
  gap: 6px;
}
p {
  font: 15px/1.5 Arial;
  margin: 10px 0;
}
.buy {
  background: #a83e1d;
  color: white;
  width: 100%;
  padding: 14px;
  border: none;
  font-size: 16px;
}
.buy:disabled {
  background: #596f62;
  opacity: 1;
  cursor: default;
}
.pane .dispatching {
  position: sticky;
  bottom: -60px;
}
.above {
  margin-top: 0;
}
/* Only for a page of one column. */
.narrow {
  display: none;
}

@media (max-width: 1100px) {
  main {
    grid-template-columns: minmax(0, 1fr) 290px;
  }
}

/* Phones and small tablets. A page has one column, the list or what was chosen
   from it, and the tools go sideways. */
@media (max-width: 900px), (max-height: 500px) {
  header {
    gap: 4px 10px;
    min-height: 0;
    padding: 5px 8px;
    border-bottom-width: 3px;
  }
  header h1,
  header form {
    font-size: 17px;
  }
  .cash small,
  .long,
  .waits,
  .broad,
  .totals {
    display: none;
  }
  .cash strong {
    margin: 0;
  }
  .narrow {
    display: revert;
  }
  main {
    gap: 6px;
    padding: 6px;
  }
  .tools {
    flex-wrap: nowrap;
    margin-bottom: 7px;
    overflow-x: auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
  }
  .tools > *,
  .view > * {
    flex: none;
  }
  .view {
    margin: 0;
  }
  .page {
    inset: 0;
    border: 0;
  }
  .page .mast {
    gap: 8px;
    padding: 5px 10px;
  }
  .page .mast h2 {
    font-size: 19px;
  }
  .page .pane {
    padding: 10px 12px 50px;
  }
  .split {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
  }
  .split:not(.deep) > .detail,
  .split.deep > .list {
    display: none;
  }
  .split > .pane + .pane {
    border-left: 0;
  }
  .card {
    padding: 6px 10px 10px;
  }
  .card .buy {
    bottom: -10px;
  }
  .strip + .card {
    margin-top: 2px;
  }
  .message,
  .message.paged {
    top: 8px;
    bottom: auto;
    left: 8px;
    max-width: calc(100% - 16px);
  }
  /* A browser zooms in on a field with smaller letters. */
  input:not([type='checkbox'], [type='radio']),
  select,
  .tools select,
  .card select,
  .finder input {
    font-size: 16px;
  }
}
/* Upright: the panel is between the map and the foot of the screen. */
@media (max-width: 900px) and (min-height: 501px) {
  header h1,
  header form {
    flex: 1 1 calc(100% - 130px);
  }
  header .date {
    letter-spacing: 0;
  }
  .cash {
    flex: 1;
  }
  .screens {
    flex: 1;
  }
  .screens button,
  .options > button {
    padding: 8px 5px;
    font-size: 12px;
  }
  .screens button {
    flex: 1 1 auto;
  }
  header {
    column-gap: 3px;
  }
  .new {
    margin-left: 2px;
  }
  main {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr) auto;
  }
  aside {
    max-height: 42vh;
    max-height: 42dvh;
    box-shadow: none;
  }
  main.shut .strip,
  main.shut .card {
    display: none;
  }
  /* What a train does goes under its number, cars and money. */
  .trains .line {
    flex-wrap: wrap;
  }
  .trains .line > .about {
    order: 1;
    flex: 0 0 100%;
  }
  .trains .line > .net {
    margin-left: auto;
  }
  .fold-card {
    display: block;
    flex: none;
    padding: 4px;
    border: 0;
    border-bottom: 1px solid #cab993;
    font-size: 12px;
  }
  #square-key {
    padding: 5px 10px;
  }
}
/* On its side: the bar in one row, and a narrow column beside the map. */
@media (max-height: 500px) {
  .break {
    display: none;
  }
  header {
    gap: 4px 6px;
  }
  .tools {
    flex: 0 0 100%;
    margin: 0;
  }
  header h1,
  header form {
    flex: 1 1 0;
    font-size: 15px;
  }
  header small {
    letter-spacing: 0;
  }
  .cash strong {
    font-size: 14px;
  }
  .speeds,
  .screens {
    gap: 2px;
  }
  .speeds button,
  .screens button,
  .options > button {
    padding: 6px 5px;
    font-size: 11px;
  }
  .choices {
    max-height: calc(100vh - 60px);
    max-height: calc(100dvh - 60px);
  }
  main {
    grid-template-columns: minmax(0, 1fr) 260px;
  }
  #square-key {
    padding: 4px 10px;
    font-size: 12px;
  }
}
@media (pointer: coarse) {
  button,
  .tools button,
  .buyers button,
  .towns button,
  .tools select,
  select {
    min-height: 40px;
  }
  .help {
    width: 40px;
    height: 40px;
  }
}
</style>
