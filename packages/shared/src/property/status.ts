export const PROPERTY_STATUSES = [
  'draft',
  'pending_review',
  'published',
  'suspended',
  'archived',
] as const

export type PropertyStatus = (typeof PROPERTY_STATUSES)[number]

export function isPropertyStatus(value: string): value is PropertyStatus {
  return (PROPERTY_STATUSES as readonly string[]).includes(value)
}

export const PROPERTY_TYPES = ['apartment', 'house', 'studio', 'other'] as const

export type PropertyType = (typeof PROPERTY_TYPES)[number]

export function isPropertyType(value: string): value is PropertyType {
  return (PROPERTY_TYPES as readonly string[]).includes(value)
}
