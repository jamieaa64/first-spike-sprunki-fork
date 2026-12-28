// Planning a train: its stops, its cars and what a lap would pay.
import {
  type Stop,
  type Call,
  callTime,
  stopTime,
  trainTypes,
  type TrainType,
  type Car,
  couple,
  changeTime,
  maxStops,
  maxCars,
  type Train,
  maxTrains,
} from '../rules/trains.ts'
import { type Traffic, rate } from '../rules/pay.ts'
import { called } from '../rules/iron.ts'
import { cargoNames } from '../rules/market.ts'
import { engineModel, forSale } from '../engines/engines.ts'
import { date } from '../rules/books.ts'
import { revenueShare } from '../rules/career.ts'
import type { State, StatePart } from './state.ts'
import type { PlacesPart } from './places.ts'
import type { RoutesPart } from './routes.ts'
import type { LandPart } from './land.ts'

export function createSchedules({
  stock,
  firstYear,
  span,
  limited,
  distance,
  favor,
  year,
  isTown,
  areaOf,
  nameOf,
  premium,
  spot,
  pathBetween,
  networks,
  tripTime,
  pathLength,
  here,
}: LandPart & StatePart & PlacesPart & RoutesPart) {
  // The next town on the route that will take this cargo, or -1. A stop back at
  // the same town does not count.
  function destination(s: State, stops: readonly Stop[], i: number, cargo: Traffic) {
    for (let k = 1; k < stops.length; k++) {
      const { town } = stops[(i + k) % stops.length]
      if (town === stops[i].town) continue
      if (
        cargo === 'Passengers'
          ? areaOf(s, town).riders
          : areaOf(s, town).buys.includes(cargo)
      )
        return town
    }
    return -1
  }

  // The stations between two towns where this type of train calls, in order.
  function between(s: State, a: number, b: number, type: TrainType) {
    const { from } = trainTypes[type]
    if (from > 3) return []
    const at = new Map(s.stations.map((p, i) => [p, i]))
    return pathBetween(s, a, b)
      .slice(1, -1)
      .flatMap((p) => at.get(p) ?? [])
      .filter((town) => s.reach[town] >= from)
  }

  // Every stop a train makes on one lap.
  const callsOn = (s: State, stops: Stop[], type: TrainType): Call[] =>
    stops.flatMap((stop, i) => [
      { ...stop, at: i, via: false },
      ...between(s, stop.town, stops[(i + 1) % stops.length].town, type).map(
        (town) => pass(town, i),
      ),
    ])
  const pass = (town: number, at: number): Call => ({
    town,
    at,
    via: true,
    cars: [],
    wait: 'none',
  })
  const listed = (calls: Call[], i: number) =>
    calls.findIndex(({ at, via }) => at === i && !via)

  // The stops of a train on its route, and which of them it is at or last left.
  function itinerary(s: State, t: Train) {
    const calls = callsOn(s, t.stops, t.type)
    const from = listed(calls, t.at)
    if (t.via < 0) return { calls, i: from }
    const i = calls.findIndex(
      ({ at, via, town }) => via && at === t.at && town === t.via,
    )
    if (i >= 0) return { calls, i }
    // New track goes around the station it is at, or it passes such a one now. The way on starts here.
    const next = t.stops[(t.at + 1) % t.stops.length].town
    calls.splice(
      from + 1,
      calls.filter(({ at, via }) => via && at === t.at).length,
      ...[t.via, ...between(s, t.via, next, t.type)].map((town) => pass(town, t.at)),
    )
    return { calls, i: from + 1 }
  }

  const supplies = (s: State, town: number): Traffic[] => [
    ...(isTown(s, town) ? (['Passengers', 'Mail'] as const) : []),
    ...areaOf(s, town).outputs,
  ]

  // The cars leaving each stop if everything that can be is loaded. A car can
  // stay on past a stop that lists none, so this runs a lap more than there are
  // stops to settle. A train that
  // changes route starts from the next stop with the loads it has.
  function consists(
    s: State,
    stops: Stop[],
    cars: Car[] = [],
    first = 0,
    seen = (_cars: Car[]) => {},
  ) {
    const result: Car[][] = []
    for (let n = 0; n < (stops.length + 1) * stops.length; n++) {
      const i = (first + n) % stops.length
      const stop = stops[i]
      // A car without a load to pick up, or a buyer for it, runs empty.
      const emptied = cars.map((car) =>
        car.load && car.load.to >= 0 && car.load.to !== stop.town
          ? car
          : { ...car, load: null },
      )
      cars = couple(emptied, stop.cars, stop.drop).map((car) => ({
        ...car,
        load: car.load ?? {
          from: stop.town,
          to:
            stop.cars.length || supplies(s, stop.town).includes(car.cargo)
              ? destination(s, stops, i, car.cargo)
              : -1,
          amount: 1,
          since: 0,
        },
      }))
      seen(cars)
      result[i] = cars
    }
    return result
  }

  const longest = (s: State, stops: Stop[], type: TrainType = 'limited') =>
    Math.max(1, ...consists(s, callsOn(s, stops, type)).map((cars) => cars.length))

  // What a route needs even after a supplier or buyer on it has closed.
  function routeError(s: State, stops: Stop[]) {
    if (stops.length < 2 || stops.length > maxStops)
      return 'Choose two to ' + maxStops + ' stops.'
    if (!stops.every(({ town }) => s.stations[town] >= 0))
      return 'Connect two stations first.'
    const next = (i: number) => stops[(i + 1) % stops.length].town
    if (stops.some((stop, i) => stop.town === next(i)))
      return 'Choose a different town for each stop in a row.'
    const cut = stops.findIndex((stop, i) => !pathBetween(s, stop.town, next(i)).length)
    if (cut >= 0) {
      const network = networks(s)
      return network[stops[cut].town] === network[next(cut)]
        ? 'Trains cannot turn sharply at a switch to reach the next stop. Join the lines in a triangle, or add a station or signal tower where they can turn back.'
        : 'Connect every stop by track first.'
    }
    if (!stops.every((stop) => ['none', 'any', 'full'].includes(stop.wait)))
      return 'Choose when to leave each stop.'
    if (stops.every((stop) => !stop.cars.length && !stop.drop))
      return 'Add at least one car.'
    const known = (cargo: Traffic) =>
      cargo === 'Passengers' || cargoNames.includes(cargo)
    return stops.every(
      ({ cars }) => cars.length <= maxCars && cars.every(known),
    )
      ? ''
      : 'A train can pull ' + maxCars + ' cars at most.'
  }

  function planError(s: State, stops: Stop[], type: TrainType = 'limited') {
    const error = routeError(s, stops)
    if (error) return error
    if (longest(s, stops, type) > maxCars)
      return 'A train can pull ' + maxCars + ' cars at most.'
    return ''
  }

  // Why a listed car would leave each stop empty. A train may pull such cars all
  // the same. An empty text is a car with work.
  function idleCar(s: State, calls: Call[], at: number, cargo: Traffic) {
    const i = listed(calls, at)
    const { town } = calls[i]
    if (!supplies(s, town).includes(cargo))
      return nameOf(s, town) + ' does not supply ' + called(cargo, year(s)) + '.'
    return destination(s, calls, i, cargo) < 0
      ? 'No other stop buys ' + called(cargo, year(s)) + '.'
      : ''
  }
  const idleCars = (s: State, stops: Stop[], type: TrainType = 'limited') => {
    const calls = callsOn(s, stops, type)
    return stops.map(({ cars }, i) =>
      [...new Set(cars)].map((cargo) => idleCar(s, calls, i, cargo)).filter(Boolean),
    )
  }

  // One lap without delays. Tariffs apply at pickup, premiums at delivery.
  function forecast(
    s: State,
    route: Stop[],
    engine: string,
    train?: Train,
    type: TrainType = 'limited',
  ) {
    const stops = callsOn(s, route, type)
    const model = engineModel(engine)!
    const cars = consists(s, stops)
    const legs = stops.map((stop, i) =>
      tripTime(
        s,
        pathBetween(s, stop.town, stops[(i + 1) % stops.length].town),
        model,
        cars[i].length,
      ),
    )
    // Time standing at each stop, coming from the one before.
    const changes = cars.map((now, i) =>
      stops[i].via
        ? callTime
        : stopTime +
          (stops[i].cars.length || stops[i].drop
            ? changeTime(cars.at(i - 1)!, now)
            : 0),
    )
    const change = train && transfer(s, train, route, type)
    const start = change?.town ?? startingShop(s, route)
    const first =
      change?.found ??
      stops.findIndex(({ town, via }) => town === start && !via)
    let departure = Math.floor(s.time)
    if (train?.moving) departure += train.duration - train.elapsed
    if (first < 0 && start >= 0)
      departure += tripTime(s, pathBetween(s, start, stops[0].town), model, 0)
    const departures: number[] = []
    for (let n = 0; n < stops.length; n++) {
      const i = (Math.max(0, first) + n) % stops.length
      if (n) departure += changes[i]
      departures[i] = departure
      departure += legs[i]
    }
    const loads = stops.map((stop, i) =>
      [
        ...new Set(
          stop.drop
            ? []
            : stop.cars.length
              ? stop.cars
              : cars[i].flatMap(({ cargo, load }) =>
                  load!.from === stop.town && load!.to >= 0 ? [cargo] : [],
                ),
        ),
      ].flatMap((cargo) => {
        const to = destination(s, stops, i, cargo)
        if (to < 0 || !supplies(s, stop.town).includes(cargo)) return []
        let seconds = 0
        for (let k = i; ; k = (k + 1) % stops.length) {
          seconds += legs[k]
          if (stops[(k + 1) % stops.length].town === to) break
          seconds += changes[(k + 1) % stops.length]
        }
        const multiplier =
          premium(s, to, departures[i] + seconds) *
          favor(spot(s, stop.town), spot(s, to))
        const pay =
          rate(
            cargo,
            distance(spot(s, stop.town), spot(s, to)),
            seconds,
            date(s.calendar, departures[i]).year,
            firstYear,
            span,
          ) *
          multiplier *
          revenueShare(s.level)
        return [{ cargo, to, seconds, pay, multiplier }]
      }),
    )
    // For each stop on the list: the way to the next one, with the stations a
    // train calls at, then the time it stands and what it loads.
    return {
      legs: route.map((_, i) =>
        stops.reduce(
          (sum, { at, via }, k) =>
            at === i ? sum + legs[k] + (via ? changes[k] : 0) : sum,
          0,
        ),
      ),
      changes: route.map((_, i) => changes[listed(stops, i)]),
      loads: route.map((_, i) => loads[listed(stops, i)]),
    }
  }

  function service(s: State, stops: Stop[], engine: string, type: TrainType = 'limited') {
    const model = engineModel(engine)
    const plan = planError(s, stops, type)
    const price = model?.price ?? 0
    const error =
      !model || !stock.includes(model) || !forSale(model, year(s))
        ? 'Choose an engine that is for sale.'
        : plan ||
          (limited && s.trains.length >= maxTrains
            ? 'A railroad can run ' + maxTrains + ' trains at most.'
            : startingShop(s, stops) < 0
              ? 'No engine shop is connected to this route.'
              : price > s.cash
                ? 'Insufficient funds.'
                : '')
    return { price, error }
  }

  // Where a new train is built: at the first stop with an engine shop, or else
  // at the shop closest to the first stop.
  function startingShop(s: State, stops: Stop[]) {
    const stop = stops.find(({ town }) => s.engineShops[town])
    if (stop) return stop.town
    let nearest = -1,
      best = Infinity
    s.engineShops.forEach((shop, i) => {
      if (!shop) return
      const path = pathBetween(s, i, stops[0].town)
      const length = path.length ? pathLength(path) : Infinity
      if (length < best) [nearest, best] = [i, length]
    })
    return nearest
  }

  // Where a changed train stands in its new route, and the loads it keeps. A
  // train on the move still delivers at the station ahead.
  function transfer(s: State, t: Train, route: Stop[], type: TrainType) {
    const stops = callsOn(s, route, type)
    const town = s.stations.indexOf(t.moving ? t.path.at(-1)! : here(t))
    // The same town can be on the route twice. Take the next visit from here.
    const n = stops.length
    // A train can be on its way to a station that is not on the list.
    const past = Math.max(0, t.at + (t.moving && t.type === 'limited' ? 1 : 0))
    const current = listed(stops, past % route.length)
    const order = stops.map((_, k) => (current + k) % n)
    const found = order.find((i) => stops[i].town === town) ?? -1
    // A waiting train keeps what it loaded here if the new route takes it to
    // the same place. The rest goes back to the station.
    const same = found >= 0 && !stops[found].cars.length && !stops[found].drop
    const wanted =
      t.moving || found < 0 || stops[found].drop
        ? []
        : same
          ? t.cars.map(({ cargo }) => cargo)
          : [...stops[found].cars]
    const kept = new Set(
      t.cars.filter(({ cargo, load }) => {
        if (!load) return false
        if (t.moving && load.to === town) return true
        if (t.moving || load.from !== town)
          return stops.some((stop) => stop.town === load.to)
        const i = wanted.indexOf(cargo)
        if (i < 0 || destination(s, stops, found, cargo) !== load.to)
          return false
        wanted.splice(i, 1)
        return true
      }),
    )
    const keeps = (car: Car) => kept.has(car)
    return { town, stops, found, keeps }
  }

  return {
    destination,
    callsOn,
    itinerary,
    supplies,
    consists,
    longest,
    routeError,
    planError,
    idleCars,
    forecast,
    service,
    startingShop,
    transfer,
  }
}
export type SchedulesPart = ReturnType<typeof createSchedules>
