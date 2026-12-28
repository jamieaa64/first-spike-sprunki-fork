// The lessons, as data. Each has a railway to start from and steps that tell
// from the game whether they are done. No browser parts, so that Node can play
// them through. Lesson.vue shows the present step.
import { createSimulation, shuttle, type Simulation, type State } from '../sim/sim.ts'
import { valley } from '../maps/scenarios.ts'

export type Game = {
  sim: Simulation
  state: State
  // What is on screen: the tool or page, the open town and the open train.
  tab: string
  market: number | null
  train?: number
  // Steps the player has said they read.
  read: string[]
}
// A button, by where it is and how its words begin.
export type Mark = [selector: string, words: string]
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
  // A button to draw a line around.
  mark?: Mark
  // The buttons that lead to it while it is out of sight, the nearest first.
  way?: Mark[]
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

const page = (words: string): Mark => ['.screens button', words]
const tool = (words: string): Mark => ['.tools button', words]
const plan: Mark = ['.page button', 'Plan a train']
const open: Mark = ['.card button', 'Open train']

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
      what: 'Press Inspect, then tap Pine Ridge. Scroll or pinch to zoom, and drag to move about.',
      why: 'Each town makes some things and buys others, and that decides what a train can earn.',
      mark: tool('Inspect'),
      squares: towns(pine),
      done: (g) =>
        g.market !== null || g.state.track.length > 0,
      after: 'You can look up any town or station this way.',
    },
    {
      id: 'track',
      title: 'Lay track',
      what: 'Press Build track above the map. Drag from Pine Ridge to Mill Creek, or choose Pine Ridge under Start at and tap one square after another. Then press the red Build track button.',
      why: 'Pine Ridge cuts timber and the paper mill at Mill Creek buys it. On a small screen the first tap on the map only comes closer.',
      mark: tool('Build track'),
      squares: towns(pine, mill),
      done: (g) => joined(g, pine, mill),
      after: 'The towns are joined by track.',
    },
    {
      id: 'stations',
      title: 'Build two stations',
      what: 'Press Station above the map, then Build depot for one town, then again for the other. If no square is chosen, tap your track in that town.',
      why: 'Trains load and unload only at stations. The blue outline shows what a station reaches.',
      mark: ['.card button', 'Build depot'],
      way: [tool('Station')],
      squares: towns(pine, mill),
      done: (g) => linked(g, pine, mill),
      after: 'Both towns have a station.',
    },
    {
      id: 'train',
      title: 'Buy a train',
      what: 'On the Trains page, under What to ship, choose Timber from Pine Ridge to Mill Creek. Then press Buy & dispatch.',
      why: 'Each cargo needs its own kind of car. Timber rides on a Log flat.',
      mark: ['.page button.ship', 'Timber Pine Ridge'],
      way: [plan, page('Trains')],
      done: (g) => runs(g, pine, mill, 'Timber').length > 0,
      after: 'Your train is made up.',
    },
    {
      id: 'clock',
      title: 'Start the clock',
      what: 'Press 1× in the bar at the top. Pause stops the clock whenever you want to think.',
      why: 'Nothing moves, earns or costs while the clock is stopped. It also waits while a page such as Trains is open.',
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
      what: 'Tap your train on the map, or in the list beside it, and press Open train. Find Receipts, Upkeep and Net.',
      why: 'Receipts are what it was paid and Upkeep is what it cost to run. A Net above zero means it pays its way.',
      mark: open,
      way: [tool('Inspect')],
      ready: (g) => g.tab === 'trains' && g.train !== undefined,
      after: 'Look there again after a year or two of play.',
    },
    {
      id: 'extend',
      title: 'Reach the next town',
      what: 'Press Back to the map. The paper mill now has paper. Lay track to Fairfield, starting on your line just short of the station at Mill Creek, and put a depot at Fairfield.',
      why: 'Track runs straight through a station, so lines turn or branch off outside it. Fairfield buys paper. Kingsport buys it too, but that line is longer, dearer and crosses the river.',
      mark: tool('Build track'),
      squares: towns(mill, fairfield),
      done: (g) => linked(g, mill, fairfield) || linked(g, mill, kingsport),
      after: 'The line is extended.',
    },
    {
      id: 'paper',
      title: 'Carry the paper',
      what: 'On the Trains page press Plan a train. Under What to ship, choose Paper from Mill Creek. It may be under “more”. Then press Buy & dispatch.',
      why: 'One load passed on to the town that needs it is paid a second time.',
      mark: ['.page button.ship', 'Paper Mill Creek'],
      way: [plan, ['.card button', 'Plan a train'], page('Trains')],
      done: (g) =>
        [fairfield, kingsport].some((to) => runs(g, mill, to, 'Paper').length),
      after: 'A second train is at work, with a Paper car for paper.',
    },
    {
      id: 'second',
      title: 'Add a train to a line',
      what: 'On the Trains page choose your timber train. Then press Buy another like this.',
      why: 'More trains carry more, as long as there are loads waiting. Each one costs money to run.',
      mark: ['.page button', 'Buy another like this'],
      way: [page('Trains')],
      done: (g) => runs(g, pine, mill, 'Timber').length > 1,
      after: 'Two trains now share one track.',
    },
    {
      id: 'meet',
      title: 'When trains meet',
      what: 'You need do nothing. With signals off, one train pulls over to let the other by, and the card beside the map says Pulled over.',
      why: 'Signals on lets only one train at a time between stations. That asks for more planning, so leave them off for now.',
      mark: tool('Signals'),
      ready: () => true,
      after: 'The lesson Trains in each other’s way says more about signals.',
    },
    {
      id: 'books',
      title: 'Read the books',
      what: 'Open Books in the bar at the top. Find Operating result and Closing cash.',
      why: 'Operating result is what running the railroad earned or lost. Closing cash also counts what you built and bought.',
      mark: page('Books'),
      ready: (g) => g.tab === 'books',
      after: 'The books show this year and last year.',
    },
    {
      id: 'onward',
      title: 'Where next',
      what: 'Carry on with this railroad, or press Menu at the top and New game for a larger map.',
      why: 'Keep an eye on the Treasury. A railroad that goes on spending more than it earns can go broke.',
      ready: () => true,
      after: '',
    },
  ],
}

