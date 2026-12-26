import { engineModel, type Engine } from './engines.ts'

// Iron Valley's artwork and operating advice.
const profiles = {
  cricket: {
    paint: '#7a3550',
    role: 'Pioneer',
    wheels: [24, 58],
    radius: 12,
    size: 0.8,
    look: 'A plum-painted boiler, a tall thin stack and two pairs of small driving wheels.',
    use: 'The cheapest engine to buy and keep. Give it one or two cars on a short line: every extra car slows it badly.',
  },
  heron: {
    paint: '#1f6a70',
    role: 'Early mixed traffic',
    wheels: [26, 66],
    radius: 15,
    size: 0.88,
    look: 'A teal boiler, a tall thin stack and longer-legged driving wheels.',
    use: 'Quicker than the Cricket and less held back by extra cars. A sound buy for a young railway with coaches and a few wagons.',
  },
  sparrow: {
    paint: '#227054',
    role: 'Branch line',
    wheels: [32, 63],
    radius: 13,
    look: 'A green cab, a flared stack and two pairs of driving wheels.',
    use: 'Start with a short timber run. A modest purchase price and upkeep leave cash for your next stretch of track.',
  },
  'red-swift': {
    paint: '#b73826',
    role: 'Light express',
    wheels: [27, 62],
    radius: 16,
    look: 'A scarlet cab, brass trim and two tall red driving wheels on each side.',
    use: 'Run mail or coaches between busy towns. It has the same extra-car penalty as the Sparrow, but its higher speed earns better fares.',
  },
  drover: {
    paint: '#8b5029',
    role: 'Freight',
    wheels: [23, 53, 83],
    radius: 13,
    look: 'A boxy chestnut tank over three pairs of coupled wheels.',
    use: 'Add cars when logs or grain pile up. It costs less than the Red Swift and loses less speed as the train grows.',
  },
  meteor: {
    paint: '#21456b',
    role: 'Main line express',
    wheels: [23, 56, 89],
    radius: 15,
    look: 'A midnight-blue boiler with a gold stripe and three large driving wheels per side.',
    use: 'The fastest steam engine suits long passenger runs. Compare the Ox before assigning a full eight-car train.',
  },
  ox: {
    paint: '#3d5147',
    role: 'Heavy freight',
    wheels: [15, 37, 59, 81, 103],
    radius: 10,
    look: 'A deep olive boiler with a low stack and five pairs of small driving wheels.',
    use: 'Haul long trains of ore or lumber. With enough cars it can beat the faster-rated Meteor and costs less to buy.',
  },
  'blue-arrow': {
    paint: '#245e91',
    role: 'Mixed traffic',
    look: 'A round blue nose, twin headlamps and a cream stripe along the body.',
    use: 'A good fit for a mix of coaches, mail and freight. Its speed beats the Titan on short trains, but the advantage fades as you add cars.',
  },
  titan: {
    paint: '#b94e1e',
    role: 'Heavy freight',
    look: 'A burnt-orange hood, raised cab and two sets of three axles.',
    use: 'Use it on busy lines with long trains. It has the lowest extra-car penalty in the fleet. Empty cars count too.',
  },
  'white-comet': {
    paint: '#fff0c9',
    role: 'High-speed express',
    look: 'A tapered ivory nose and a wide maroon stripe beneath the windows.',
    use: 'The fastest engine at every train length, and the most expensive. Favor long, clear routes where mail and passengers pay for speed.',
  },
} satisfies Record<
  Engine['id'],
  {
    paint: string
    role: string
    wheels?: number[]
    radius?: number
    size?: number
    look: string
    use: string
  }
>

export const profile = (id: string) => profiles[engineModel(id)!.id]
