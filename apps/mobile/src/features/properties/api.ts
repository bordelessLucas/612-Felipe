import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  where,
  type DocumentData,
} from 'firebase/firestore'
import { isPropertyStatus, type PropertyStatus } from '@matsu/shared'

import { getFirebaseFirestore } from '../../lib/firebase/client'

export type OwnerPropertySummary = {
  id: string
  title: string
  city: string
  status: PropertyStatus
  nightlyPriceCents: number
}

function mapProperty(id: string, data: DocumentData): OwnerPropertySummary {
  const statusRaw = data.status
  return {
    id,
    title: String(data.title ?? 'Imóvel'),
    city: String(data.city ?? ''),
    status:
      typeof statusRaw === 'string' && isPropertyStatus(statusRaw) ? statusRaw : 'draft',
    nightlyPriceCents: Number(data.nightlyPriceCents ?? 0),
  }
}

export async function listOwnerProperties(ownerId: string): Promise<OwnerPropertySummary[]> {
  const snap = await getDocs(
    query(collection(getFirebaseFirestore(), 'properties'), where('ownerId', '==', ownerId)),
  )
  return snap.docs.map((d) => mapProperty(d.id, d.data()))
}

export type OwnerPropertyInput = {
  title: string
  description: string
  city: string
  neighborhood: string
  nightlyPriceCents: number
  capacity: number
  hsEligible: boolean
  photoUrl: string
  houseRules: string
}

export async function createOwnerProperty(
  ownerId: string,
  input: OwnerPropertyInput,
): Promise<string> {
  const ref = await addDoc(collection(getFirebaseFirestore(), 'properties'), {
    title: input.title.trim(),
    description: input.description.trim(),
    propertyType: 'apartment',
    hsEligible: input.hsEligible,
    city: input.city.trim(),
    neighborhood: input.neighborhood.trim() || null,
    nightlyPriceCents: Math.round(input.nightlyPriceCents),
    currency: 'BRL',
    capacity: input.capacity,
    photos: input.photoUrl.trim() ? [{ url: input.photoUrl.trim(), alt: input.title }] : [],
    amenities: [],
    houseRules: input.houseRules.trim() || 'Respeite o condomínio e os vizinhos.',
    hostNote: null,
    status: 'pending_review',
    ownerId,
    createdBy: ownerId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    reviewedAt: null,
    reviewedBy: null,
    rejectionReason: null,
  })
  return ref.id
}