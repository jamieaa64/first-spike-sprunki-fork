// Every sound is made here as it plays, the way a sound card of about 1990 made
// them: two sine waves, one bending the other. There are no recordings.

export type Settings = {
  // Everything off at once, whatever the rest says.
  quiet: boolean
  music: boolean
  effects: boolean
  speaker: boolean
}
export type Whistle = 'steam' | 'diesel' | 'electric'
export type Effect =
  | Whistle
  | 'hammer'
  | 'cash'
  | 'bell'
  | 'rumble'
  | 'fanfare'

// The title tune, our own. One word is an eighth: a note, `-` to hold it or `.`
// to rest. Each line is a bar with its chord.
const verse = [
  'G  | B4 - D5 B4 G4 - A4 B4',
  'C  | C5 - E5 C5 A4 - - .',
  'D  | A4 - C5 A4 F#4 - G4 A4',
  'G  | B4 - A4 G4 D4 - - .',
  'Em | G4 - B4 E5 - D5 B4 -',
  'C  | C5 B4 A4 G4 E4 - G4 -',
  'D  | F#4 - A4 D5 - C5 A4 F#4',
]
const bridge = [
  'Em | E5 - - D5 B4 - G4 -',
  'Bm | D5 - - B4 F#4 - A4 -',
  'C  | C5 - E5 G5 - E5 C5 -',
  'G  | B4 - - - D5 - B4 -',
  'Am | A4 C5 E5 - C5 - A4 -',
  'G  | B4 D5 G5 - D5 - B4 -',
  'A  | C#5 - E5 A5 - G5 E5 C#5',
  'D  | D5 - - - D5 C5 A4 F#4',
]
export const tune = [
  ...verse,
  'G  | G4 - - - D4 E4 F#4 .',
  ...verse,
  'G  | G4 - B4 D5 G5 - - .',
  ...bridge,
  ...verse,
  'G  | G4 - B4 D5 G5 - - .',
].map((bar) => {
  const [chord, notes] = bar.split('|')
  return { chord: chord.trim(), notes: notes.trim().split(/\s+/) }
})
export const chords: Record<string, string[]> = {
  G: ['G2', 'D3', 'G3', 'B3', 'D4'],
  C: ['C3', 'G2', 'G3', 'C4', 'E4'],
  D: ['D3', 'A2', 'F#3', 'A3', 'D4'],
  A: ['A2', 'E3', 'G3', 'A3', 'C#4'],
  Em: ['E2', 'B2', 'G3', 'B3', 'E4'],
  Bm: ['B2', 'F#2', 'F#3', 'B3', 'D4'],
  Am: ['A2', 'E3', 'E3', 'A3', 'C4'],
}
const eighth = 0.235

