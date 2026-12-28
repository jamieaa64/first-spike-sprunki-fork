// The newspaper on the map, and what else follows the news: which desks are
// wanted, what a screen reader hears, and whether a new period has closed.
import { computed, onUnmounted, reactive, ref, shallowRef, watch, type ComputedRef, type Ref } from 'vue'
import type { Simulation, State } from '../sim/sim'
import { desks, frontPage, type Desk, type Story } from '../rules/press'
import { solemn } from '../rules/surprises'
import type { Stop, Train } from '../rules/trains'
import type { Tab } from './pages.ts'
import type { sounds } from './sound'

export function usePaper({
  map,
  state,
  tab,
  year,
  towns,
  message,
  sound,
  editing,
  edited,
  plan,
  proposeFirst,
}: {
  // The map's id.
  map: string
  state: State
  tab: Ref<Tab>
  year: ComputedRef<number>
  towns: ComputedRef<ReturnType<Simulation['places']>>
  message: Ref<string>
  sound: ReturnType<typeof sounds>
  // The route on the Trains page, which a lost town can spoil.
  editing: Ref<number | null>
  edited: ComputedRef<Train | undefined>
  plan: Ref<Stop[]>
  proposeFirst: () => void
}) {
  // The newspaper on the map. Several items of news can come between two looks.
  const papersKey = 'first-spike:papers'
  const wanted = reactive<Record<string, boolean>>(
    Object.fromEntries(Object.keys(desks).map((desk) => [desk, true])),
  )
  try {
    Object.assign(wanted, JSON.parse(localStorage.getItem(papersKey) ?? '{}'))
  } catch {
    // Every kind of news, then.
  }
  watch(wanted, () => {
    try {
      localStorage.setItem(papersKey, JSON.stringify(wanted))
    } catch {
      // The choice lasts as long as the page.
    }
  })
  // How long a paper lies on the map, in milliseconds.
  const reading = 7000
  const paper = shallowRef<{ second: number; stories: Story[] }>()
  let read = state.news?.second ?? -1
  let folded = 0
  function printPaper() {
    const fresh = [state.news, ...state.papers].filter(
      (item) => item && item.second > read,
    )
    read = state.news!.second
    const stories = frontPage(
      fresh.flatMap((item) => item!.stories ?? []),
      (desk: Desk) => wanted[desk],
    )
    if (!stories.length || state.ending) return
    clearTimeout(folded)
    paper.value = { second: read, stories }
    folded = window.setTimeout(foldPaper, reading)
  }
  function foldPaper() {
    clearTimeout(folded)
    paper.value = undefined
  }
  onUnmounted(foldPaper)
  // The latest news, for screen readers.
  const heard = ref('')
  // Named after the first town with a station.
  const paperTown = computed(
    () =>
      towns.value[state.stations.findIndex((p) => p >= 0)]?.name ?? 'Railroad',
  )
  watch(
    () => state.news,
    (now) => {
      if (!now) {
        read = -1
        foldPaper()
        return
      }
      printPaper()
      heard.value = now.text
      // Wars get no jingle. Losses also go in the message line, which is in sight
      // wherever the page is scrolled. Other news has the paper and the news line.
      if (/flood has washed out|are lost|is lost/.test(now.text)) {
        message.value = now.text
        sound.effect('rumble')
      } else if (!solemn(map, year.value)) sound.effect('bell', 4)
      // A lost town takes its trains and stops with it.
      if (editing.value !== null && !edited.value) proposeFirst()
      else if (plan.value.some(({ town }) => state.stations[town] < 0))
        proposeFirst()
    },
  )
  // A period has closed since the Books were last open.
  const unread = ref(false)
  watch(
    () => state.sheets.length,
    (now, before) => (unread.value = now > before && tab.value !== 'books'),
  )
  watch(tab, (now) => {
    if (now === 'books') unread.value = false
  })
  return { wanted, paper, foldPaper, heard, paperTown, unread }
}
