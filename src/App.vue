<script setup lang="ts">
import type { Order } from './signals'
import { industryType, siteRadius } from './growth.ts'
import { bridgeType, type BridgeKind } from './bridges'
import {
  watch,
  computed,
  nextTick,
  onMounted,
  onUnmounted,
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
  trainNameLimit,
  type Stop,
  type Train,
} from './trains'
import { towerPrice } from './signals'
import {
  competitions,
  numbers,
  playerShare,
  transfer,
  type Competition,
  type Rival,
} from './rivals'
import EngineGuide from './EngineGuide.vue'
import Achievements from './Achievements.vue'
import History from './History.vue'
import Handbook from './Handbook.vue'
import { tabHelp } from './handbook.ts'
import Intro from './Intro.vue'
import { sounds } from './sound'
import { fileName, largest, readFile } from './files'
import { solemn } from './surprises'
import Locomotive from './Locomotive.vue'
import { isSteam, profile } from './locomotives'
import TrainScene from './TrainScene.vue'
import RouteEditor from './RouteEditor.vue'
import TrainRoute from './TrainRoute.vue'
import ShipList from './ShipList.vue'
import Efficiency from './Efficiency.vue'
import PeriodReport from './PeriodReport.vue'
import CareerScore from './CareerScore.vue'
import { career, levels, type Level } from './career.ts'
import { catalog, engineModel, type Stock } from './engines'
import { averageMph, miles, perYear, speeds, unbroken, whole } from './units'
import {
  amenities,
  amenityKinds,
  type Amenity,
  engineShopPrice,
  shopPrice,
  stationSize,
  stationSizes,
} from './stations'
import { payClass, type Traffic } from './pay'
import {
  date,
  annual,
  operating,
  purchases,
  financing,
  embezzled,
  type Account,
  type Book,
} from './books'
import {
  bondValue,
  climates,
  lot,
  normalClimate,
  pace,
  patience,
  warning,
} from './finance'
import { scenarios, startingIn } from './scenarios'
import { launch, rivalColors, viewSize, type MapTarget } from './map'
import { board, lay, squareInfo, waiting } from './board'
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
import { useLarge } from './large.ts'
import './large.css'
import ResourceLegend from './ResourceLegend.vue'
import Supply from './Supply.vue'
import Trade from './Trade.vue'
import Chain from './Chain.vue'
import { copies, keepCopy, type Copy } from './copies'
import { collected, linked } from './carry'
import { desks, frontPage, type Desk, type Story } from './press'
import {
  type Cargo,
  cargoNames,
  goods,
  townGoods,
  capacity,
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
  age,
  yearlyUpkeep,
  replaceEngine,
  retire,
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
// Improves a station from the Markets tab.
const ventures = (town: number) =>
  sim
    .kinds(state)
    .filter(({ price, input }) => price && !(input && towns.value[town].rural))
    .map((type) => ({
      ...type,
      quote: sim.investQuote(state, town, type.id),
    }))
const inReach = (town: number, p: number) =>
  sim.inReach(state,town,p)
function invest(town: number, kind: string) {
  if (!sim.invest(state, town, kind)) return
  message.value = `${industryType(kind).name} built near ${towns.value[town].name}.`
  save()
}
function improve(
  town: number,
  add: (s: typeof state, town: number) => boolean,
  what: string,
) {
  if (!add(state, town)) return
  message.value = towns.value[town].name + ' now has ' + what + '.'
  save()
}
const perShare = (price: number) => (scenario.currency ?? '$') + price.toFixed(2)
const player = 'player'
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
function bankrupt() {
  if (
    !confirm(
      'Declare bankruptcy? Cash repays what bonds it can and half of the rest are written off. You lose your treasury shares, and cannot lay track until every bond is repaid.',
    )
  )
    return
  deal(sim.declareBankruptcy(state), 'Bankruptcy declared.')
}
const swapRate = computed(() => sim.refinanceRate(state))
const raiders = computed(() => state.rivals.filter(({ stake }) => stake))
const confidence = computed(() => {
  const { anger } = state.holders
  if (sim.secure(state))
    return 'You hold half of the shares, so you cannot be replaced or taken over.'
  if (anger >= warning)
    return (
      'Stockholders may replace you after ' +
      (patience - anger) +
      ' more bad ' +
      (patience - anger === 1 ? 'meeting.' : 'meetings.')
    )
  return anger > 0
    ? 'Stockholders are losing patience.'
    : 'Stockholders are content.'
})
// The line a railroad you control is asked to build.
const order = reactive<Record<string, { from: number; to: number }>>({})
const orderFor = (rival: Rival) =>
  sim.orderQuote(state, rival.id, ordered(rival).from, ordered(rival).to)
const ordered = (rival: Rival) =>
  (order[rival.id] ??= {
    from: rival.stations.findIndex((p) => p >= 0),
    to: -1,
  })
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
const listed = (i: number, j: number) =>
  !region ||
  state.stations[j] >= 0 ||
  sim.distance(towns.value[i].p, towns.value[j].p) <= 25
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
const larger = (town: number) => stationSize(state.reach[town] + 1)
// This year beside the last one.
const report = computed(() =>
  annual(state.calendar, state.books).slice(-2).reverse(),
)
const accountNames: Record<Account, string> = {
  fares: 'Passenger fares',
  mail: 'Mail',
  freight: 'Freight',
  priority: 'Priority shipments',
  lodging: 'Restaurants and hotels',
  trainUpkeep: 'Train upkeep',
  lineUpkeep: 'Track and station upkeep',
  interest: 'Interest on bonds and overdraft',
  construction: 'Track and stations',
  equipment: 'New engines and cars',
  bonds: 'Bonds sold and repaid',
  shares: 'Shares and other railroads',
  bonus: 'Coast-to-coast bonus',
  embezzled: 'Embezzled',
}
const operatingResult = (book: Book) =>
  operating.reduce((sum, a) => sum + book[a], 0)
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
  // The tile chosen on the Signals tab, or for a second track or a tower.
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
// Which list is under the map.
const list = ref<'trains' | 'stations'>('trains')
// On the page of a place on a region: whether all destinations are shown.
const everywhere = ref(false)
watch(market, () => (everywhere.value = false))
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
// What towns here buy, if they are large enough.
const localGoods = [...townGoods, ...(scenario.townBuys ?? [])]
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
  const towns = present.value.filter(
    (kind) => kind.buys.includes(c) && !works.includes(kind),
  )
  const anywhere = localGoods.includes(c)
  const said = [
    works.length && `Look for ${a(names(works))}.`,
    anywhere &&
      `${region ? 'Larger towns buy' : 'Every town buys'} it${works.length ? ' too' : ''}.`,
    !anywhere && !state.complex && 'Larger towns buy it.',
    !anywhere &&
      towns.length &&
      `${works.length ? 'It also sells' : 'It sells'} in ${region ? 'larger ' : ''}towns with ${a(names(towns))}.`,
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
  return next
    ? `${start} Take ${product.toLowerCase()} on to ${towns.value[next.town].name} to make ${next.makes.toLowerCase()}.`
    : start
})
const inspecting = computed(() =>
  ['inspect', 'markets', 'books', 'shares', 'rivals'].includes(tab.value),
)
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
// A station from the achievements.
function visitStation(i: number) {
  show('markets')
  market.value = i
  map?.look(state.stations[i])
}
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
// What the Build tab is placing.
const tools = {
  track: 'Track',
  double: 'Second track',
  station: 'Station',
  tower: 'Signal tower',
}
const tool = ref<keyof typeof tools>('track')
const laying = computed(() => surveying.value && tool.value === 'track')
const siting = computed(() => surveying.value && tool.value === 'station')
const doubling = computed(() => surveying.value && tool.value === 'double')
// Whether a click on the map chooses a piece of track already built.
const choosing = computed(
  () =>
    tab.value === 'signals' ||
    (surveying.value && tool.value === 'tower'),
)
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
const spotBlocks = computed(() =>
  choosing.value && spot.value >= 0
    ? sim.blocksAt(state, spot.value)
    : [],
)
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
// What a station here would have to pick up, in carloads for each year.
const prospect = computed(() =>
  Object.entries(
    sim.madeAt(
      stationArea.value,
      stationPlan.value.serves.map((i) => state.people[i]),
      stationReach.value,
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
const spotBridges = computed(() =>
  tab.value === 'signals' && spot.value >= 0
    ? sim.bridges(state, spot.value)
    : [],
)
const betterBridges = ([[a, b, , , now]]: ReturnType<
  typeof sim.bridges
>[number]) =>
  sim
    .bridgesForSale(state)
    .filter(({ risk }) => risk < bridgeType(now as BridgeKind).risk)
    .map((type) => ({ ...type, ...sim.upgradeQuote(state, a, b, type.id) }))
function replaceBridge(a: number, b: number, kind: BridgeKind) {
  if (!sim.upgradeBridge(state, a, b, kind)) return
  message.value = bridgeType(kind).name + ' built.'
  save()
}
const network = computed(() => networks(state))
// What a store keeps of the goods here.
const keptAt = (i: number, kind: Amenity) =>
  (amenities[kind].keeps ?? [])
    .filter((c) => c === 'Mail' || industry.value[i].outputs.includes(c))
    .join(' and ')
    .toLowerCase() || 'goods'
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
  mode(false)
  reveal()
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
  mode(false)
  reveal()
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
function show(next: typeof tab.value) {
  market.value = null
  siteTile.value = null
  stack.value = []
  tab.value = next
  if (next === 'trains') list.value = 'trains'
  if (next === 'markets') list.value = 'stations'
  message.value = ''
}
const mode = (build: boolean) => show(build ? 'build' : 'trains')
function useSignals(on: boolean) {
  sim.setDispatcher(state, on)
  message.value = on
    ? 'Signals are on. One train at a time on each stretch of single track.'
    : 'Signals are off. Trains pull over for each other instead.'
  save()
}
function buildTower() {
  if (!sim.buildTower(state, spot.value)) return
  message.value = 'Signal tower built.'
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
// The ways out of the chosen signal.
const spotSignals = computed(() => {
  const p = spot.value
  if (!spotBlocks.value.length || !sim.signal(state, p)) return []
  return state.track
    .filter(([a, b]) => a === p || b === p)
    .map(([a, b]) => {
      const q = a === p ? b : a
      return {
        q,
        way: wayTo(p, q),
        order: sim.orderAt(state, p, q) ?? null,
      }
    })
})
function setSignal(q: number, order: Order | null) {
  if (sim.setSignal(state, spot.value, q, order)) save()
}
const spotStretches = computed(() =>
  tab.value === 'signals' && spot.value >= 0
    ? sim.stretches(state, spot.value).map((lines) => {
        const [a, b] = lines.find(
          ([a, b]) => a === spot.value || b === spot.value,
        )!
        const q = a === spot.value ? b : a
        return {
          q,
          way: wayTo(spot.value, q),
          ...sim.removalQuote(state, spot.value, q),
        }
      })
    : [],
)
function removeStretch({
  q,
  lines,
  price,
}: (typeof spotStretches.value)[number]) {
  if (
    !confirm(
      `Take up ${trackMiles(lines)} of track? The land brings ${money(price)}. Building them again costs the full price.`,
    )
  )
    return
  if (!sim.removeTrack(state, spot.value, q)) return
  message.value = 'Track removed.'
  save()
}
const yearSeconds = 12 * state.calendar.secondsPerMonth
// How busy a town is, in words. The exact rates stay in the simulation.
const traffic = (riders: number) =>
  riders <= 3 ? 'light' : riders <= 6 ? 'steady' : 'heavy'
const trackMiles = (lines: readonly (readonly [number, number, ...unknown[]])[]) =>
  miles(
    lines.reduce((sum, [a, b]) => sum + sim.distance(a, b), 0),
    scenario.milesPerSquare,
  )
const shareOfYear = (seconds: number) =>
  Math.round((100 * seconds) / yearSeconds) + '%'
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
}
// Opens the first bridge that is too weak for a second track.
function showBridge(block: (typeof spotBlocks.value)[number]) {
  const weak = block.edges.find(
    ([, , , , works]) =>
      works &&
      works !== 'tunnel' &&
      works !== 'ferry' &&
      !bridgeType(works).double,
  )
  if (weak) showSignal(weak[0])
}
// What a second track would leave out.
const partly = ({ edges, room }: (typeof spotBlocks.value)[number]) =>
  room.length && edges.some((line) => !line[3] && !room.some((r) => r[0] === line[0] && r[1] === line[1]))
    ? 'Everything but the ' +
      names(
        [...new Set(edges.map(([, , , , works]) => works))]
          .filter((works) => works === 'tunnel' || works === 'ferry' || works === 'trestle')
          .map((works) => ({ name: works === 'trestle' ? 'wooden bridge' : works! })),
        'and',
      ) +
      ', which carries one track.'
    : ''
function doubleBlock(block: (typeof spotBlocks.value)[number]) {
  if (!sim.doubleTrack(state, block.edges[0][0], block.edges[0][1])) return
  message.value =
    block.room.length < block.edges.length
      ? 'This line now has two tracks, except where it can carry only one. Trains wait there for each other.'
      : 'This block now has two tracks.'
  save()
}
// Which way a block runs from the chosen square, such as "north and east".
const blockWay = (block: (typeof spotBlocks.value)[number]) =>
  block.edges
    .filter(([a, b]) => a === spot.value || b === spot.value)
    .map(([a, b]) => wayTo(spot.value, a === spot.value ? b : a))
    .join(' and ')
function reveal() {
  nextTick(() => {
    const nav = document.querySelector('aside nav')
    if (!nav) return
    nav.closest('aside')!.scrollTop = 0
    const top = nav.getBoundingClientRect().top
    if (top < 0 || top > window.innerHeight / 2)
      nav.scrollIntoView({ block: 'start' })
    focusPanel()
  })
}
// A keyboard goes on from the top of the panel's new contents.
function focusPanel() {
  const heading =
    document.querySelector<HTMLElement>('#dispatch') ??
    document.querySelector<HTMLElement>('aside h2') ??
    document.querySelector<HTMLElement>('aside nav .on')
  if (heading?.tagName === 'H2') heading.tabIndex = -1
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
  show('trains')
  reveal()
}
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
// The train before or after the one shown, by number and around the end. The
// panel stays where it is scrolled, so that the same button is at hand.
function stepTrain(step: number) {
  const { trains } = state
  if (!trains.length) return
  const at = trains.findIndex(({ id }) => id === selectedId.value)
  const shown = tab.value === 'inspect' && at >= 0
  const next = shown ? (at + step + trains.length) % trains.length : Math.max(at, 0)
  pickTrain(trains[next].id)
}
// Opens a train and leaves the keyboard and the page where they are.
function pickTrain(id: number) {
  show('inspect')
  selectedId.value = id
  map?.look(sim.position(state, selected.value!).from)
}
const groups = computed(() => services(sim, state))
// Where a train is going now, or calls next.
function bound(t: Train) {
  const p = t.moving ? t.path.at(-1)! : -1
  const town =
    p >= 0 ? state.stations.indexOf(p) : t.at >= 0 ? t.stops[(t.at + 1) % t.stops.length].town : t.stops[0].town
  return sim.nameOf(state, town)
}
// The station before or after the open one, by name and around the end.
const stopList = computed(() =>
  [...stops.value].sort((a, b) => a.name.localeCompare(b.name)),
)
const openStop = computed(() =>
  tab.value === 'markets'
    ? stopList.value.findIndex(({ i }) => i === market.value)
    : -1,
)
function stepStation(step: number) {
  const n = stopList.value.length
  const { i } = stopList.value[(openStop.value + step + n) % n]
  show('markets')
  market.value = i
  map?.look(state.stations[i])
}
// The keys [ and ] do the same, for stations when one is open.
function trainKey(event: KeyboardEvent) {
  const step = { '[': -1, ']': 1 }[event.key]
  if (!step || event.ctrlKey || event.metaKey) return
  if (intro.value || document.querySelector('dialog[open]')) return
  // A route being changed would be lost.
  if (tab.value === 'trains' && edited.value) return
  if ((event.target as Element).closest?.('input, select, textarea')) return
  if (openStop.value >= 0) stepStation(step)
  else stepTrain(step)
}
function inspectTown(i: number) {
  show('markets')
  market.value = i
  map?.look(state.stations[i] >= 0 ? state.stations[i] : towns.value[i].p)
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
function startAt(i: number) {
  const [p] = stakes(state, [towns.value[i].p])
  choose(p)
  square.value = p
  map?.look(p, true)
  // The arrow keys lay track next, and on a phone the map may be out of sight.
  const box = document.getElementById('map')
  box?.focus({ preventScroll: true })
  box?.scrollIntoView({ block: 'nearest' })
}
function surveyFrom(i: number) {
  show('build')
  tool.value = 'track'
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
    ((tab.value === 'trains' && !edited.value) ||
      (tab.value === 'signals' && !sim.signalled(state).includes(p)) ||
      (laying.value && !points.value.length)))
function mapClick({ p, train, trains = [], town, cargo: product }: MapTarget) {
  if (state.ending) return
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
    reveal()
  } else if (stationAt(p) >= 0) inspectTown(stationAt(p))
}
// Where passengers or a cargo from one place can go. On a large railway those
// with the most waiting come first, then the nearest, and only a few are shown.
const few = 10
function destinations(i: number, cargo?: Cargo) {
  const all = towns.value
    .map(({ name, hidden, p }, j) => ({ name, hidden, p, j }))
    .filter(
      ({ hidden, j }) =>
        i !== j &&
        !hidden &&
        listed(i, j) &&
        (cargo ? industry.value[j].buys.includes(cargo) : industry.value[j].riders),
    )
  if (!region) return all
  const { p } = towns.value[i]
  return all.sort(
    (a, b) =>
      +connected(i, b.j) - +connected(i, a.j) ||
      (cargo ? 0 : state.people[b.j] - state.people[a.j]) ||
      sim.distance(p, a.p) - sim.distance(p, b.p),
  )
}
const shownOf = <T,>(all: T[]) =>
  region && !everywhere.value ? all.slice(0, few) : all
function warShare(i: number) {
  const war = state.wars[i]
  if (!war) return ''
  return (
    `You give ${Math.round(playerShare(war) * 100)}% of the service this period. ` +
    (war.periods
      ? `The council can decide at the end of ${periodEnd.value}.`
      : `The council first votes at the end of ${periodEnd.value}, but cannot decide until the period after.`)
  )
}
// Every train that calls at the open station, wherever it is now.
const callers = computed(() => {
  const i = tab.value === 'markets' ? market.value : null
  return i === null || state.stations[i] < 0
    ? []
    : state.trains.filter((t) =>
        sim.callsOn(state, t.stops, t.type).some(({ town }) => town === i),
      )
})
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
  } else if (a >= 0 && b >= 0 && a !== b && connected(a, b)) startService(a, b)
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
  if (other >= 0) startService(other, town)
  else {
    // A first line usually ends at a second place.
    if (before < 0) stationSpot.value = nextSpot(state.track.flatMap(([a, b]) => [a, b]))
    message.value = towns.value[town].name + ' has a station.'
  }
  save()
}
function startService(a: number, b: number) {
  const first = sim.opening(state)
  // Suggest the train the hint describes when this is its line.
  if (first && [a, b].includes(first.from) && [a, b].includes(first.to))
    propose(first.from, first.to, first.cargo)
  else propose(a, b)
  mode(false)
  reveal()
}
function changeAll() {
  const all = changing.value.map(({ id }) => id)
  const failed = all.filter((id) => !sim.reroute(state, id, plan.value, planType.value))
  proposeFirst()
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
  mode(false)
  reveal()
}
// One more train just like the one shown, unless its engine is no longer sold.
const twin = computed(() => {
  const t = tab.value === 'inspect' ? selected.value : undefined
  return t && shop.value.some(({ id }) => id === t.engine)
    ? service(state, t.stops, t.engine, t.type)
    : null
})
function buyTwin(t: Train) {
  if (!dispatch(state, copyStops(t.stops), t.engine, t.type)) return
  const bought = state.trains.at(-1)!.id
  inspectTrain(bought)
  message.value = 'Train ' + bought + ' is a copy of train ' + t.id + '.'
  save()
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
    inspectTrain(train.id)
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
    for (const id in order) delete order[id]
    spot.value = -1
    selectedId.value = undefined
    cargo.value = null
    bridge.value = 'trestle'
    points.value = []
    stationSpot.value = -1
    tool.value = 'track'
    speed.value = 0
    mode(true)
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
const newEngine = ref('')
watch(selectedId, () => (newEngine.value = ''))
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
const trainName = ref('')
watch(selectedId, () => (trainName.value = ''))
function christen(id: number, name: string) {
  sim.nameTrain(state, id, name)
  trainName.value = ''
  save()
}
function swap(id: number) {
  const model = newEngine.value
  message.value =
    model && replaceEngine(state, id, model)
      ? 'Train ' + id + ' now has a ' + engineModel(model)!.name + '.'
      : 'That engine is too expensive or no longer for sale.'
  newEngine.value = ''
  save()
}
function scrap(id: number) {
  if (!confirm('Retire train ' + id + '? Anything aboard is lost.')) return
  retire(state, id)
  if (editing.value === id) proposeFirst()
  message.value = 'Train ' + id + ' retired.'
  save()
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
// A period has closed since the Books tab was last open.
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
const {
  large,
  over,
  fit,
  watchRoom,
  toggle: showLarge,
} = useLarge(
  display,
  (width, height) => map?.resize(width, height),
  () => map?.fill(),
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
      site: siting.value ? stationSpot.value : -1,
      reach: outlineReach.value,
      inspecting: inspecting.value,
      selected: tab.value === 'inspect' ? selected.value?.id : undefined,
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
    if (speed.value && !state.ending) {
      engineRoom.tick(railway, dt * speed.value, hear)
      clockTime.value = railway.time
      if (now - drawn >= 250 || railway.ending) {
        drawn = now
        refresh()
        listen()
      }
    }
    // A scene that has begun also ends while the game is paused.
    if (speed.value || frame.value) {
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
  window.addEventListener('keydown', trainKey)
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
  window.removeEventListener('keydown', trainKey)
})
</script>

<template>
  <header>
    <div>
      <small>{{ today }}</small>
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
    </div>
    <div>
      <small>Treasury</small><strong>{{ money(state.cash) }}</strong>
    </div>
    <div class="lifetime">
      <small>Freight &amp; mail · {{ state.loads }} loads</small
      ><strong>{{ money(state.earned) }}</strong>
    </div>
    <div class="lifetime">
      <small>Fares · {{ state.passengers.riders }} riders</small
      ><strong>{{ money(state.passengers.fares) }}</strong>
    </div>
    <div>
      <small>Economy</small
      ><strong
        ><button title="Shares and bonds" @click="show('shares')">
          {{ climates[state.climate] }}
        </button></strong
      >
    </div>
    <div>
      <small>Your shares</small
      ><strong
        ><button title="Shares and bonds" @click="show('shares')">
          {{ perShare(state.shares.price) }}
        </button></strong
      >
    </div>
  </header>
  <Lesson
    :map="scenario.id"
    :sim="sim"
    :state="state"
    :tab="tab"
    :market="market"
    :train="selectedId"
    @squares="lessonSquares = $event"
  />
  <main>
    <div class="controls">
      <div class="bar">
        <select
          class="scenario"
          aria-label="Scenario"
          v-model="nextMap"
        >
          <option v-for="s in scenarios" :value="s.id">
            {{ s.title }}{{ s.terrain ? '' : ` · ${s.towns.length} towns` }}
          </option>
        </select>
        <button v-if="nextMap !== scenario.id" @click="switchMap">
          Open map
        </button>
        <button
          class="large-switch"
          :class="{ on: large }"
          :aria-pressed="large"
          title="A slim header and a map that fills the window"
          @click="showLarge"
        >
          Large map
        </button>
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
          <span>{{
            state.ending
              ? 'Game over'
              : speed
                ? ''
                : 'Paused · 1× to start'
          }}</span>
        </div>
      </div>
      <div class="tools">
        <button aria-haspopup="dialog" @click="openMenu()">Menu</button>
        <button title="Sound on or off (M)" @click="mute">
          {{ quiet ? 'Sound off' : 'Sound on' }}
        </button>
        <button
          v-if="!state.ending"
          class="signals"
          :class="{ lit: state.dispatcher }"
          :title="
            state.dispatcher
              ? 'Trains wait at red signals. Choose to turn signals off'
              : 'Trains pass without signals. Choose to turn signals on'
          "
          @click="useSignals(!state.dispatcher)"
        >
          <i aria-hidden="true"></i
          >{{ state.dispatcher ? 'Signals on' : 'Signals off' }}
        </button>
        <button
          :class="{ fresh: novelties.length }"
          aria-haspopup="dialog"
          @click="
            novelties.length
              ? seeNovelty(novelties.at(-1)!.id)
              : (guide = { initial: engine })
          "
        >
          Locomotives{{ novelties.length ? ' · ' + novelties.length + ' new' : '' }}
        </button>
        <button aria-haspopup="dialog" @click="booklet = ''">Handbook</button>
        <button
          :class="{ on: inspecting }"
          :aria-pressed="inspecting"
          @click="show('inspect')"
        >
          Inspect map
        </button>
        <button
          :class="{ on: grid }"
          :aria-pressed="grid"
          @click="grid = !grid"
        >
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
        <span class="zoom" role="group" aria-label="Map zoom">
          <button aria-label="Zoom out" title="Zoom out" @click="map?.zoomOut()">
            −
          </button>
          <button aria-label="Zoom in" title="Zoom in" @click="map?.zoomIn()">
            +
          </button>
          <button @click="map?.showAll()">Whole map</button>
        </span>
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
          <option
            v-for="c in traded"
            :value="c"
          >
            {{ c }}
          </option>
        </select>
        <span class="mode">
          <span v-if="inspecting && cargo"
            ><b class="makes">Makes</b> <b class="takes">Buys</b>
            {{ cargo }}</span
          >
          <span v-else-if="inspecting"
            >Select a train, town, industry or track.</span
          >
          <span v-else>{{
            surveying
              ? drawing
                ? 'Laying track'
                : siting
                  ? 'Placing or upgrading a station'
                  : 'Choosing your own track'
              : tab === 'signals'
                ? 'Choosing track or signals'
                : 'Adding route stops'
          }}</span>
        </span>
        <ResourceLegend
          v-if="resources"
          :cargos="traded"
          :basic="!state.complex"
        />
      </div>
    </div>
    <section>
      <div class="sheet">
        <div
          id="map"
          tabindex="0"
          role="application"
          aria-label="Railway map. Use arrow keys to inspect squares."
          aria-describedby="square-key"
          @keydown="moveSquare"
          @focus="square < 0 && (square = 0)"
          :class="{ inspect: inspecting }"
          :style="{
            aspectRatio: display.width + '/' + display.height,
            '--ratio': display.width / display.height,
          }"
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
      </div>
      <div id="square-key" aria-live="polite">
        <template v-if="square >= 0"
          ><b>Square {{ sim.x(square) }}, {{ sim.y(square) }}</b>
          {{ description }}</template
        >
        <template v-else
          >{{ sim.cols }} × {{ sim.rows }} squares · Point to a square or use
          the arrow keys to explore. Scroll or pinch to zoom, and drag to move
          around.</template
        >
        <span v-if="laying && points.length > 1">
          · <b>Line so far {{ money(quote.cost) }}</b
          ><b v-if="quote.steep.length">
            · Steep grade, {{ quote.steepest.toFixed(1) }}%</b
          ></span
        >
        <span v-if="doubling && points.length > 1">
          · <b>Second track so far {{ money(second.cost) }}</b></span
        >
      </div>
      <RailwayMoment
        v-if="frame && !state.ending"
        v-bind="frame"
        :class="{
          docked: surveying && (frame.scene.kind !== 'debut' || points.length > 1),
        }"
        @skip="skipMoment"
      />
      <div class="legend">
        <span>{{ stops.length }} stations</span
        ><span>{{ trackMiles(state.track) }} of track</span
        ><span
          >{{ state.trains.length }}
          {{ state.trains.length === 1 ? 'train' : 'trains' }}</span
        >
      </div>
      <p>
        <b v-if="region">{{ goal.served }} cities served.</b>
        <b v-else>{{ goal.served }} / {{ goal.total }} towns served.</b>
        <span v-if="scenario.contract"
          >&nbsp; {{ goal.delivered }} / {{ scenario.contract.loads }}
          {{ scenario.contract.cargo.toLowerCase() }} loads delivered.</span
        >
        {{
          region
            ? 'Build the best railway you can before you retire.'
            : goal.won
            ? 'Railway complete! All objectives met.'
            : goal.served < goal.total
              ? 'Carry passengers or deliver cargo for every town.'
              : 'Finish the freight contract to win.'
        }}
        <template v-if="scenario.frontier">
          Trips east and west pay double, and trips north and south pay half.
          {{
            state.joined
              ? 'Your line joins the two sides.'
              : `Join a city east of the Mississippi to one on the Pacific for ${money(scenario.frontier.bonus)}.`
          }}
        </template>
      </p>

      <p v-if="state.priority || state.wars.some(Boolean)">
        On the map,
        {{
          [
            state.priority && 'P is a priority pickup and D its destination',
            state.wars.some(Boolean) && '½ is a rate war, which halves pay',
          ]
            .filter(Boolean)
            .join(', and ')
        }}.
      </p>
      <Notices :items="noticed" :over="over">
        <template #carried>
          <div v-if="carried && !state.ending" class="novelty" role="status">
            <p>
              <b>This railway was sent to another device</b> in {{ carried }}.
              If you went on with it there, bring it back before you play here.
            </p>
            <button @click="openMenu('carry')">Bring it back</button>
            <button @click="noteCarried('')">Go on here</button>
          </div>
        </template>
        <template #news>
          <details v-if="state.news">
            <summary>
              <b>{{ dated(state.news.second) }}.</b> {{ state.news.text }}
            </summary>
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
        </template>
        <template #period>
          <PeriodCard
            v-if="periodCard && !state.ending"
            :news="periodCard"
            :money="money"
            :currency="scenario.currency ?? '$'"
            @train="inspectTrain"
            @books="show('books'), reveal()"
            @shares="show('shares'), reveal()"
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
            <p v-for="e in novelties" :key="e.id">
              <b>{{ e.name }}</b> · {{ profile(e.id).role }} · {{ speeds(e) }} ·
              {{ money(e.price) }}
              <button @click="seeNovelty(e.id)">Have a look</button>
            </p>
            <button @click="meet(true)">Not now</button>
          </div>
        </template>
        <template #famous>
          <p v-if="famous && !state.ending" class="tip">
            <b>{{ titleOf(famous) }} has set a speed record.</b> It has earned a
            {{ famous.name ? 'new name' : 'name' }}.
            <button @click="inspectTrain(famous.id)">Name this train</button>
            <button @click="christen(famous.id, '')">
              {{ famous.name ? 'Keep its name' : 'Not now' }}
            </button>
          </p>
        </template>
        <template #priority>
          <p v-if="state.priority" class="tip">
            <b
              >Priority · {{ towns[state.priority.from].name }} →
              {{ towns[state.priority.to].name }} ·
              {{ money(sim.fee(state)) }} now</b
            ><br />
            The fee falls until it is delivered. Any train with a
            {{ priorityCars }} picks it up when it stops at
            {{
              towns
                .filter((_, i) => state.priority!.stocked[i])
                .map((town) => town.name)
                .join(' or ')
            }}.
          </p>
        </template>
        <template #jam>
          <p v-if="jam" class="tip">
            <b>Trains are stuck {{ jam.place }}, going {{ jam.way }}.</b>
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
            <button @click="showSignal(jam.p)">Show this signal</button>
          </p>
        </template>
      </Notices>
    </section>
    <aside @click="keepFocus">
      <nav aria-label="Panels">
        <button
          v-for="name in [
            'build',
            'trains',
            'signals',
            'markets',
            'rivals',
            'shares',
            'books',
          ] as const"
          :class="{ on: tab === name }"
          :aria-pressed="tab === name"
          @click="show(name)"
        >
          {{
            name === 'shares'
              ? 'Shares & bonds'
              : name[0].toUpperCase() + name.slice(1)
          }}
          <span v-if="name === 'books' && unread">· new report</span>
        </button>
      </nav>
      <TrainStrip
        v-if="state.trains.length && !state.ending"
        :trains="state.trains"
        :groups="groups"
        :selected="tab === 'inspect' ? selectedId : undefined"
        :bound="bound"
        :status="status"
        @view="pickTrain"
      />
      <p role="alert" v-if="elsewhere" class="tip">
        <b>This map is open in another tab or window.</b> This one has stopped,
        and saves nothing, so that the two do not overwrite each other.
        <button @click="playHere">Play here instead</button>
      </p>
      <p role="alert" v-else-if="blocked" class="tip">
        {{
          unreadable
            ? 'Your saved railway could not be read. It has not been changed. Nothing you do now is saved until you choose New game, which keeps a copy of the unreadable save.'
            : 'This browser is blocking storage, so this railway will not be saved.'
        }}
      </p>
      <button
        class="help"
        aria-haspopup="dialog"
        :aria-label="'Help on ' + tabHelp[tab].name"
        :title="'Help on ' + tabHelp[tab].name"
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
      <template v-else-if="tab === 'inspect'">
        <template v-if="selected">
          <div class="stepper">
            <button
              aria-label="Previous train"
              aria-keyshortcuts="["
              title="Previous train, key ["
              :disabled="state.trains.length < 2"
              @click="stepTrain(-1)"
            >
              ‹
            </button>
            <small role="status"
              >Train № {{ selected.id }} ·
              {{ state.trains.indexOf(selected) + 1 }} of
              {{ state.trains.length }}</small
            >
            <button
              aria-label="Next train"
              aria-keyshortcuts="]"
              title="Next train, key ]"
              :disabled="state.trains.length < 2"
              @click="stepTrain(1)"
            >
              ›
            </button>
          </div>
          <p v-if="stack.length > 1">{{ stack.length }} trains stand here:</p>
          <div v-if="stack.length > 1" class="buyers stack">
            <button
              v-for="id in stack"
              :key="id"
              :class="{ on: id === selected.id }"
              :aria-pressed="id === selected.id"
              @click="openStacked(id, stack)"
            >
              № {{ id }}
            </button>
          </div>
          <h2>{{ selected.name || unbroken(engineModel(selected.engine)!.name) }}</h2>
          <p v-if="selected.name">{{ unbroken(engineModel(selected.engine)!.name) }}</p>
          <form
            v-if="selected.nameable"
            class="christen"
            @submit.prevent="christen(selected.id, trainName)"
          >
            <label
              >This train set a speed record. Name it, and passengers pay more
              to ride.
              <input
                v-model="trainName"
                :maxlength="trainNameLimit"
                :placeholder="selected.name || 'Name of the train'"
              />
            </label>
            <button :disabled="!trainName.trim()">Name train</button>
          </form>
          <TrainScene :key="selected.id" :train="selected" :time="clockTime" />
          <p>
            <b>{{ status(selected) }}</b><br />{{ consist(selected) }}
          </p>
          <p v-if="routeTrouble(selected)" class="tip">
            {{ routeTrouble(selected) }}
          </p>
          <TrainRoute
            v-if="!state.ending"
            :key="selected.id"
            :sim="sim"
            :state="state"
            :train="selected"
            :cargos="['Passengers', 'Mail', ...traded]"
            @changed="save"
          />
          <p>Open a station</p>
          <div class="buyers">
            <button
              v-for="(stop, i) in selected.stops"
              @click="inspectTown(stop.town)"
            >
              {{ i + 1 }} · {{ towns[stop.town].name }}
            </button>
          </div>
          <button class="guide-link" @click="compareEngines(selected)">
            {{ profile(selected.engine).role }} · Compare locomotives
          </button>
          <p v-if="!state.ending">
            <button v-if="twin" :disabled="!!twin.error" @click="buyTwin(selected)">
              Buy another like this · {{ money(twin.price) }}
            </button>
            <button v-else @click="another(selected)">
              Plan one like this with a newer engine
            </button>
          </p>
          <p v-if="twin?.error">{{ twin.error }}</p>
          <table class="ledger">
            <thead>
              <tr>
                <th>Train № {{ selected.id }}</th>
                <th>Year to date</th>
                <th>Last year</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Receipts</th>
                <td v-for="n in selected.receipts">{{ money(n) }}</td>
              </tr>
              <tr>
                <th>Upkeep</th>
                <td v-for="n in selected.upkeep">{{ money(-n) }}</td>
              </tr>
              <tr class="total">
                <th>Net</th>
                <td v-for="(n, i) in selected.receipts">
                  {{ money(n - selected.upkeep[i]) }}
                </td>
              </tr>
              <tr>
                <th>Share of cars filled</th>
                <td v-for="(n, i) in selected.run">
                  {{ n ? Math.round((100 * selected.loaded[i]) / n) + '%' : '–' }}
                </td>
              </tr>
              <tr>
                <th>Share of year held at signals</th>
                <td v-for="n in selected.waits">{{ shareOfYear(n) }}</td>
              </tr>
            </tbody>
          </table>
          <p>Net excludes shared track, stations and financing.</p>
          <p>
            <button @click="sim.pause(state, selected.id, !selected.paused)">
              {{ selected.paused ? 'Resume' : 'Pause at next signal' }}
            </button>
            <button @click="showSignal(selected.last)">Signals</button>
          </p>
          <p v-if="selected.held !== null && !selected.paused" class="tip">
            Held here. Check the signal and track capacity.
          </p>
          <h3>Engine</h3>
          <p>
            {{ age(state, selected) }}
            {{ age(state, selected) === 1 ? 'year' : 'years' }} old · Upkeep
            {{ money(yearlyUpkeep(state, selected)) }} a year{{
              sim.serviced(state, selected) ? ', serviced' : ''
            }}
          </p>
          <label for="swap">Replace engine</label>
          <select id="swap" v-model="newEngine">
            <option value="" disabled>Choose an engine</option>
            <option
              v-for="m in shop"
              :value="m.id"
              :disabled="m.price > state.cash"
            >
              {{ m.name }} · {{ money(m.price) }} · {{ speeds(m) }}
            </option>
          </select>
          <p>
            <button :disabled="!newEngine" @click="swap(selected.id)">
              Replace
            </button>
            <button @click="scrap(selected.id)">Retire train</button>
          </p>
          <template v-for="i in new Set(
              sim
                .callsOn(state, selected.stops, selected.type)
                .map((s) => s.town),
            )">
            <template v-for="site in industry[i].sites">
              <p
                v-if="site.input && state.markets[i].stock[site.output]"
                class="tip"
              >
                {{ towns[i].name }} has
                {{ state.markets[i].stock[site.output] }}
                {{
                  state.markets[i].stock[site.output] === 1 ? 'load' : 'loads'
                }}
                of {{ site.output }}. {{ lookFor(site.output) }}
                <button @click="inspectCargo(site.output)">
                  Show buyers on the map
                </button>
              </p>
            </template>
          </template>
          <button @click="planAnother">Plan another train</button>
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
            Choose a place to see its industry, orders and trains. Select track
            for capacity and upgrades.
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
        </template>
      </template>
      <template v-else-if="tab === 'signals'">
        <h2>Signals</h2>
        <p>
          Stations and signal towers divide the line into blocks. One train at a
          time may enter a block, or two if it has two tracks throughout. The
          rest wait at the signal.
        </p>
        <div class="buyers" role="group" aria-label="Signals">
          <button
            v-for="on in [true, false]"
            :class="{ on: state.dispatcher === on }"
            :aria-pressed="state.dispatcher === on"
            @click="useSignals(on)"
          >
            Signals {{ on ? 'on' : 'off' }}
          </button>
        </div>
        <p v-if="!state.dispatcher" class="tip">
          Signals are off. Trains cannot collide, but one that meets a train of
          a higher class pulls over and waits. Mail comes first, then
          passengers, fast freight, slow freight and bulk. A year in which
          they were ever off does not count them in the difficulty factor.
        </p>
        <p v-if="spot < 0">Choose a piece of track or a station on the map.</p>
        <template v-else>
          <p v-if="!spotBlocks.length">There is no track on this square.</p>
          <div v-for="(block, i) in spotBlocks" class="market">
            <b>Block {{ i + 1 }}</b>
            <p v-if="jam && block.edges === jam.block.edges" class="tip">
              Congested · Trains wait here more than anywhere else.
            </p>
            <p>
              {{ trackMiles(block.edges) }} ·
              {{ block.double ? 'two tracks' : 'one track' }} ·
              {{
                block.trains.length
                  ? 'in use by train ' + block.trains.join(' and ')
                  : 'empty'
              }}
            </p>
            <button
              v-if="!block.double"
              :disabled="!!block.error"
              @click="doubleBlock(block)"
            >
              Lay a second track · {{ money(block.cost) }}
            </button>
            <p v-if="!block.double && partly(block)">{{ partly(block) }}</p>
            <p v-if="!block.double && block.error">{{ block.error }}</p>
          </div>
          <div v-for="lines in spotBridges" class="market">
            <b>{{ bridgeType(lines[0][4] as BridgeKind).name }}</b>
            <p v-if="sim.washed(state, lines[0][0], lines[0][1])">
              Washed out. It is rebuilt within a year, and trains wait or go
              around.
            </p>
            <template v-else v-for="b in betterBridges(lines)">
              <button
                :disabled="!!b.error"
                @click="replaceBridge(lines[0][0], lines[0][1], b.id)"
              >
                Replace with {{ b.name.toLowerCase() }} · {{ money(b.price) }}
              </button>
              <p v-if="b.error">{{ b.error }}</p>
            </template>
          </div>
          <div v-if="spotStretches.length" class="market">
            <b>Take up track</b>
            <template v-for="stretch in spotStretches">
              <p>
                {{ trackMiles(stretch.lines)
                }}{{ spotStretches.length > 1 ? ' going ' + stretch.way : '' }}
              </p>
              <button
                :disabled="!!stretch.error"
                @click="removeStretch(stretch)"
              >
                Remove · land brings {{ money(stretch.price) }}
              </button>
              <p v-if="stretch.error">{{ stretch.error }}</p>
            </template>
          </div>
          <div v-if="spotSignals.length && state.dispatcher" class="market">
            <b>Signals here</b>
            <div v-for="{ q, way, order } in spotSignals">
              <p>Trains going {{ way }}</p>
              <div class="buyers">
                <button
                  v-for="[choice, label] in [
                    [null, 'Normal'],
                    ['hold', 'Hold'],
                    ['proceed', 'Proceed'],
                  ] as const"
                  :class="{ on: order === choice }"
                  :aria-pressed="order === choice"
                  @click="setSignal(q, choice)"
                >
                  {{ label }}
                </button>
              </div>
            </div>
            <p>
              Hold stops every train until you change it. Proceed lets the next
              train in even if the block is in use, or its bridge is out. Trains
              can then collide.
            </p>
          </div>
          <template v-if="spotBlocks.length">
            <p v-if="sim.towerError(state, spot)">
              {{ sim.towerError(state, spot) }}
            </p>
            <button v-else class="buy" @click="buildTower">
              Build a signal tower · {{ money(towerPrice) }}
            </button>
          </template>
        </template>
      </template>
      <template v-else-if="tab === 'markets'">
        <div v-if="openStop >= 0" class="stepper">
          <button
            aria-label="Previous station"
            aria-keyshortcuts="["
            title="Previous station, key ["
            :disabled="stopList.length < 2"
            @click="stepStation(-1)"
          >
            ‹
          </button>
          <small role="status"
            >{{ stationSize(state.reach[market!])!.name }} ·
            {{ openStop + 1 }} of {{ stopList.length }}</small
          >
          <button
            aria-label="Next station"
            aria-keyshortcuts="]"
            title="Next station, key ]"
            :disabled="stopList.length < 2"
            @click="stepStation(1)"
          >
            ›
          </button>
        </div>
        <h2>{{ market === null ? 'Station traffic' : towns[market].name }}</h2>
        <template v-if="market !== null">
          <button @click="show('markets')">All markets</button>
          <button v-if="!points.length" @click="surveyFrom(market)">
            Build from here
          </button>
          <button
            v-if="state.stations[market] >= 0"
            @click="showSignal(state.stations[market])"
          >
            Signals
          </button>
          <p v-if="cargo">
            Gold marks suppliers of {{ cargo }} and blue marks buyers.
          </p>
        </template>
        <template v-else>
          <p>{{ economy }}</p>
          <p>
            Choose a connected destination to schedule service. Unbuilt towns
            show center estimates. A station reaches two squares and a terminal
            three, and both draw more passengers and mail.
          </p>
          <details open>
            <summary>Who makes what</summary>
            <p v-for="c in traded">
              <b>{{ c }}</b> · from {{ a(names(madeBy(c))) }}{{ madeFrom(c) }}.
              {{ lookFor(c) }}
            </p>
            <p>
              Every town also sends and takes passengers and mail.
              An industry that
              turns one thing into another makes nothing until you bring what
              it needs.
            </p>
          </details>
        </template>
        <p v-if="region && market === null">
          Your stations are listed under the map. Choose one, or any city on the map, to see what
          it makes and buys, or to pay for a new industry at your station.
        </p>
        <template v-for="(area, i) in industry">
          <section
            v-if="
              market === null
                ? !towns[i].hidden && !region
                : market === i
            "
            :id="'market-' + i"
            class="market"
          >
            <template v-if="market === null">
              <b>{{ towns[i].name }}</b> ·
              {{ stationSize(state.reach[i])?.name ?? 'Estimate' }}
            </template>
            <template v-else-if="state.stations[i] < 0">Estimate</template>
            <Supply :sim="sim" :state="state" :i="i" :area="area" :buys="area.buys.filter(orderly)" />
            <p v-if="market === i && state.stations[i] >= 0 && !callers.length" class="tip">
              No trains call here.
            </p>
            <TrainStrip
              v-if="market === i && callers.length"
              name="callers"
              title="Trains that call here"
              :trains="callers"
              :groups="groups"
              :bound="bound"
              :status="status"
              @view="inspectTrain"
            />
            <p v-if="state.wars[i]">
              <b>Rate war.</b> Deliveries here pay half, and no shops can be
              built. {{ warShare(i) }}
            </p>
            <p v-else-if="sim.doubled(state, i)">
              <b>Double rates.</b> Deliveries here pay double through
              {{ periodEnd }}.
            </p>
            <p v-if="state.engineShops[i] || state.shops[i]">
              {{ state.engineShops[i] ? 'Engine shop.' : 'Maintenance shop.' }}
              Trains that pass through cost less to keep as they age, through
              {{ periodEnd }}.
            </p>
            <p v-if="amenityKinds.some((kind) => state[kind][i])">
              {{
                amenityKinds
                  .filter((kind) => state[kind][i])
                  .map((kind) => amenities[kind].name + '.')
                  .join(' ')
              }}
              <template v-if="state.restaurants[i] || state.hotels[i]">
                Every rider who arrives here spends a little more.
              </template>
              <template
                v-for="kind in amenityKinds.filter(
                  (k) => state[k][i] && amenities[k].keeps,
                )"
              >
                The {{ amenities[kind].name.toLowerCase() }} keeps
                {{ keptAt(i, kind) }} from wasting away.
              </template>
            </p>
            <div v-if="state.stations[i] >= 0" class="buyers">
              <button
                v-if="larger(i)"
                :disabled="!!sim.enlargeError(state, i)"
                :title="sim.enlargeError(state, i)"
                @click="
                  improve(i, sim.enlarge, 'a ' + larger(i).name.toLowerCase())
                "
              >
                Upgrade to {{ larger(i).name.toLowerCase() }} ·
                {{ money(larger(i).price) }}
              </button>
              <button
                v-if="!state.engineShops[i]"
                :disabled="!!state.wars[i] || state.cash < engineShopPrice"
                @click="improve(i, sim.buildEngineShop, 'an engine shop')"
              >
                Engine shop · {{ money(engineShopPrice) }}
              </button>
              <button
                v-if="!state.engineShops[i] && !state.shops[i]"
                :disabled="!!state.wars[i] || state.cash < shopPrice"
                @click="improve(i, sim.buildShop, 'a maintenance shop')"
              >
                Maintenance shop · {{ money(shopPrice) }}
              </button>
              <template v-if="state.stations[i] >= 0">
                <button
                  v-for="kind in amenityKinds.filter(
                    (k) => !state[k][i] && sim.amenitySuits(state, i, k),
                  )"
                  :key="kind"
                  :disabled="
                    !!state.wars[i] ||
                    state.cash < amenities[kind].price
                  "
                  @click="
                    improve(
                      i,
                      (s, town) => sim.buildAmenity(s, town, kind),
                      'a ' + amenities[kind].name.toLowerCase(),
                    )
                  "
                >
                  {{ amenities[kind].name }} ·
                  {{ money(amenities[kind].price) }}
                </button>
              </template>
            </div>
            <p
              v-if="larger(i) && sim.enlargeError(state, i).includes('overlap')"
            >
              No room for a larger station here.
            </p>
            <p v-if="towns[i].rural">
              No town in reach, so no passengers or mail.
            </p>
            <details v-else :open="market === null">
              <summary>Start a passenger train</summary>
            <div class="buyers">
              <button
                v-for="{ name, j } in shownOf(destinations(i))"
                :key="j"
                :disabled="!connected(i, j)"
                @click="trade(i, j, 'Passengers')"
              >
                {{ name }}
              </button>
            </div>
            </details>
            <template v-for="site in new Set(area.sites)">
              <p>
                {{ site.name }}
                {{
                  area.sites.filter((other) => other === site).length > 1
                    ? '× ' + area.sites.filter((other) => other === site).length
                    : ''
                }}
                ·
                <span v-if="site.input">{{ site.input }} → </span
                >{{ site.output ?? 'Buys ' + site.takes?.join(', ') }}
              </p>
              <Chain
                :sim="sim"
                :state="state"
                :site="site"
                :from="state.stations[i] >= 0 ? state.stations[i] : towns[i].p"
                :here="i"
                :areas="industry"
                @view="inspectTown"
              />
              <div v-if="site.output" class="buyers">
                <button @click="inspectCargo(site.output)">
                  Show buyers on the map
                </button>
                <button v-if="site.input" @click="inspectCargo(site.input)">
                  Find {{ site.input }}
                </button>
                <button
                  v-for="{ name, j } in shownOf(
                    destinations(i, site.output).filter(({ j }) =>
                      connected(i, j),
                    ),
                  )"
                  :key="j"
                  @click="trade(i, j, site.output!)"
                >
                  Start a train to {{ name }}
                </button>
              </div>
            </template>
            <button
              v-if="region && !everywhere"
              @click="everywhere = true"
            >
              Show every destination
            </button>
            <details
              v-if="state.stations[i] >= 0 && (!region || market === i)"
            >
              <summary>Pay for a new industry</summary>
              <p>
                Your engineers pick a site within {{ siteRadius }} squares. Like
                any other, it can close or change later.
              </p>
              <template
                v-for="{ id, name, input, output, takes, quote } in ventures(i)"
              >
                <button :disabled="!!quote.error" @click="invest(i, id)">
                  {{ name }} · {{ money(quote.price) }}
                </button>
                <p>
                  {{ input ? input + ' → ' : '' }}{{ output ?? 'Buys ' + takes?.join(', ') }}.
                  {{
                    quote.error ||
                    (inReach(i, quote.p)
                      ? ''
                      : 'The site is outside this station’s area.')
                  }}
                </p>
              </template>
            </details>
          </section>
        </template>
        <p>
          Farms, mines and logging camps keep producing, and towns keep ordering. Larger towns and stations send more
          mail.
        </p>
      </template>
      <template v-else-if="tab === 'rivals'">
        <h2>Rivals</h2>
        <p v-if="state.competition === 'off'">
          No other railroads compete here. You choose rivals when you start a new
          game.
        </p>
        <p v-else-if="!state.rivals.length">
          No other railroad has opened yet. The first may appear after a year.
        </p>
        <div v-for="(rival, i) in state.rivals" class="market">
          <i
            class="swatch"
            role="img"
            aria-label="Color on the map"
            title="Color on the map"
            :style="{ background: rivalColors[i] }"
          ></i>
          <b>{{ rival.name }}</b>
          <p>
            President {{ rival.president }} · {{ money(rival.cash) }} in hand ·
            {{ rival.bonds.length }}
            {{ rival.bonds.length === 1 ? 'bond' : 'bonds' }}
          </p>
          <p v-if="rival.holders.anger >= warning && !sim.controls(rival)">
            Its stockholders are losing patience and may close it.
          </p>
          <p>
            Serves
            {{
              towns
                .filter((_, i) => rival.stations[i] >= 0)
                .map((town) => town.name)
                .join(', ')
            }}
          </p>
          <p>
            Shares at {{ perShare(rival.shares.price) }}. You hold
            {{ whole(rival.held) }} of {{ whole(rival.shares.total) }}, the company
            {{ whole(rival.shares.treasury) }} and the public
            {{ sim.publicShares(rival) }}.
            <template v-if="sim.controls(rival)"
              >You control this railroad.</template
            >
            <template v-else>More than half gives you control.</template>
          </p>
          <div class="buyers">
            <button
              v-if="!sim.tenderCost(rival)"
              :disabled="!!quoteStock(rival.id, true).error"
              @click="tradeShares(rival.id, rival.name, true)"
            >
              Buy {{ whole(lot) }} · {{ money(quoteStock(rival.id, true).amount) }}
            </button>
            <button
              v-else
              :disabled="sim.tenderCost(rival) > state.cash"
              @click="
                deal(
                  sim.tender(state, rival.id),
                  'You now own all of ' + rival.name + '.',
                )
              "
            >
              Buy all the rest at twice the price ·
              {{ money(sim.tenderCost(rival)) }}
            </button>
            <button
              :disabled="!rival.held"
              @click="tradeShares(rival.id, rival.name, false)"
            >
              Sell {{ whole(lot) }} · {{ money(quoteStock(rival.id, false).amount) }}
            </button>
          </div>
          <template v-if="sim.controls(rival)">
            <div class="buyers">
              <button
                :disabled="rival.cash < transfer"
                @click="
                  deal(
                    sim.takeCash(state, rival.id),
                    'Took ' + money(transfer) + ' from ' + rival.name + '.',
                  )
                "
              >
                Take {{ money(transfer) }}
              </button>
              <button
                :disabled="state.cash < transfer"
                @click="
                  deal(
                    sim.takeCash(state, rival.id, -transfer),
                    'Gave ' + money(transfer) + ' to ' + rival.name + '.',
                  )
                "
              >
                Give {{ money(transfer) }}
              </button>
              <button
                v-if="rival.bonds.length"
                :disabled="rival.cash < bondValue"
                @click="
                  deal(
                    sim.repayRivalBond(state, rival.id),
                    rival.name + ' repaid a bond.',
                  )
                "
              >
                Repay its bond · {{ money(bondValue) }}
              </button>
            </div>
            <label
              >Build from<select v-model="ordered(rival).from">
                <option
                  v-for="{ name, i } in settled"
                  :value="i"
                  :disabled="rival.stations[i] < 0"
                >
                  {{ name }}
                </option>
              </select></label
            >
            <label
              >to<select v-model="ordered(rival).to">
                <option :value="-1" disabled>Choose a town</option>
                <option
                  v-for="{ name, i } in settled"
                  :value="i"
                  :disabled="state.stations[i] >= 0 || !!sim.rivalAt(state, i)"
                >
                  {{ name }}
                </option>
              </select></label
            >
            <template v-if="ordered(rival).to >= 0">
              <p v-if="orderFor(rival).error">{{ orderFor(rival).error }}</p>
              <button
                :disabled="!!orderFor(rival).error"
                @click="
                  deal(
                    sim.orderTrack(
                      state,
                      rival.id,
                      ordered(rival).from,
                      ordered(rival).to,
                    ),
                    rival.name + ' has built the line.',
                  )
                "
              >
                Build with its cash · {{ money(orderFor(rival).price) }}
              </button>
            </template>
          </template>
        </div>
        <div v-for="feud in state.feuds" class="market">
          <b>{{ towns[feud.town].name }}</b>
          <p>
            {{
              feud.sides
                .map((id) => state.rivals.find((r) => r.id === id)?.name)
                .join(' and ')
            }}
            are fighting over this town. You can build there once one of them has
            it.
          </p>
        </div>
        <template v-for="(war, i) in state.wars">
          <div v-if="war" class="market">
            <b>Rate war in {{ towns[i].name }}</b>
            <p>
              Your service this period:
              {{ Math.round(playerShare(war) * 100) }}%.
              <b v-if="war.extra"
                >{{
                  state.rivals.find(({ id }) => id === war!.rival)!.name
                }}
                has {{ war.extra }} extra
                {{ war.extra === 1 ? 'train' : 'trains' }} here.</b
              >
              {{
                war.periods
                  ? 'The council can decide at the end of ' + periodEnd + '.'
                  : 'The council first votes at the end of ' +
                    periodEnd +
                    ', but cannot decide until the period after.'
              }}
            </p>
          </div>
        </template>
        <template v-if="state.competition !== 'off'">
          <p>
            You cannot cross a rival's track. Building into its station starts a
            rate war. Cutthroat rivals may build into yours, or buy enough of
            your shares to take you over. They pick towns where few of your
            trains call, and add trains to the fight while their money lasts.
          </p>
          <p>
            In a rate war deliveries to the town pay half. The council counts
            the carloads each railroad brings and takes away. Two thirds of them
            wins the town. If you lose, everything you have within three squares
            of the station is gone, trains included.
          </p>
        </template>
      </template>
      <template v-else-if="tab === 'books'">
        <h2>Company books</h2>
        <div class="row">
          Freight &amp; mail, all time · {{ state.loads }} loads<b>{{
            money(state.earned)
          }}</b>
        </div>
        <div class="row">
          Fares, all time · {{ state.passengers.riders }} riders<b>{{
            money(state.passengers.fares)
          }}</b>
        </div>
        <table>
          <thead>
            <tr>
              <td></td>
              <th v-for="y in report" scope="col">{{ y.year }}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Opening cash</th>
              <td v-for="y in report">{{ money(y.opening) }}</td>
            </tr>
            <tr v-for="a in operating">
              <th scope="row">{{ accountNames[a] }}</th>
              <td v-for="y in report">{{ money(y[a]) }}</td>
            </tr>
            <tr class="total">
              <th scope="row">Operating result</th>
              <td v-for="y in report">{{ money(operatingResult(y)) }}</td>
            </tr>
            <tr v-for="a in purchases">
              <th scope="row">{{ accountNames[a] }}</th>
              <td v-for="y in report">{{ money(y[a]) }}</td>
            </tr>
            <tr
              v-for="a in financing.filter(
                (a) =>
                  (a !== 'bonus' || scenario.frontier) &&
                  (a !== 'embezzled' || takings),
              )"
            >
              <th scope="row">{{ accountNames[a] }}</th>
              <td v-for="y in report">{{ money(y[a]) }}</td>
            </tr>
            <tr class="total">
              <th scope="row">Closing cash</th>
              <td v-for="y in report">{{ money(y.closing) }}</td>
            </tr>
          </tbody>
        </table>
        <p>
          The current year is to date. A fiscal period is two years, and this
          one ends with {{ periodEnd }}. Upkeep is billed at the end of each
          month. Bond interest is due each December, when cash below zero also
          costs 12%.
        </p>
        <Efficiency :sim="sim" :state="state" @train="inspectTrain" />
        <PeriodReport :sim="sim" :state="state" />
        <Achievements
          :sim="sim"
          :state="state"
          @town="visitStation"
          @train="inspectTrain"
          @replay="replaying = true"
        />
        <h2>Retirement</h2>
        <p>
          {{ career(state.level).name }} level, a career of
          {{ state.years }} years. Retiring now would bring this.
        </p>
        <CareerScore :result="result" :money="money" :takings="takings" />
        <p><button @click="leave">Retire now</button></p>
      </template>
      <template v-else-if="tab === 'shares'">
        <h2>The economy</h2>
        <p>{{ economy }} It can change each January.</p>
        <h2>Shares</h2>
        <p>
          <b>{{ perShare(state.shares.price) }} a share.</b> Your treasury holds
          {{ whole(state.shares.treasury) }} of {{ whole(state.shares.total) }}.
          {{ confidence }}
        </p>
        <p v-for="rival in raiders" class="tip">
          {{ rival.name }} holds {{ whole(rival.stake) }} of your shares. More than
          half would cost you the railway. Raise your treasury to
          {{ whole(state.shares.total / 2) }} to stop it.
        </p>
        <p>
          The price is set again at the end of {{ periodEnd }}, from what the
          railway is worth, now {{ money(sim.worth(state)) }}, and what it took
          in over the period.
        </p>
        <div class="buyers">
          <button
            :disabled="!!quoteStock(player, true).error"
            @click="tradeShares(player, 'your railway', true)"
          >
            Buy {{ whole(lot) }} · {{ money(quoteStock(player, true).amount) }}
          </button>
          <button
            :disabled="!state.shares.treasury"
            @click="tradeShares(player, 'your railway', false)"
          >
            Sell {{ whole(lot) }} · {{ money(quoteStock(player, false).amount) }}
          </button>
        </div>
        <p v-if="state.offer" class="tip">
          {{ towns[state.offer.town].name }} offers to buy {{ whole(lot) }} new shares
          at {{ perShare(state.offer.price) }}, until the end of
          {{ periodEnd }}.
          <button
            @click="deal(sim.acceptOffer(state), 'The new shares are sold.')"
          >
            Accept · {{ money(Math.round(state.offer.price * lot)) }}
          </button>
        </p>
        <h2>Bonds</h2>
        <p>
          {{ state.bonds.length }}
          {{ state.bonds.length === 1 ? 'bond' : 'bonds' }} of
          {{ money(bondValue) }} outstanding, costing
          {{ money(sim.yearlyInterest(state)) }} a year.
          {{ sim.bondError(state) }}
        </p>
        <div class="buyers">
          <button
            :disabled="!!sim.bondError(state)"
            @click="deal(sim.sellBond(state), 'Bond sold.')"
          >
            Sell a bond at {{ sim.nextRate(state) }}%
          </button>
          <button
            v-if="state.bonds.length"
            :disabled="state.cash < bondValue"
            @click="deal(sim.repayBond(state), 'Bond repaid.')"
          >
            Repay the {{ Math.max(...state.bonds) }}% bond
          </button>
          <button
            v-if="swapRate !== null"
            :disabled="state.cash < bondValue"
            @click="deal(sim.refinance(state), 'Bond refinanced.')"
          >
            Refinance the {{ Math.max(...state.bonds) }}% bond at
            {{ swapRate }}% · saves
            {{
              money(((Math.max(...state.bonds) - swapRate) * bondValue) / 100)
            }}
            a year
          </button>
          <button v-if="state.bonds.length" @click="bankrupt">
            Declare bankruptcy
          </button>
        </div>
      </template>
      <template v-else-if="tab === 'build'">
        <div class="buyers" role="group" aria-label="What to build">
          <button
            v-for="(name, id) in tools"
            :key="id"
            :class="{ on: tool === id }"
            :aria-pressed="tool === id"
            @click="((tool = id), (message = ''))"
          >
            {{ name }}
          </button>
        </div>
        <p v-if="hint" class="tip">{{ hint }}</p>
        <template v-if="siting && upgrading >= 0 && stationSpot >= 0">
          <h2>
            {{ towns[upgrading].name }}
            {{ stationSize(state.reach[upgrading]).name.toLowerCase() }}
          </h2>
          <template v-if="larger(upgrading)">
            <p>
              The blue outline shows what a
              {{ larger(upgrading).name.toLowerCase() }} would reach. Upkeep
              rises from
              {{ money(stationSize(state.reach[upgrading]).upkeep) }} to
              {{ money(larger(upgrading).upkeep) }} a year.
              {{
                towns[upgrading].rural
                  ? ''
                  : 'It draws more passengers and mail.'
              }}
            </p>
            <p v-if="sim.enlargeError(state, upgrading)">
              {{ sim.enlargeError(state, upgrading) }}
            </p>
            <button
              class="buy"
              :disabled="!!sim.enlargeError(state, upgrading)"
              @click="
                improve(
                  upgrading,
                  sim.enlarge,
                  'a ' + larger(upgrading).name.toLowerCase(),
                )
              "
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
            shows what the station would reach. It needs the middle of a town in
            its area to draw passengers and mail. Choose a station you own to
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
        <template v-else-if="!laying">
          <h2>Build a signal tower</h2>
          <p>
            Choose a square of your track between two stations. A tower divides
            the line there, so a second train can follow the first.
          </p>
          <p v-if="!state.dispatcher" class="tip">
            Signals are off, so a tower has no effect until you turn them on in
            the Signals tab.
          </p>
          <p v-if="spot >= 0 && sim.towerError(state, spot)">
            {{ sim.towerError(state, spot) }}
          </p>
          <button
            class="buy"
            :disabled="spot < 0 || !!sim.towerError(state, spot)"
            @click="buildTower"
          >
            Build a signal tower · {{ money(towerPrice) }}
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
      <template v-else>
        <p v-if="!state.trains.length && plan.length && !edited" class="tip">
          Your first train is ready to plan. {{ hint }}
          Choose a shipment below, then review the stops and buy the train.
        </p>
        <ShipList
          v-if="!edited"
          :sim="sim"
          :state="state"
          :engine="engine"
          :areas="industry"
          @ship="ship"
        />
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
            stop, and longer when their cars change. You can also add a stop by choosing a station on the
            map.
          </p>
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
            <button @click="proposeFirst">Cancel</button>
          </p>
        </template>
        <p v-else>Build a line between two places to start running trains.</p>
        <p><button @click="mode(true)">Back to construction</button></p>
      </template>
    </aside>
    <div class="railway">
      <div v-if="stops.length" class="lists">
        <button
          v-for="(n, name) in {
            trains: state.trains.length,
            stations: stops.length,
          }"
          :class="{ on: list === name }"
          :aria-pressed="list === name"
          @click="list = name"
        >
          {{ name === 'trains' ? 'Trains' : 'Stations' }} · {{ n }}
        </button>
      </div>
      <StationList
        v-if="list === 'stations' && stops.length"
        :sim="sim"
        :state="state"
        :areas="industry"
        @view="inspectTown"
      />

      <TrainList
        v-else-if="state.trains.length"
        :sim="sim"
        :state="state"
        :groups="groups"
        :shop="shop"
        :money="money"
        :status="status"
        :consist="consist"
        @view="inspectTrain"
        @edit="editTrains"
        @another="another"
        @replace="replaceAll"
      />
    </div>
  </main>
  <p class="heard" role="status">{{ message === heard ? '' : heard }}</p>
  <!-- Always on the page, so that screen readers notice a new message. -->
  <div class="message" :class="{ empty: !message }">
    <span role="status">{{ message }}</span>
    <button v-if="message" aria-label="Dismiss message" @click="message = ''">
      ×
    </button>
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
  <footer>
    {{
      elsewhere
        ? 'Autosave off · open in another tab'
        : saved
        ? 'Autosaves in this browser'
        : 'Autosave off · existing save unavailable'
    }}<span
      ><button aria-haspopup="dialog" @click="openMenu('new')">New game</button
      ><button @click="saveFile">Save to file</button
      ><button @click="picker?.click()">Load from file</button></span
    >
    <input
      ref="picker"
      type="file"
      accept=".json,application/json"
      hidden
      @change="loadFile"
    />
  </footer>