const steps = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }
export function pitch(note: string) {
  const [, letter, sharp, octave] = /^([A-G])(#?)(\d)$/.exec(note)!
  const n =
    steps[letter as keyof typeof steps] + (sharp ? 1 : 0) + 12 * (+octave + 1)
  return 440 * 2 ** ((n - 69) / 12)
}

type Voice = {
  // How fast the second wave runs, and how far it bends the first.
  ratio: number
  bend: number
  // Seconds to rise, and to die away after the note.
  rise: number
  fall: number
  // What is left of the note while it is held.
  hold: number
  gain: number
}
const brass = { ratio: 1, bend: 2.2, rise: 0.03, fall: 0.09, hold: 0.7, gain: 0.3 }
const banjo = { ratio: 3, bend: 1.8, rise: 0.003, fall: 0.12, hold: 0.05, gain: 0.13 }
const bass = { ratio: 0.5, bend: 1.6, rise: 0.008, fall: 0.08, hold: 0.45, gain: 0.34 }
const reed = { ratio: 2, bend: 0.9, rise: 0.05, fall: 0.12, hold: 0.8, gain: 0.12 }
const bell = { ratio: 3.5, bend: 2.4, rise: 0.002, fall: 0.9, hold: 0.25, gain: 0.3 }
const anvil = { ratio: 2.76, bend: 5, rise: 0.001, fall: 0.16, hold: 0.1, gain: 0.5 }

// Plays into any audio context, so that a recording can be checked.
export function player(ctx: BaseAudioContext, speaker = () => false) {
  const out = ctx.createDynamicsCompressor()
  out.connect(ctx.destination)
  const music = ctx.createGain()
  const effects = ctx.createGain()
  music.gain.value = 0.5
  effects.gain.value = 0.55
  music.connect(out)
  effects.connect(out)
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const grains = noise.getChannelData(0)
  let seed = 1
  for (let i = 0; i < grains.length; i++)
    grains[i] = ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1

  function shape(at: number, long: number, v: Voice, loud: number) {
    const level = ctx.createGain()
    const top = v.gain * loud
    level.gain.setValueAtTime(0, at)
    level.gain.linearRampToValueAtTime(top, at + v.rise)
    level.gain.setTargetAtTime(top * v.hold, at + v.rise, 0.12)
    level.gain.setTargetAtTime(0, at + long, v.fall / 3)
    return level
  }
  function note(
    to: AudioNode,
    v: Voice,
    hertz: number,
    at: number,
    long: number,
    loud = 1,
    // Where the pitch slides to by the end.
    slide = hertz,
  ) {
    const level = shape(at, long, v, loud)
    const wave = ctx.createOscillator()
    wave.frequency.setValueAtTime(hertz, at)
    wave.frequency.linearRampToValueAtTime(slide, at + long)
    const end = at + long + v.fall * 2
    const second = ctx.createOscillator()
    second.frequency.value = hertz * v.ratio
    const depth = ctx.createGain()
    depth.gain.setValueAtTime(hertz * v.ratio * v.bend, at)
    depth.gain.setTargetAtTime(hertz * v.ratio * v.bend * 0.4, at, 0.15)
    second.connect(depth).connect(wave.frequency)
    second.start(at)
    second.stop(end)
    wave.connect(level).connect(to)
    wave.start(at)
    wave.stop(end)
  }
  function beep(to: AudioNode, hertz: number, at: number, long: number) {
    const wave = ctx.createOscillator()
    wave.type = 'square'
    wave.frequency.value = hertz
    const level = ctx.createGain()
    level.gain.setValueAtTime(0.09, at)
    level.gain.setValueAtTime(0, at + long)
    wave.connect(level).connect(to)
    wave.start(at)
    wave.stop(at + long)
  }
  function hiss(
    to: AudioNode,
    at: number,
    long: number,
    loud: number,
    hertz: number,
    type: BiquadFilterType = 'bandpass',
  ) {
    const source = ctx.createBufferSource()
    source.buffer = noise
    source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.value = hertz
    const level = ctx.createGain()
    level.gain.setValueAtTime(0, at)
    level.gain.linearRampToValueAtTime(loud, at + Math.min(0.02, long / 4))
    level.gain.exponentialRampToValueAtTime(0.001, at + long)
    source.connect(filter).connect(level).connect(to)
    source.start(at)
    source.stop(at + long)
  }
  // One bar of the tune. Returns how long it lasts.
  function bar(n: number, at: number) {
    const { chord, notes } = tune[n % tune.length]
    const tones = chords[chord].map(pitch)
    // The second verse and what follows it get a second voice.
    const full = n % tune.length >= 8
    notes.forEach((word, i) => {
      const t = at + i * eighth
      if (word !== '-' && word !== '.') {
        let held = 1
        while (notes[i + held] === '-') held++
        const long = held * eighth * 0.92
        if (speaker()) beep(music, pitch(word), t, long)
        else {
          note(music, brass, pitch(word), t, long)
          if (full) note(music, reed, pitch(word) / 2, t, long)
        }
      }
      if (speaker()) return
      if (i % 4 === 0)
        note(music, bass, tones[i ? 1 : 0], t, eighth * 1.6)
      if (i % 4 === 2)
        for (const tone of tones.slice(2)) note(music, banjo, tone, t, 0.1)
      else if (full)
        note(music, banjo, tones[2 + (i % 3)] * 2, t, 0.08, 0.6)
      // Wheels over the joints of the rails.
      hiss(music, t, 0.06, i % 4 < 2 ? 0.1 : 0.04, 5200, 'highpass')
      if (i % 4 === 2) hiss(music, t, 0.12, 0.16, 1500)
    })
    return notes.length * eighth
  }
  function effect(kind: Effect, at = ctx.currentTime) {
    if (speaker()) {
      const beeps: Record<Effect, [number, number][]> = {
        steam: [[740, 0.12], [740, 0.4]],
        diesel: [[311, 0.12], [311, 0.4]],
        electric: [[880, 0.12], [660, 0.3]],
        hammer: [[1900, 0.03]],
        cash: [[1320, 0.06], [1760, 0.1]],
        bell: [[1400, 0.08], [1400, 0.08]],
        rumble: [[70, 0.1], [55, 0.12], [45, 0.2]],
        fanfare: [[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.3]],
      }
      let t = at
      for (const [hertz, long] of beeps[kind]) {
        beep(effects, hertz, t, long)
        t += long + 0.04
      }
      return
    }
    if (kind === 'steam') {
      // A chord of pipes that bends up as the steam comes, with the hiss of it.
      for (const [t, long] of [[at, 0.28], [at + 0.38, 0.95]])
        for (const hertz of [466, 554, 698, 831])
          note(effects, { ...reed, bend: 0.5, fall: 0.25 }, hertz * 0.97, t, long, 0.75, hertz)
      hiss(effects, at, 1.5, 0.05, 2600)
    } else if (kind === 'diesel') {
      for (const [t, long] of [[at, 0.3], [at + 0.42, 0.9]])
        for (const hertz of [277, 349, 415, 494])
          note(effects, { ...brass, fall: 0.15, hold: 0.9 }, hertz, t, long, 0.3)
    } else if (kind === 'electric') {
      note(effects, { ...reed, hold: 0.9 }, 659, at, 0.3, 1.4)
      note(effects, { ...reed, hold: 0.9 }, 523, at + 0.32, 0.6, 1.4)
    } else if (kind === 'hammer') {
      note(effects, anvil, 1180, at, 0.05)
      hiss(effects, at, 0.05, 0.3, 3000)
    } else if (kind === 'cash') {
      hiss(effects, at, 0.04, 0.12, 4000)
      note(effects, bell, 1319, at + 0.05, 0.05, 0.35)
      note(effects, bell, 1760, at + 0.13, 0.12, 0.35)
    } else if (kind === 'bell') {
      for (const t of [0, 0.32]) note(effects, bell, 988, at + t, 0.1, 0.5)
    } else if (kind === 'rumble') {
      hiss(effects, at, 1.8, 2.6, 160, 'lowpass')
      hiss(effects, at + 0.15, 0.7, 0.2, 900)
    } else {
      for (const [i, name] of ['G4', 'B4', 'D5', 'G5'].entries())
        note(effects, brass, pitch(name), at + i * 0.13, i < 3 ? 0.11 : 0.6, 0.7)
    }
  }
  return { bar, effect, music, effects }
}

const store = 'first-spike:sound'
// The sounds of the page. Browsers keep quiet until the first key or click, so
// `wake` is called from one.
export function sounds() {
  const settings: Settings = {
    quiet: false,
    music: true,
    effects: true,
    speaker: false,
  }
  try {
    Object.assign(settings, JSON.parse(localStorage.getItem(store) ?? '{}'))
  } catch {
    // Without storage the settings last as long as the page.
  }
  let ctx: AudioContext | undefined
  let play: ReturnType<typeof player> | undefined
  let timer = 0
  let next = { bar: 0, at: 0 }
  const last = new Map<string, number>()
  function wake() {
    if (typeof AudioContext === 'undefined') return
    if (!ctx) {
      ctx = new AudioContext()
      play = player(ctx, () => settings.speaker)
      // No music from a tab that nobody can see.
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) void ctx!.suspend()
        else void ctx!.resume()
      })
    }
    if (ctx.state === 'suspended') void ctx.resume()
  }
  function stop() {
    clearInterval(timer)
    timer = 0
    // What is already on its way is faded.
    play?.music.gain.setTargetAtTime(0, ctx!.currentTime, 0.15)
  }
  function start() {
    if (!ctx || !play || timer || settings.quiet || !settings.music) return
    play.music.gain.cancelScheduledValues(ctx.currentTime)
    play.music.gain.setValueAtTime(0.5, ctx.currentTime + 0.05)
    next = { bar: 0, at: ctx.currentTime + 0.1 }
    const ahead = () => {
      // A page out of sight may sleep, and goes on from now.
      if (next.at < ctx!.currentTime) next.at = ctx!.currentTime + 0.05
      while (next.at < ctx!.currentTime + 1.2)
        next.at += play!.bar(next.bar++, next.at)
    }
    ahead()
    timer = window.setInterval(ahead, 250)
  }
  // `rest` keeps the same sound from coming again within that many seconds.
  function effect(kind: Effect, rest = 0, group: string = kind) {
    if (settings.quiet || !settings.effects || !ctx || !play || ctx.state !== 'running') return
    if (ctx.currentTime - (last.get(group) ?? -Infinity) < rest) return
    last.set(group, ctx.currentTime)
    play.effect(kind)
  }
  function set(change: Partial<Settings>) {
    Object.assign(settings, change)
    try {
      localStorage.setItem(store, JSON.stringify(settings))
    } catch {
      // As above.
    }
  }
  // Cuts off even a sound that is under way.
  function hush(quiet: boolean) {
    set({ quiet })
    if (quiet) stop()
    if (ctx && play)
      play.effects.gain.setValueAtTime(quiet ? 0 : 0.55, ctx.currentTime)
  }
  return { settings, wake, start, stop, effect, set, hush }
}
