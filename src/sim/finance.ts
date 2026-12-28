// Bonds, shares, stockholders, the monthly bills and the career.
import {
  bondValue,
  bondRate,
  rateLimit,
  sharesIssued,
  sharePrice,
  saleValue,
  buyingPrice,
  sellingPrice,
  lot,
  nextClimate,
  climates,
  type Shares,
  splitPrice,
  cents,
  judge,
  patience,
  warning,
} from '../rules/finance.ts'
import { type Edge, player, type State, type StatePart } from './state.ts'
import {
  type Holdings,
  netWorth,
  periodMonths,
  receipts,
  openBook,
  months,
} from '../rules/books.ts'
import { achieve } from './achievements.ts'
import { embezzled } from '../rules/books.ts'
import { doublingRate, towerPrice } from '../rules/signals.ts'
import {
  stationSize,
  engineShopPrice,
  shopPrice,
  amenities,
  amenityKinds,
  depot,
} from '../rules/stations.ts'
import { engineModel, upkeep, overdraftRate } from '../engines/engines.ts'
import { excuse } from '../rules/surprises.ts'
import { type Rival, rivalTrains, transfer as transferSize } from '../rules/rivals.ts'
import {
  stakeLimit,
  yearPoints,
  retirementScore,
  difficultyFactor,
  type Level,
  career,
} from '../rules/career.ts'
import type { Scenario } from '../maps/scenarios.ts'
import type { Meeting, Earnings } from '../rules/periodcard.ts'
import type { LandPart } from './land.ts'
import type { PlacesPart } from './places.ts'
import type { TrackPart } from './track.ts'
import type { TrainsPart } from './trains.ts'

