export type PropertyType = 'apartment' | 'house' | 'studio' | 'other'

export type CatalogPhoto = {
  url: string
  alt?: string
}

export type CatalogReview = {
  id: string
  authorName: string
  rating: number
  body: string
  createdAt: string
}

export type CatalogProperty = {
  id: string
  title: string
  description: string
  propertyType: PropertyType
  hsEligible: boolean
  city: string
  neighborhood?: string
  nightlyPriceCents: number
  currency: 'BRL'
  capacity: number
  photos: CatalogPhoto[]
  amenities: string[]
  houseRules: string
  hostNote?: string
  ratingAvg: number
  reviewCount: number
  reviews: CatalogReview[]
}

export type CatalogRepository = {
  listPublished: () => Promise<CatalogProperty[]>
  getById: (id: string) => Promise<CatalogProperty | null>
}
