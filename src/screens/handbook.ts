// The Handbook: what the booklet in the box would have said. Numbers come from
// the constants the rules use, so the words cannot drift from them.
// test/handbook-pages.mjs checks the rest.
import { bridgeTypes, floodGrace } from '../rules/bridges.ts'
import { levels, career, type Level } from '../rules/career.ts'
import { bondValue, patience, rateLimit, lot, warning } from '../rules/finance.ts'
import { periodMonths } from '../rules/books.ts'
import { overdraftRate, soundYears, upkeep } from '../engines/engines.ts'
import { longestTunnel } from '../rules/tunnels.ts'
import { steepGrade } from '../rules/grades.ts'
import { stationSizes, engineShopPrice, shopPrice, maxStations } from '../rules/stations.ts'
import { smallestFee } from '../rules/priority.ts'
import {
  maxCars,
  maxStops,
  maxTrains,
  nameBonus,
  trainNameLimit,
  trainTypes,
} from '../rules/trains.ts'
import { lossRadius, type Competition } from '../rules/rivals.ts'
import { doublingRate, towerPrice } from '../rules/signals.ts'
import { kept } from '../saving/copies.ts'
import { moderateCity } from '../sim/coverage.ts'
import { settledYears } from '../rules/growth.ts'
import { called } from '../rules/iron.ts'
import { rawOf, turnsOf } from '../rules/market.ts'
import type { Simulation, State } from '../sim/sim.ts'

// What changes from one game to the next.
export type Facts = {
  title: string
  // The year this game began in.
  year: number
  // A large map of real country, as opposed to a small one.
  region: boolean
  // Trips due east or west pay more, and a line across pays a bonus.
  frontier: boolean
  money: (n: number) => string
  complex: boolean
  level: Level
  rivals: Competition
  // The most rivals this map allows.
  most: number
  // What is made on this map now, and by what.
  raws: { name: string; makes: string }[]
  works: { name: string; takes: string; makes: string }[]
  local: string[]
  // The names of this year.
  say: (text: string) => string
}

export function factsOf(sim: Simulation, state: State): Facts {
  const kinds = sim.kinds(state)
  const say = (text: string) => called(text, sim.year(state))
  return {
    title: sim.scenario.title,
    year: state.start,
    region: !!sim.scenario.terrain,
    frontier: !!sim.scenario.frontier,
    money: sim.money,
    complex: state.complex,
    level: state.level,
    rivals: state.competition,
    most: sim.scenario.rivals,
    raws: kinds.flatMap((kind) =>
      rawOf(kind).length ? [{ name: kind.name, makes: rawOf(kind).join(', ') }] : [],
    ),
    works: kinds.flatMap((kind) =>
      turnsOf(kind).map(([takes, makes]) => ({ name: say(kind.name), takes: say(takes), makes: say(makes) })),
    ),
    local: [...sim.scenario.wants],
    say,
  }
}

export type Picture =
  | 'land'
  | 'sites'
  | 'marks'
  | 'bridges'
  | 'reach'
  | 'cargo'
  | 'chain'
  | 'passing'
  | 'lamps'
  | 'engine'
export type Section = {
  heading: string
  text: string[]
  table?: { head: string[]; rows: string[][] }
  picture?: Picture
  // Words to find it by that the text does not use.
  words?: string
}
export type Chapter = { id: string; title: string; sections: Section[] }

// The ground as map.ts paints it.
export const ground: [name: string, color: string, about: string][] = [
  ['Plain', '#c7bf80', 'Easy to build on'],
  ['Meadow', '#b6c77b', 'Easy to build on'],
  ['Cropland', '#cfab55', 'Scenery. It takes a farm to get a crop'],
  ['Woodland', '#7f9f58', 'Scenery. It takes a logging camp to get timber'],
  ['Hill', '#a3a764', 'Trains slow down climbing it'],
  ['Mountain', '#8d8160', 'The steepest ground'],
  ['River', '#5aa9c0', 'Needs a bridge'],
  ['Open water', '#428da9', 'Only a ferry crosses it'],
]

// Which chapter the "?" on each side panel opens.
export const tabHelp = {
  inspect: { name: 'Inspect', chapter: 'map' },
  build: { name: 'Build', chapter: 'track' },
  trains: { name: 'Trains', chapter: 'trains' },
  signals: { name: 'Signals', chapter: 'signals' },
  markets: { name: 'Stations', chapter: 'pay' },
  rivals: { name: 'Rivals', chapter: 'rivals' },
  shares: { name: 'Shares & bonds', chapter: 'money' },
  books: { name: 'Books', chapter: 'money' },
}

