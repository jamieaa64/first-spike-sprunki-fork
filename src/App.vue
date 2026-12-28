<script setup lang="ts">
import { industryType, siteRadius } from './rules/growth.ts'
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
import { createSimulation, type Simulation } from './sim/sim'
import { live, through } from './screens/live'
import TrainStrip from './screens/TrainStrip.vue'
import HeaderBar from './screens/HeaderBar.vue'
import { picture } from './map/cargo-icons'
import { services } from './screens/roster'
import {
  type TrainType,
  maxStops,
  titleOf,
  type Stop,
  type Train,
} from './rules/trains'
import type { Competition } from './rules/rivals'
import EngineGuide from './screens/EngineGuide.vue'
import History from './screens/History.vue'
import Handbook from './screens/Handbook.vue'
import { tabHelp } from './screens/handbook.ts'
import Intro from './screens/Intro.vue'
import { sounds } from './screens/sound'
import { fileName, largest, readFile } from './saving/files'
import { solemn } from './rules/surprises'
import { isSteam, profile } from './engines/locomotives'
import CareerScore from './screens/CareerScore.vue'
import { career, type Level } from './rules/career.ts'
import { catalog, type Stock } from './engines/engines'
import { miles } from './rules/units'
import { payClass, type Traffic } from './rules/pay'
import {
  date,
  embezzled,
} from './rules/books'
import {
  climates,
  lot,
  normalClimate,
  pace,
} from './rules/finance'
import { scenarios, startingIn } from './maps/scenarios'
import { launch, viewSize, type MapTarget } from './map/map'
import { board, squareInfo } from './map/board'
import { moments } from './screens/moments'
import Arrivals from './screens/Arrivals.vue'
import {
  cargoText,
  noticeSpeed,
  noticeSpeeds,
  type Arrival,
  type NoticeSpeed,
} from './rules/arrivals'
import PeriodCard from './screens/PeriodCard.vue'
import { periodNews, type Closing, type PeriodNews } from './rules/periodcard'
import RailwayMoment from './screens/RailwayMoment.vue'
import Newspaper from './screens/Newspaper.vue'
import Lesson from './screens/Lesson.vue'
import { lessonOf } from './screens/lesson.ts'
import Notices from './screens/Notices.vue'
import { useFit } from './screens/fit.ts'
import {
  clockSpeed,
  isPage,
  pageOf,
  pages,
  trail,
  type Page,
  type Tab,
  type Tool,
} from './screens/pages.ts'
import { uiKey } from './screens/ui.ts'
import PageShell from './screens/Page.vue'
import BooksPage from './screens/BooksPage.vue'
import RivalsPage from './screens/RivalsPage.vue'
import SharesPage from './screens/SharesPage.vue'
import SignalsCard from './screens/SignalsCard.vue'
import BuildPanel from './screens/BuildPanel.vue'
import { buildingKey, useBuilding } from './screens/building.ts'
import { planningKey, usePlanning } from './screens/planning.ts'
import { trainWords } from './screens/trainwords.ts'
import TrainsPage from './screens/TrainsPage.vue'
import StationsPage from './screens/StationsPage.vue'
import PickStopsCard from './screens/PickStopsCard.vue'
import Stepper from './screens/Stepper.vue'
import TownCard from './screens/TownCard.vue'
import TrainCard from './screens/TrainCard.vue'
import ResourceLegend from './map/ResourceLegend.vue'
import Chain from './screens/Chain.vue'
import { copies, keepCopy, type Copy } from './saving/copies'
import { collected, linked } from './saving/carry'
import { called as calledIn } from './rules/iron'
import { desks, frontPage, type Desk, type Story } from './rules/press'
import {
  type Cargo,
  cargoNames,
  makesOf,
  needsOf,
  tradeOf,
  turnsOf,
} from './rules/market'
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
const { networks, near } = sim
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
// The station whose area takes in a square, or the place beside it.
function stationAt(p: number) {
  const i = state.stations.findIndex((_, i) => sim.inReach(state, i, p))
  return i >= 0 ? i : near(p)
}
const tab = ref<
    | 'inspect'
    | 'build'
    | 'trains'
    | 'markets'
    | 'books'
    | 'shares'
    | 'signals'
    | 'rivals'
  >(state.trains.length ? 'inspect' : 'build'),
  message = ref('')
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
const traded = computed(() =>
  cargoNames.filter(
    (c) => c !== 'Mail' && present.value.some((site) => makesOf(site).includes(c)),
  ),
)
// Who buys a cargo, as places to look for and not as a list of cities.
const called = (text: string) => calledIn(text, year.value)
const names = (list: { name: string }[], word = 'or') => {
  const all = [...new Set(list.map(({ name }) => called(name).toLowerCase()))]
  const last = all.pop()
  return all.length ? `${all.join(', ')} ${word} ${last}` : (last ?? '')
}
const a = (text: string) => (/^[aeiou]/.test(text) ? 'an ' : 'a ') + text
const { carName, consist, carrying, whereabouts, status, routeTrouble, heading, bound } =
  trainWords({ sim, state, towns, called })
