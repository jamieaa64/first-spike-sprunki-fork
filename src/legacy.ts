// Readers for saves from versions 1 through 12. Each step brings a save one
// version forward, and the last one hands over to restore in sim.ts. Nothing
// here runs for a current save.
import { accounts, closing, months, openBook } from './books.ts'
import { normalClimate, sharePrice, sharesIssued } from './finance.ts'
import { capacity, markets, type Catchment } from './market.ts'
import { passengerOffice, seats } from './passengers.ts'

// Versions 1 through 4 stored a position in this list.
const engineOrder = ['sparrow', 'red-swift']
const player = 'player'
type Track = [number, number, string, boolean]
type World = {
  id: string
  townIds: string[]
  demand: number[]
  calendar: { year: number; secondsPerMonth: number; epoch: number }
  areas: (stations: number[]) => Catchment[]
  settle: (s: any, t: any) => void
  worth: (s: any) => number
  rivalWorth: (rival: any) => number
  networks: (s: { stations: number[]; track: Track[] }) => number[]
}
// Old shapes are only as reliable as the file they came from. The result is
// checked in full by restore.
type Old = any

// Version 2 had freight services but no goods. Trains keep their per-car rate.
// Unserved or incompatible commodities fall back to mail.
export function addGoods(s: Old, world: World) {
  const areas = world.areas(s.stations)
  s.markets = markets(areas)
  s.passengers = passengerOffice(world.demand)
  const supported = new Set<number>()
  for (let pass = 0; pass < areas.length; pass++)
    for (const t of s.trains) {
      const site = areas[t.a].sites[0]
      if (
        (!site.input || supported.has(t.a)) &&
        areas[t.b].sites[0].input === site.output
      )
        supported.add(t.b)
    }
  for (const t of s.trains) {
    const { input, output } = areas[t.a].sites[0]
    t.cargo =
      (!input || supported.has(t.a)) && areas[t.b].buys.includes(output)
        ? output
        : 'Mail'
    t.cars = 1
    t.loaded = 0
    t.trips = 0
    t.revenue = 0
    t.elapsed = Math.floor(t.elapsed) % (2 * t.duration)
  }
  for (const t of s.trains)
    if (t.elapsed < t.duration) {
      const buyer = s.markets[t.b]
      const site = areas[t.b].sites.find((f) => f.input === t.cargo)
      const inbound = s.trains.reduce(
        (n: number, o: Old) =>
          n + (o.b === t.b && o.cargo === t.cargo ? o.loaded : 0),
        0,
      )
      const room = site ? capacity - buyer.stock[site.output] - inbound : 1
      t.loaded = Math.max(
        0,
        Math.min(1, s.markets[t.a].stock[t.cargo], buyer.orders[t.cargo], room),
      )
      s.markets[t.a].stock[t.cargo] -= t.loaded
      buyer.orders[t.cargo] -= t.loaded
      if (!t.loaded) t.elapsed = 0
    }
  return s
}

export function modernize(s: Old, world: World) {
  // Saves from the single-map release predate scenario IDs.
  if (s.scenarioId === undefined) s.scenarioId = 'iron-valley'
  if (s.scenarioId !== world.id)
    throw Error('Save belongs to a different scenario')
  if (s.version === undefined) {
    if (s.passengers === undefined) {
      if (s.trains.some((t: Old) => t.cargo === 'Passengers'))
        throw Error('Missing passenger ledger')
      s.passengers = passengerOffice(world.demand)
    }
    addIdentities(s, world)
  }
  if (s.version === 5) addCosts(s)
  if (s.version === 6) addStops(s)
  if (s.version === 7) addShops(s)
  if (s.version === 8) addPriority(s)
  if (s.version === 9) addSizes(s, world)
  if (s.version === 10) addSignals(s, world)
  if (s.version === 11) addRivals(s)
  if (s.version === 12) addFinance(s, world)
}

// Everything in versions 3 and 4 belonged to the player and had no date.
// The calendar starts now and prior cash becomes the opening balance.
function addIdentities(s: Old, world: World) {
  s.version = 5
  s.towns = [...world.townIds]
  s.calendar = { ...world.calendar, epoch: Math.floor(s.time) }
  s.books = [openBook(s.cash)]
  s.stationOwners = s.stations.map((p: number) => (p >= 0 ? player : null))
  s.track = s.track.map(([a, b]: number[]) => [a, b, player])
  s.trains.forEach((t: Old, i: number) => {
    t.id = i + 1
    t.owner = player
    t.engine = engineOrder[t.engine]
  })
  s.nextTrain = s.trains.length + 1
}

// Costs start now. Existing engines count as new, and nothing is charged for
// the years before.
function addCosts(s: Old) {
  s.version = 6
  s.books = s.books.map((book: Old) => ({ ...openBook(0), ...book }))
  s.served = s.towns.map((_: string, i: number) =>
    s.trains.some((t: Old) => t.trips > 0 && (t.a === i || t.b === i)),
  )
  for (const t of s.trains) {
    t.bought = months(s.calendar, s.time)
    t.receipts = [0, 0]
  }
}

