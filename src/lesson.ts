// The lessons, as data. Each has a railway to start from and steps that tell
// from the game whether they are done. No browser parts, so that Node can play
// them through. Lesson.vue shows the present step.
import { createSimulation, type Simulation, type State } from './sim.ts'
import { valley } from './scenarios.ts'

export type Game = {
  sim: Simulation
  state: State
  // What is on screen: the panel's tab, the open town and the open train.
  tab: string
  market: number | null
  train?: number
  // Steps the player has said they read.
  read: string[]
}
export type Step = {
  id: string
  title: string
  what: string
  why: string
  // For a step about reading: whether the thing is on screen. The card then has
  // a button to press. Without it the step is done by the game alone.
  ready?: (game: Game) => boolean
  done?: (game: Game) => boolean
  // Said with a tick on the next card.
  after: string | ((game: Game) => string)
  // A button to draw a line around, by where it is and how its words begin.
  mark?: [selector: string, words: string]
  // Squares to ring on the map.
  squares?: (game: Game) => number[]
}
export type Lesson = {
  id: string
  title: string
  about: string
  prepare: () => State
  steps: Step[]
}

export const stepDone = (step: Step, game: Game) =>
  step.done ? step.done(game) : game.read.includes(step.id)

// The step to show: the first from here that is not yet done. One done early
// is passed over, and none is ever gone back to.
export function advance({ steps }: Lesson, from: number, game: Game) {
  let i = from
  while (i < steps.length && stepDone(steps[i], game)) i++
  return i
}

const [pine, mill, fairfield, kingsport] = [0, 1, 2, 3]

// Whether track already laid runs from within a depot's reach of one town to
// within reach of another.
function joined({ sim, state }: Game, a: number, b: number) {
  const beside = (p: number, town: number) => sim.gap(p, sim.towns[town].p) <= 1
  const open = state.track.flatMap(([u, v]) => [u, v]).filter((p) => beside(p, a))
  const seen = new Set(open)
  while (open.length) {
    const p = open.pop()!
    if (beside(p, b)) return true
    for (const [u, v] of state.track) {
      const q = u === p ? v : v === p ? u : -1
      if (q >= 0 && !seen.has(q)) {
        seen.add(q)
        open.push(q)
      }
    }
  }
  return false
}
const linked = ({ sim, state }: Game, a: number, b: number) => {
  const all = sim.networks(state)
  return all[a] >= 0 && all[a] === all[b]
}
// The trains that call at both towns and take this cargo on at the first.
const runs = ({ state }: Game, a: number, b: number, cargo: string) =>
  state.trains.filter(
    (t) =>
      t.stops.some((s) => s.town === a && s.cars.some((c) => c === cargo)) &&
      t.stops.some((s) => s.town === b),
  )
const towns = (...list: number[]) => (game: Game) =>
  list.map((i) => game.state.stations[i] >= 0 ? game.state.stations[i] : game.sim.towns[i].p)

