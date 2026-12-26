import { engineModel, type Engine } from './engines.ts'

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
  body?: 'upright' | 'camel' | 'slim' | 'plain' | 'heavy'
  shape?: 'streamlined' | 'hood' | 'cowl'
  // Axles on each truck of a diesel.
  axles?: 2 | 3
}
const profiles: Record<Engine['id'], Profile> = {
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
}

export const profile = (id: string) => profiles[engineModel(id)!.id]
export const isSteam = (id: string) => !!profile(id).wheels