// The train whose card or page is open, and whether it is the page.
const shown = ({ train, state }: Game) => state.trains.find((t) => t.id === train)
const onPage = (g: Game) => g.tab === 'trains' && !!shown(g)
const square = (col: number, row: number) => ({ sim }: Game) => [sim.cell(col, row)]

// A railway made as a player would make it, by the simulation's own orders.
function railway(cash: number) {
  const sim = createSimulation(valley)
  const state = sim.fresh(cash, 1)
  state.competition = 'off'
  const at = sim.towns.map((t) => t.p)
  const order = (done: boolean) => {
    if (!done) throw Error('The lesson’s railway could not be built.')
  }
  // A line from Pine Ridge to Mill Creek with a depot at each end.
  order(sim.layTrack(state, [at[pine], at[mill]]))
  order(sim.placeStation(state, at[pine], 1))
  order(sim.placeStation(state, at[mill], 1))
  return { sim, state, at, order }
}
const year = 12 * valley.secondsPerMonth

const traffic: Lesson = {
  id: 'traffic',
  title: 'Trains in each other’s way',
  about: 'Four trains on one track hold each other up. Make room for them.',
  prepare() {
    const { sim, state, order } = railway(valley.cash)
    sim.setDispatcher(state, true)
    for (const cargo of ['Mail', 'Passengers', 'Timber', 'Timber'] as const) {
      order(sim.dispatch(state, shuttle(pine, mill, cargo), 'american'))
      sim.tick(state, 5)
    }
    // Long enough for the waiting to show.
    sim.tick(state, 2 * year - state.time)
    for (const t of state.trains.filter((t) => t.nameable))
      sim.nameTrain(state, t.id, '')
    return state
  },
  steps: [
    {
      id: 'held',
      title: 'Find a train that waits',
      what: 'Press 1×, then tap a train on the map or in the list beside it. The arrows ‹ › show the others. Look for one that says Held.',
      why: 'Signals are on, so only one train at a time runs between two stations. A red lamp means wait.',
      mark: tool('Inspect'),
      ready: (g) => !!shown(g),
      after: 'Each train’s page gives its share of the year held at signals.',
    },
    {
      id: 'where',
      title: 'See where they wait',
      what: 'Press Show this signal in the notice Trains are stuck, or press Signals above the map and tap the line.',
      why: 'The panel says which train is on the stretch. Hold and Proceed there give one signal orders. Proceed can cause a crash.',
      mark: tool('Signals'),
      ready: (g) => g.tab === 'signals',
      after: 'One long stretch of single track is the trouble.',
    },
    {
      id: 'tower',
      title: 'Add a signal tower',
      what: 'With Signals chosen, tap the ringed square halfway along the line, then press Build a signal tower.',
      why: 'A tower cuts a long stretch in two. More trains can be on the line, and they can meet there.',
      mark: ['.card button', 'Build a signal tower'],
      way: [tool('Signals')],
      squares: square(6, 5),
      done: (g) => g.state.towers.length > 0,
      after: 'The tower is up. Trains wait much less.',
    },
    {
      id: 'double',
      title: 'Lay a second track',
      what: 'Press Second track above the map. Drag along your track from Pine Ridge to Mill Creek, then press Build second track.',
      why: 'Two tracks let two trains pass anywhere. It costs half as much as the first track did, and doubles its upkeep.',
      mark: tool('Second track'),
      squares: towns(pine, mill),
      done: (g) => g.state.track.some((line) => line[3]),
      after: 'There is room for two trains side by side.',
    },
    {
      id: 'waits',
      title: 'Judge the result',
      what: 'Let the clock run, then open a train’s page and find Share of year held at signals. Compare Year to date with Last year.',
      why: 'Mail goes first at a signal, then passengers, then freight. That is why timber waited longest.',
      mark: ['.speeds button', '5×'],
      ready: onPage,
      after: 'A full year shows the difference best.',
    },
    {
      id: 'off',
      title: 'Running without signals',
      what: 'Press Signals above the map, then Signals off.',
      why: 'Then no train waits at a signal. Where two meet on one track, the lesser one pulls over. Signals score higher when you retire.',
      mark: ['.card button', 'Signals off'],
      way: [tool('Signals')],
      done: (g) => !g.state.dispatcher,
      after: 'Signals are off. Signals on, beside it, turns them on again.',
    },
    {
      id: 'choose',
      title: 'Which to use',
      what: 'Leave signals off while you learn. With them on, add towers first and second track where it is still busy.',
      why: 'Waiting makes a load later, and a late load is paid less.',
      ready: () => true,
      after: '',
    },
  ],
}

