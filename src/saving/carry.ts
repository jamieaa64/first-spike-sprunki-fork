// Carries a railway to the player's other device under a short code. The other
// end is api/carry.js, which only the published game has.
import { largest } from './files.ts'

const address = './api/carry'

const through = (data: Blob, stream: CompressionStream | DecompressionStream) =>
  data.stream().pipeThrough(stream as ReadableWritablePair<Uint8Array, BufferSource>)

export const pack = (text: string) =>
  new Response(through(new Blob([text]), new CompressionStream('gzip'))).blob()

// Stops at the size of the largest file, since a small package can unpack to
// more than a device can hold.
export async function unpack(data: Blob) {
  const reader = through(data, new DecompressionStream('gzip')).getReader()
  const text = new TextDecoder()
  let [all, size] = ['', 0]
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return all + text.decode()
    size += value.length
    if (size > largest) {
      await reader.cancel()
      throw Error('Too large')
    }
    all += text.decode(value, { stream: true })
  }
}

// As typed, with or without the dash, spaces and capitals.
export const plain = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, '')
export const spaced = (code: string) => code.replace(/^(.{4})(?=.)/, '$1-')

// The code for a railway left for the other device.
export async function leave(railway: string): Promise<string> {
  const response = await fetch(address, { method: 'POST', body: await pack(railway) })
  if (!response.ok) throw Error('Not kept')
  return (await response.json()).code
}

// The railway left under a code, or null when there is none.
export async function collect(code: string) {
  const response = await fetch(`${address}?code=${plain(code)}`)
  if (response.status === 404) return null
  // A server without the other end may answer with a page.
  if (!response.ok || response.headers.get('content-type') !== 'application/gzip')
    throw Error('Not reached')
  return unpack(await response.blob())
}

// Once it is safely on this device. If this fails, the code soon stops anyway.
export const collected = (code: string) =>
  fetch(`${address}?code=${plain(code)}`, { method: 'DELETE', keepalive: true }).catch(() => {})

// The code in the address that the picture on the other screen leads to. It is
// after the # so that it is not sent to the server with the page.
const mark = '#carry='
export const link = (code: string, page: string) => page.split(/[?#]/)[0] + mark + code
export const linked = (hash: string) => (hash.startsWith(mark) ? plain(hash.slice(mark.length)) : '')
