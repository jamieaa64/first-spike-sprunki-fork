import assert from 'node:assert/strict'
import test from 'node:test'
import { chords, pitch, player, tune } from '../src/screens/sound.ts'
import { blows, landings, lengths, painter, wordWidth, screen } from '../src/screens/intro.ts'

test('the title tune is whole bars of notes that can be played', () => {
  assert.equal(tune.length, 32)
  for (const { chord, notes } of tune) {
    assert.ok(chords[chord], chord)
    assert.equal(notes.length, 8, notes.join(' '))
    assert.notEqual(notes[0], '-')
    for (const note of notes)
      if (note !== '-' && note !== '.') assert.ok(pitch(note) > 100 && pitch(note) < 1000)
  }
  assert.equal(Math.round(pitch('A4')), 440)
  assert.equal(typeof player, 'function')
})

test('the opening paints every moment inside its scenes', () => {
  const painted = []
  const ctx = {
    fillRect: (...box) => painted.push(box),
    save() {},
    restore() {},
    translate() {},
    rotate() {},
  }
  const paint = painter(ctx)
  for (const scene of ['card', 'title', 'spike'])
    for (let t = 0; t <= lengths[scene]; t += 0.05) paint[scene](t)
  assert.ok(painted.length > 1000)
  assert.ok(painted.flat().every(Number.isFinite))
  assert.ok(wordWidth('SPIKE', 5) < screen.width)
  assert.ok(landings.every((t) => t < lengths.title))
  assert.ok(blows.every((t) => t < lengths.spike))
})
