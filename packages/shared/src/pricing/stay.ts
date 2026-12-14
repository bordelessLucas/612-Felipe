import { PLATFORM_COMMISSION_BPS } from '../config/platform'

/** Nights in [checkIn, checkOut) using calendar dates (YYYY-MM-DD). */
export function calculateStayNights(checkIn: string, checkOut: string): number {
  const start = Date.parse(`${checkIn}T12:00:00`)
  const end = Date.parse(`${checkOut}T12:00:00`)
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0
  return Math.round((end - start) / 86_400_000)
}

export type StayPricing = {
  nightCount: number
  subtotalCents: number
  feesCents: number
  totalCents: number
  commissionCents: number
  ownerNetCents: number
}

export function calculateStayPricing(input: {
  nightlyPriceCents: number
  checkIn: string
  checkOut: string
  feesCents?: number
  commissionBps?: number
}): StayPricing {
  const nightCount = calculateStayNights(input.checkIn, input.checkOut)
  const subtotalCents = Math.max(0, input.nightlyPriceCents * nightCount)
  const feesCents = Math.max(0, input.feesCents ?? 0)
  const totalCents = subtotalCents + feesCents
  const bps = input.commissionBps ?? PLATFORM_COMMISSION_BPS
  const commissionCents = Math.floor((totalCents * bps) / 10_000)
  const ownerNetCents = totalCents - commissionCents
  return { nightCount, subtotalCents, feesCents, totalCents, commissionCents, ownerNetCents }
}

/** Today as YYYY-MM-DD in America/Sao_Paulo (approximate via offset). */
export function addCalendarDays(isoDate: string, days: number): string {
  const t = Date.parse(`${isoDate}T12:00:00`)
  if (!Number.isFinite(t)) return isoDate
  return new Date(t + days * 86_400_000).toISOString().slice(0, 10)
}

export function todayDateSaoPaulo(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const y = parts.find((p) => p.type === 'year')?.value ?? '1970'
  const m = parts.find((p) => p.type === 'month')?.value ?? '01'
  const d = parts.find((p) => p.type === 'day')?.value ?? '01'
  return `${y}-${m}-${d}`
}