export function createFinance(
  { frontier, currency = '$' }: Scenario,
  {
    money,
    towns,
    networks,
    settledWithin,
    post,
    random,
    report,
    edgeCost,
    span,
    yearlyUpkeep,
  }: LandPart & StatePart & PlacesPart & TrackPart & TrainsPart,
) {
  const yearlyInterest = (s: State) =>
    Math.round((s.bonds.reduce((sum, rate) => sum + rate, 0) * bondValue) / 100)

  const nextRate = (s: State) =>
    bondRate(s.bonds.length, s.climate, s.bankruptcies, !!frontier)

  // Pays once for a line between the two sides of the map.
  function joinSides(s: State, second: number) {
    if (!frontier || s.joined) return
    // The stations whose areas take in one of these towns, and which.
    const serving = (ids: string[]) =>
      s.stations.flatMap((p, i) => {
        const town =
          p < 0
            ? undefined
            : settledWithin(s, p, s.reach[i]).find((t) =>
                ids.includes(towns[t].id),
              )
        return town === undefined ? [] : [{ i, name: towns[town].name }]
      })
    const [east, west] = [serving(frontier.east), serving(frontier.west)]
    if (!east.length || !west.length) return
    const network = networks(s)
    for (const a of east)
      for (const b of west)
        if (network[a.i] === network[b.i]) {
          s.joined = true
          const bonus = frontier.bonus
          post(s, 'bonus', bonus)
          achieve(s, second, `East and West joined: ${a.name} to ${b.name}.`, {
            town: a.i,
          })
          report(
            s,
            `Coast to coast! Your line joins ${a.name} and ${b.name}, and earns a bonus of ${money(bonus)}.`,
            second,
          )
          return
        }
  }

  function bondError(s: State) {
    return s.receivership
      ? 'No one will lend until every bond is repaid.'
      : nextRate(s) >= rateLimit
        ? 'No one will lend at less than ' + rateLimit + '%.'
        : ''
  }

  function sellBond(s: State) {
    if (bondError(s)) return false
    s.bonds.push(nextRate(s))
    post(s, 'bonds', bondValue)
    return true
  }

  // The most expensive one goes first.
  function repayBond(s: State) {
    if (!s.bonds.length || s.cash < bondValue) return false
    s.bonds.splice(s.bonds.indexOf(Math.max(...s.bonds)), 1)
    post(s, 'bonds', -bondValue)
    if (!s.bonds.length) s.receivership = false
    return true
  }

  // The rate a new bond would have in place of the most expensive one, or null
  // if the swap would not lower it.
  function refinanceRate(s: State) {
    if (s.receivership || !s.bonds.length) return null
    const rate = bondRate(
      s.bonds.length - 1,
      s.climate,
      s.bankruptcies,
      !!frontier,
    )
    return rate < rateLimit && rate < Math.max(...s.bonds) ? rate : null
  }

  // One bond at a time. The old one is repaid first, so it takes the cash.
  function refinance(s: State) {
    return refinanceRate(s) !== null && repayBond(s) && sellBond(s)
  }

  const bankruptError = (s: State) =>
    s.receivership
      ? 'Repay every bond first. The last bankruptcy is not over.'
      : s.bonds.length
        ? ''
        : 'There are no bonds to be relieved of.'

  // Money put into a railroad the player controls comes back first. Cash repays
  // what it can, half of the other bonds are written off, and the
  // company's own shares are lost.
  function declareBankruptcy(s: State) {
    if (bankruptError(s)) return false
    for (const rival of s.rivals)
      takeCash(s, rival.id, Math.max(0, Math.min(rival.given, rival.cash)))
    while (repayBond(s));
    s.bonds.sort((a, b) => a - b)
    s.bonds.length = Math.ceil(s.bonds.length / 2)
    s.bankruptcies++
    s.receivership = s.bonds.length > 0
    s.offer = null
    s.shares = { total: sharesIssued, treasury: 0, price: s.shares.price }
    for (const rival of s.rivals) rival.stake = 0
    s.shares.price = sharePrice(worth(s), 0, sharesIssued)
    return true
  }

  const trackValue = (s: State, edges: Edge[]) =>
    edges.reduce((sum, [a, b]) => sum + edgeCost(s, a, b), 0)

  // Everything on the balance sheet but cash. Every part is whole dollars.
  function holdings(s: State): Holdings {
    const { price, total, treasury } = s.shares
    return {
      sharePrice: price,
      track: (s.track.reduce(
          (n, [a, b, , two, bridge]) =>
            n + edgeCost(s, a, b, bridge) * (two ? 1 + doublingRate : 1),
          0,
        )),
      facilities:
        s.reach.reduce((n, reach) => n + (stationSize(reach)?.price ?? 0), 0) +
        s.engineShops.filter(Boolean).length * engineShopPrice +
        s.shops.filter(Boolean).length * shopPrice +
        amenityKinds.reduce(
          (n, kind) =>
            n +
            s[kind].filter(Boolean).length * amenities[kind].price,
          0,
        ) +
        s.towers.length * towerPrice,
      trains: s.trains.reduce(
        (n, t) => n + engineModel(t.engine)!.price,
        0,
      ),
      industries: s.sites.reduce((n, { paid }) => n + paid, 0),
      treasury: saleValue(price, total - treasury - raided(s), treasury),
      stock: s.rivals.reduce(
        (n, rival) =>
          n + saleValue(rival.shares.price, publicShares(rival), rival.held),
        0,
      ),
      bonds: s.bonds.length * bondValue,
    }
  }

  const worth = (s: State) => netWorth(s.cash, holdings(s))

  // The player's shares held by other railroads.
  const raided = (s: State) =>
    s.rivals.reduce((sum, { stake }) => sum + stake, 0)

  // A treasury with half of the shares keeps the president safe.
  const secure = (s: State) => s.shares.treasury >= s.shares.total / 2

  function rivalWorth(s: State, rival: Rival) {
    const { shares } = rival
    return Math.round(
      rival.cash +
        trackValue(s, rival.routes.flatMap(({ edges }) => edges)) +
        rival.stations.filter((p) => p >= 0).length * depot +
        rival.routes.length * rivalTrains +
        saleValue(shares.price, publicShares(rival), shares.treasury) -
        rival.bonds.length * bondValue,
    )
  }

  const rivalInterest = ({ bonds }: Rival) =>
    (bonds.reduce((sum, rate) => sum + rate, 0) * bondValue) / 100

  // The player's trades in its own stock, or in a rival's. Own shares go to the
  // treasury.
  function holding(s: State, id: string) {
    if (id === player)
      return { shares: s.shares, held: raided(s), own: s.shares.treasury }
    const rival = s.rivals.find((r) => r.id === id)
    return rival && { shares: rival.shares, held: rival.held, own: rival.held }
  }

  // Money moved in or out sways the price, so trading on it would pay for nothing.
  const movedError =
    'You have moved its money. Its shares can be traded again after the next stockholders’ meeting.'

  function stockQuote(s: State, id: string, buying: boolean) {
    const stock = holding(s, id)
    if (!stock) return { price: 0, amount: 0, error: 'No such railroad.' }
    const open = publicShares(stock)
    if (buying ? !open : !stock.own)
      return {
        price: 0,
        amount: 0,
        error: buying ? 'The public has no shares left.' : 'You hold none.',
      }
    const price = (buying ? buyingPrice : sellingPrice)(
      stock.shares.price,
      open,
    )
    const amount = Math.round(price * lot)
    const rival = s.rivals.find((r) => r.id === id)
    const error = rival?.moved
      ? movedError
      : !buying
      ? ''
      : rival && oneTooMany(s, rival)
        ? 'This level allows no more holdings in other railroads.'
        : amount > s.cash
          ? 'Not enough cash.'
          : ''
    return { price, amount, error }
  }

  // Whether shares in this railroad would be one holding too many.
  const oneTooMany = (s: State, rival: Rival) =>
    !rival.held &&
    s.rivals.filter(({ held }) => held).length >= stakeLimit(s.level)

  function tradeStock(s: State, id: string, buying: boolean) {
    const { price, amount, error } = stockQuote(s, id, buying)
    if (error) return false
    const rival = s.rivals.find((r) => r.id === id)
    const change = buying ? lot : -lot
    const had = !!rival && controls(rival)
    if (rival) rival.held += change
    else s.shares.treasury += change
    if (rival && !had && controls(rival)) took(s, rival)
    ;(rival ?? s).shares.price = price
    post(s, 'shares', buying ? -amount : amount)
    return true
  }

  const took = (s: State, rival: Rival) =>
    achieve(s, Math.floor(s.time), `Took control of ${rival.name}.`)

  // With no public shares left, all of the rest can be had at twice the price.
  function tenderCost(rival: Rival) {
    const rest = rival.shares.total - rival.held
    return publicShares(rival) || !rest
      ? 0
      : Math.round(2 * rival.shares.price * rest)
  }

  function tender(s: State, id: string) {
    const rival = s.rivals.find((r) => r.id === id)
    const cost = rival && tenderCost(rival)
    if (!rival || !cost || rival.moved || cost > s.cash || oneTooMany(s, rival)) return false
    const had = controls(rival)
    post(s, 'shares', -cost)
    rival.held = rival.shares.total
    rival.shares.treasury = 0
    if (!had) took(s, rival)
    return true
  }

  function acceptOffer(s: State) {
    if (!s.offer) return false
    s.shares.total += lot
    post(s, 'shares', Math.round(s.offer.price * lot))
    s.offer = null
    return true
  }

  // Moves money from a railroad the player controls, or to it if negative.
  function takeCash(s: State, id: string, amount = transferSize) {
    const rival = s.rivals.find((r) => r.id === id)
    if (!rival || !controls(rival) || !Number.isSafeInteger(amount) || !amount)
      return false
    if (amount > 0 ? rival.cash < amount : s.cash < -amount) return false
    rival.cash -= amount
    rival.given = Math.max(0, rival.given - amount)
    rival.moved = true
    // Buyers see the money go, so the shares lose or gain what it was worth.
    const { shares } = rival
    shares.price = Math.max(
      1,
      Math.round((shares.price - amount / shares.total) * 100) / 100,
    )
    post(s, 'shares', amount)
    return true
  }

  function repayRivalBond(s: State, id: string) {
    const rival = s.rivals.find((r) => r.id === id)
    if (!rival || !controls(rival) || !rival.bonds.length || rival.cash < bondValue)
      return false
    rival.bonds.sort((a, b) => a - b).pop()
    rival.cash -= bondValue
    return true
  }

  function moveClimate(s: State, second: number) {
    const next = nextClimate(s.climate, random(s), random(s))
    if (next === s.climate) return
    const better = next > s.climate
    s.climate = next
    report(
      s,
      (better ? 'Trade is better: ' : 'Trade is worse: ') +
        climates[next].toLowerCase() +
        '.',
      second, 'trade',
    )
  }

  // A price of 100 or more splits every share in two.
  function split(shares: Shares) {
    if (shares.price < splitPrice) return false
    shares.total *= 2
    shares.treasury *= 2
    shares.price = cents(shares.price / 2)
    return true
  }

  // The stockholders meet at the end of each fiscal period.
  function meet(s: State, second: number, month: number): Meeting {
    for (const rival of s.rivals) {
      const last = rival.shares.price
      rival.shares.price = sharePrice(
        rivalWorth(s, rival) +
          saleValue(
            s.shares.price,
            publicShares({ shares: s.shares, held: raided(s) }),
            rival.stake,
          ),
        rival.revenue,
        rival.shares.total,
      )
      rival.revenue = 0
      rival.moved = false
      // Its stockholders judge it as the player's do, once it has had a whole
      // fiscal period.
      const age = month - rival.founded
      if (age >= periodMonths) {
        const { average, anger } = judge(
          rival.holders,
          rival.shares.price,
          last,
        )
        rival.holders = { average, anger }
      }
      if (split(rival.shares)) {
        rival.held *= 2
        rival.holders.average = cents(rival.holders.average / 2)
      }
    }
    const received = s.books
      .slice(month - periodMonths, month)
      .reduce((sum, book) => sum + receipts(book), 0)
    // The best fiscal period's receipts so far, once there is one to beat.
    let best = -1
    for (let end = periodMonths; end < month; end += periodMonths)
      best = Math.max(
        best,
        s.books
          .slice(end - periodMonths, end)
          .reduce((sum, book) => sum + receipts(book), 0),
      )
    if (best >= 0 && received > best)
      achieve(
        s,
        second,
        `Best two years yet: ${money(Math.round(received))} in receipts.`,
      )
    const before = s.shares.price
    const price = sharePrice(worth(s), received, s.shares.total)
    const { average, anger, mood } = judge(
      s.holders,
      price,
      before,
    )
    s.shares.price = price
    s.holders = { average, anger }
    s.offer = null
    const safe = secure(s)
    if (anger >= patience && !safe) s.ending = 'dismissed'
    const text =
      'Shares went from ' +
      currency +
      before.toFixed(2) +
      ' to ' +
      currency +
      price.toFixed(2) +
      '. Stockholders are ' +
      mood +
      (mood === 'angry' ? '. They want the railroad to grow.' : '.')
    const divided = split(s.shares)
    if (divided) {
      s.holders.average = cents(average / 2)
      for (const rival of s.rivals) rival.stake *= 2
    }
    report(
      s,
      text +
        (price >= splitPrice ? ' Every share was split in two.' : '') +
        (s.ending
          ? ' They have chosen another president.'
          : anger >= warning && !safe
            ? ' They may replace you if this goes on.'
            : ''),
      second, 'notes',
    )
    return {
      before,
      price,
      mood,
      split: divided,
      warned: anger >= warning && !safe,
    }
  }

  // Bills for the open month, then a new month.
  function closeMonth(s: State) {
    const month = s.books.length - 1
    const bill = (yearly: number) => -Math.round(yearly / 12)
    let total = 0
    for (const t of s.trains) {
      const charge = bill(yearlyUpkeep(s, t, month))
      t.upkeep[0] -= charge
      total += charge
    }
    post(s, 'trainUpkeep', total)
    const segments = s.track.reduce((n, [, , , two]) => n + (two ? 2 : 1), 0)
    const stations = s.reach.reduce(
      (sum, reach) => sum + (stationSize(reach)?.upkeep ?? 0),
      0,
    )
    post(s, 'lineUpkeep', bill(stations + segments * upkeep.segment * span))
    const december = month % 12 === 11
    let earnings: Earnings[] = []
    if (december && s.bonds.length) post(s, 'interest', -yearlyInterest(s))
    if (december && s.cash < 0)
      post(s, 'interest', Math.round(s.cash * overdraftRate))
    if (december) {
      // The two years a train keeps, read before the older one is dropped.
      earnings = s.trains.map((t) => {
        const earned = t.receipts[0] + t.receipts[1]
        return { id: t.id, earned, net: earned - t.upkeep[0] - t.upkeep[1] }
      })
      for (const t of s.trains) {
        t.receipts = [0, t.receipts[0]]
        t.upkeep = [0, t.upkeep[0]]
        t.waits = [0, t.waits[0]]
        t.run = [0, t.run[0]]
        t.loaded = [0, t.loaded[0]]
      }
      s.queues = s.queues
        .filter(([, , now]) => now)
        .map(([p, q, now]) => [p, q, 0, now])
    }
    s.books.push(openBook(s.cash))
    return earnings
  }

  const controls = (rival: Rival) => rival.held > rival.shares.total / 2

  const publicShares = ({ shares, held }: { shares: Shares; held: number }) =>
    shares.total - shares.treasury - held

  const pointsThisYear = (s: State) =>
    yearPoints(
      s.level,
      s.competition === 'cutthroat',
      s.dispatcher && !s.unsignalled,
      s.complex,
    )

  function serveYear(s: State) {
    s.points += pointsThisYear(s)
    s.unsignalled = !s.dispatcher
  }

  // The score if the president left now, or as the game ended.
  function retirement(s: State) {
    const years = Math.floor(months(s.calendar, s.time) / 12)
    return retirementScore(
      worth(s),
      years,
      s.rivals.filter(controls).length,
      s.ending === 'dismissed' || s.ending === 'takeover',
      difficultyFactor(s.points, years, pointsThisYear(s)),
      Math.round(
        s.books.reduce(
          (total, book) =>
            total +
            receipts(book),
          0,
        ),
      ),
    )
  }

  // Chosen before a new game.
  function setLevel(s: State, level: Level) {
    s.level = level
    s.years = career(level).years
  }

  // The hidden key. It brings half of what the railway opened with, each time.
  function embezzle(s: State) {
    if (s.ending) return 0
    const amount = Math.round(s.books[0].opening / 2)
    post(s, 'embezzled', amount)
    report(
      s,
      `The books show ${money(amount)} that nobody can explain. ${excuse(Math.round(embezzled(s.books) / amount))}`,
      undefined,
      'notes',
    )
    return amount
  }

  function endCareer(s: State) {
    if (s.ending) return false
    s.ending = 'retired'
    return true
  }

  return {
    yearlyInterest,
    rivalWorth,
    rivalInterest,
    nextRate,
    joinSides,
    bondError,
    sellBond,
    repayBond,
    refinanceRate,
    refinance,
    bankruptError,
    declareBankruptcy,
    holdings,
    worth,
    raided,
    secure,
    embezzle,
    stockQuote,
    tradeStock,
    tenderCost,
    tender,
    acceptOffer,
    takeCash,
    repayRivalBond,
    moveClimate,
    meet,
    closeMonth,
    controls,
    publicShares,
    serveYear,
    retirement,
    setLevel,
    endCareer,
  }
}
export type FinancePart = ReturnType<typeof createFinance>
