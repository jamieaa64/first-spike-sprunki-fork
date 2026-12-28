// Trains at work: buying, loading, arriving and being paid.
import {
  type Stop,
  type Train,
  type Call,
  callTime,
  longestStand,
  stopTime,
  type TrainType,
  copyStops,
  couple,
  firstCars,
  changeTime,
  maxCars,
  readyToLeave,
  carSize,
  nameBonus,
  recordMargin,
  titleOf,
  trainNameLimit,
  type Car,
  type Load,
} from '../rules/trains.ts'
import { player, type State, type StatePart } from './state.ts'
import type { Arrival } from '../rules/arrivals.ts'
import { achieve } from './achievements.ts'
import { months, period, date } from '../rules/books.ts'
import { engineModel, upkeep, forSale } from '../engines/engines.ts'
import { type Traffic, rate } from '../rules/pay.ts'
import { called } from '../rules/iron.ts'
import { becomes, capacity, maxOrders } from '../rules/market.ts'
import { carries } from '../rules/priority.ts'
import { count, queueLimit } from '../rules/supply.ts'
import { amenities, amenityKinds } from '../rules/stations.ts'
import { averageMph } from '../rules/units.ts'
import { revenueShare } from '../rules/career.ts'
import { quip } from '../rules/surprises.ts'
import type { SchedulesPart } from './schedules.ts'
import type { RoutesPart } from './routes.ts'
import type { SignalsPart } from './signals.ts'
import type { PlacesPart } from './places.ts'
import type { PriorityPart } from './priority.ts'
import type { LandPart } from './land.ts'

