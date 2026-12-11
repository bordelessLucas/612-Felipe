export const RESERVATION_STATUSES = [
  'pending_payment',
  'pending_approval',
  'confirmed',
  'checked_in',
  'checked_out',
  'cancelled',
] as const

export type ReservationStatus = (typeof RESERVATION_STATUSES)[number]

export function isReservationStatus(value: unknown): value is ReservationStatus {
  return typeof value === 'string' && (RESERVATION_STATUSES as readonly string[]).includes(value)
}

export const PAYMENT_MODES = ['manual', 'mercadopago'] as const
export type PaymentMode = (typeof PAYMENT_MODES)[number]

export function isPaymentMode(value: unknown): value is PaymentMode {
  return typeof value === 'string' && (PAYMENT_MODES as readonly string[]).includes(value)
}