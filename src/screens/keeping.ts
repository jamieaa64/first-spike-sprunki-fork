// Keeping a railway: the save in the browser, earlier copies, files, carrying to
// another device, and everything that puts another railway in this one's place.
import { computed, ref, type Ref } from 'vue'
import { createSimulation } from '../sim/sim'
import type { Competition } from '../rules/rivals'
import type { Level } from '../rules/career.ts'
import { date } from '../rules/books'
import { scenarios, startingIn } from '../maps/scenarios'
import { fileName, largest, readFile } from '../saving/files'
import { copies, keepCopy, type Copy } from '../saving/copies'
import { collected } from '../saving/carry'
import { lessonOf } from './lesson.ts'
import { monthName, type Railway } from './railway.ts'

export function useKeeping({
  game,
  speed,
  message,
  closeMenu,
  clearScreen,
}: {
  game: Railway
  speed: Ref<number>
  message: Ref<string>
  closeMenu: () => void
  // Clears the screen of the railway before, when a new game begins here.
  clearScreen: () => void
}) {
  const {
    request,
    wholeMap,
    scenario,
    engineRoom,
    rivalry,
    mostRivals,
    difficulty,
    complex,
    begins,
    newGame,
    railway,
    state,
    refresh,
    sim,
  } = game
  const key = scenario.id + ':save'
  // Whether the last change was stored, and whether saving has stopped.
  const saved = ref(true),
    blocked = ref(false)
  let unreadable = false
  try {
    const raw = localStorage.getItem(key)
    unreadable = raw !== null
    if (raw) Object.assign(railway, engineRoom.restore(raw))
    unreadable = false
  } catch {
    blocked.value = true
    saved.value = false
  }
  // Two tabs with the same map would save over each other, so the one opened last
  // has it. The other stops, and leaves the save alone.
  const elsewhere = ref(false)
  const tabs = 'BroadcastChannel' in window ? new BroadcastChannel('first-spike') : null
  const claim = (id: string) => tabs?.postMessage(id)
  if (tabs)
    tabs.onmessage = ({ data }) => {
      if (data !== scenario.id || elsewhere.value) return
      elsewhere.value = blocked.value = true
      speed.value = 0
    }
  claim(scenario.id)
  const playHere = () => location.reload()
  // A page brought back by the Back button is as old as when it was left.
  function revive(event: PageTransitionEvent) {
    if (event.persisted) location.reload()
  }
  // Asks the browser not to clear the save when it runs out of room. Asked at a
  // click and only with a railway to lose, since some browsers ask the player.
  async function hold() {
    if (!state.track.length) return
    window.removeEventListener('click', hold)
    try {
      if (!(await navigator.storage.persisted())) await navigator.storage.persist()
    } catch {
      // The save stays as safe as it was.
    }
  }
  rivalry.value = state.competition
  mostRivals.value = state.mostRivals ?? scenario.rivals
  complex.value = state.complex
  difficulty.value = state.level
  // Earlier copies, for the menu. A browser may have no room for them.
  const earlier = ref<Copy[]>([])
  async function listCopies() {
    earlier.value = await copies().catch(() => [])
  }
  listCopies()
  // Copies the railway saved on a map, if there is one worth it. Returns whether
  // the player may go on and replace it.
  async function setAside(id: string) {
    // One that cannot be read is kept apart, by `reset`.
    if (id === scenario.id && unreadable && blocked.value) return true
    const s = storedOn(id)
    if (!s) return true
    try {
      await keepCopy({ ...described(s), map: id, why: 'replaced', data: JSON.stringify(s) })
      return true
    } catch {
      return confirm('This browser cannot keep a copy of your present railway. Replace it anyway?')
    }
  }
  const described = (s: typeof railway) => ({
    name: s.name,
    when: monthName(date(s.calendar, s.time)),
  })
  // One copy as each year begins.
  let copied = sim.year(state)
  function copyYear() {
    const now = sim.year(state)
    if (now === copied) return
    copied = now
    if (now > scenario.year && state.track.length)
      keepCopy({
        ...described(railway),
        map: scenario.id,
        why: 'year',
        data: JSON.stringify(railway),
      }).catch(() => {
        // The next year tries again. The railway itself is saved as usual.
      })
  }
  async function restoreCopy(key: number) {
    const copy = earlier.value.find((c) => c.key === key)
    if (copy)
      await replaceWith(
        copy.data,
        (title) => `Go back to ${copy.when} in ${title}? Your present railway there is kept as a copy.`,
        'This copy was made by another version of the game and cannot be opened.',
      )
  }
  // The railway saved on a map, unless there is none or nothing has been done.
  function storedOn(id: string): typeof railway | null {
    try {
      const s = JSON.parse(localStorage.getItem(id + ':save')!)
      return s && (s.time || s.track.length) ? s : null
    } catch {
      return null
    }
  }
  // The railways under way, this map's first.
  function underWay() {
    return scenarios
      .flatMap(({ id, title }) => {
        const s = storedOn(id)
        return s ? [{ id, title, year: date(s.calendar, s.time).year }] : []
      })
      .sort((a, b) => +(b.id === scenario.id) - +(a.id === scenario.id))
  }
  function openRailway(id: string) {
    closeMenu()
    if (id === scenario.id) return
    save()
    visit(id)
  }
  function visit(id: string, start?: number) {
    const url = new URL(location.href)
    url.searchParams.set('scenario', id)
    if (start) url.searchParams.set('start', String(start))
    else url.searchParams.delete('start')
    location.assign(url)
  }
  // Keeps a copy of this railway as a file.
  function saveFile() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(railway)], { type: 'application/json' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = fileName(railway)
    link.click()
    noteFile(scenario.id, described(railway).when)
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  }
  // How far the railway had come when it was last saved to a file, for the menu.
  const filedKey = (id: string) => id + ':filed'
  const filed = ref('')
  // When the railway was sent to another device, so that the player does not go on
  // with the older of the two by mistake.
  const carriedKey = (id: string) => id + ':carried'
  const carried = ref('')
  function readNote() {
    try {
      filed.value = localStorage.getItem(filedKey(scenario.id)) ?? ''
      carried.value = localStorage.getItem(carriedKey(scenario.id)) ?? ''
    } catch {
      filed.value = carried.value = ''
    }
  }
  readNote()
  // Another railway on the map has no file yet, and has not been sent anywhere.
  function noteFile(id: string, when = '') {
    try {
      if (when) localStorage.setItem(filedKey(id), when)
      else {
        localStorage.removeItem(filedKey(id))
        localStorage.removeItem(carriedKey(id))
        // Nor does a lesson go on with another railway.
        localStorage.removeItem(id + ':lesson')
      }
    } catch {
      // The menu then says that there is no file.
    }
    readNote()
  }
  function noteCarried(when: string) {
    carried.value = when
    try {
      if (when) localStorage.setItem(carriedKey(scenario.id), when)
      else localStorage.removeItem(carriedKey(scenario.id))
    } catch {
      // The reminder lasts as long as the page.
    }
  }
  const aboutRailway = (title: string, s: typeof railway) =>
    [title, described(s).when, s.trains.length === 1 ? '1 train' : `${s.trains.length} trains`].join(', ')
  // Nothing to send without track, nor from a page that no longer saves.
  const sending = computed(() =>
    state.track.length && !blocked.value
      ? {
          about: aboutRailway(scenario.title, railway),
          data: () => JSON.stringify(railway),
        }
      : null,
  )
  function describe(text: string) {
    const { title, data } = readFile(text)
    return aboutRailway(title, JSON.parse(data))
  }
  const receive = (text: string, code: string) =>
    replaceWith(
      text,
      (title) =>
        `Replace your railway in ${title} with the one from the other device? Your present one is kept as a copy.`,
      'This railway was made by another version of the game and cannot be opened.',
      () => collected(code),
    )
  async function loadFile(input: HTMLInputElement) {
    const file = input.files?.[0]
    if (!file) return
    const text = file.size > largest ? '' : await file.text().catch(() => '')
    // So that the same file can be picked again.
    input.value = ''
    await replaceWith(
      text,
      (title) => `Replace your railway in ${title} with the one in the file?`,
      'This file is not a railway that this game can open. Nothing has changed.',
      (id, s) => noteFile(id, described(s).when),
    )
  }
  // Opens a railway from elsewhere in place of the one on its map.
  async function replaceWith(
    text: string,
    question: (title: string) => string,
    refusal: string,
    // Once it is safely stored.
    opened?: (id: string, s: typeof railway) => void,
  ) {
    let found: ReturnType<typeof readFile>
    try {
      found = readFile(text)
    } catch {
      alert(refusal)
      return
    }
    const { id, title, data } = found
    save()
    const damaged = id === scenario.id && unreadable && blocked.value
    if (
      (damaged || underWay().some((s) => s.id === id)) &&
      !confirm(question(title))
    )
      return
    if (!(await setAside(id))) return
    claim(id)
    try {
      localStorage.setItem(id + ':save', data)
      noteFile(id)
    } catch {
      alert('This browser has no room to keep the railway. Nothing has changed.')
      return
    }
    // Nothing may save the old railway over it on the way out.
    blocked.value = true
    opened?.(id, JSON.parse(data))
    closeMenu()
    visit(id)
  }
  // A lesson starts from a railway of its own, in place of the one on its map.
  const learn = (lesson: string) =>
    replaceWith(
      JSON.stringify(lessonOf(lesson)!.prepare()),
      (title) =>
        `Start the lesson in place of your railway in ${title}? Your present one is kept as a copy.`,
      'The lesson could not be started.',
      (map) =>
        localStorage.setItem(
          map + ':lesson',
          JSON.stringify({ id: lesson, step: 0, read: [] }),
        ),
    )
  // A new game from the menu, on this map or another.
  async function begin(
    id: string,
    first: number,
    level: Level,
    rivals: Competition,
    most: number,
    needs: boolean,
  ) {
    complex.value = needs
    difficulty.value = level
    rivalry.value = rivals
    mostRivals.value = most
    if (id === scenario.id) {
      begins.value = first
      // An untouched railway needs no question.
      if (await reset(!state.time && !state.track.length)) closeMenu()
      return
    }
    const other = scenarios.find((s) => s.id === id)!
    let raw: string | null = null
    try {
      raw = localStorage.getItem(id + ':save')
    } catch {
      // Without storage there is nothing to replace.
    }
    if (
      raw &&
      underWay().some((s) => s.id === id) &&
      !confirm(`Start over and replace your railway in ${other.title}?`)
    )
      return
    save()
    if (!(await setAside(id))) return
    claim(id)
    noteFile(id)
    try {
      localStorage.setItem(
        id + ':save',
        JSON.stringify(newGame(createSimulation(startingIn(other, first)))),
      )
    } catch {
      message.value = 'This browser has no room to save another railway.'
      closeMenu()
      return
    }
    closeMenu()
    visit(id, first)
  }
  // Choosing in a list only picks a map or city. A button beside it acts, since
  // typing a letter in a list already changes the choice.
  const nextMap = ref(scenario.id)
  function switchMap() {
    const url = new URL(location.href)
    url.searchParams.set('scenario', nextMap.value)
    url.searchParams.delete('start')
    save()
    if (
      !saved.value &&
      !confirm('This railway could not be saved. Leave anyway?')
    ) {
      nextMap.value = scenario.id
      return
    }
    location.assign(url)
  }
  function save() {
    // The player has just changed something, or time has passed.
    refresh()
    if (blocked.value) return
    try {
      localStorage.setItem(key, JSON.stringify(railway))
      saved.value = true
    } catch {
      saved.value = false
    }
  }
  // Returns whether a new game began.
  async function reset(sure = false) {
    if (sure || confirm('Start over and replace your current railway?')) {
      save()
      if (!(await setAside(scenario.id))) return false
      claim(scenario.id)
      noteFile(scenario.id)
      let backup = ''
      if (unreadable)
        try {
          const raw = localStorage.getItem(key)
          if (raw) {
            backup = key + ':backup-' + Date.now()
            localStorage.setItem(backup, raw)
          }
        } catch {
          // Without storage there is nothing to overwrite. With it, a failed
          // copy must leave the original save alone.
          if (unreadable) {
            message.value =
              'Could not back up the unreadable save, so nothing was replaced.'
            return false
          }
        }
      if (begins.value !== scenario.year) {
        // Cities, industries and prices all differ, so the page starts over.
        const later = newGame(createSimulation(startingIn(wholeMap, begins.value)))
        // Nothing may save the old railway over it on the way out.
        blocked.value = true
        try {
          localStorage.setItem(key, JSON.stringify(later))
        } catch {
          // Without storage the address alone carries the year.
        }
        request.set('scenario', wholeMap.id)
        request.set('start', String(begins.value))
        location.search = request.toString()
        return true
      }
      Object.assign(state, newGame(engineRoom))
      copied = sim.year(state)
      clearScreen()
      blocked.value = unreadable = elsewhere.value = false
      if (backup)
        message.value = 'The unreadable save was kept as ' + backup + '.'
      save()
      return true
    }
    return false
  }
  // Called from App.vue's own hooks, so that listeners keep their order.
  function watchPage() {
    window.addEventListener('pagehide', save)
    window.addEventListener('pageshow', revive)
    window.addEventListener('click', hold)
  }
  function leavePage() {
    window.removeEventListener('pagehide', save)
    window.removeEventListener('pageshow', revive)
    window.removeEventListener('click', hold)
    tabs?.close()
  }
  return {
    saved,
    blocked,
    elsewhere,
    // Read as the warning is drawn. It changes only along with `blocked`.
    unreadable: () => unreadable,
    playHere,
    save,
    earlier,
    listCopies,
    copyYear,
    restoreCopy,
    described,
    underWay,
    openRailway,
    nextMap,
    switchMap,
    saveFile,
    loadFile,
    filed,
    carried,
    noteCarried,
    sending,
    describe,
    receive,
    learn,
    begin,
    reset,
    watchPage,
    leavePage,
  }
}