function lookFor(c: Cargo) {
  const works = present.value.filter((site) => needsOf(site).includes(c))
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
  present.value.filter((site) => makesOf(site).includes(c))
const madeFrom = (c: Cargo) => {
  const inputs = madeBy(c).flatMap((site) =>
    turnsOf(site).flatMap(([need, made]) => (made === c ? need : [])),
  )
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
  const start = `Start with ${called(cargo).toLowerCase()} from ${towns.value[from].name} to ${towns.value[to].name}.`
  if (!next) return start
  const on = `${start} Take ${called(product).toLowerCase()} on to ${towns.value[next.town].name}`
  return next.makes ? `${on} to make ${called(next.makes).toLowerCase()}.` : `${on}, which buys it.`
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
async function loadFile(input: HTMLInputElement) {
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
// Whether a click on the map chooses a piece of track already built.
const choosing = computed(() => tab.value === 'signals')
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
const network = computed(() => networks(state))
const connected = (a: number, b: number) =>
  network.value[a] >= 0 && network.value[a] === network.value[b]
const planner = usePlanning({
  sim,
  state,
  message,
  cargo,
  shop,
  areas: industry,
  connected,
  save,
  show,
  reveal,
  inspectTrain,
  openTrain,
})
provide(planningKey, planner)
const {
  plan,
  planType,
  editing,
  engine,
  edited,
  propose,
  proposeFirst,
  trade,
  planning,
  drafting,
  deep,
  planTrain,
  picking,
  donePicking,
  another,
} = planner
// The square the map cursor is on.
const square = ref(-1)
const building = useBuilding({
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
  map: () => map,
  propose,
  planTrain,
})
provide(buildingKey, building)
const {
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
  stretches,
  branch,
  plot,
  second,
  stationSpot,
  outlineReach,
  bridge,
  quote,
  joinedBy,
  build,
  surveyFrom,
  chooseToBuild,
  extend,
} = building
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
// On a phone: whether the panel is folded away, and whether Stations says who
// makes what.
const shut = ref(false)
const makers = ref(false)
// The page that is open, if any. It lies over the map and holds the clock.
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
// The bar over the map, which holds the Menu and the file to load.
const header = ref<InstanceType<typeof HeaderBar>>()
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
    if (header.value?.menu) return header.value.closeOptions()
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
function inspectCargo(c: Cargo | null) {
  siteTile.value = null
  cargo.value = c
  if (c) {
    show('inspect')
    selectedId.value = undefined
    reveal()
  }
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
  chooseToBuild(p)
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
  called,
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
        : (choosing.value || removing.value) && spot.value >= 0
          ? [spot.value]
          : [],
      tunnels: laying.value ? quote.value.tunnels : [],
      steep: laying.value ? quote.value.steep : [],
      edges: laying.value
        ? quote.value.edges
        : doubling.value
          ? second.value.lines.map(([a, b]): [number, number] => [a, b])
          : (stretches.value[branch.value] ?? []).map(([a, b]): [number, number] => [a, b]),
      removing: removing.value,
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
})
</script>

<template>
  <div class="app">
    <HeaderBar
      ref="header"
      v-model:speed="speed"
      v-model:grid="grid"
      v-model:next-map="nextMap"
      :map-id="scenario.id"
      :today="today"
      :nav="{ page, unread, counts }"
      :menu-state="{ novelties: novelties.length, quiet, elsewhere, saved }"
      :view="{
        tab,
        tools,
        tool,
        inspecting,
        surveying,
        removing,
        cargo,
        loads,
        resources,
      }"
      @close-page="closePage"
      @toggle="toggle"
      @show="show"
      @build="build"
      @open-menu="openMenu"
      @save-file="saveFile"
      @load-file="loadFile"
      @see-locomotives="seeLocomotives"
      @handbook="booklet = $event"
      @mute="mute"
      @switch-map="switchMap"
      @show-loads="showLoads"
      @show-resources="showResources"
      @inspect-cargo="inspectCargo"
      @zoom-out="map?.zoomOut()"
      @zoom-in="map?.zoomIn()"
      @show-all="map?.showAll()"
    />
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
            <PickStopsCard v-else-if="picking" />
            <SignalsCard
              v-else-if="tab === 'signals'"
              :spot="spot"
              @signals="useSignals"
            />
            <BuildPanel v-else-if="surveying" :hint="hint" :region="region" />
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
                <h2>{{ called(selectedSite?.name ?? cargo ?? 'Inspect the railway') }}</h2>
                <p v-if="selectedSite">
                  It {{ called(tradeOf(selectedSite)) }}.
                  <button
                    v-for="[need] in turnsOf(selectedSite)"
                    :key="need"
                    @click="inspectCargo(need)"
                  >
                    Find {{ called(need) }}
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
                    <img class="freight" :src="picture(c)" alt="" />
                    {{ called(c) }} <span class="producer">{{ names(madeBy(c)) }}</span>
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
        <TrainsPage
          v-if="page === 'trains'"
          :hint="hint"
          :selected="selected"
          :shown="shownTrain"
          :time="clockTime"
          @click="keepFocus"
          @reveal="reveal"
          @compare="compareEngines()"
          @step="stepTrain"
          @retired="retired"
        />
        <StationsPage
          v-else-if="page === 'markets'"
          v-model:makers="makers"
          :market="market"
          :stop-list="stopList"
          :open-stop="openStop"
          :region="region"
          @click="keepFocus"
          @step="stepStation"
        />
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
    @load-file="header?.pickFile()"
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
    :industries="present"
    @close="booklet = null"
  />
</template>
