export const SERVICE_ORDER_STATUSES = [
  'requested',
  'scheduled',
  'assigned',
  'in_progress',
  'completed',
  'cancelled',
] as const

export type ServiceOrderStatus = (typeof SERVICE_ORDER_STATUSES)[number]

export function isServiceOrderStatus(value: unknown): value is ServiceOrderStatus {
  return typeof value === 'string' && (SERVICE_ORDER_STATUSES as readonly string[]).includes(value)
}

export const SERVICE_ORDER_TYPES = ['cleaning'] as const
export type ServiceOrderType = (typeof SERVICE_ORDER_TYPES)[number]