// Version 7 divides all money by ten and gives trains a list of stops. A
// freight train still returns empty until its route is changed.
function addStops(s: Old) {
  const tenth = (n: number) => Math.round(n / 10)
  const targets = s.books.map((_: Old, i: number) =>
    tenth(s.books[i + 1]?.opening ?? s.cash),
  )
  s.books = s.books.map((old: Old, i: number) => {
    const book = openBook(tenth(old.opening))
    for (const a of accounts) book[a] = tenth(old[a] ?? 0)
    // Rounding can leave a dollar or two. The largest account absorbs it.
    const largest = accounts.reduce((m, a) =>
      Math.abs(book[a]) > Math.abs(book[m]) ? a : m,
    )
    const gap = targets[i] - closing(book)
    if (!(Math.abs(gap) <= accounts.length)) throw Error('Invalid save')
    book[largest] += gap
    return book
  })
  s.cash = tenth(s.cash)
  s.earned = tenth(s.earned)
  s.passengers.fares = tenth(s.passengers.fares)
  const now = Math.floor(s.time)
  s.trains = s.trains.map((t: Old) => {
    const riders = t.cargo === 'Passengers'
    const cars = Array.from({ length: t.cars }, () => t.cargo)
    const returning = t.elapsed >= t.duration
    const elapsed = t.elapsed - (returning ? t.duration : 0)
    const [from, to] = returning ? [t.b, t.a] : [t.a, t.b]
    const size = riders ? seats : 1
    return {
      id: t.id,
      owner: t.owner,
      engine: t.engine,
      bought: t.bought,
      stops: [
        { town: t.a, cars, wait: riders ? 'none' : 'any' },
        { town: t.b, cars: riders ? [...cars] : [], wait: 'none' },
      ],
      at: returning ? 1 : 0,
      moving: riders || returning || t.loaded > 0,
      path: returning ? [...t.path].reverse() : t.path,
      elapsed,
      duration: t.duration,
      cars: (returning && !riders ? [] : cars).map(
        (cargo: string, i: number) => {
          const amount = Math.min(size, Math.max(0, t.loaded - i * size))
          return {
            cargo,
            load: amount
              ? { from, to, amount, since: now - elapsed, pay: t.pay / 10 }
              : null,
          }
        },
      ),
      revenue: tenth(t.revenue),
      trips: t.trips,
      receipts: t.receipts.map(tenth),
    }
  })
  s.version = 7
}

// Version 8 adds maintenance shops and double rates at new stations. Existing
// stations count as long established.
function addShops(s: Old) {
  s.opened = s.stations.map((p: number) => (p >= 0 ? -1 : null))
  s.shops = s.stations.map(() => false)
  for (const t of s.trains) t.serviced = -1
  s.version = 8
}

// Version 9 adds priority shipments.
function addPriority(s: Old) {
  s.books = s.books.map((book: Old) => ({ ...openBook(0), ...book }))
  s.seed = Math.floor(s.time) + 1
  s.priority = null
  s.lastFee = 0
  for (const t of s.trains) t.priority = false
  s.version = 9
}

// Version 10 adds station sizes and engine shops. Every station was a depot.
// Each separate network gets one engine shop, so it can still start trains.
function addSizes(s: Old, world: World) {
  s.reach = s.stations.map((p: number) => (p >= 0 ? 1 : 0))
  s.engineShops = world.networks(s).map((label, i) => label === i)
  s.version = 10
}

// Version 11 adds signals. Older networks were laid out for trains that pass
// through each other, so they start with signals off.
function addSignals(s: Old, world: World) {
  s.track = s.track.map(([a, b, owner]: Old[]) => [a, b, owner, false])
  s.towers = []
  s.dispatcher = false
  for (const t of s.trains) {
    t.last = t.path[0]
    t.held = null
    t.paused = false
    world.settle(s, t)
  }
  s.version = 11
}

// Version 12 adds rivals. Older railways keep the valley to themselves.
function addRivals(s: Old) {
  s.competition = 'off'
  s.rivals = []
  s.wars = s.stations.map(() => null)
  s.news = null
  s.version = 12
}

// Version 13 adds bonds and stock. Older railways have no debt, and hold half
// of their own shares, so their stockholders cannot replace the president.
function addFinance(s: Old, world: World) {
  for (const book of s.books) book.bonds = book.shares = 0
  s.climate = normalClimate
  s.bonds = []
  s.bankruptcies = 0
  s.receivership = false
  s.offer = null
  s.dismissed = false
  for (const rival of s.rivals) {
    rival.revenue = 0
    rival.bonds = 0
    rival.held = 0
    rival.shares = { total: sharesIssued, treasury: 0, price: 1 }
    rival.shares.price = sharePrice(world.rivalWorth(rival), 0, sharesIssued)
  }
  s.shares = { total: sharesIssued, treasury: 0, price: 1 }
  const price = sharePrice(world.worth(s), 0, sharesIssued)
  s.shares = { total: sharesIssued, treasury: sharesIssued / 2, price }
  s.holders = { average: price, anger: 0 }
  s.version = 13
}
