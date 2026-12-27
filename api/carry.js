// Holds a railway for a few minutes on its way to the player's other device.
// Vercel runs this file at /api/carry. The page works without it, and then says
// that it cannot be reached.
import { randomInt } from 'node:crypto'
import { del, get, put } from '@vercel/blob'

// Without the letters and digits that look alike.
export const letters = '23456789ABCDEFGHJKMNPQRSTVWXYZ'
const size = 8
// Milliseconds that a code works for.
export const lifetime = 15 * 60_000
// Bytes, packed. Vercel itself refuses requests above 4.5 MB.
export const largest = 4_000_000

// Unused railways are deleted by the store after a day or two. Its shortest
// term is one day.
const cloud = {
  put: (name, data) =>
    put(name, data, {
      access: 'private',
      contentType: 'application/gzip',
      ttlDays: 1,
    }),
  // Not from the cache, which could still hold one that was deleted.
  async get(name) {
    const found = await get(name, { access: 'private', useCache: false })
    if (found?.statusCode !== 200) return null
    return { stream: found.stream, since: +new Date(found.blob.uploadedAt) }
  },
  del,
}

const reply = (status, body = null, type = 'application/json') =>
  new Response(body, {
    status,
    headers: { 'Content-Type': type, 'Cache-Control': 'no-store' },
  })

export async function answer(request, store = cloud, now = Date.now()) {
  const url = new URL(request.url)
  // Only the game's own page may leave or remove anything.
  const origin = request.headers.get('origin')
  if (origin && URL.parse(origin)?.host !== (request.headers.get('host') ?? url.host))
    return reply(403)

  if (request.method === 'POST') {
    if (+(request.headers.get('content-length') ?? 0) > largest) return reply(413)
    const data = Buffer.from(await request.arrayBuffer())
    if (data.length > largest) return reply(413)
    // Packed by the page with gzip, which starts with these two bytes.
    if (data[0] !== 0x1f || data[1] !== 0x8b) return reply(400)
    const code = Array.from({ length: size }, () => letters[randomInt(letters.length)]).join('')
    await store.put(name(code), data)
    return reply(200, JSON.stringify({ code }))
  }

  const code = url.searchParams.get('code') ?? ''
  if (code.length !== size || [...code].some((c) => !letters.includes(c)))
    return reply(404)
  if (request.method === 'DELETE') {
    await store.del(name(code))
    return reply(204)
  }
  const found = await store.get(name(code))
  if (!found) return reply(404)
  if (now - found.since > lifetime) {
    await store.del(name(code))
    return reply(404)
  }
  return reply(200, found.stream, 'application/gzip')
}
const name = (code) => `carry/${code}`

export const GET = (request) => answer(request)
export const POST = GET
export const DELETE = GET
