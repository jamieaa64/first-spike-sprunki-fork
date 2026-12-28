// What the clock reports as it runs: a paid train, in a short notice, and a
// fiscal period that has closed, on its card.
import { ref, watch, type Ref } from 'vue'
import type { Simulation, State } from '../sim/sim'
import { cargoText, noticeSpeed, type Arrival, type NoticeSpeed } from '../rules/arrivals'
import { periodNews, type Closing, type PeriodNews } from '../rules/periodcard'
import { titleOf } from '../rules/trains'

export function useArriving({
  sim,
  railway,
  money,
  notices,
}: {
  sim: Simulation
  // The railway itself, which is ahead of the screen while the clock runs.
  railway: State
  money: (n: number) => string
  // The notices over the map.
  notices: Ref<
    { add: (notice: { train: number; paid: number; text: string }) => void } | undefined
  >
}) {
  // The notice of a paid train, and how long it stays.
  const arrivalsKey = 'first-spike:arrivals'
  const arrivals = ref<NoticeSpeed>('fast')
  try {
    arrivals.value = noticeSpeed(localStorage.getItem(arrivalsKey))
  } catch {
    // Without storage it starts fast each time.
  }
  watch(arrivals, (now) => {
    try {
      localStorage.setItem(arrivalsKey, now)
    } catch {
      // It still changes for this visit.
    }
  })
  // The card for the fiscal period that closed last, until it is closed.
  const periodCard = ref<PeriodNews | null>(null)
  const hear = {
    arrived({ train, station, delivered, paid }: Arrival) {
      const t = railway.trains.find(({ id }) => id === train)!
      const where = sim.nameOf(railway, station)
      notices.value?.add({
        train,
        paid,
        text: `${titleOf(t)} at ${where} · ${cargoText(delivered)} · ${money(paid)}`,
      })
    },
    closed(closing: Closing) {
      periodCard.value = periodNews(railway, closing, sim.age)
    },
  }
  return { arrivals, periodCard, hear }
}
