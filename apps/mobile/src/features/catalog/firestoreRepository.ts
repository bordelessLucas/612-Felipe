import { collection, doc, getDoc, getDocs, query, where, type DocumentData } from 'firebase/firestore'
import { isPropertyType } from '@matsu/shared'

import { getFirebaseFirestore } from '../../lib/firebase/client'
import type { CatalogProperty, CatalogRepository } from './types'

function mapProperty(id: string, data: DocumentData): CatalogProperty {
  const typeRaw = data.propertyType
  const photosRaw = Array.isArray(data.photos) ? data.photos : []
  const photos: CatalogProperty['photos'] = []
  for (const p of photosRaw) {
    if (p && typeof p === 'object' && typeof (p as { url?: string }).url === 'string') {
      photos.push({ url: (p as { url: string }).url, alt: (p as { alt?: string }).alt })
    }
  }

  return {
    id,
    title: String(data.title ?? 'Imóvel'),
    description: String(data.description ?? ''),
    propertyType: isPropertyType(typeRaw) ? typeRaw : 'apartment',
    hsEligible: data.hsEligible === true,
    city: String(data.city ?? ''),
    neighborhood: typeof data.neighborhood === 'string' ? data.neighborhood : undefined,
    nightlyPriceCents: Number(data.nightlyPriceCents ?? 0),
    currency: 'BRL',
    capacity: Number(data.capacity ?? 1),
    photos,
    amenities: Array.isArray(data.amenities)
      ? data.amenities.filter((a): a is string => typeof a === 'string')
      : [],
    houseRules: String(data.houseRules ?? ''),
    hostNote: typeof data.hostNote === 'string' ? data.hostNote : undefined,
    ratingAvg: 0,
    reviewCount: 0,
    reviews: [],
  }
}

export const firestoreCatalogRepository: CatalogRepository = {
  async listPublished(): Promise<CatalogProperty[]> {
    const snap = await getDocs(
      query(collection(getFirebaseFirestore(), 'properties'), where('status', '==', 'published')),
    )
    return snap.docs.map((d) => mapProperty(d.id, d.data()))
  },

  async getById(id: string): Promise<CatalogProperty | null> {
    const snap = await getDoc(doc(getFirebaseFirestore(), 'properties', id))
    if (!snap.exists()) return null
    const data = snap.data()
    if (data.status !== 'published') return null
    return mapProperty(snap.id, data)
  },
}