// A train that has earned nothing in the two years it keeps.
const unpaid = (g: Game) => {
  const t = shown(g)
  return onPage(g) && !!t && !t.receipts[0] && !t.receipts[1]
}
const carries = ({ state }: Game, cargo: string) =>
  state.trains.some((t) => t.stops.some((s) => s.cars.some((c) => c === cargo)))

const money: Lesson = {
  id: 'money',
  title: 'Money trouble',
  about: 'A railroad that loses money. Find out why, and stop it.',
  prepare() {
    const { sim, state, at, order } = railway(1_400_000)
    order(sim.sellBond(state))
    // A line begun toward Kingsport and never finished.
    order(sim.layTrack(state, [at[mill], sim.cell(10, 8), sim.cell(14, 8), sim.cell(15, 9)]))
    order(sim.dispatch(state, shuttle(pine, mill, 'Paper'), 'american'))
    sim.tick(state, 11)
    const hoppers = Array<'Grain'>(4).fill('Grain')
    order(
      sim.dispatch(
        state,
        [
          { town: pine, cars: hoppers, wait: 'none' },
          { town: mill, cars: [], wait: 'none' },
        ],
        'consolidation',
      ),
    )
    sim.tick(state, 2 * year + 2 - state.time)
    return state
  },
  steps: [
    {
      id: 'loss',
      title: 'Read the loss',
      what: 'Open Books in the bar at the top and find Operating result. A minus sign means a loss.',
      why: 'Operating result is what running the railroad earns less what it costs. Building and bonds are counted apart.',
      mark: page('Books'),
      ready: (g) => g.tab === 'books',
      after: 'Money goes out every month and none comes in.',
    },
    {
      id: 'find',
      title: 'Find a train that earns nothing',
      what: 'On the Trains page choose train № 1. Look at Receipts and Full cars.',
      why: 'Train № 1 pulls a Paper car for paper, but Pine Ridge cuts timber. It never gets a load, and still costs upkeep.',
      mark: page('Trains'),
      ready: unpaid,
      after: 'An empty train is all cost.',
    },
    {
      id: 'car',
      title: 'Give it the right car',
      what: 'On the page of train № 1, at stop 1, press + Car, then + Log flat. Then press Paper car · Paper × to remove it.',
      why: 'Changing cars costs nothing. Timber rides on a Log flat, and Mill Creek buys it.',
      mark: ['.page button', '+ Car'],
      way: [page('Trains')],
      done: (g) => runs(g, pine, mill, 'Timber').length > 0,
      after: 'The train has work now.',
    },
    {
      id: 'paid',
      title: 'See it paid',
      what: 'Press Back to the map, then 2× or 5×, and wait for timber to reach Mill Creek.',
      why: 'One paid load is worth far more than a train costs to run for a year.',
      mark: ['.speeds button', '5×'],
      done: (g) => g.state.markets[mill].delivered.Timber > 0,
      after: 'Money is coming in.',
    },
    {
      id: 'retire',
      title: 'Retire a useless train',
      what: 'On the Trains page choose train № 2 and press Retire train, near the foot of its page.',
      why: 'Its Hoppers are for grain, and neither town has any. Nothing is paid back, but its upkeep stops.',
      mark: ['.page button', 'Retire train'],
      way: [page('Trains')],
      done: (g) => !carries(g, 'Grain'),
      after: 'That cost is gone.',
    },
    {
      id: 'spur',
      title: 'Take up unused track',
      what: 'A line runs east from Mill Creek and stops short. Press Build track above the map, then Remove track on the card beside it. Tap the ringed square and press Remove this track.',
      why: 'Track costs upkeep, used or not. Its land brings back part of the price.',
      mark: ['.card button', 'Remove this track'],
      way: [['.card button', 'Remove track'], tool('Build track')],
      squares: (g) => [g.sim.cell(15, 9)],
      done: (g) => !g.state.track.some((line) => line.slice(0, 2).includes(g.sim.cell(15, 9))),
      after: 'The line is gone, and the land is sold.',
    },
    {
      id: 'bond',
      title: 'Repay a bond',
      what: 'Open Shares & bonds and press Repay the 5% bond.',
      why: 'A bond gives cash now and costs interest every December. Repay the dearest first. In good times a new one costs less.',
      mark: ['.page button', 'Repay the'],
      way: [page('Shares')],
      done: (g) => g.state.bonds.length < 2,
      after: 'Less interest is due from now on.',
    },
    {
      id: 'shares',
      title: 'Shares and stockholders',
      what: 'Under Shares, read the price, and what Buy and Sell would cost.',
      why: 'Selling shares raises cash without a bond. Stockholders judge the price every two years and may replace you. Holding half the shares stops that.',
      mark: page('Shares'),
      ready: (g) => g.tab === 'shares',
      after: 'Watch the price as the losses end.',
    },
    {
      id: 'report',
      title: 'If money runs out',
      what: 'Open Books once more and compare the two years. A report also appears every two years.',
      why: 'Cash below nothing costs interest, and Declare bankruptcy is the last way out. These steps will not save every railroad.',
      mark: page('Books'),
      ready: (g) => g.tab === 'books',
      after: '',
    },
  ],
}