export function createTrains({
  towns,
  stock,
  firstYear,
  span,
  distance,
  favor,
  x,
  y,
  post,
  report,
  nameOf,
  year,
  quiet,
  areaOf,
  spot,
  premium,
  settledWithin,
  pathBetween,
  tripTime,
  here,
  route,
  pathLength,
  covered,
  signalTrains,
  signal,
  segment,
  service,
  startingShop,
  supplies,
  destination,
  itinerary,
  longest,
  planError,
  transfer,
  consists,
  fee,
  closePriority,
}: LandPart &
  StatePart &
  PlacesPart &
  RoutesPart &
  SignalsPart &
  SchedulesPart &
  PriorityPart) {
  function pause(s: State, id: number, paused: boolean) {
    const t = s.trains.find((t) => t.id === id)
    if (!t) return false
    t.paused = paused
    return true
  }

  function dispatch(s: State, stops: Stop[], engine: string, type: TrainType = 'limited') {
    const { error, price } = service(s, stops, engine, type)
    if (error) return false
    post(s, 'equipment', -price)
    const shop = startingShop(s, stops)
    const at = stops.findIndex((stop) => stop.town === shop)
    const next = stops[(at + 1) % stops.length].town
    const path = pathBetween(s, shop, next)
    // A new train is built with its cars.
    const cars = at < 0 ? [] : couple([], firstCars(stops, at))
    const train: Train = {
      id: s.nextTrain++,
      name: '',
      nameable: false,
      left: Math.floor(s.time),
      owner: player,
      engine,
      bought: months(s.calendar, s.time),
      serviced: -1,
      priority: false,
      stops: copyStops(stops),
      type,
      via: -1,
      sent: -1,
      at,
      moving: false,
      last: s.stations[shop],
      held: null,
      forced: false,
      broken: 0,
      changing: 0,
      aside: false,
      paused: false,
      path,
      elapsed: 0,
      duration: tripTime(
        s,
        path,
        engineModel(engine)!,
        cars.length,
      ),
      cars,
      revenue: 0,
      trips: 0,
      receipts: [0, 0],
      upkeep: [0, 0],
      waits: [0, 0],
      run: [0, 0],
      loaded: [0, 0],
    }
    s.trains.push(train)
    stand(s, train, Math.floor(s.time))
    signalTrains(s, Math.floor(s.time))
    return true
  }

  // Loads that can still be picked up for a buyer. Inbound materials reserve
  // warehouse space until they are converted into finished goods.
  function available(s: State, from: number, to: number, cargo: Traffic) {
    if (cargo === 'Passengers') return s.passengers.waiting[from]
    const buyer = s.markets[to],
      made = becomes(areaOf(s, to).sites, cargo)
    const inTransit = s.trains
      .flatMap((t) => t.cars)
      .filter((car) => car.cargo === cargo && car.load?.to === to).length
    const room = made
      ? capacity - buyer.stock[made] - inTransit
      : capacity
    return Math.max(
      0,
      Math.min(s.markets[from].stock[cargo], buyer.orders[cargo], room),
    )
  }

  // One second at a station: change cars, load what there is, leave if ready.
  // Loading waits until the cars are changed.
  function stand(s: State, t: Train, second: number) {
    let next = t.stops[0].town
    // One sent elsewhere waits for no more loads.
    const away =
      t.sent >= 0 && route(s, here(t), s.stations[t.sent]).length > 1
    if (!away) t.sent = -1
    if (t.at >= 0) {
      const { calls, i } = itinerary(s, t)
      const stop = calls[i]
      next = calls[(i + 1) % calls.length].town
      if (t.type !== 'limited') readdress(s, t, calls, i)
      // A closed buyer can leave loads aboard for longer than was planned.
      const listed = t.cars.length ? stop.cars : firstCars(calls, i)
      const cars = couple(t.cars, listed, stop.drop).slice(0, maxCars)
      t.changing = Math.min(
        longestStand,
        Math.max(0, t.changing - 1) + changeTime(t.cars, cars),
      )
      t.cars = cars
      if (t.changing) return
      for (const car of t.cars) board(s, calls, i, car, second)
      // Nor does a train wait for goods that nobody makes or buys any more.
      const hopeful = t.cars.filter(
        ({ cargo, load }) =>
          load ||
          (supplies(s, stop.town).includes(cargo) &&
            destination(s, calls, i, cargo) >= 0),
      )
      if (t.paused || (!away && !readyToLeave(stop.wait, hopeful))) return
    } else {
      t.changing = 0
      t.cars = t.cars.filter((car) => car.load)
    }
    t.priority =
      !!s.priority &&
      s.priority.stocked[s.stations.indexOf(here(t))] &&
      carries(t.cars, s.priority)
    const town = s.stations.indexOf(here(t))
    if (s.wars[town])
      for (const { cargo, load } of t.cars)
        if (load?.from === town)
          s.wars[town].service[0] += load.amount / carSize(cargo)
    t.path = route(s, here(t), s.stations[away ? t.sent : next])
    t.duration = tripTime(s, t.path, engineModel(t.engine)!, t.cars.length)
    t.elapsed = 0
    t.moving = true
    t.left = second
    // Every departure waits for the signal, often for no time at all.
    t.last = t.path[0]
    t.held = second
  }

  // New track can take a train past the station a load is for. It then goes to
  // the next one that takes it.
  function readdress(s: State, t: Train, calls: Call[], i: number) {
    for (const car of t.cars) {
      const { load, cargo } = car
      if (!load || calls.some(({ town }) => town === load.to)) continue
      const to = destination(s, calls, i, cargo)
      if (to < 0 || to === load.from) {
        unload(s, t, car)
        continue
      }
      if (cargo !== 'Passengers') {
        const [old, now] = [s.markets[load.to].orders, s.markets[to].orders]
        old[cargo] = Math.min(maxOrders, old[cargo] + load.amount)
        now[cargo] = Math.max(0, now[cargo] - load.amount)
      }
      load.to = to
    }
  }

  function board(
    s: State,
    calls: Call[],
    i: number,
    car: Car,
    second: number,
  ) {
    const from = calls[i].town
    const { cargo, load } = car
    if (load && load.from !== from) return
    const to = load?.to ?? destination(s, calls, i, cargo)
    if (to < 0) return
    const amount = Math.min(
      carSize(cargo) - (load?.amount ?? 0),
      available(s, from, to, cargo),
    )
    if (!amount) return
    if (load) load.amount += amount
    else car.load = { from, to, amount, since: second }
    if (cargo === 'Passengers') s.passengers.waiting[from] -= amount
    else {
      s.markets[from].stock[cargo] -= amount
      s.markets[to].orders[cargo] -= amount
    }
  }

  // Takes a load off without delivering it. A buyer's order opens again. Goods
  // and riders are saved only if the train has not left their station.
  // Whether a load taken off now goes back where it came from.
  function returns(s: State, t: Train, { from }: Load) {
    // A train held at its departure signal is still in the station.
    const place = !t.moving ? here(t) : t.held === null ? -1 : t.last
    return place === s.stations[from]
  }

  function unload(s: State, t: Train, car: Car) {
    if (!car.load) return
    const { from, to, amount } = car.load
    const saved = returns(s, t, car.load)
    // It was counted as taken away when the train set out.
    const war = s.wars[from]
    if (saved && t.moving && war)
      war.service[0] = Math.max(0, war.service[0] - amount / carSize(car.cargo))
    if (car.cargo === 'Passengers') {
      const { waiting } = s.passengers
      if (saved) waiting[from] = Math.min(queueLimit, waiting[from] + amount)
    } else {
      const { orders } = s.markets[to]
      const { stock } = s.markets[from]
      orders[car.cargo] = Math.min(maxOrders, orders[car.cargo] + amount)
      if (saved)
        stock[car.cargo] = Math.min(capacity, stock[car.cargo] + amount)
    }
    car.load = null
  }

  // A new route takes effect at the next station. Loads the new route can
  // still deliver stay aboard. Cars are free.

  function rerouteError(
    s: State,
    t: Train,
    stops: Stop[],
    type = t.type,
  ) {
    const error = planError(s, stops, type)
    if (error) return error
    const { town, stops: calls, found, keeps } = transfer(s, t, stops, type)
    if (found < 0 && !pathBetween(s, town, stops[0].town).length)
      return 'No track leads from this train to the first stop.'
    let most = 0
    // Empty cars come along only to a stop on the route.
    const kept = t.cars
      .map((car) => (keeps(car) ? car : { ...car, load: null }))
      .filter((car) => found >= 0 || (car.load && car.load.to !== town))
    consists(s, calls, kept, Math.max(0, found), (cars) => {
      most = Math.max(most, cars.length)
    })
    if (most > maxCars)
      return (
        'With the loads aboard, this train would pull more than ' +
        maxCars +
        ' cars.'
      )
    return ''
  }

  // The cars whose loads a new route would lose. Loads taken on where the train
  // still stands go back to the station instead.
  function losses(s: State, t: Train, stops: Stop[], type = t.type) {
    const { keeps } = transfer(s, t, stops, type)
    return t.cars.filter(
      (car) => car.load && !keeps(car) && !returns(s, t, car.load),
    )
  }

  function reroute(s: State, id: number, stops: Stop[], as?: TrainType) {
    const t = s.trains.find((t) => t.id === id)
    if (!t) return false
    const type = as ?? t.type
    if (rerouteError(s, t, stops, type)) return false
    const { stops: calls, found, keeps } = transfer(s, t, stops, type)
    for (const car of t.cars) if (!keeps(car)) unload(s, t, car)
    t.stops = copyStops(stops)
    t.type = type
    if (t.moving) t.sent = -1
    // The stop it is at, or the one before the station ahead.
    const n = calls.length
    const place = found < 0 ? null : calls[(found + (t.moving ? n - 1 : 0)) % n]
    t.at = place?.at ?? (t.moving ? -2 : -1)
    t.via = place?.via ? place.town : -1
    return true
  }

  // Where a train on the line can be turned: the square ahead of it, or the
  // signal it waits at, and the square behind that.
  function turningPoint(s: State, t: Train) {
    let k = t.path.indexOf(t.last)
    // One just turned has yet to leave its square.
    if (t.held === null && t.elapsed > 0) {
      const along = covered(s, t, t.elapsed / t.duration)
      // Never past the signal ahead, which has not let it by.
      const end = t.path.indexOf(segment(s, t).to.p)
      k++
      while (k < end && pathLength(t.path.slice(0, k + 1)) < along) k++
    }
    return { k, squares: [t.path[k], t.path[k - 1] ?? t.path[k + 1]] }
  }

  function wayTo(s: State, t: Train, town: number) {
    const end = s.stations[town]
    if (!(end >= 0)) return []
    const from = t.moving ? turningPoint(s, t).squares : [here(t)]
    return (
      from.map((p) => (p === end ? [] : route(s, p, end))).find((path) => path.length > 1) ?? []
    )
  }

  function sendError(s: State, t: Train, town: number) {
    if (!(s.stations[town] >= 0)) return 'You have no station there.'
    if (t.broken) return 'This train has broken down. Wait until it runs again.'
    const bound = t.moving ? t.path.at(-1) : here(t)
    if (bound === s.stations[town])
      return t.moving ? 'It is on its way there now.' : 'It is there now.'
    if (!wayTo(s, t, town).length) return 'No track leads there from this train.'
    return ''
  }

  // Sends a train to any station of the railway, as the original's change of
  // destination and priority orders do. One on the line turns where it is, and
  // one at a station leaves as soon as its cars are ready. It then goes on with
  // its route.
  function send(s: State, id: number, town: number) {
    const t = s.trains.find((t) => t.id === id)
    if (!t || sendError(s, t, town)) return false
    if (t.moving) {
      const path = wayTo(s, t, town)
      const { k } = turningPoint(s, t)
      const [start] = path
      const model = engineModel(t.engine)!
      // It starts again from a whole square, so the way to that square is added to
      // the trip. Otherwise turning it over and over would move it for nothing.
      const gone = t.elapsed / t.duration
      const skipped =
        t.held === null && t.elapsed > 0
          ? Math.abs(
              pathLength(t.path.slice(0, t.path.indexOf(start) + 1)) -
                covered(s, t, gone),
            )
          : 0
      const owed =
        (skipped / pathLength(t.path)) * t.duration +
        Math.max(0, t.duration - tripTime(s, t.path, model, t.cars.length)) * (1 - gone)
      countRun(s, t, pathLength(t.path.slice(0, k + 1)))
      // It asks again before it enters another block.
      const stop = t.held !== null || signal(s, start)
      t.path = path
      t.elapsed = 0
      t.duration = tripTime(s, path, model, t.cars.length) + Math.round(owed)
      t.last = start
      t.held = stop ? (t.held ?? Math.floor(s.time)) : null
      if (stop) t.forced = false
      t.aside = false
    }
    t.sent = town
    return true
  }

  const age = (s: State, t: Train, month = months(s.calendar, s.time)) =>
    Math.floor((month - t.bought) / 12)

  // Whether the train has passed a maintenance shop this fiscal period.
  const serviced = (s: State, t: Train, month = months(s.calendar, s.time)) =>
    t.serviced >= 0 && period(t.serviced) === period(month)

  const yearlyUpkeep = (s: State, t: Train, month?: number) =>
    upkeep.train(longest(s, t.stops, t.type), age(s, t, month), serviced(s, t, month))

  // The new engine takes over at once, as in the original. The train keeps its
  // place on the line and its load.
  function replaceEngine(s: State, id: number, engine: string) {
    const t = s.trains.find((t) => t.id === id),
      model = engineModel(engine)
    if (!t || !model || !stock.includes(model) || !forSale(model, year(s)) || model.price > s.cash)
      return false
    const duration = tripTime(s, t.path, model, t.cars.length)
    const before = t.moving ? segment(s, t) : null
    post(s, 'equipment', -model.price)
    t.engine = engine
    if (!before) t.elapsed = t.elapsed && duration
    t.duration = duration
    if (before) {
      // It stays on the same stretch, short of the signal ahead.
      const { from, to } = segment(s, t)
      const run = t.elapsed - before.from.time
      const share = run / Math.max(1, before.to.time - before.from.time)
      const along =
        run && Math.max(1, Math.round(share * (to.time - from.time)))
      t.elapsed = Math.max(from.time, Math.min(to.time - 1, from.time + along))
    }
    t.bought = months(s.calendar, s.time)
    t.broken = 0
    return true
  }

  // Anything aboard earns nothing.
  function retire(s: State, id: number) {
    const i = s.trains.findIndex((t) => t.id === id)
    if (i < 0) return false
    for (const car of s.trains[i].cars) unload(s, s.trains[i], car)
    s.trains.splice(i, 1)
    return true
  }

  function advance(
    s: State,
    t: Train,
    second: number,
    arrived?: (arrival: Arrival) => void,
  ) {
    if (t.broken) {
      t.broken--
      return
    }
    if (t.aside) return
    t.elapsed++
    const { to } = segment(s, t)
    if (t.elapsed < to.time) return
    t.elapsed = to.time
    if (to.p === t.path.at(-1)) return arrive(s, t, second, arrived)
    t.last = to.p
    t.held = second
    t.forced = false
  }

  // Counts the leg just run, before anything is unloaded.
  function countRun(s: State, t: Train, length = pathLength(t.path)) {
    const run = length * t.cars.length
    const loaded =
      length *
      t.cars.reduce(
        (sum, { cargo, load }) => sum + (load?.amount ?? 0) / carSize(cargo),
        0,
      )
    s.work[0].run += run
    s.work[0].loaded += loaded
    t.run[0] += run
    t.loaded[0] += loaded
  }

  function arrive(
    s: State,
    t: Train,
    second: number,
    arrived?: (arrival: Arrival) => void,
  ) {
    const takings = t.revenue
    const delivered: Arrival['delivered'] = {}
    countRun(s, t)
    t.moving = false
    t.forced = false
    const town = s.stations.indexOf(here(t))
    const next = (t.at + 1) % t.stops.length
    // One more than it stands, as this second counts.
    t.changing = stopTime + 1
    if (t.sent >= 0) {
      const n = t.stops.length
      const from = Math.max(-1, t.at) + 1
      const turn = t.stops.findIndex((_, k) => t.stops[(from + k) % n].town === town)
      t.via = -1
      if (turn >= 0) t.at = (from + turn) % n
      else if (t.at < 0) t.at = -1
      else t.via = town
      t.sent = -1
      sellHere(s, t, town)
    } else if (t.at === -2) t.at = -1
    else if (t.type !== 'limited' && t.stops[next].town !== town) {
      t.via = town
      t.changing = callTime + 1
    } else {
      t.at = next
      t.via = -1
    }
    if (
      s.shops.some(
        (shop, i) =>
          (shop || s.engineShops[i]) && t.path.includes(s.stations[i]),
      )
    )
      t.serviced = months(s.calendar, second)
    if (t.priority && s.priority) {
      t.priority = false
      s.priority.stocked[town] = true
      if (town === s.priority.to) {
        const paid = fee(s, second)
        post(s, 'priority', paid)
        t.revenue += paid
        t.receipts[0] += paid
        closePriority(s, paid)
      }
    }
    timeTrip(s, t, town, second)
    let paid = false
    for (const car of t.cars)
      if (car.load?.to === town) {
        const { cargo, load } = car
        deliver(s, t, cargo, load, second)
        delivered[cargo] =
          (delivered[cargo] ?? 0) +
          load.amount / (cargo === 'Passengers' ? 1 : carSize(cargo))
        car.load = null
        paid = true
      }
    // Sent elsewhere after its route changed, it has no more use for a load that
    // neither this town nor its route takes.
    if (t.type === 'limited')
      for (const car of t.cars)
        if (car.load && !t.stops.some((stop) => stop.town === car.load!.to))
          unload(s, t, car)
    if (paid) t.trips++
    if (paid || t.revenue > takings)
      arrived?.({
        train: t.id,
        station: town,
        delivered,
        paid: t.revenue - takings,
      })
  }

  // A train sent out of turn sells whatever the town takes, wherever it was bound.
  function sellHere(s: State, t: Train, town: number) {
    for (const { cargo, load } of t.cars) {
      if (!load || load.to === town || load.from === town) continue
      if (cargo === 'Passengers') {
        if (areaOf(s, town).riders) load.to = town
      } else if (areaOf(s, town).buys.includes(cargo)) {
        const [old, now] = [s.markets[load.to].orders, s.markets[town].orders]
        old[cargo] = Math.min(maxOrders, old[cargo] + load.amount)
        now[cargo] = Math.max(0, now[cargo] - load.amount)
        load.to = town
      }
    }
  }

  // The fastest trip so far earns the train a name. Waits count, and so does a
  // roundabout line, because the distance is straight. Empty trains do not.
  function timeTrip(s: State, t: Train, town: number, second: number) {
    // One that was turned on the line did not set out from a station.
    if (!s.stations.includes(t.path[0])) return
    if (!t.cars.some((car) => car.load?.to === town)) return
    const squares = distance(t.path[0], here(t))
    const speed = squares / Math.max(1, second - t.left)
    if (speed <= s.record * recordMargin) return
    s.record = speed
    t.nameable = true
    const from = s.stations.indexOf(t.path[0])
    report(
      s,
      `Speed record! ${titleOf(t)} averaged ${averageMph(squares, second - t.left)} mph` +
        (from < 0
          ? ` on its way to ${nameOf(s, town)}.`
          : ` from ${nameOf(s, from)} to ${nameOf(s, town)}.`),
      second,
    )
  }

  // Only a train that has set a record can be named, once for each record. An
  // empty name declines and keeps the one it has.
  function nameTrain(s: State, id: number, name: string) {
    const t = s.trains.find((t) => t.id === id)
    if (!t?.nameable) return false
    t.name =
      name.trim().replace(/\s+/g, ' ').slice(0, trainNameLimit).trim() || t.name
    t.nameable = false
    if (t.name)
      achieve(s, Math.floor(s.time), `Train № ${t.id} was named ${t.name}.`, {
        train: t.id,
      })
    const words = !quiet(year(s)) && quip(t.name)
    if (words) report(s, words)
    return true
  }

  // The rate is the one in force at pickup, for the time the load has waited
  // and traveled.
  function deliver(
    s: State,
    t: Train,
    cargo: Traffic,
    load: Load,
    second: number,
  ) {
    const { from, to, amount, since } = load
    const pay = rate(
      cargo,
      distance(spot(s, from), spot(s, to)),
      second - since,
      date(s.calendar, since).year,
      firstYear,
      span,
    )
    const receipt = Math.round(
      amount *
        pay *
        favor(spot(s, from), spot(s, to)) *
        premium(s, to, second) *
        (cargo === 'Passengers' && t.name ? nameBonus : 1) *
        revenueShare(s.level),
    )
    const first =
      cargo === 'Passengers'
        ? !s.passengers.riders
        : !s.markets.some((m) => m.delivered[cargo])
    if (first)
      achieve(
        s,
        second,
        `First ${called(cargo, year(s)).toLowerCase()} delivered, to ${nameOf(s, to)}.`,
        { town: to },
      )
    if (cargo === 'Passengers') {
      s.passengers.riders += amount
      s.passengers.fares += receipt
      // Meals and rooms are the station's income, not the train's.
      const spend = amenityKinds.reduce(
        (sum, kind) => sum + (s[kind][to] ? amenities[kind].spend : 0),
        0,
      )
      if (spend) post(s, 'lodging', (amount * spend))
    } else {
      const buyer = s.markets[to]
      const made = becomes(areaOf(s, to).sites, cargo)
      buyer.delivered[cargo] += amount
      // Goods returned by a changed train can have filled the warehouse since.
      if (made)
        buyer.stock[made] = Math.min(
          capacity,
          buyer.stock[made] + amount,
        )
      s.loads += amount
      s.earned += receipt
    }
    post(
      s,
      cargo === 'Passengers' ? 'fares' : cargo === 'Mail' ? 'mail' : 'freight',
      receipt,
    )
    s.work[0].carried += amount / carSize(cargo)
    count(s.tally[from].taken[0], { [cargo]: amount / carSize(cargo) })
    t.revenue += receipt
    t.receipts[0] += receipt
    for (const i of [from, to])
      for (const city of [
        i,
        ...settledWithin(s, s.stations[i], s.reach[i]),
      ])
        if (towns[city] && !towns[city].rural && !s.served[city])
          achieve(s, second, `First paid service to ${towns[city].name}.`, {
            town: city,
          })
    for (const i of [from, to]) {
      s.served[i] = true
      for (const town of settledWithin(s, s.stations[i], s.reach[i])) {
        s.served[town] = true
        s.lively[town] = true
      }
    }
    s.active = settledWithin(s, s.stations[to], s.reach[to])[0] ?? s.active
    if (s.wars[to]) s.wars[to].service[0] += amount / carSize(cargo)
  }

  function position(s: State, t: Train, fraction = 0, offset = 0) {
    const { path } = t
    const lengths = path.slice(1).map((p, i) => distance(path[i], p))
    const phase =
      (t.elapsed + (t.moving && t.held === null && !t.broken && !t.aside ? fraction : 0)) / t.duration
    let left = covered(s, t, phase) - offset
    const visible = left >= 0
    left = Math.max(0, left)
    let i = 0
    while (i < lengths.length - 1 && left >= lengths[i]) left -= lengths[i++]
    const a = path[i],
      b = path[i + 1],
      dx = x(b) - x(a),
      dy = y(b) - y(a)
    return {
      x: x(a) + (dx * left) / lengths[i],
      y: y(a) + (dy * left) / lengths[i],
      visible,
      from: a,
      to: b,
      angle: Math.atan2(dy, dx),
    }
  }

  return {
    pause,
    dispatch,
    available,
    stand,
    unload,
    rerouteError,
    losses,
    reroute,
    sendError,
    send,
    age,
    serviced,
    yearlyUpkeep,
    replaceEngine,
    nameTrain,
    retire,
    advance,
    position,
  }
}
export type TrainsPart = ReturnType<typeof createTrains>