const first: Lesson = {
  id: 'first',
  title: 'Your first railroad',
  about: 'Lay track, buy trains and carry your first loads in Iron Valley.',
  prepare() {
    // The towns' industries stay where the map draws them.
    const state = createSimulation(valley).fresh(valley.cash, 1)
    state.competition = 'off'
    return state
  },
  steps: [
    {
      id: 'look',
      title: 'Look around',
      what: 'Press Inspect map, then tap Pine Ridge. Scroll or pinch to zoom, and drag to move about.',
      why: 'Each town makes some things and buys others, and that decides what a train can earn.',
      mark: ['.tools button', 'Inspect map'],
      squares: towns(pine),
      done: (g) =>
        (g.tab === 'markets' && g.market !== null) || g.state.track.length > 0,
      after: 'You can look up any town or station this way.',
    },
    {
      id: 'track',
      title: 'Lay track',
      what: 'Open the Build tab. Drag from Pine Ridge to Mill Creek, or press Pine Ridge and tap one square after another, then press Build track.',
      why: 'Pine Ridge cuts timber and the sawmill at Mill Creek buys it. On a small screen the first tap on the map only comes closer.',
      mark: ['aside nav button', 'Build'],
      squares: towns(pine, mill),
      done: (g) => joined(g, pine, mill),
      after: 'The towns are joined by track.',
    },
    {
      id: 'stations',
      title: 'Build two stations',
      what: 'On the Build tab choose Station. Press Build depot for one town, then again for the other. If no square is chosen, tap your track in that town.',
      why: 'Trains load and unload only at stations. The blue outline shows what a station reaches.',
      mark: ['aside button', 'Build depot'],
      squares: towns(pine, mill),
      done: (g) => linked(g, pine, mill),
      after: 'Both towns have a station.',
    },
    {
      id: 'train',
      title: 'Buy a train',
      what: 'On the Trains tab, under What to ship, choose Timber from Pine Ridge to Mill Creek. Then press Buy & dispatch.',
      why: 'Each cargo needs its own kind of car. Timber rides on a Log flat.',
      mark: ['aside button.ship', 'Timber Pine Ridge'],
      done: (g) => runs(g, pine, mill, 'Timber').length > 0,
      after: 'Your train is made up.',
    },
    {
      id: 'clock',
      title: 'Start the clock',
      what: 'Press 1× above the map. Pause stops the clock whenever you want to think.',
      why: 'Nothing moves, earns or costs while the clock is stopped.',
      mark: ['.speeds button', '1×'],
      done: (g) => g.state.time > 0,
      after: 'The clock is running. 2× and 5× are faster.',
    },
    {
      id: 'delivery',
      title: 'Watch the first delivery',
      what: 'Watch your train carry timber to Mill Creek.',
      why: 'A train is paid when it arrives. Longer trips and quicker trains are paid more.',
      mark: ['.speeds button', '2×'],
      squares: towns(mill),
      done: (g) => g.state.markets[mill].delivered.Timber > 0,
      after: (g) =>
        `Delivered. Freight has earned ${g.sim.money(g.state.earned)} so far.`,
    },
    {
      id: 'earns',
      title: 'See if the train pays',
      what: 'Press Inspect map and tap your train, or its picture above the panel. Find Receipts, Upkeep and Net.',
      why: 'Receipts are what it was paid and Upkeep is what it cost to run. A Net above zero means it pays its way.',
      mark: ['.tools button', 'Inspect map'],
      ready: (g) => g.tab === 'inspect' && g.train !== undefined,
      after: 'Look there again after a year or two of play.',
    },
    {
      id: 'extend',
      title: 'Reach the next town',
      what: 'The sawmill now has lumber. Lay track from Mill Creek to Fairfield and put a depot at Fairfield.',
      why: 'Fairfield buys lumber. Kingsport buys it too, but that line is longer, dearer and crosses the river.',
      mark: ['aside nav button', 'Build'],
      squares: towns(mill, fairfield),
      done: (g) => linked(g, mill, fairfield) || linked(g, mill, kingsport),
      after: 'The line is extended.',
    },
    {
      id: 'lumber',
      title: 'Carry the lumber',
      what: 'On the Trains tab, under What to ship, choose Lumber from Mill Creek. It may be under “more”. Then press Buy & dispatch.',
      why: 'One load passed on to the town that needs it is paid a second time.',
      mark: ['aside button.ship', 'Lumber Mill Creek'],
      done: (g) =>
        [fairfield, kingsport].some((to) => runs(g, mill, to, 'Lumber').length),
      after: 'A second train is at work, with a Stake car for lumber.',
    },
    {
      id: 'second',
      title: 'Add a train to a line',
      what: 'On a train’s page, use the arrows ‹ › to find your timber train. Then press Buy another like this.',
      why: 'More trains carry more, as long as there are loads waiting. Each one costs money to run.',
      mark: ['aside button', 'Buy another like this'],
      done: (g) => runs(g, pine, mill, 'Timber').length > 1,
      after: 'Two trains now share one track.',
    },
    {
      id: 'meet',
      title: 'When trains meet',
      what: 'You need do nothing. With Signals off, one train pulls over to let the other by, and its page says Pulled over.',
      why: 'Signals on lets only one train at a time between stations. That asks for more planning, so leave them off for now.',
      mark: ['.tools button', 'Signals off'],
      ready: () => true,
      after: 'The lesson Trains in each other’s way says more about signals.',
    },
    {
      id: 'books',
      title: 'Read the books',
      what: 'Open the Books tab. Find Operating result and Closing cash.',
      why: 'Operating result is what running the railroad earned or lost. Closing cash also counts what you built and bought.',
      mark: ['aside nav button', 'Books'],
      ready: (g) => g.tab === 'books',
      after: 'The books show this year and last year.',
    },
    {
      id: 'onward',
      title: 'Where next',
      what: 'Carry on with this railroad, or press New game at the foot of the page for a larger map.',
      why: 'Keep an eye on the Treasury. A railroad that goes on spending more than it earns can go broke.',
      ready: () => true,
      after: '',
    },
  ],
}

export const lessons: Lesson[] = [first]
export const lessonOf = (id: string) => lessons.find((l) => l.id === id)
