// Industries that open and close, and cities that are founded and grow.
import { called, steelYear } from '../rules/iron.ts'
import {
  type Site,
  industryType,
  firstRun,
  worksGap,
  siteRadius,
  industryChance,
  historicSize,
  catchUp,
  lead,
  boom,
  largestTown,
  settledYears,
  townsPerChange,
} from '../rules/growth.ts'
import { markets as makeMarkets } from '../rules/market.ts'
import { kindsIn as kindsOn, type Scenario } from '../maps/scenarios.ts'
import { censusYears, milestone, nextPeople, overtakes } from '../rules/population.ts'
import { date, months } from '../rules/books.ts'
import {
  crowded,
  dealResources,
  fadeChance,
  isFixed,
  isWorks,
  squaresPerWorks,
  suited,
} from '../rules/resources.ts'
import type { State, StatePart } from './state.ts'
import type { PlacesPart } from './places.ts'
import type { LandPart } from './land.ts'
import type { CoveragePart } from './coverage.ts'
import type { StationsPart } from './stations.ts'

export function createIndustries(
  scenario: Scenario,
  {
    near,
    distance,
    favor,
    terrain,
    towns,
    gap,
    x,
    y,
    cols,
    rows,
    cell,
    water,
    hills,
    deal,
    buyingSize,
    land,
    settledLand,
    centers,
    random,
    post,
    report,
    settled,
    taken,
    areasOf,
    openMarkets,
    nearest,
    inReach,
    clearQueues,
    survey,
  }: LandPart & CoveragePart & StatePart & PlacesPart & StationsPart,
) {
  const common = new Set(scenario.common)
  const named = (s: State, { name }: { name: string }, second: number) =>
    called(name, date(s.calendar, second).year).toLowerCase()

  // The shortest first freight run on the map, which suits a first railway, and where
  // the goods can go after that. Null once no mill can be fed.
  function opening(s: State) {
    const at = (site: Site) => (settled(s, near(site.p)) ? near(site.p) : -1)
    const type = (site: Site) => industryType(site.kind)
    const runs = s.sites.flatMap((mill) => {
      const { input, output: product } = type(mill)
      if (!input || !product || at(mill) < 0) return []
      return s.sites
        .filter((from) => {
          const { input: needs, output } = type(from)
          return !needs && output === input && at(from) >= 0
        })
        .map((from) => ({
          from,
          mill,
          cargo: input,
          product,
          length: distance(from.p, mill.p),
          pays: favor(towns[at(from)].p, towns[at(mill)].p),
        }))
    })
    if (!runs.length) return null
    // Where direction matters, a longer run that pays more can be better.
    const { from, mill, cargo, product, length, pays } = runs.reduce((a, b) =>
      b.length / b.pays < a.length / a.pays ? b : a,
    )
    // The next works that uses the product, or else the nearest town that buys it.
    const buyers = s.sites
      .flatMap((site) => {
        const { input, output: makes } = type(site)
        return makes && input === product && at(site) >= 0
          ? [{ p: site.p, town: at(site), makes }]
          : []
      })
      .sort((a, b) => distance(a.p, mill.p) - distance(b.p, mill.p))
    const customer = scenario.wants.includes(product)
      ? towns
          .flatMap(({ p, rural }, town) =>
            !rural && town !== at(mill) && settled(s, town) && s.people[town] >= buyingSize.goods
              ? [{ p, town }]
              : [],
          )
          .sort((a, b) => distance(a.p, mill.p) - distance(b.p, mill.p))[0]
      : undefined
    return {
      from: at(from),
      to: at(mill),
      cargo,
      length,
      pays,
      product,
      next: buyers.length
        ? { town: buyers[0].town, makes: buyers[0].makes }
        : customer
          ? { town: customer.town, makes: undefined }
          : null,
    }
  }

  // Deals the towns' industries out afresh. Farms, camps and mines away from
  // the towns stay, since they are named for what they make.
  function shuffleIndustries(s: State) {
    const count = scenario.sites.length
    const settled = s.sites
    if (terrain) {
      for (let attempt = 0; attempt < 300; attempt++) {
        const { sites, seed } = deal(s.seed)
        s.seed = seed
        s.sites = sites
        if (fairStart(s, attempt < 40)) {
          s.markets = makeMarkets(areasOf(s))
          return
        }
      }
      s.sites = settled
      return
    }
    for (let attempt = 0; attempt < 500; attempt++) {
      const kinds = settled.slice(0, count).map(({ kind }) => kind)
      for (let i = count - 1; i > 0; i--) {
        const j = Math.floor(random(s) * (i + 1))
        ;[kinds[i], kinds[j]] = [kinds[j], kinds[i]]
      }
      s.sites = settled.map((site, i) => ({
        ...site,
        kind: kinds[i] ?? site.kind,
      }))
      if (fairStart(s)) {
        s.markets = makeMarkets(areasOf(s))
        return
      }
    }
    s.sites = settled
  }

  // A first line should not need a ferry.
  const isDry = ({ error, ferries }: ReturnType<typeof survey>) =>
    !error && !ferries

  // Every kind that belongs to the first year is somewhere on the map.
  const everyKind = (s: State) => {
    const dealt = new Set(s.sites.map(({ kind }) => kind))
    return kindsIn(scenario.year).every(({ id }) => dealt.has(id))
  }

  // Works stand in a town and apart from what feeds them, so goods have to
  // travel. The first freight run is short and leaves money for an engine.
  // A crowded map can seldom keep every works apart from its suppliers as well, so
  // that is not asked for ever.
  function fairStart(s: State, apart = true) {
    if (!everyKind(s)) return false
    const first = opening(s)
    return (
      !!first?.next &&
      first.length <= firstRun &&
      first.pays >= 1 &&
      isDry(survey(s, [towns[first.from].p, towns[first.to].p])) &&
      (!apart || s.sites.every(({ p, kind }) => {
        const { input } = industryType(kind)
        return (
          !input ||
          (near(p) >= 0 &&
            s.sites.every(
              (other) =>
                industryType(other.kind).output !== input ||
                gap(p, other.p) > worksGap / 2,
            ))
        )
      }))
    )
  }

  // Everyone's markets follow the new list. Goods already in stock stay, and
  // loads under way are still accepted.
  function setSites(s: State, sites: Site[]) {
    const before = areasOf(s)
    s.sites = sites
    s.stations.forEach((_, i) => openMarkets(s, i, before[i]))
  }

  // Some raw producers of a region keep to high or to low ground.
  // Others keep to one part of the map.
  const suits = (s: State, p: number, kind: string) =>
    !terrain || suited(industryType(kind), p, settledLand(s.people))
  // Open land for an industry close to a place, nearest first.
  function openLand(s: State, center: number, kind: string) {
    const taken = new Set([
      ...towns.map(({ p }) => p),
      ...s.stations,
      ...s.rivals.flatMap(({ stations }) => stations),
      ...s.sites.map(({ p }) => p),
      ...s.track.flatMap(([a, b]) => [a, b]),
    ])
    // Another works that uses the same material may be too close.
    const { input } = industryType(kind)
    const works = input
      ? s.sites.filter((site) => industryType(site.kind).input === input)
      : []
    if (center < 0) return []
    const across = 2 * siteRadius + 1
    return Array.from({ length: across * across }, (_, i) => [
      x(center) - siteRadius + (i % across),
      y(center) - siteRadius + Math.floor(i / across),
    ])
      .filter(([i, j]) => i >= 0 && j >= 0 && i < cols && j < rows)
      .map(([i, j]) => cell(i, j))
      .filter(
        (p) =>
          !land.water(p) &&
          !hills(p) &&
          !taken.has(p) &&
          suits(s, p, kind) &&
          !s.sites.some(
            (site) => site.kind === kind && crowded(industryType(kind), gap(p, site.p)),
          ) &&
          works.every((site) => gap(p, site.p) > worksGap),
      )
      .sort((a, b) => distance(a, center) - distance(b, center) || a - b)
  }

  // Paying for an industry near a square of the player's choice, as in the
  // original. The engineers find the site, and a works has to stand by a town.
  function investQuote(s: State, near: number, kind: string) {
    const type = industryType(kind)
    const { price = 0, input } = type
    const open = openLand(s, near, kind)
    const p =
      open.find(
        (q) =>
          !isWorks(type) ||
          towns.some(
            (t, i) => !t.rural && settled(s, i) && gap(t.p, q) <= siteRadius,
          ),
      ) ?? -1
    const rival =
      input &&
      near >= 0 &&
      s.sites.some(
        (site) =>
          industryType(site.kind).input === input &&
          gap(site.p, near) <= worksGap + siteRadius,
      )
    const error =
      !price || !kinds(s).some(({ id }) => id === kind)
        ? 'It cannot be built here.'
        : near < 0
          ? 'Choose a place on the map.'
          : p >= 0
            ? price > s.cash
              ? 'Insufficient funds.'
              : ''
            : open.length
              ? 'It needs a town close by.'
              : rival
                ? `No room, or another buyer of ${called(input, date(s.calendar, s.time).year).toLowerCase()} is too close.`
                : 'There is no suitable site.'
    return { price, p, error }
  }

  function invest(s: State, near: number, kind: string) {
    const { price, p, error } = investQuote(s, near, kind)
    if (error) return false
    post(s, 'construction', -price)
    setSites(s, [...s.sites, { p, kind, paid: price }])
    return true
  }

  // The kinds this map can have in a given year.
  const kindsIn = (year: number) => kindsOn(scenario, year)
  const kinds = (s: State) => kindsIn(date(s.calendar, s.time).year)

  // Brings the oldest kinds that are due and still missing, all of one year
  // together. A region gets several of each. What finds no room waits for
  // another January.
  function introduce(s: State, second: number) {
    const missing = kindsIn(date(s.calendar, second).year).filter(
      ({ id }) => !common.has(id) && !s.sites.some(({ kind }) => kind === id),
    )
    const dueIn = ({ id }: { id: string }) => scenario.later[id]
    for (const due of [...new Set(missing.map(dueIn))].sort()) {
      const words: string[] = []
      for (const kind of missing.filter((k) => dueIn(k) === due)) {
        const works = Math.max(1, Math.round(scenario.towns.length / 15))
        const wanted = works > 1 && !isWorks(kind) ? 2 * works : works
        const order = towns
          .flatMap(({ p, rural }, i) =>
            !rural && settled(s, i) ? [{ p, order: random(s) }] : [],
          )
          .sort((a, b) => a.order - b.order)
        let placed = 0
        for (const { p: center } of order) {
          if (placed === wanted) break
          // Goods have to travel between a works and its suppliers and buyers.
          // Farms and mines stand off from the town.
          const p = openLand(s, center, kind.id).find((p) =>
            (!terrain || isWorks(kind) || gap(p, center) >= 2) &&
            s.sites.every((site) => {
              const other = industryType(site.kind)
              return (
                !(
                  (kind.input && !other.input && other.output === kind.input) ||
                  (!kind.input && kind.output && other.input === kind.output)
                ) ||
                gap(p, site.p) > siteRadius
              )
            }),
          )
          if (p === undefined) continue
          setSites(s, [...s.sites, { p, kind: kind.id, paid: 0 }])
          if (!placed++)
            words.push(`${named(s, kind, second)} near ${nearest(s, p)}`)
        }
      }
      if (!words.length) continue
      const first = words.join(' and the first ')
      report(s, `New industry has arrived: the first ${first}.`, second)
      return
    }
  }

  const fading = (id: string, year: number) =>
    year > (scenario.fades?.[id] ?? Infinity)

  // Each January some of a shrinking trade closes. The last of each kind stays.
  function fade(s: State, second: number) {
    const { year } = date(s.calendar, second)
    const closed: Site[] = []
    for (const site of s.sites) {
      if (!fading(site.kind, year)) continue
      const left = s.sites.filter(
        (other) => other.kind === site.kind && !closed.includes(other),
      )
      if (left.length > 1 && random(s) < fadeChance) closed.push(site)
    }
    if (!closed.length) return
    setSites(
      s,
      s.sites.filter((site) => !closed.includes(site)),
    )
    for (const { kind, p } of closed)
      report(
        s,
        `The ${named(s, industryType(kind), second)} near ${nearest(s, p)} has closed.`,
        second,
      )
  }

  // One industry opens, closes or changes. The last of its kind stays, so that
  // every product keeps a maker and a buyer. So do the farms, camps and mines
  // that a place is named after.
  function changeIndustry(s: State, second: number) {
    if (random(s) >= industryChance) return
    const pick = <T>(list: T[]): T | undefined =>
      list[Math.floor(random(s) * list.length)]
    const event = pick(['open', 'close', 'change'])
    // On a region half of the changes bring kinds that came after the start, so
    // the old economy gives way to the new.
    const { year } = date(s.calendar, second)
    const open = kindsIn(year).filter(
      (kind) => !fading(kind.id, year) && !isFixed(kind, scenario.homes),
    )
    const late = terrain ? open.filter(({ id }) => !common.has(id)) : []
    const kind = pick(late.length && random(s) < 0.5 ? late : open)!
    const label = named(s, kind, second)
    if (event === 'open') {
      const town = pick(towns.filter((t, i) => !t.rural && settled(s, i)))
      const p = town && pick(openLand(s, town.p, kind.id))
      if (p === undefined) return
      setSites(s, [...s.sites, { p, kind: kind.id, paid: 0 }])
      return report(s, `New ${label} near ${nearest(s, p)}.`, second)
    }
    const old = pick(
      s.sites.filter(
        (site) =>
          !towns.some((t) => t.rural && t.p === site.p) &&
          !isFixed(industryType(site.kind), scenario.homes) &&
          // On a region the newer kinds do not turn back into the old ones.
          (event === 'close' ||
            !terrain ||
            !common.has(kind.id) ||
            common.has(site.kind)) &&
          s.sites.filter((other) => other.kind === site.kind).length > 1,
      ),
    )
    if (!old) return
    const was = named(s, industryType(old.kind), second)
    const rest = s.sites.filter((site) => site !== old)
    if (event === 'close') {
      setSites(s, rest)
      return report(
        s,
        `The ${was} near ${nearest(s, old.p)} has closed.`,
        second,
      )
    }
    // Works change into works, and land into land.
    if (
      kind.id === old.kind ||
      isWorks(kind) !== isWorks(industryType(old.kind)) ||
      !suits(s, old.p, kind.id) ||
      rest.some((site) => site.kind === kind.id && crowded(kind, gap(site.p, old.p))) ||
      (kind.input &&
        rest.some(
          (site) =>
            industryType(site.kind).input === kind.input &&
            gap(site.p, old.p) <= worksGap,
        ))
    )
      return
    setSites(s, [...rest, { ...old, kind: kind.id }])
    report(
      s,
      `The ${was} near ${nearest(s, old.p)} has become ${label.startsWith('iron') ? 'an' : 'a'} ${label}.`,
      second,
    )
  }

  // A growing city gains a works, of a kind it does not have yet.
  function gainWorks(s: State, i: number, second: number) {
    const { p: center, name } = towns[i]
    const { year } = date(s.calendar, second)
    const wanted = kindsIn(year)
      .filter(
        (kind) =>
          isWorks(kind) &&
          !fading(kind.id, year) &&
          !s.sites.some((site) => site.kind === kind.id && gap(site.p, center) <= siteRadius),
      )
      .map((kind) => ({ kind, order: random(s) }))
      .sort((a, b) => a.order - b.order)
    for (const { kind } of wanted) {
      const p = openLand(s, center, kind.id)[0]
      if (p === undefined) continue
      setSites(s, [...s.sites, { p, kind: kind.id, paid: 0 }])
      return report(
        s,
        `${name} is growing, and has a new ${named(s, kind, second)}.`,
        second,
      )
    }
    report(s, `${name} is growing.`, second, 'notes')
  }

  // Each January the cities of a region are founded and follow their history.
  // Paid deliveries in the year speed one up and can take it further.
  function growCities(s: State, second: number) {
    const now = date(s.calendar, second).year
    towns.forEach(({ history, name }, i) => {
      if (!history) return
      const n = s.people[i]
      if (!n) {
        if (now >= history.founded) foundCity(s, i, second)
        return
      }
      const goal = historicSize(history.sizes, now - history.since)
      const lively = s.lively[i] ? 1 : 0
      const chance =
        n + 1 <= goal ? catchUp[lively] : lively && n < goal + lead ? boom : 0
      if (n >= largestTown || random(s) >= chance) return
      s.people[i]++
      if (n + 1 > goal) s.population.ahead[i]++
      if (s.people[i] % squaresPerWorks === 0) gainWorks(s, i, second)
    })
    s.lively = s.lively.map(() => false)
  }

  // A new city brings its own industries. A station already there serves it and
  // takes its name.
  function foundCity(s: State, i: number, second: number) {
    const before = areasOf(s)
    const { p, name } = towns[i]
    s.people[i] = 1
    s.sites = dealResources([{ p, size: 1 }], settledLand(s.people), () => random(s),
      kindsIn(date(s.calendar, second).year), s.sites, [
      ...centers.filter((center) => center !== p),
      ...s.stations.filter((at) => at >= 0),
      ...s.rivals.flatMap(({ routes }) =>
        routes.flatMap(({ edges }) => edges.flat()),
      ),
      ...s.track.flatMap(([a, b]) => [a, b]),
    ])
    s.stations.forEach((_, j) => openMarkets(s, j, before[j]))
    const station = s.stations.findIndex((_, j) => inReach(s, j, p))
    if (station >= towns.length) s.outposts[station - towns.length] = name
    clearQueues(s)
    report(
      s,
      station < 0
        ? `${name} has been founded.`
        : `${name} has been founded beside your station.`,
      second,
    )
  }

  // Each January industries come and go and places grow. On a map without a
  // history, that is the town served last and any other.
  function develop(s: State, second: number) {
    changeMap(s, second)
    countPeople(s, second)
  }

  // Each January the people are counted, and the news tells of a city that has
  // passed a round number or become the largest.
  function countPeople(s: State, second: number) {
    const { year } = date(s.calendar, second)
    const { now, most, ahead, census } = s.population
    const serves = (i: number) => s.stations[i] >= 0 || taken(s, i)
    towns.forEach((town, i) => {
      if (town.rural) return
      now[i] = nextPeople(town, i, now[i], s.people[i], ahead[i], year)
      const words = most[i] ? milestone(most[i], now[i], serves(i)) : ''
      most[i] = Math.max(most[i], now[i])
      if (words)
        report(s, `${town.name} passes ${words} people.`, second, serves(i) ? 'local' : 'world')
    })
    const first = now.indexOf(Math.max(...now))
    if (first !== s.population.largest && now[first] > overtakes * now[s.population.largest]) {
      s.population.largest = first
      report(
        s,
        `${towns[first].name} is now the largest city on the map.`,
        second,
        serves(first) ? 'local' : 'world',
      )
    }
    if ((year - s.start) % censusYears === 0) census.push([...now])
  }

  function changeMap(s: State, second: number) {
    const { active } = s
    s.active = null
    const early = months(s.calendar, second) < settledYears * 12
    if (date(s.calendar, second).year === steelYear && s.sites.some(({ kind }) => kind === 'steelworks'))
      report(s, 'Steel takes the place of iron. The ironworks are steel mills from now on.', second)
    // New kinds come first, before a new city brings one of them by itself.
    if (!early) introduce(s, second)
    if (terrain) growCities(s, second)
    if (early) return
    fade(s, second)
    // A region has room for more to happen each year.
    const rounds = terrain
      ? Math.round(scenario.towns.length / townsPerChange)
      : 1
    for (let round = 0; round < rounds; round++) {
      if (!terrain) growTowns(s, active, second)
      changeIndustry(s, second)
    }
  }

  function growTowns(s: State, active: number | null, second: number) {
    const chosen = Math.floor(random(s) * scenario.towns.length)
    for (const i of new Set([active ?? chosen, chosen])) {
      const n = s.people[i]
      if (!n || Math.floor(random(s) * largestTown) < n) continue
      s.people[i]++
      if (s.people[i] % squaresPerWorks === 0) gainWorks(s, i, second)
    }
  }

  return { opening, shuffleIndustries, kinds, investQuote, invest, develop }
}
export type IndustriesPart = ReturnType<typeof createIndustries>