</template>
<style>
/* Stays at the foot of the window until the end of the page is in sight. */
.message {
  position: sticky;
  bottom: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 0 max(4vw, (100vw - 1320px)/2);
  padding: 8px 12px;
  background: #f5e8c6;
  border: 1px solid #cab993;
  border-left: 3px solid #ba792f;
}
.heard {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip-path: inset(50%);
}
.message.empty {
  padding: 0;
  border: 0;
}
.message button {
  padding: 4px 10px;
}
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
.lists {
  display: flex;
  gap: 4px;
  margin-top: 16px;
}
select.scenario {
  width: auto;
  max-width: 100%;
  margin: 0;
  font: bold 17px Georgia;
  color: #173e32;
  border: 1px solid #b4ad94;
  background: #fff9e7;
  cursor: pointer;
}
.bar {
  flex-wrap: wrap;
  gap: 8px;
}
.large-switch {
  margin-right: auto;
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
  padding: 5px;
  font-size: 12px;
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
aside td {
  padding: 9px 0;
  border-bottom: 1px solid #dacdae;
  text-align: right;
}
tbody th {
  text-align: left;
  font-weight: normal;
}
.total > * {
  font-weight: bold;
}
nav,
.towns {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 16px;
}
nav button {
  flex: 1 0 30%;
  padding: 9px 2px;
  font-size: 13px;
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
header,
main,
footer {
  padding: 20px max(4vw, (100vw - 1320px)/2);
  display: flex;
  align-items: center;
  gap: 4vw;
}
header {
  background: #163b32;
  color: #fff4ce;
  border-bottom: 5px solid #bd8a43;
}
header div:first-child,
.bar b {
  margin-right: auto;
}
header div:first-child {
  flex: 1;
}
h1,
h2,
strong,
.bar b,
article b {
  font-family: Georgia, serif;
}
h1,
h2 {
  margin: 5px 0 12px;
}
h1 {
  margin-bottom: 0;
  font-size: clamp(24px, 3vw, 42px);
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
  box-sizing: border-box;
  width: 100%;
  margin-top: 6px;
  padding: 9px;
  border: 1px solid #b4ad94;
  background: #fffdf3;
  color: inherit;
  font: 15px Arial;
}
header h1 button,
header form input {
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  border-bottom: 2px dashed transparent;
  font: inherit;
  text-align: left;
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
header form {
  margin-top: 5px;
  font: bold clamp(24px, 3vw, 42px) Georgia, serif;
}
header small {
  color: #efc578;
}
header strong button {
  min-height: 24px;
  margin: 0;
  padding: 0;
  border: 0;
  border-bottom: 2px dotted #efc578;
  font: inherit;
  color: inherit;
  background: none;
  cursor: pointer;
}
.sheet {
  position: relative;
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
main {
  display: grid;
  grid-template: auto 1fr / minmax(0, 1fr) 340px;
  align-items: start;
  gap: 0 24px;
}
aside {
  grid-area: 1 / 2 / 3;
}
section,
.railway {
  min-width: 0;
}
.bar,
.legend,
.row,
footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.speeds {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  row-gap: 6px;
  font: 13px Arial;
}
.speeds span {
  min-width: 98px;
  text-align: right;
}
.bar {
  margin-bottom: 12px;
  font-size: 22px;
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
  button:hover {
    background: #224439;
    color: white;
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
.tools {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
  font-size: 13px;
  margin-bottom: 12px;
}
.zoom {
  display: inline-flex;
  gap: 2px;
}
.tools select,
.tools button {
  width: auto;
  margin: 0;
  padding: 7px 9px;
  font-size: 14px;
}
.makes,
.takes {
  color: #173b32;
  padding: 3px 5px;
  font-size: 12px;
  background: #ffdc65;
}
.takes {
  background: #b8f5ff;
}
.ledger {
  font-size: 13px;
  margin-top: 12px;
}
.ledger th:first-child {
  text-align: left;
}
aside p button + button {
  margin-left: 4px;
}
#square-key {
  background: #203f36;
  color: #fff6db;
  padding: 9px 12px;
  font: 13px/1.4 Arial;
  outline: 3px solid #534735;
}
#square-key b {
  color: #ffd47c;
  margin-right: 8px;
  font-family: monospace;
}
#map:focus-visible {
  outline: 5px solid #b44317;
}
#map.inspect {
  cursor: pointer;
}
#map canvas {
  display: block;
  max-width: 100%;
}
aside nav {
  scroll-margin-top: 20px;
}
#map {
  /* The canvas must not hold the map at a size it had before. */
  min-height: 0;
  outline: 3px solid #534735;
  cursor: crosshair;
}
.legend,
footer {
  font: 13px monospace;
  padding-top: 15px;
}
aside .help {
  float: right;
  width: 32px;
  height: 32px;
  margin: 0 0 6px 8px;
  padding: 0;
  border-radius: 50%;
  font: bold 17px Georgia;
}
@media (pointer: coarse) {
  aside .help {
    width: 40px;
    height: 40px;
  }
}
aside {
  width: 340px;
  background: #fff9e7;
  padding: 20px;
  border: 1px solid #cab993;
  box-shadow: 0 4px 0 #d8cbb0;
}
.signals i {
  display: inline-block;
  width: 10px;
  height: 10px;
  margin-right: 7px;
  border: 2px solid #28382d;
  border-radius: 50%;
}
.signals.lit i {
  background: #4fc06a;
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
.buyers + .buy {
  margin-top: 14px;
}
.stepper button {
  padding: 4px 16px;
  font-size: 22px;
}
/* Beside the map the panel stays in sight and scrolls by itself. The line for
   messages is below it. */
@media (min-width: 901px) {
  aside {
    position: sticky;
    top: 12px;
    max-height: calc(100vh - 76px);
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  .dispatching {
    position: sticky;
    bottom: -20px;
  }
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
  width: 100%;
  border: none;
  border-bottom: 1px solid #dacdae;
  padding: 14px 7px;
  text-align: left;
  gap: 6px;
}
.chosen {
  background: #f4dc9e;
  color: #582d14;
  box-shadow: inset 4px 0 #af481d;
}
article {
  margin-top: 20px;
  font-size: 19px;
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
  cursor: default;
}
footer {
  border-top: 1px solid #c8bd9e;
}
aside td {
  padding-left: 10px;
}
footer span {
  display: flex;
  gap: 8px;
}
@media (max-width: 900px) {
  main {
    display: block;
  }
  aside {
    width: 100%;
    margin-top: 18px;
  }
  header {
    flex-wrap: wrap;
    gap: 14px;
    justify-content: space-between;
  }
  header div:first-child {
    flex: 1 0 100%;
  }
  strong {
    font-size: 18px;
  }
  .bar {
    font-size: 17px;
  }
  .bar button {
    padding: 8px;
  }
  .legend {
    font-size: 11px;
  }
  footer,
  footer span {
    flex-wrap: wrap;
  }
  footer {
    gap: 8px;
  }
  header {
    padding-block: 12px;
  }
  /* The switch for the large map shares the row of the scenario. */
  .bar select.scenario {
    flex: 1 1 0;
    min-width: 0;
  }
  header div:not(:first-child) {
    flex: 1 0 28%;
    min-width: 0;
  }
  header small {
    font-size: 10px;
    letter-spacing: 0;
  }
  /* Smaller letters make an iPhone zoom in on the field. */
  select,
  .tools select,
  .finder input,
  .christen input {
    font-size: 16px;
  }
}
@media (pointer: coarse) {
  button,
  .tools button,
  .buyers button,
  .towns button,
  select {
    min-height: 40px;
  }
}
/* A phone on its side: the page shows below the map and beside it, so there is
   always somewhere to scroll. */
@media (max-height: 500px) {
  #map {
    width: min(100%, 70vh * var(--ratio));
    width: min(100%, 70dvh * var(--ratio));
    margin: 0 auto;
  }
}
/* Seven figures and a sign do not fit a third of the narrowest phones. */
@media (max-width: 360px) {
  html:not(.large) header strong {
    font-size: 15px;
  }
}
</style>
