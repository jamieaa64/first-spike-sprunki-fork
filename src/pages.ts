// Which screen is open: the map with one of its tools beside it, or a page of
// its own. No browser parts, so that Node can test it.
export type Page = 'trains' | 'markets' | 'rivals' | 'shares' | 'books'
export type Tool = 'inspect' | 'build' | 'signals'
export type Tab = Page | Tool

export const pages: readonly { id: Page; name: string }[] = [
  { id: 'trains', name: 'Trains' },
  { id: 'markets', name: 'Stations' },
  { id: 'rivals', name: 'Rivals' },
  { id: 'shares', name: 'Shares & bonds' },
  { id: 'books', name: 'Books' },
]
export const isPage = (tab: unknown): tab is Page =>
  pages.some(({ id }) => id === tab)

// The page that covers the map. It steps aside while the player picks stops on
// the map, and comes back after.
export const pageOf = (tab: Tab, picking: boolean) =>
  isPage(tab) && !picking ? tab : null

// How fast the clock runs. A page only holds it, so the speed chosen before is
// the one it returns to.
export const clockSpeed = (chosen: number, held: boolean) => (held ? 0 : chosen)

type Past = Pick<History, 'state' | 'pushState' | 'replaceState' | 'back'>
// Keeps the browser's Back button in step: a page is one entry in its history,
// however many follow each other, and Back closes it.
export function trail(past: Past, open: (page: Page) => void, close: () => void) {
  let now: Page | null = null
  // The step back that closing a page asks for arrives only later.
  let leaving = false
  // A page left open by a reload is not open any more.
  if (past.state?.page) past.replaceState(null, '')
  return {
    moved(to: Page | null) {
      const before = now
      now = to
      if (to === before || leaving) return
      if (!to) {
        if (!past.state?.page) return
        leaving = true
        past.back()
      } else if (past.state?.page) past.replaceState({ page: to }, '')
      else past.pushState({ page: to }, '')
    },
    popped(state: unknown) {
      if (leaving) {
        leaving = false
        if (now) past.pushState({ page: now }, '')
        return
      }
      const to = (state as { page?: unknown } | null)?.page
      if (isPage(to)) to !== now && open(to)
      else if (now) close()
    },
  }
}
