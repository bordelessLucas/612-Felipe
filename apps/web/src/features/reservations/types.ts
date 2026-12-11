import type { PaymentMode, ReservationStatus } from '@matsu/shared'

export type ReservationRecord = {
  id: string
  propertyId: string
  propertyTitle?: string
  guestId: string
  guestEmail?: string
  checkIn: string
  checkOut: string
  nightCount: number
  nightlyPriceCentsSnapshot: number
  subtotalCents: number
  feesCents: number
  totalCents: number
  currency: 'BRL'
  status: ReservationStatus
  paymentMode: PaymentMode
  createdAt: unknown
  updatedAt?: unknown
  confirmedAt?: string | null
  confirmedBy?: string | null
  cancelledAt?: string | null
  cancellationReason?: string | null
}