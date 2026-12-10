import type { PropertyStatus, PropertyType } from '@matsu/shared'

export type PropertyPhoto = {
  url: string
  alt?: string
}

export type PropertyRecord = {
  id: string
  title: string
  description: string
  propertyType: PropertyType
  hsEligible: boolean
  city: string
  neighborhood: string | null
  nightlyPriceCents: number
  currency: 'BRL'
  capacity: number
  photos: PropertyPhoto[]
  amenities: string[]
  houseRules: string
  hostNote: string | null
  status: PropertyStatus
  ownerId: string | null
  createdBy: string
  createdAt: unknown
  updatedAt?: unknown
  reviewedAt: string | null
  reviewedBy: string | null
  rejectionReason: string | null
}

export type PropertyInput = {
  title: string
  description: string
  propertyType: PropertyType
  hsEligible: boolean
  city: string
  neighborhood: string
  nightlyPriceCents: number
  capacity: number
  photoUrl: string
  amenitiesText: string
  houseRules: string
  hostNote: string
  /** Admin may publish immediately; owner uses pending_review or draft */
  status: Extract<PropertyStatus, 'draft' | 'pending_review' | 'published'>
  ownerId: string | null
}