// Whether the station at Pine Ridge takes in the farm beside it.
const reachesFarm = ({ sim, state }: Game) =>
  state.stations[pine] >= 0 &&
  sim
    .coverage(state.stations[pine], state.reach[pine], state.sites, state.people, state.complex)
    .outputs.includes('Grain')

const freight: Lesson = {
  id: 'freight',
  title: 'Finding freight',
  about: 'Find what there is to carry, and keep a train full both ways.',
  // The same untouched valley as the first lesson.
  prepare: () => first.prepare(),
  steps: [
    {
      id: 'resources',
      title: 'See who makes what',
      what: 'Turn on Resources above the map. A plain drawing is made there, and a framed one is bought there.',
      why: 'A train earns by taking a thing from where it is made to where it is bought.',
      mark: tool('Resources'),
      ready: () => true,
      after: 'The same switch puts the drawings away.',
    },
    {
      id: 'compare',
      title: 'Weigh two runs',
      what: 'Press Build track, draw a line from Pine Ridge to Mill Creek and read New track, then press Clear. Do the same from Fairfield to Pine Ridge.',
      why: 'The Stations page shows what each town supplies a year. The timber run costs less, and the next step adds grain to it.',
      mark: tool('Build track'),
      squares: towns(pine, mill, fairfield),
      ready: (g) => g.tab === 'build' || g.tab === 'markets',
      after: 'Weigh the price of a line against what it can carry.',
    },
    {
      id: 'station',
      title: 'Reach the farm too',
      what: 'Lay track to Mill Creek through the ringed square by Pine Ridge. With Station chosen, tap that square until Grain shows under To pick up each year, and build a depot. Build one at Mill Creek too.',
      why: 'A depot there takes grain from the farm as well as timber. One built elsewhere can be upgraded on the Station tool to reach farther.',
      mark: tool('Build track'),
      squares: (g) => [g.sim.cell(4, 4), ...towns(mill)(g)],
      done: (g) => linked(g, pine, mill) && reachesFarm(g),
      after: 'Pine Ridge now loads both timber and grain.',
    },
    {
      id: 'both',
      title: 'Earn both ways',
      what: 'On the Trains page, choose Mail from Pine Ridge to Mill Creek under What to ship. At stop 1 add a Log flat and a Hopper, then press Buy & dispatch.',
      why: 'Mill Creek buys timber and grain, and mail goes each way, so the train has a load on the way back.',
      mark: ['.page button.ship', 'Mail Pine Ridge'],
      way: [plan, page('Trains')],
      done: (g) =>
        runs(g, pine, mill, 'Timber').some((t) =>
          t.stops.some((s) => s.town === mill && s.cars.length),
        ),
      after: 'Each car is paid for what it carries.',
    },
    {
      id: 'waiting',
      title: 'See what waits',
      what: 'Turn on Loads above the map, press 1× or 2×, and watch the stations until the timber is delivered.',
      why: 'Loads draws what waits at each station. What waits too long wastes away.',
      mark: tool('Loads'),
      done: (g) => g.state.markets[mill].delivered.Timber > 0,
      after: (g) =>
        `Delivered. Freight and mail have earned ${g.sim.money(g.state.earned)} so far.`,
    },
    {
      id: 'spare',
      title: 'Try a second train',
      what: 'Press Open train beside the map, then Buy another like this.',
      why: 'The first train already takes most of what there is. See what a second one finds.',
      mark: ['.page button', 'Buy another like this'],
      way: [open, page('Trains')],
      done: (g) => g.state.trains.length > 1,
      after: 'Two trains now do the work of one.',
    },
    {
      id: 'filled',
      title: 'Compare the two',
      what: 'Run the clock for a year or more. Then open each train’s page with ‹ › and compare Receipts, and Full cars.',
      why: 'Both want the same loads, so their cars run empty more often. Press Retire train on the spare, or give it another run.',
      mark: ['.speeds button', '5×'],
      ready: onPage,
      after: 'Buy a train when loads are left waiting.',
    },
    {
      id: 'change',
      title: 'When things change',
      what: 'Industries open, close or change in some Januaries, and the economy can turn. The news on the map tells of it.',
      why: 'Then look under Needs attention on the Trains page, and change cars or routes. In bad times track is cheaper and there is less to carry. A station’s page can pay for a new industry.',
      ready: () => true,
      after: '',
    },
  ],
}

export const lessons: Lesson[] = [first, freight, traffic, money]
export const lessonOf = (id: string) => lessons.find((l) => l.id === id)
