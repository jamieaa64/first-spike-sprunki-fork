// Earlier copies of the player's railways. They are in the browser's database
// and not beside the saves, since local storage is too small for many.

export type Copy = {
  key: number
  // The map's ID, the railroad's name and the date in the game.
  map: string
  name: string
  when: string
  // Made as a new year began, or before another railway took its place.
  why: 'year' | 'replaced'
  data: string
}
// How many of each are kept for each map. The two are counted apart, so that a
// new game never pushes out the last copies of the railway before it.
export const kept: Record<Copy['why'], number> = { year: 5, replaced: 3 }

// The keys to drop, given every copy.
export function surplus(copies: Pick<Copy, 'key' | 'map' | 'why'>[]) {
  const counts = new Map<string, number>()
  return [...copies]
    .sort((a, b) => b.key - a.key)
    .filter(({ map, why }) => {
      const n = (counts.get(map + why) ?? 0) + 1
      counts.set(map + why, n)
      return n > kept[why]
    })
    .map(({ key }) => key)
}

const store = 'copies'
const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('first-spike', 1)
    request.onupgradeneeded = () =>
      request.result.createObjectStore(store, { keyPath: 'key', autoIncrement: true })
    request.onsuccess = () => resolve(request.result)
    request.onerror = request.onblocked = () => reject(request.error)
  })

// Newest first.
export async function copies() {
  const db = await open()
  try {
    return await new Promise<Copy[]>((resolve, reject) => {
      const all = db.transaction(store).objectStore(store).getAll()
      all.onsuccess = () => resolve(all.result.reverse())
      all.onerror = () => reject(all.error)
    })
  } finally {
    db.close()
  }
}

// Settles once the copy is safely written.
export async function keepCopy(copy: Omit<Copy, 'key'>) {
  const db = await open()
  try {
    await new Promise<void>((resolve, reject) => {
      const work = db.transaction(store, 'readwrite')
      const table = work.objectStore(store)
      table.add(copy)
      const all = table.getAll()
      all.onsuccess = () => {
        for (const key of surplus(all.result)) table.delete(key)
      }
      work.oncomplete = () => resolve()
      work.onerror = work.onabort = () => reject(work.error)
    })
  } finally {
    db.close()
  }
}