const words = [
  'no',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
]
const number = (n: number) => words[n] ?? String(n)
const list = (names: string[]) =>
  names.length < 2
    ? names.join('')
    : names.slice(0, -1).join(', ') + ' and ' + names.at(-1)
const lower = (names: string[]) => list(names.map((n) => n.toLowerCase()))

export function chapters(f: Facts): Chapter[] {
  const { money } = f
  const periodYears = number(periodMonths / 12)
  const fewStations = f.region
    ? 'There is no limit on how many you build here.'
    : `This map allows ${maxStations}.`
  return [
    {
      id: 'start',
      title: 'Getting going',
      sections: [
        {
          heading: 'What you are doing',
          text: [
            `You run a railway on ${f.title}, starting in ${f.year}. You lay track, put stations on it and buy trains. Trains carry things from where they are made to where they are wanted, and you are paid on arrival.`,
            `You can go broke. You can also be replaced by your stockholders or bought out by a rival. Nothing here promises that a line will pay.`,
            'Your stockholders want the railway to grow. A few lines that pay are a start, not the end of the job.',
            'Lessons, in the Menu, let you try the basics on a small map, one step at a time.',
            'The game opens paused. Look around, build, then choose 1×, 2× or 5× to start the clock. You can build and buy while it is paused.',
          ],
          words: 'begin new player goal',
        },
        {
          heading: 'Your first line, step by step',
          text: [
            'Press Build track above the map. Drag from a town, or tap square after square, then press the red Build track button.',
            'Press Station, pick a size, then a square of your own track. Do this at both ends. Your first station comes with an engine shop, where new trains are built.',
            'Open Trains at the top of the page, pick a line under What to ship, check the stops and cars, then press Buy & dispatch. Start the clock.',
          ],
          words: 'tutorial how to begin',
        },
        {
          heading: 'Choosing a first route',
          text: [
            'Pick two places close together, with flat ground and no river between them. Every square of track costs money to lay and to keep.',
            'Freight such as timber, coal or ore suits a short line. Mail and passengers pay better over long ones with a fast engine.',
            ...(f.region
              ? [
                  'Small towns send little and buy no passengers, mail or goods. Look for two larger ones, or for freight and a works that uses it.',
                ]
              : []),
            'Press Station and read the figures beside the map before you build one. They say what it would pick up each year and what it would buy. A pair that sends nothing to each other earns nothing.',
            'Leave some cash in hand. Before your first train runs, the game holds back enough for an engine and the stations you still need, but it does not hold back anything for bad luck.',
          ],
          words: 'advice first run money',
        },
      ],
    },
    {
      id: 'map',
      title: 'The map and its marks',
      sections: [
        {
          heading: 'Icon guide',
          text: [
            'Zoom in to see the industries on this map. Point at a building or tap it in Inspect to identify it. Woods and fields are scenery. Look for a logging camp or a farm to pick up freight.',
            'Some industries share a building. Switch on Resources to see what each one makes and buys.',
          ],
          picture: 'sites',
          words: 'icons symbols key legend mine factory logging camp farm mill harbor',
        },
        {
          heading: 'The ground',
          text: [
            'Point at a square, tap it in Inspect, or move the square cursor with the arrow keys. The strip under the map says what is there.',
            'Grid shows the edges of the squares. While you build, the numbers on the ground are heights.',
          ],
          picture: 'land',
          words: 'terrain color colour water mountain hill river forest',
        },
        {
          heading: 'Towns, stations and rivals',
          text: [
            'Each step of a town’s size is a square of its own. A village square has two cottages in the open, and a city square is paved and full of buildings. A town’s squares are scattered around its marker, more of them near it. From far out they show as small dots and solid ones.',
            'A gold square marks a town. Outside towns, an industry shows just its building until a station opens. Once you have a station there it gets a red roof. A rival’s station has the rival’s color on its roof, and its track is drawn in that color too.',
            'A P on a station means a priority shipment can be picked up there, and a D is where it must go. A ½ means a rate war.',
          ],
          picture: 'marks',
          words: 'symbols legend icons color',
        },
        {
          heading: 'Loads and Resources',
          text: [
            'Loads draws what waits at each of your stations: a row for each cargo in its color, and a box for each carload, four at most. A gold edge means double rates and a red one a rate war.',
            'Resources marks what every place makes and buys. A plain drawing is made there. A framed one is bought there.',
            'Choose a single freight beside either button to mark only that one.',
          ],
          picture: 'cargo',
          words: 'icons supply demand what goods',
        },
        {
          heading: 'Moving around',
          text: [
            'Drag to move the map. Scroll or pinch to zoom, or use the − and + buttons. Whole map shows all of it.',
            'Over the map the wheel zooms. Over the panel beside it, the wheel scrolls the panel.',
            'Far out, the map shows only names, track, trains and land. Goods and waiting loads appear closer in. A small overview in the corner frames what you see; choose a spot in it to go there.',
            ...(f.region
              ? [
                  'Very far out, the lines show the traffic instead of the trains. Gray has no trains, cream a few, amber many, and red means trains are stuck there.',
                ]
              : []),
          ],
          words: 'zoom pan large map lines colors',
        },
      ],
    },
    {
      id: 'track',
      title: 'Track, hills and bridges',
      sections: [
        {
          heading: 'Laying track',
          text: [
            'Press Build track above the map. Drag from the end of your line or tap the next square. Go back over it to take it up. Nothing is paid until you press Build track.',
            'A line can start and end on any land and can branch off your own track, though not in the middle of a bridge or ferry. Running over your own track again is free. You cannot share or cross a rival’s track.',
            'Track runs straight through a station. Lines turn or branch off outside it, and a new station needs a straight piece of track or the end of a line.',
            'One line can branch off at a square, from straight track and at a gentle angle. Track cannot cross your own or turn back on itself. To let trains leave a spur both ways, join it to the line twice, in a triangle.',
            'A train cannot turn back at a switch. Without a triangle it runs on to the next station or signal tower, turns there and comes back. It does not stop to load.',
            'A right angle is the sharpest turn. Trains slow down there, and it carries one track. Two gentle bends are quicker.',
            ...(f.region
              ? [
                  'A square of a town costs more to build on than open country, and a city square most. A line that stops at the edge of a town is cheaper, and a station there serves the squares in its area.',
                ]
              : []),
          ],
          words: 'build rail line undo clear branch switch curve corner junction crossing wye triangle',
        },
        {
          heading: 'Hills and grades',
          text: [
            `Trains slow down on every climb. They lose nothing on the level or going down. From ${steepGrade}% the panel warns you and the map marks the steep pieces in red.`,
            'Long trains and weak engines suffer most. Bending a line around a hill often beats going over it. The way up can take longer than the way back.',
          ],
          words: 'slope climb steep mountain slow',
        },
        {
          heading: 'Tunnels',
          text: [
            `When a line crosses a mountain, the panel may offer a tunnel. Run straight at the mountain and well past it, and come out on ground no higher than one of the ends.`,
            `A tunnel is level and dear. It carries one track, is at most ${number(longestTunnel)} pieces long, and nothing can join it between its mouths.`,
          ],
          words: 'bore mountain',
        },
        {
          heading: 'Bridges and floods',
          text: [
            `A line over a river needs a bridge, chosen as you lay the line. A bridge goes straight over one river square, with land on both sides, and cannot turn. After the first ${number(floodGrace)} years, a flood may wash one out, except on the ${levels[0].name} level.`,
            'To swap a bridge for a stronger one, press Signals above the map and choose it. You pay the whole price of the new one.',
            'Open water takes a ferry instead. It is very slow and carries one track.',
          ],
          table: {
            head: ['Bridge', 'On sale', 'Tracks', 'Floods'],
            rows: bridgeTypes.map((b) => [
              b.name,
              b.year ? 'From ' + b.year : 'Always',
              b.double ? 'One or two' : 'One',
              b.risk > 0.1 ? 'Often' : b.risk > 0.02 ? 'Seldom' : 'Very seldom',
            ]),
          },
          picture: 'bridges',
          words: 'river trestle girder stone arch washout ferry',
        },
        {
          heading: 'Double track',
          text: [
            `Second track, above the map, lays another track beside yours, square by square. It costs ${doublingRate === 0.5 ? 'half' : 'part'} of what the first did and doubles the upkeep.`,
            'With signals on, double track lets two trains into a block, and lets trains meet. Trestles, tunnels, ferries and right angle turns keep one track.',
          ],
          words: 'second two tracks passing',
        },
        {
          heading: 'Removing track',
          text: [
            'Press Build track above the map, then Remove track, and choose a square of your track. The part marked red goes. One square takes up only the track there, and Whole section runs on to the next station, tower, switch or end of the line. Bridges, ferries and tunnels go whole. You get back only the value of the land, about a third of the price of plain track there.',
            'Track stays while a train needs it.',
          ],
          words: 'take up delete demolish refund',
        },
      ],
    },
    {
      id: 'stations',
      title: 'Stations',
      sections: [
        {
          heading: 'Where and how big',
          text: [
            'A station goes on any square of your own track. It serves what lies in its area: the village and city squares there send passengers and mail, and industries there sell and buy. A square outside the area gives nothing.',
            `Two stations can reach the same squares, but each square stays with the station that had it first, with its people and industries. A new station cannot stand on a square that another one has. ${fewStations}`,
            'A larger station takes in more squares. That matters where a town spreads past a depot. Look at the outline on the map before you pay, and count what falls inside it.',
            'To enlarge one, pick it with the Station tool or open its page under Stations. It grows one size at a time and costs the full price of the larger size.',
          ],
          table: {
            head: ['Size', 'Reach', 'Price', 'Upkeep a year'],
            rows: stationSizes.map((s, i) => [
              s.name,
              `${number(i + 1)} ${i ? 'squares' : 'square'} each way`,
              money(s.price),
              money(s.upkeep),
            ]),
          },
          picture: 'reach',
          words: 'depot terminal size upgrade area radius',
        },
        {
          heading: 'Shops',
          text: [
            `Your first station has an engine shop. More cost ${money(engineShopPrice)} each, on a station’s page. A new train is built at a stop with a shop, or at the nearest shop and runs to its route empty.`,
            `A maintenance shop costs ${money(shopPrice)}. Trains passing through it, or through an engine shop, cost half as much for their age and break down far less, until the current fiscal period ends.`,
          ],
          words: 'engine maintenance repair service',
        },
        {
          heading: 'Other buildings',
          text: [
            'A restaurant or a hotel earns money from every passenger who arrives. A post office, cold store, livestock pens or goods warehouse keeps some kinds of cargo from going to waste.',
            'All of them are bought on a station’s page, and none can be added in a town at war. Buy them only where the traffic is there to pay for them.',
          ],
          words: 'hotel restaurant post office cold store warehouse pens waste',
        },
        {
          heading: 'New stations pay double',
          text: [
            `Passengers, mail and freight delivered to a new station pay double until the current fiscal period ends. A fiscal period is ${periodYears} years, so a station built early in one gets the most out of it.`,
            ...(f.region
              ? ['A new station has next to nothing waiting. Loads collect there as the months pass.']
              : []),
          ],
          words: 'bonus fiscal',
        },
      ],
    },
    {
      id: 'trains',
      title: 'Trains and routes',
      sections: [
        {
          heading: 'Stops and cars',
          text: [
            `A route has two to ${number(maxStops)} stops, and a train pulls up to ${number(maxCars)} cars. Each stop lists the cars the train leaves with. No list means keep the same cars. A car you add at one stop changes only that stop’s list. To bring it along from another stop, add it there too. Choose No cars at a stop, or Remove all cars, to leave with none; loaded cars stay aboard until they are delivered.`,
            'A train stands at each stop to unload and load, so short lines spend much of their time at stations. Longer lines get more running out of each train.',
            'Cars are free, but changing them takes more time. Empty cars slow a train as much as full ones. Freight trains come home empty unless you list something for the way back.',
            'Each stop has a rule for leaving: At once, even if empty, With at least one load, or When every car is full.',
            ...(f.region ? [] : [`This map runs up to ${maxTrains} trains.`]),
          ],
          words: 'cars consist wait full load buy dispatch remove drop empty',
        },
        {
          heading: 'Sending a train elsewhere',
          text: [
            'A train can be sent to any of your stations at any time. Use Go here now on one of its stops, or Send to… for a station off its route.',
            'On the line it runs on until it can turn, at a station, a signal tower or a triangle. At a station it leaves as soon as its cars are ready, without waiting for loads.',
            'It sells there whatever the town buys, then takes up its route again. A train that has broken down cannot be sent.',
          ],
          words: 'destination divert turn priority order redirect go here',
        },
        {
          heading: 'Local, through, express, limited',
          text: [
            'All four make the stops on your list. They differ in where else they call on the way.',
          ],
          table: {
            head: ['Type', 'Also calls'],
            rows: Object.values(trainTypes).map((t) => [t.name, t.about]),
          },
          words: 'train type class calls',
        },
        {
          heading: 'Which type to choose',
          text: [
            'The more a train stops, the better its cars fill. But riders and mail get off at the next call, so each pays for a shorter trip, and every call takes time.',
            'A Limited suits large towns far apart. A Local suits a line of small places. Station size decides which trains call, so a long line can mix depots and terminals.',
          ],
        },
        {
          heading: 'Looking after them',
          text: [
            'Change a route or its cars right on the train’s page. Undo takes a change back. The list on the Trains page groups trains that do the same work, and Needs attention shows the ones in trouble.',
            'Buy another like this copies a train. Retire train removes it: what is aboard earns nothing and there is no refund.',
            'A route needs stations joined by track, and an engine shop it can reach.',
          ],
          words: 'change route replace retire sell list',
        },
        {
          heading: 'When a train loses money',
          text: [
            `Each train costs ${money(upkeep.train(0, 0, false))} a year, plus ${money(upkeep.train(1, 0, false) - upkeep.train(0, 0, false))} for each car and ${money(upkeep.train(0, 1, false) - upkeep.train(0, 0, false))} for each year of age. It pays that whether it moves or not.`,
            'It may be waiting for goods that are slow to appear: run fewer trains on the line, or choose a different leaving rule. It may be coming home empty: give it something to carry back. It may be stuck at signals: add a passing place.',
            'It may be too slow for its work, or old and often broken: replace the engine. It may carry something the far end does not buy. If none of that helps, retire it. An idle train is cheaper gone.',
          ],
          words: 'loss profit upkeep attention stuck empty waiting',
        },
      ],
    },
    {
      id: 'pay',
      title: 'What cargo pays',
      sections: [
        {
          heading: 'What decides the fee',
          text: [
            'Pay depends on the straight distance between the two stations, not on how long your track is, and on how quickly the load got there. Waiting, detours, climbs and long trains all cut it.',
            'Mail pays the most for speed, then passengers, then fast freight such as food and merchandise. Timber, coal, oil and ore care least, and suit a short line.',
            'Rates fall a little every January, because customers expect faster trains. Costs do not fall, so an engine that paid well once may stop paying.',
            ...(f.frontier
              ? [
                  'On this map, trips due east or west pay double and trips due north or south pay half. Other directions fall between.',
                ]
              : []),
            f.level === 'branch'
              ? 'Harder difficulty levels pay less for the same delivery.'
              : `On your ${career(f.level).name} level, a delivery pays less than on the easiest.`,
          ],
          words: 'money rate price earnings speed distance year',
        },
        {
          heading: 'New stations and rate wars',
          text: [
            'A new station pays double until the current fiscal period ends. A town at war pays half.',
          ],
          words: 'double bonus half',
        },
        {
          heading: 'What a town buys',
          text: [
            f.region
              ? 'Every town square in a station’s area sends passengers and mail, and every town buys them. Goods for its people take a larger town, as a rule four squares in the area. With fewer, a station buys no other freight than what its own industries use.'
              : 'Every town with a station takes and sends passengers and mail.',
            'A city sends far more than a village. The game calls each place a village, a town, a city or a large city by its size. A village seldom has a load of mail, and a city sends many times as much. A station’s page tells what it sends.',
            'Each city shows how many people live there, its place among the others and whether it grows. Look there before you choose where to build. A station’s page has a chart of its people over the years, and the news tells when a city passes a round number.',
            `${f.region ? 'Larger towns' : 'Towns'} also buy ${lower(f.local.filter((c) => [...f.raws, ...f.works].some((k) => k.makes === c))) || 'goods'} once somebody makes them. A town that makes a thing still buys it from another.`,
            f.say(
              'Everything else sells only where the industry that uses it stands: coal at a steel mill, steel at a factory. A town without that industry does not want it.',
            ),
            f.complex
              ? 'You are playing a complex economy: a station buys only what its town and industries need.'
              : `You are playing a basic economy: a station with ${number(moderateCity)} or more town squares in its area buys every kind of freight on the map.`,
          ],
          words: 'demand buyer sell basic complex economy market',
        },
        {
          heading: 'Waiting and wasting',
          text: [
            'What waits at a station is slowly lost, mail fastest and bulk goods slowest. Loads past the room of a station are lost too. A station’s page shows what was wasted.',
            'A good service moves things before they spoil.',
          ],
          words: 'waste spoil lost store',
        },
      ],
    },
    {
      id: 'industries',
      title: 'Industries and chains',
      sections: [
        {
          heading: 'Raw goods',
          text: [
            'Some places make goods from the land. Build a station that reaches them and they collect there.',
            ...(f.region
              ? [
                  'Few lie beside a town. Most are out in open country, some of them several together, so look for them with Resources before you lay a line.',
                ]
              : []),
          ],
          table: {
            head: ['Place', 'Makes'],
            rows: f.raws.map((k) => [k.name, k.makes]),
          },
          words: 'farm mine camp well source supply',
        },
        {
          heading: 'Works and chains',
          text: [
            'A works turns what you bring into something else, which you can carry on. Deliver the raw goods first; the made goods then wait at the same station.',
            'A chain pays at every step, but each step needs its own trains, and a works with nothing arriving makes nothing. Great cities hold several works, and gain more as they grow. A station page names the nearest places that send what it needs and buy what it makes.',
          ],
          table: {
            head: ['Works', 'Takes', 'Makes'],
            rows: f.works.map((k) => [k.name, k.takes, k.makes]),
          },
          picture: 'chain',
          words: 'factory mill process produce',
        },
        {
          heading: 'The map changes',
          text: [
            `After the first ${number(settledYears)} years, towns can grow and industries come and go, each January. ${f.region ? 'New kinds of industry arrive as the years pass, so the tables above grow.' : 'New kinds arrive as the years pass, so the tables above grow.'}`,
            `A town you serve grows faster${f.region ? ', and can become larger than it was in history. A village can become a city' : ''}.`,
            'If a buyer or a supplier on a route closes, the train keeps running with empty cars until you change it.',
            f.say('You can also pay for an industry yourself, to put a missing link beside your line, such as a steel mill near coal. Press Industry above the map and choose a place. You earn from hauling its goods, and like any other it can close or change later.'),
          ],
          words: 'growth close open invest build industry',
        },
      ],
    },
    {
      id: 'signals',
      title: 'Signals and passing',
      sections: [
        {
          heading: 'Signals off and on',
          text: [
            'New games start with signals off: trains pass one another, the less important one waiting aside on single track, and never collide.',
            'With Signals on, one train at a time may be in a block, or two if the whole block has two tracks. Stations and signal towers end blocks. Signals count toward your difficulty score only if they are on all year.',
          ],
          picture: 'lamps',
          words: 'dispatcher block lamp red green collision',
        },
        {
          heading: 'Trains in each other’s way',
          text: [
            'A held train waits at a signal. Mail goes first, then passengers, then faster freight, and the one that has waited longest within a class. A train that has waited half a year goes before them all. Waiting cuts its pay.',
            `To let trains pass, build a signal tower (${money(towerPrice)}) to split a long block, or lay a short piece of second track: the ends of it act as signals. A notice above the train list points to the worst jam.`,
          ],
          picture: 'passing',
          words: 'jam stuck waiting passing siding tower meet',
        },
        {
          heading: 'Hold and Proceed',
          text: [
            'Press Signals above the map and choose a station or tower to set a signal by hand. Hold stops every train until you change it. Proceed lets the next one in at once, whatever is there.',
            'Proceed is the only way two trains can collide. A crash destroys the trains, and shippers withdraw every load of the same kinds of cargo.',
          ],
          words: 'manual override crash',
        },
      ],
    },
    {
      id: 'engines',
      title: 'Locomotives',
      sections: [
        {
          heading: 'Choosing one',
          text: [
            'Locomotives, in the Menu, shows every engine this map sells, with its speed on the level and on a climb. Speeds are in mph.',
            'Fast engines suit mail and passengers. Strong ones keep their speed with many cars and on hills, and suit long freight trains.',
            'New engines come on sale as the years pass, and old ones leave the shop. A train keeps running the one it has.',
          ],
          picture: 'engine',
          words: 'engine speed buy compare',
        },
        {
          heading: 'Age and upkeep',
          text: [
            'An engine costs more to keep each year it grows older, whatever it earns.',
            `Past ${number(soundYears)} years old it may break down on the line. The train stands for a while, and others may wait behind it. A maintenance shop helps on both counts.`,
          ],
          words: 'old maintenance breakdown cost',
        },
        {
          heading: 'Replacing one',
          text: [
            'Replace, on a train’s page, gives it a new engine at once, wherever it is. Loads stay aboard. You pay the full price and get nothing for the old one. The list on the Trains page can replace many together.',
          ],
          words: 'renew new engine',
        },
      ],
    },
    {
      id: 'money',
      title: 'Money, bonds and shares',
      sections: [
        {
          heading: 'Where you start',
          text: [
            `You open with cash from one ${money(bondValue)} bond and as much again from your stockholders.`,
            'Every month you pay upkeep for track, stations and trains. Interest on bonds is paid each December. Books shows where the money went.',
          ],
          words: 'cash treasury upkeep interest',
        },
        {
          heading: 'Bonds',
          text: [
            `On Shares & bonds, selling a bond brings in ${money(bondValue)}, and repaying one costs the same, the dearest first. ${f.frontier ? 'Every second' : 'Each'} new bond costs more interest, more again after a bankruptcy, and less in good times. No one lends at ${rateLimit}% or more.`,
            'A new line often costs more than you have in hand. Borrow for one that should earn more than the interest, and build it before a rival does. Rivals borrow too.',
            'Refinance swaps your dearest bond for a cheaper one when rates have fallen.',
          ],
          words: 'loan borrow debt rate refinance',
        },
        {
          heading: 'Shares',
          text: [
            `Shares trade ${lot.toLocaleString('en-US')} at a time. Buying pushes the price up and selling pushes it down, so buying and selling straight back loses money. Holding half of your own shares means nobody can remove you.`,
          ],
          words: 'stock buy sell price',
        },
        {
          heading: 'The stockholders and the report',
          text: [
            `Every ${periodYears} years a fiscal period ends. A card gives the news, Books shows the two-year report, and the share price is set from what you own and what you took in.`,
            `The stockholders judge it, and what they want is growth. A share price well up since they last looked pleases them. One that stands still angers them, however much cash you hold, and one that has fallen never pleases.`,
            'Past success buys no patience for later. To keep them content, keep finding new towns and traffic. A larger station, more trains and new industry help too where there is traffic for them.',
            `After ${number(warning)} poor meetings on balance they warn you, and after ${number(patience)} they replace you and the game ends. Holding half of your own shares stops that.`,
          ],
          words: 'report annual fiscal dismissed fired warning',
        },
        {
          heading: 'Going broke',
          text: [
            `Upkeep can push your cash below nothing. Each December you then pay ${overdraftRate * 100}% of the shortfall, and you can buy nothing without cash.`,
            'Act early. Retire trains that earn less than they cost, sell a bond, and stop building lines that do not pay.',
            'Declare bankruptcy, on Shares & bonds, first takes back money you gave to railroads you control. It pays what cash it can and writes off half the other bonds. You lose the shares in your treasury, and cannot borrow, lay track or declare again while any bond is left.',
          ],
          words: 'broke bankrupt debt overdraft negative loss',
        },
      ],
    },
    {
      id: 'rivals',
      title: 'Rivals',
      sections: [
        {
          heading: 'Other railroads',
          text: [
            f.rivals === 'off'
              ? `This game has no rivals. You choose them when you start a new game.`
              : f.rivals === 'friendly'
                ? 'Your rivals are friendly: they leave your towns alone. None appears in the first year.'
                : 'Your rivals are cutthroat: they also build into your towns. None appears in the first year.',
            'After the first year another railroad may open now and then, so the good towns are not yours for ever. Those that open build at their own pace, the cutthroat ones faster.',
            'A rival has money, track and stations. Its trains are not shown and take no cargo from you. The Rivals page lists each company.',
            'A rival pays for track, depots, upkeep and interest as you do, and has stockholders who may close it if it does badly. Its towns are then free.',
            'Rivals also fight each other over a town, and you cannot build there until one has it. A rich one may buy up a weaker one, and you are paid for any shares you hold in it.',
            'You cannot share or cross a rival’s track. You meet only in a station: to build into a town it serves, end your line on its station and put yours there.',
          ],
          words: 'competitor company',
        },
        {
          heading: 'Rate wars',
          text: [
            `A town with two railroads is at war. Deliveries there pay half, and you cannot add shops or buildings there.`,
            `At the end of each fiscal period the town counts who carried the most to and from it. From the second count, two thirds of the vote wins. Cargo left to waste at your station counts for the rival.`,
            `Win, and deliveries there pay double for a period and the rival loses its lines into the town. Lose, and you lose everything within ${number(lossRadius)} squares of your station, with no payment.`,
          ],
          words: 'war town council vote half',
        },
        {
          heading: 'Takeovers',
          text: [
            'Cutthroat rivals may buy your shares. If one gets more than half, the game ends. Holding half of them yourself stops it.',
            'You can buy a rival’s shares too. More than half gives control, and it then takes your orders. Once you give it money or take some, its shares cannot be traded until the stockholders next meet. The difficulty level limits how many railroads you may hold shares in.',
          ],
          words: 'shares buy control merger',
        },
      ],
    },
    {
      id: 'trouble',
      title: 'Things that go wrong',
      sections: [
        {
          heading: 'Floods and washed out bridges',
          text: [
            f.level === 'branch'
              ? `On your ${career(f.level).name} level there are no floods. On harder ones a flood can take a bridge.`
              : `After the first ${number(floodGrace)} years, a flood may wash out a bridge in January. It is rebuilt free a year later.`,
            'Trains wait at the last signal before the gap, or go another way if they can. A train already past that signal is lost, with its cargo, and shippers withdraw loads of the same kinds. A signal tower near each bank protects you.',
          ],
          words: 'washout bridge disaster river',
        },
        {
          heading: 'Breakdowns and crashes',
          text: [
            `Engines older than ${number(soundYears)} years can break down. Crashes happen only with signals on, when a train was let in on Proceed.`,
          ],
          words: 'accident collision wreck',
        },
        {
          heading: 'Hard times',
          text: [
            'The economy moves between panic, recession, normal times, prosperity and boom, and can change each January. In bad times less cargo and fewer riders appear and bonds cost more. Track is cheaper to build.',
            'The news may also tell of real wars and events. No war stops your trains.',
          ],
          words: 'economy panic recession boom war news climate',
        },
      ],
    },
    {
      id: 'records',
      title: 'Records and retiring',
      sections: [
        {
          heading: 'Priority shipments',
          text: [
            'Now and then somebody wants a delivery in a hurry. A note above the train list says where to fetch it and what it pays. Mark P is a pickup station and D the destination.',
            `Any car of the class asked for can carry it. The fee falls while you wait, and below ${money(smallestFee)} the offer is withdrawn.`,
          ],
          words: 'bonus special contract fee',
        },
        {
          heading: 'Named trains and achievements',
          text: [
            `A train that sets a speed record can be given a name of up to ${trainNameLimit} letters. Passengers on it then pay ${nameBonus === 1.25 ? 'a quarter' : 'something'} more.`,
            'Books lists your firsts and records, and Replay your history shows your lines year by year.',
          ],
          words: 'record speed name history achievement',
        },
        {
          heading: 'Retiring',
          text: [
            `Your career is as long as the difficulty level says: ${list(levels.map((l) => `${l.years} years on ${l.name}`))}. Retire now, on Books, ends it sooner.`,
            'Your score comes from what the railway is worth, how long you served, control of other railroads and how hard you played. It sets the post you retire to.',
          ],
          words: 'end score career difficulty years',
        },
      ],
    },
    {
      id: 'controls',
      title: 'Keys, touch and saving',
      sections: [
        {
          heading: 'Keys',
          text: [
            'For the arrow, direction, Enter and zoom keys, go to the map first. The others work anywhere, except while you type in a box.',
          ],
          table: {
            head: ['Key', 'Does'],
            rows: [
              ['Arrows, Q E Z C', 'Move the square cursor on the map'],
              ['Shift with a direction', 'Lay track'],
              ['Enter', 'Choose the square'],
              ['+ − 0', 'Zoom in, out, whole map'],
              ['[ and ]', 'Previous or next train or station'],
              ['M', 'Sound on or off'],
              ['Escape', 'Close a window'],
            ],
          },
          words: 'keyboard shortcuts hotkeys',
        },
        {
          heading: 'Touch',
          text: [
            'Tap to choose. Drag to move the map, and pinch to zoom. While laying track, drag from a town to start a line, or from its end to lay more.',
            'While you lay track on a phone, a tap from far out comes closer, so you can hit a square. Messages show at the foot of the screen.',
          ],
          words: 'phone tablet finger gestures',
        },
        {
          heading: 'Saving and earlier copies',
          text: [
            'The railway saves itself in this browser. Save to file and Load from file, in the Menu, keep a copy of your own.',
            `Earlier copies, in the Menu, holds up to ${number(kept.year)} made as years began and ${number(kept.replaced)} kept when another railway took this one’s place. They are in this browser only.`,
            'If the same map is open in two tabs, only one saves.',
          ],
          words: 'save load backup file restore',
        },
        {
          heading: 'Continue on another device',
          text: [
            'In the Menu, Continue on another device, then Send this railway. Point the other device’s camera at the picture, or type the code there. It works once and only for a short while.',
            'The two copies are separate from then on.',
          ],
          words: 'phone code transfer move sync qr',
        },
      ],
    },
  ]
}

