import assert from 'node:assert/strict'
import test from 'node:test'
import { answer, largest, letters, lifetime } from '../api/carry.js'
import { link, linked, pack, plain, spaced, unpack } from '../src/saving/carry.ts'
import { largest as largestFile, readFile } from '../src/saving/files.ts'
import { scenarios } from '../src/maps/scenarios.ts'
import { createSimulation } from '../src/sim/sim.ts'

const page = 'https://game.example/api/carry'
const store = () => {
  const held = new Map()
  return {
    held,
    put: async (name, data) => void held.set(name, { data, since: Date.now() }),
    get: async (name) => {
      const found = held.get(name)
      return found ? { stream: new Blob([found.data]).stream(), since: found.since } : null
    },
    del: async (name) => void held.delete(name),
  }
}
const send = (body, s, headers = {}) =>
  answer(new Request(page, { method: 'POST', body, headers }), s)
const ask = (code, s, now, method = 'GET') =>
  answer(new Request(`${page}?code=${code}`, { method }), s, now)

test('a railway arrives as it was sent, and its code stops once it is opened', async () => {
  const s = store()
  const text = JSON.stringify(createSimulation(scenarios[0]).fresh())
  const { code } = await (await send(await pack(text), s)).json()
  const response = await ask(code, s)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  const arrived = await unpack(await response.blob())
  assert.equal(arrived, text)
  assert.equal(readFile(arrived).id, scenarios[0].id)
  // Looking does not use it up, since the player has yet to say yes.
  assert.equal((await ask(code, s)).status, 200)
  assert.equal((await ask(code, s, undefined, 'DELETE')).status, 204)
  assert.equal((await ask(code, s)).status, 404)
})

test('an old code is refused and its railway removed', async () => {
  const s = store()
  const { code } = await (await send(await pack('{}'), s)).json()
  assert.equal((await ask(code, s, Date.now() + lifetime + 1000)).status, 404)
  assert.equal(s.held.size, 0)
})

test('the service keeps nothing but packed railways from its own page', async () => {
  const s = store()
  assert.equal((await send('plain text', s)).status, 400)
  assert.equal((await send(Buffer.alloc(largest + 1, 0x1f), s)).status, 413)
  assert.equal((await send(await pack('{}'), s, { origin: 'https://other.example' })).status, 403)
  assert.equal((await send(await pack('{}'), s, { origin: 'null' })).status, 403)
  assert.equal(s.held.size, 0)
  assert.equal((await send(await pack('{}'), s, { origin: 'https://game.example' })).status, 200)
  for (const code of ['', 'ABC', '../../AB', 'ABCDEFG0', 'abcdefgh'])
    assert.equal((await ask(encodeURIComponent(code), s)).status, 404)
})

test('a small package that unpacks to too much is stopped', async () => {
  await assert.rejects(unpack(await pack(' '.repeat(largestFile + 1))))
})

test('codes can be typed loosely and are read from the address', () => {
  assert.equal(plain(' ktrm-48 29 '), 'KTRM4829')
  assert.equal(spaced('KTRM4829'), 'KTRM-4829')
  assert.equal(link('KTRM4829', 'https://game.example/?scenario=india#x'), 'https://game.example/#carry=KTRM4829')
  assert.equal(linked('#carry=KTRM4829'), 'KTRM4829')
  assert.equal(linked('#elsewhere'), '')
  assert.doesNotMatch(letters, /[01ILOU]/)
})
