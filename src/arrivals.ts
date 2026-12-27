// What a paid train reports, and how its notice reads. Nothing here is saved.
import type { Traffic } from './pay.ts'

export type Arrival = {
  train: number
  // The station's place in the lists of the state.
  station: number
  // Delivered: carloads of each cargo, and passengers as riders.
  delivered: Partial<Record<Traffic, number>>
  // All of it, with the fee for a priority shipment.
  paid: number
}

export const noticeSpeeds = ['fast', 'slow', 'off'] as const
export type NoticeSpeed = (typeof noticeSpeeds)[number]
// How long a notice stays, in thousandths of a second.
export const noticeStay = { fast: 3000, slow: 7000 }
export const noticeSpeed = (kept: string | null): NoticeSpeed =>
  noticeSpeeds.find((speed) => speed === kept) ?? 'fast'

// Such as "2 Mail, 20 riders". A delivery of nothing was the priority shipment.
export function cargoText(delivered: Arrival['delivered']) {
  const parts = Object.entries(delivered).map(([cargo, amount]) => {
    const n = Math.round(amount * 10) / 10
    return cargo === 'Passengers'
      ? `${n} ${n === 1 ? 'rider' : 'riders'}`
      : `${n} ${cargo}`
  })
  return parts.join(', ') || 'priority shipment'
}

// Of those waiting to be shown, only the best paid is kept.
export const better = <T extends { paid: number }>(waiting: T | null, next: T) =>
  waiting && waiting.paid >= next.paid ? waiting : next