const plain = (s: string) => s.toLowerCase().replace(/[’']/g, '')
const inside = (section: Section) =>
  [
    ...section.text,
    ...(section.table ? [...section.table.head, ...section.table.rows.flat()] : []),
  ].join(' ')

// The sections that have every word typed, or the start of it. Those that have
// them in a heading come first.
export function search(book: Chapter[], query: string) {
  const sought = plain(query).split(/\s+/).filter(Boolean)
  if (!sought.length) return []
  const has = (text: string, word: string) =>
    plain(text)
      .split(/[^\p{L}\p{N}½$£¥+\[\]−]+/u)
      .some((w) => w.startsWith(word))
  return book
    .flatMap((chapter) =>
      chapter.sections.flatMap((section, i) => {
        const head = [chapter.title, section.heading, section.words ?? ''].join(' ')
        const all = head + ' ' + inside(section)
        if (!sought.every((word) => has(all, word))) return []
        return [
          {
            chapter: chapter.id,
            title: chapter.title,
            section: i,
            heading: section.heading,
            // The heading counts for more than the chapter and its hidden words.
            rank: sought.reduce(
              (n, word) =>
                n + (has(section.heading, word) ? 2 : has(head, word) ? 1 : 0),
              0,
            ),
          },
        ]
      }),
    )
    .sort((a, b) => b.rank - a.rank || a.heading.length - b.heading.length)
}
