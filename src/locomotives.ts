import { engineModel, type Engine } from './engines.ts'

// The shape of a British steam engine. Positions are measured from the back, and
// heights down from the top, with the rail at 80.
export type British = {
  // The colors of the cab and splashers, boiler, frames, lining and spokes.
  paint: string
  barrel: string
  frame: string
  lining: string
  spokes: string
  wheels: number[]
  radius: number
  lead?: number[]
  trail?: number[]
  // From, to, top and height.
  boiler: [number, number, number, number]
  bands: number[]
  // The length of black smokebox at the front.
  smokebox?: number
  // Position, top, width and the color of its cap.
  chimney: [number, number, number, string?]
  // Position, height and color.
  dome?: [number, number, string?]
  valve?: [number, 'bonnet' | 'pillars']
  firebox?: 'haycock' | 'square'
  cab: 'rail' | 'board' | 'side' | 'full'
  splashers?: 'each' | 'long'
  cylinders?: 'outside' | 'upright' | 'slanted'
  casing?: true
  // The height of the running plate.
  deck?: number
}

// Our own drawings and operating advice for each type. A steam engine is drawn
// facing right. `wheels` are the driving wheels, and `lead` and `trail` the small
// ones before and behind them, as distances from the back.
type Profile = {
  paint: string
  role: string
  look: string
  use: string
  wheels?: number[]
  radius?: number
  lead?: number[]
  trail?: number[]
  // Where smoke leaves: how far along, and how far from the top.
  stack?: [along: number, top: number]
  // The earliest are smaller.
  size?: number
  body?: 'upright' | 'camel' | 'slim' | 'plain' | 'heavy' | 'geared'
  // An articulated engine has its driving wheels in two sets.
  sets?: 2
  shape?:
    | 'streamlined'
    | 'hood'
    | 'cowl'
    | 'twin'
    | 'bonnet'
    | 'gg1'
    | EuropeanShape
  // European fittings: buffers for the pilot, plates beside the smokebox, a
  // pointed smokebox door, painted wheels and a collector on the roof.
  buffers?: true
  deflectors?: true
  prow?: true
  spokes?: string
  electric?: true
  // A British steam engine, drawn by BritishSteam.vue in place of the above.
  british?: British
  // Axles on each truck of a diesel.
  axles?: 2 | 3
}
// Outlines only the European engines have.
type EuropeanShape = 'crocodile' | 'rounded' | 'box' | 'highspeed'
const profiles: Record<Engine['id'], Profile> = {
  g7: {
    paint: '#2a2e30',
    role: 'Freight',
    body: 'plain',
    wheels: [26, 51, 76, 101],
    radius: 11.5,
    stack: [117, 6],
    buffers: true,
    spokes: '#d0372b',
    look: 'A short, plain boiler on four pairs of small red wheels, with round buffers in front.',
    use: 'The cheap hauler of the new century. Put it on coal and nitrates, where speed matters little.',
  },
  'de-glehn': {
    paint: '#7a4a2b',
    role: 'Express',
    body: 'heavy',
    wheels: [45, 80],
    radius: 17.5,
    lead: [108, 126],
    trail: [16],
    stack: [117, 13],
    buffers: true,
    prow: true,
    look: 'A chocolate boiler with a pointed front to cut the wind, on two pairs of tall driving wheels.',
    use: 'Four cylinders share the steam between them. Run coaches and mail with a short train, since each extra car is felt.',
  },
  p8: {
    paint: '#33393a',
    role: 'All-purpose',
    body: 'plain',
    wheels: [31, 61, 91],
    radius: 15,
    lead: [115, 133],
    stack: [117, 6],
    buffers: true,
    spokes: '#d0372b',
    look: 'A black ten-wheeler with red wheels, three pairs of them driven.',
    use: 'It does any job on the line at a fair price. A good engine to have many of.',
  },
  s36: {
    paint: '#1f5a47',
    role: 'Heavy express',
    body: 'heavy',
    wheels: [37, 66, 95],
    radius: 15,
    lead: [118, 133],
    trail: [13],
    stack: [117, 12],
    buffers: true,
    prow: true,
    look: 'A dark green boiler with a cone-shaped front, on three pairs of tall wheels.',
    use: 'Quicker than the Atlantic and better with a heavier express. Give it your busiest passenger lines.',
  },
  crocodile: {
    paint: '#6b4a2f',
    role: 'Mountain freight',
    shape: 'crocodile',
    electric: true,
    look: 'A cab in the middle and a long jointed snout at each end, over two sets of coupled wheels.',
    use: 'Slow and very strong. It takes long trains over the passes and barely notices the climb.',
  },
  br01: {
    paint: '#2b2f31',
    role: 'Express',
    body: 'heavy',
    wheels: [37, 66, 95],
    radius: 15.5,
    lead: [118, 133],
    trail: [13],
    stack: [117, 12],
    buffers: true,
    deflectors: true,
    spokes: '#d0372b',
    look: 'A black express with red wheels and a tall plate on each side of the smokebox.',
    use: 'A fast, heavy express for long runs between great cities.',
  },
  e18: {
    paint: '#4d6456',
    role: 'Electric express',
    shape: 'rounded',
    electric: true,
    axles: 2,
    look: 'A rounded green body on four large driving wheels, with a small wheel at each end.',
    use: 'Faster than any steam engine here. Use it for passengers and mail.',
  },
  br50: {
    paint: '#26292b',
    role: 'Heavy freight',
    body: 'heavy',
    wheels: [20, 42, 64, 86, 108],
    radius: 10.5,
    lead: [129],
    stack: [117, 12],
    buffers: true,
    deflectors: true,
    spokes: '#d0372b',
    look: 'Five pairs of small red driving wheels under a long black boiler with smoke plates.',
    use: 'It hauls long trains of coal, steel or wool and keeps a fair pace with them.',
  },
  a1242: {
    paint: '#23443a',
    role: 'Giant of steam',
    body: 'heavy',
    wheels: [38, 61, 84, 107],
    radius: 11.5,
    lead: [129, 143],
    trail: [6, 19],
    stack: [119, 16],
    buffers: true,
    deflectors: true,
    look: 'A huge dark green boiler with a squat chimney and smoke plates, on four pairs of driving wheels between two four-wheel trucks.',
    use: 'The most powerful steam engine here, quick enough for an express and strong enough for freight. It costs a great deal to buy and keep.',
  },
  v200: {
    paint: '#8f2630',
    role: 'Diesel express',
    shape: 'rounded',
    axles: 2,
    look: 'A wine-red diesel with rounded noses and a silver V on its front.',
    use: 'A quick express that loses little as coaches are added.',
  },
  e40: {
    paint: '#23508c',
    role: 'Electric freight',
    shape: 'box',
    electric: true,
    axles: 2,
    look: 'A square blue body on two four-wheel trucks, with a collector at each end.',
    use: 'Long freight trains at a good speed. It loses very little to weight or hills.',
  },
  re66: {
    paint: '#c3262c',
    role: 'Heavy electric',
    shape: 'box',
    electric: true,
    look: 'A long red body on three trucks, built for mountain lines.',
    use: 'Strong and fast together. It suits any long train, on the flat or over the Alps.',
  },
  tgv: {
    paint: '#e5701f',
    role: 'High-speed',
    shape: 'highspeed',
    electric: true,
    look: 'A long low nose and a smooth skirted body in orange, gray and white.',
    use: 'Far faster than any engine before it. Run short trains of passengers and mail far between great cities. It costs a fortune and is a poor choice for heavy freight.',
  },
  eurostar: {
    paint: '#f1f0ea',
    role: 'High-speed',
    shape: 'highspeed',
    electric: true,
    look: 'A long white body with a dark blue band and a yellow nose.',
    use: 'A little faster than the TGV, and it keeps its speed better with a longer train. Put it between the greatest cities, far apart.',
  },
  shay: {
    paint: '#2d5240',
    role: 'Mountain freight',
    body: 'geared',
    wheels: [14, 34, 104, 124],
    radius: 9,
    stack: [110, 6],
    look: 'Upright cylinders on one side turn a long shaft, which is geared to every wheel.',
    use: 'Cheap and very slow, but steep track and heavy cars hardly trouble it. Use it for timber and coal on the steepest mountain lines, and never for mail.',
  },
  gg1: {
    paint: '#1f4035',
    role: 'Electric express',
    shape: 'gg1',
    electric: true,
    look: 'A smooth dark green body with a cab in the middle, a long nose at each end and thin gold stripes.',
    use: 'As fast as the Hudson, and far better with a long train. It costs more to buy and keep.',
  },
  mallet: {
    paint: '#59646a',
    role: 'Fast heavy freight',
    body: 'heavy',
    sets: 2,
    wheels: [27, 46, 65, 85, 104, 123],
    radius: 9,
    lead: [140],
    trail: [9],
    stack: [117, 12],
    look: 'A great gray boiler over two sets of six driving wheels, hinged to follow the curves.',
    use: 'As quick as the Berkshire with one car, and quicker with a long train or on a climb.',
  },
  'big-boy': {
    paint: '#272d30',
    role: 'Heaviest freight',
    body: 'heavy',
    sets: 2,
    wheels: [23, 38, 53, 68, 84, 99, 114, 129],
    radius: 7.2,
    lead: [144],
    trail: [8],
    stack: [117, 12],
    look: 'The largest engine here, with a black boiler over two sets of eight driving wheels.',
    use: 'The strongest steam engine. Give it eight cars and a mountain. It is dear to buy and wasted on a short train.',
  },
  'best-friend': {
    paint: '#7a3550',
    role: 'Pioneer',
    body: 'upright',
    wheels: [36, 104],
    radius: 15,
    stack: [40, 0],
    size: 0.8,
    look: 'An upright boiler at one end of an open platform, on four wheels.',
    use: 'The cheapest engine to buy and keep. Give it one or two cars on a short line, since every extra car slows it badly.',
  },
  grasshopper: {
    paint: '#5d6b2c',
    role: 'Early freight',
    body: 'upright',
    wheels: [44, 98],
    radius: 13,
    stack: [70, 0],
    size: 0.85,
    look: 'An upright boiler with long rods above it that rise and fall like the legs of an insect.',
    use: 'Slower than the Best Friend with one car, but quicker with three or more. Use it to haul the first timber and grain.',
  },
  norris: {
    paint: '#1f6a70',
    role: 'Early mixed traffic',
    body: 'slim',
    wheels: [36],
    radius: 18,
    lead: [92, 112],
    stack: [117, 3],
    size: 0.88,
    look: 'A slim boiler, a tall stack and a single pair of large driving wheels behind a four-wheel truck.',
    use: 'Quicker than the engines before it and less held back by extra cars. A sound buy for a young railway with coaches and a few wagons.',
  },
  american: {
    paint: '#227054',
    role: 'All-purpose',
    body: 'plain',
    wheels: [32, 66],
    radius: 15,
    lead: [102, 122],
    stack: [117, 6],
    look: 'A wide, flared stack, a roomy cab and two pairs of driving wheels behind a four-wheel truck.',
    use: 'It does every job on a young railway. A modest price and upkeep leave cash for your next stretch of track.',
  },
  camel: {
    paint: '#5b4a3c',
    role: 'Early heavy freight',
    body: 'camel',
    wheels: [24, 50, 76, 102],
    radius: 12,
    stack: [117, 10],
    look: 'The cab sits on top of the boiler like a hump, over four pairs of small driving wheels.',
    use: 'Slow, but it barely notices extra cars. With five or more it beats the American. Keep it off the mail.',
  },
  mogul: {
    paint: '#8b5029',
    role: 'Mixed traffic',
    body: 'plain',
    wheels: [27, 56, 85],
    radius: 13,
    lead: [116],
    stack: [117, 6],
    look: 'Three pairs of driving wheels behind a single pair of small ones.',
    use: 'A step up from the American for a little more money, and better with freight. Good for lines that carry some of everything.',
  },
  consolidation: {
    paint: '#4b4f7a',
    role: 'Freight',
    body: 'plain',
    wheels: [18, 43, 68, 93],
    radius: 12,
    lead: [119],
    stack: [117, 13],
    look: 'A long boiler over four pairs of small driving wheels.',
    use: 'Add cars when logs or grain pile up. It costs less than the Ten-Wheeler and loses less speed as the train grows.',
  },
  'ten-wheeler': {
    paint: '#b73826',
    role: 'Express',
    body: 'plain',
    wheels: [26, 56, 86],
    radius: 14.5,
    lead: [111, 129],
    stack: [117, 6],
    look: 'A scarlet cab, brass trim and three pairs of driving wheels behind a four-wheel truck.',
    use: 'Run mail or coaches between busy towns. Extra cars slow it as much as the American, but its higher speed earns better fares.',
  },
  atlantic: {
    paint: '#21456b',
    role: 'Main line express',
    body: 'heavy',
    wheels: [45, 81],
    radius: 17,
    lead: [109, 127],
    trail: [16],
    stack: [117, 13],
    look: 'Two pairs of very tall driving wheels, with a firebox carried on small wheels behind them.',
    use: 'Built for speed with a few coaches or mail cars. Compare the Mikado before you give it a long train.',
  },
  pacific: {
    paint: '#7c2f45',
    role: 'Heavy express',
    body: 'heavy',
    wheels: [37, 66, 95],
    radius: 14,
    lead: [118, 133],
    trail: [13],
    stack: [117, 12],
    look: 'A long boiler, three pairs of tall driving wheels and a trailing pair under the cab.',
    use: 'A little faster than the Atlantic, and it holds its speed better with more coaches. Buy it for your busiest passenger lines.',
  },
  mikado: {
    paint: '#3d5147',
    role: 'Heavy freight',
    body: 'heavy',
    wheels: [32, 57, 82, 107],
    radius: 12,
    lead: [128],
    trail: [11],
    stack: [117, 12],
    look: 'A deep boiler and a low stack over four pairs of driving wheels, with a trailing pair behind.',
    use: 'Haul long trains of ore or lumber. With enough cars it beats the faster Atlantic, and it costs less to buy.',
  },
  berkshire: {
    paint: '#2f4a57',
    role: 'Fast freight',
    body: 'heavy',
    wheels: [43, 66, 89, 112],
    radius: 11,
    lead: [131],
    trail: [7, 22],
    stack: [117, 12],
    look: 'A great firebox on a four-wheel truck, behind four pairs of driving wheels.',
    use: 'Long freight trains at nearly express speed. It outruns the Mikado at every length, but costs more to buy and keep.',
  },
  hudson: {
    paint: '#56407a',
    role: 'Fastest steam express',
    body: 'heavy',
    wheels: [44, 73, 102],
    radius: 14,
    lead: [124, 138],
    trail: [7, 22],
    stack: [117, 12],
    look: 'Three pairs of tall driving wheels between two four-wheel trucks.',
    use: 'The fastest steam engine. Give it mail and coaches on long lines between large cities.',
  },
  'e-unit': {
    paint: '#245e91',
    role: 'Passenger',
    shape: 'streamlined',
    axles: 3,
    look: 'A smooth slanted nose, a row of round windows and a cream stripe, on two six-wheel trucks.',
    use: 'Faster than any steam engine. Best with coaches and mail, though its advantage fades as you add cars.',
  },
  'f-unit': {
    paint: '#2f7a5f',
    role: 'Freight',
    shape: 'streamlined',
    axles: 2,
    look: 'The same smooth nose as the E-unit, on two four-wheel trucks.',
    use: 'It pulls long freight trains with little loss of speed. Buy it to replace a Mikado or a Berkshire.',
  },
  gp7: {
    paint: '#b94e1e',
    role: 'All-purpose',
    shape: 'hood',
    axles: 2,
    look: 'A narrow hood with walkways along both sides and a cab near one end.',
    use: 'Quicker than the F-unit and just as strong. A good choice for almost any freight line.',
  },
  sd40: {
    paint: '#c08a1c',
    role: 'Heavy freight',
    shape: 'hood',
    axles: 3,
    look: 'A long hood and a raised cab on two six-wheel trucks.',
    use: 'Use it on busy lines with long trains. Extra cars slow it less than any other engine. Empty cars count too.',
  },
  fp45: {
    paint: '#fff0c9',
    role: 'High-speed express',
    shape: 'cowl',
    axles: 3,
    look: 'A full-width body with a blunt nose and a wide maroon stripe, on two six-wheel trucks.',
    use: 'The fastest engine with a short train, and the most expensive. Favor long, clear routes where mail and passengers pay for speed.',
  },
  'royal-george': {
    paint: '#4a3426',
    role: 'Early freight',
    size: 0.82,
    stack: [124, 2],
    look: 'A long wooden-jacketed boiler with a thin tall chimney, upright cylinders at the back and six small coupled wheels.',
    use: 'Cheap and slow, but it pulls more than the light engines that follow it. Give it coal.',
    british: {
      paint: '#4a3426',
      barrel: '#7a4f2c',
      frame: '#2a2320', lining: '#1c1714', spokes: '#8c6a45',
      wheels: [37, 72, 107], radius: 13,
      boiler: [22, 134, 32, 25], bands: [52, 72, 92, 112],
      chimney: [124, 2, 9],
      cab: 'rail',
      cylinders: 'upright',
    },
  },
  rocket: {
    paint: '#e2b62f',
    role: 'Pioneer',
    size: 0.82,
    stack: [118, 0],
    look: 'A yellow boiler with a tall chimney, slanting cylinders, a large pair of wheels in front and a small pair behind.',
    use: 'The first quick engine, for one coach or a mail car. The Planet is quicker still, and follows a year later.',
    british: {
      paint: '#e2b62f',
      barrel: '#e2b62f',
      frame: '#3b3026', lining: '#8a5a24', spokes: '#e2b62f',
      wheels: [104], radius: 17, trail: [40],
      boiler: [34, 124, 28, 24], bands: [56, 78, 100],
      chimney: [118, 0, 9, '#d9a93f'],
      cab: 'rail',
      cylinders: 'slanted',
    },
  },
  planet: {
    paint: '#2f5d3c',
    role: 'Pioneer',
    size: 0.85,
    stack: [117, 5],
    look: 'A small green boiler in a wooden frame, a tall brass dome over the firebox, one large pair of wheels behind and a small pair in front.',
    use: 'Much quicker than the Royal George with a car or two. Every extra car slows it badly.',
    british: {
      paint: '#2f5d3c',
      barrel: '#2f5d3c',
      frame: '#7b4a26', lining: '#e0b857', spokes: '#3f7a50',
      wheels: [46], radius: 17, lead: [112],
      boiler: [30, 134, 33, 24], bands: [62, 84, 106],
      chimney: [119, 6, 9, '#c4703a'],
      firebox: 'haycock',
      cab: 'rail',
    },
  },
  patentee: {
    paint: '#356b3a',
    role: 'All-purpose',
    size: 0.9,
    stack: [117, 4],
    look: 'One tall pair of driving wheels in the middle between two small pairs, under a polished firebox dome.',
    use: 'The first engine to do every job passably. Keep its trains to three cars.',
    british: {
      paint: '#356b3a',
      barrel: '#356b3a',
      frame: '#8a5427', lining: '#e0b857', spokes: '#3f7a50',
      wheels: [68], radius: 19, lead: [116], trail: [22],
      boiler: [30, 136, 29, 25], bands: [56, 82, 108],
      chimney: [122, 4, 9, '#c4703a'],
      dome: [96, 10, '#d9a93f'],
      firebox: 'haycock',
      cab: 'rail',
      splashers: 'each',
    },
  },
  'iron-duke': {
    paint: '#14523c',
    role: 'Express',
    stack: [122, 9],
    look: 'Deep green with red frames, a single pair of very large wheels, a great brass firebox dome and a copper-capped chimney.',
    use: 'Put it on your busiest passenger and mail lines. Two cars suit it best.',
    british: {
      paint: '#14523c',
      barrel: '#14523c',
      frame: '#8f2f24', lining: '#e0b857', spokes: '#9a3b2c',
      wheels: [64], radius: 22, lead: [110, 130], trail: [20],
      boiler: [36, 138, 27, 28], bands: [92, 112], smokebox: 14,
      chimney: [128, 9, 10, '#c4703a'],
      firebox: 'haycock',
      valve: [90, 'bonnet'],
      cab: 'board',
      splashers: 'each',
    },
  },
  'dx-goods': {
    paint: '#1b1f22',
    role: 'Freight',
    stack: [124, 10],
    look: 'A plain black goods engine on six coupled wheels, with a weatherboard for the crew and a pair of safety valves.',
    use: 'A sturdy freight engine for three cars or more, and good on a climb.',
    british: {
      paint: '#1b1f22',
      barrel: '#1b1f22',
      frame: '#24292c', lining: '#c4463a', spokes: '#59636a',
      wheels: [42, 76, 112], radius: 15,
      boiler: [30, 138, 30, 26], bands: [58, 82, 104], smokebox: 14,
      chimney: [128, 10, 9],
      dome: [86, 13],
      valve: [48, 'pillars'],
      cab: 'board',
      splashers: 'each',
    },
  },
  stirling: {
    paint: '#5f9138',
    role: 'Fast express',
    stack: [126, 11],
    look: 'One enormous pair of driving wheels, a clean boiler without a dome, a brass safety valve and outside cylinders.',
    use: 'Very fast with one or two cars. Extra cars soon take away its advantage.',
    british: {
      paint: '#5f9138',
      barrel: '#5f9138',
      frame: '#6e3424', lining: '#1f3a1c', spokes: '#6a9c3f',
      wheels: [62], radius: 25, lead: [108, 131], trail: [17],
      boiler: [38, 138, 26, 24], bands: [92, 110], smokebox: 13,
      chimney: [128, 11, 9, '#d9a93f'],
      valve: [52, 'bonnet'],
      cab: 'side',
      splashers: 'each',
      cylinders: 'outside',
    },
  },
  'midland-spinner': {
    paint: '#8a1c2c',
    role: 'Light express',
    stack: [126, 10],
    look: 'Crimson lake all over, lined in yellow, with one tall pair of driving wheels, a rounded dome and a roofed cab.',
    use: 'Faster than the Stirling and the best engine for one or two cars of mail or coaches. It costs more and tires sooner with a longer train.',
    british: {
      paint: '#8a1c2c',
      barrel: '#8a1c2c',
      frame: '#5a1620', lining: '#efc64a', spokes: '#a52a3a',
      wheels: [66], radius: 23, lead: [110, 131], trail: [20],
      boiler: [36, 138, 26, 25], bands: [92, 112], smokebox: 14,
      chimney: [128, 10, 10],
      dome: [101, 13],
      valve: [50, 'bonnet'],
      cab: 'side',
      splashers: 'each',
    },
  },
  webb: {
    paint: '#202026',
    role: 'Heavy freight',
    stack: [126, 14],
    look: 'A deep black boiler lined in red, over eight small coupled wheels with nothing before or behind them.',
    use: 'Long, heavy trains and steep lines. Do not waste it on passengers.',
    british: {
      paint: '#202026',
      barrel: '#202026',
      frame: '#26262b', lining: '#c4463a', spokes: '#59636a',
      wheels: [34, 60, 86, 112], radius: 12,
      boiler: [30, 140, 27, 29], bands: [58, 78, 98], smokebox: 17,
      chimney: [129, 14, 10],
      dome: [88, 11],
      valve: [52, 'pillars'],
      cab: 'side',
      cylinders: 'outside',
    },
  },
  'claud-hamilton': {
    paint: '#1f3f9a',
    role: 'Light express',
    stack: [126, 10],
    look: 'Royal blue lined in red, with two pairs of tall wheels under one long splasher and a large cab with windows.',
    use: 'Quick with two or three cars, and it manages moderate hills.',
    british: {
      paint: '#1f3f9a',
      barrel: '#1f3f9a',
      frame: '#7c2a24', lining: '#d8443a', spokes: '#2a55c0',
      wheels: [44, 80], radius: 17, lead: [112, 132],
      boiler: [36, 139, 27, 26], bands: [62, 84, 104], smokebox: 16,
      chimney: [129, 10, 9, '#d9a93f'],
      dome: [90, 11, '#d9a93f'],
      valve: [52, 'bonnet'],
      cab: 'full',
      splashers: 'long',
    },
  },
  'gresley-a1': {
    paint: '#6a9a2e',
    role: 'Heavy express',
    stack: [128, 17],
    look: 'A long, fat apple green boiler with a squat chimney and low dome, three pairs of tall wheels and a sloping front.',
    use: 'Long passenger trains and fast freight. It holds its speed with more cars than the older express engines.',
    british: {
      paint: '#6a9a2e',
      barrel: '#6a9a2e',
      frame: '#22282a', lining: '#f2f0e4', spokes: '#74a636',
      wheels: [44, 75, 106], radius: 15, lead: [128, 143], trail: [17],
      boiler: [34, 141, 23, 33], bands: [62, 82, 102], smokebox: 20,
      chimney: [130, 17, 10],
      dome: [90, 6],
      cab: 'full',
      cylinders: 'outside',
      deck: 57,
    },
  },
  'stanier-8f': {
    paint: '#1d1e21',
    role: 'Heavy freight',
    stack: [128, 15],
    look: 'Plain black, with a square-topped firebox, a high running plate, one small pair of wheels before eight coupled ones.',
    use: 'It takes over from the older freight engines: quicker, and nearly as untroubled by a long train.',
    british: {
      paint: '#1d1e21',
      barrel: '#26282c',
      frame: '#1d1e21', lining: '#5b6266', spokes: '#4c5458',
      wheels: [34, 58, 82, 106], radius: 12, lead: [131],
      boiler: [36, 141, 25, 28], bands: [80, 100], smokebox: 20,
      chimney: [130, 15, 10],
      dome: [96, 7],
      firebox: 'square',
      cab: 'full',
      cylinders: 'outside',
      deck: 54,
    },
  },
  a4: {
    paint: '#1b5599',
    role: 'Fastest steam express',
    stack: [110, 14],
    look: 'A blue streamlined casing with a wedge of a nose, over three pairs of tall red wheels.',
    use: 'The fastest steam engine. Give it mail and coaches between large cities.',
    british: {
      paint: '#1b5599',
      barrel: '#1b5599',
      frame: '#22282a', lining: '#e8ecee', spokes: '#b8342a',
      wheels: [44, 75, 106], radius: 15, lead: [128, 143], trail: [17],
      boiler: [44, 134, 24, 32], bands: [],
      chimney: [110, 14, 10],
      cab: 'full',
      casing: true,
      cylinders: 'outside',
    },
  },
  deltic: {
    paint: '#2c5440',
    role: 'High-speed express',
    shape: 'bonnet',
    axles: 3,
    look: 'A long two-tone green body with a high rounded nose at each end, on two six-wheel trucks.',
    use: 'The fastest engine in Britain. Give it the expresses between far cities. The Class 47 is cheaper and better with heavy freight.',
  },
  'class-47': {
    paint: '#1f4f78',
    role: 'All-purpose',
    shape: 'twin',
    axles: 3,
    look: 'A long blue box with a cab and a yellow end at each end, on two six-wheel trucks.',
    use: 'A diesel that is both fast and strong. It suits any train.',
  },
}

export const profile = (id: string) => profiles[engineModel(id)!.id]
export const isSteam = (id: string) =>
  !!(profile(id).wheels || profile(id).british)
