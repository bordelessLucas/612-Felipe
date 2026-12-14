import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData,
} from 'firebase/firestore'
import { isPropertyStatus, isPropertyType, type PropertyStatus } from '@matsu/shared'

import { getFirebaseFirestore } from '@/lib/firebase/client'

import type { PropertyInput, PropertyPhoto, PropertyRecord } from './types'

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function asBool(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function mapProperty(id: string, data: DocumentData): PropertyRecord {
  const typeRaw = asString(data.propertyType, 'apartment')
  const statusRaw = asString(data.status, 'draft')
  const photosRaw = Array.isArray(data.photos) ? data.photos : []
  const amenitiesRaw = Array.isArray(data.amenities) ? data.amenities : []

  return {
    id,
    title: asString(data.title),
    description: asString(data.description),
    propertyType: isPropertyType(typeRaw) ? typeRaw : 'other',
    hsEligible: asBool(data.hsEligible),
    city: asString(data.city),
    neighborhood: asString(data.neighborhood) || null,
    nightlyPriceCents: asNumber(data.nightlyPriceCents),
    currency: 'BRL',
    capacity: asNumber(data.capacity, 1),
    photos: photosRaw
      .map((p): PropertyPhoto | null => {
        if (!p || typeof p !== 'object') return null
        const url = asString((p as { url?: unknown }).url)
        if (!url) return null
        const alt = asString((p as { alt?: unknown }).alt)
        return alt ? { url, alt } : { url }
      })
      .filter((p): p is PropertyPhoto => p != null),
    amenities: amenitiesRaw.filter((a): a is string => typeof a === 'string'),
    houseRules: asString(data.houseRules),
    hostNote: asString(data.hostNote) || null,
    status: isPropertyStatus(statusRaw) ? statusRaw : 'draft',
    ownerId: asString(data.ownerId) || null,
    createdBy: asString(data.createdBy),
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt,
    reviewedAt: asString(data.reviewedAt) || null,
    reviewedBy: asString(data.reviewedBy) || null,
    rejectionReason: asString(data.rejectionReason) || null,
  }
}

function parseAmenities(text: string): string[] {
  return text
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function buildPhotos(photoUrl: string): PropertyPhoto[] {
  const url = photoUrl.trim()
  return url ? [{ url }] : []
}

function sortByCreatedDesc(items: PropertyRecord[]): PropertyRecord[] {
  return [...items].sort((a, b) => {
    const aTime =
      a.createdAt && typeof a.createdAt === 'object' && 'toMillis' in a.createdAt
        ? (a.createdAt as { toMillis: () => number }).toMillis()
        : 0
    const bTime =
      b.createdAt && typeof b.createdAt === 'object' && 'toMillis' in b.createdAt
        ? (b.createdAt as { toMillis: () => number }).toMillis()
        : 0
    return bTime - aTime
  })
}

export async function listPropertiesForAdmin(): Promise<PropertyRecord[]> {
  const snap = await getDocs(collection(getFirebaseFirestore(), 'properties'))
  return sortByCreatedDesc(snap.docs.map((d) => mapProperty(d.id, d.data())))
}

export async function listPropertiesForOwner(ownerId: string): Promise<PropertyRecord[]> {
  const snap = await getDocs(
    query(collection(getFirebaseFirestore(), 'properties'), where('ownerId', '==', ownerId)),
  )
  return sortByCreatedDesc(snap.docs.map((d) => mapProperty(d.id, d.data())))
}

export async function getProperty(id: string): Promise<PropertyRecord | null> {
  const snap = await getDoc(doc(getFirebaseFirestore(), 'properties', id))
  if (!snap.exists()) return null
  return mapProperty(snap.id, snap.data())
}

export async function createProperty(
  input: PropertyInput,
  createdBy: string,
): Promise<string> {
  const ref = await addDoc(collection(getFirebaseFirestore(), 'properties'), {
    title: input.title.trim(),
    description: input.description.trim(),
    propertyType: input.propertyType,
    hsEligible: input.hsEligible,
    city: input.city.trim(),
    neighborhood: input.neighborhood.trim() || null,
    nightlyPriceCents: Math.round(input.nightlyPriceCents),
    currency: 'BRL',
    capacity: input.capacity,
    photos: buildPhotos(input.photoUrl),
    amenities: parseAmenities(input.amenitiesText),
    houseRules: input.houseRules.trim(),
    hostNote: input.hostNote.trim() || null,
    status: input.status,
    ownerId: input.ownerId,
    createdBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    reviewedAt: null,
    reviewedBy: null,
    rejectionReason: null,
  })
  return ref.id
}

export async function approveProperty(id: string, adminUid: string): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'properties', id), {
    status: 'published' satisfies PropertyStatus,
    reviewedAt: new Date().toISOString(),
    reviewedBy: adminUid,
    rejectionReason: null,
    updatedAt: serverTimestamp(),
  })
}

export async function rejectProperty(
  id: string,
  adminUid: string,
  reason: string,
): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'properties', id), {
    status: 'draft' satisfies PropertyStatus,
    reviewedAt: new Date().toISOString(),
    reviewedBy: adminUid,
    rejectionReason: reason.trim() || 'Ajustes necessários antes da publicação.',
    updatedAt: serverTimestamp(),
  })
}

export async function suspendProperty(id: string, adminUid: string): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'properties', id), {
    status: 'suspended' satisfies PropertyStatus,
    reviewedAt: new Date().toISOString(),
    reviewedBy: adminUid,
    updatedAt: serverTimestamp(),
  })
}

export async function submitForReview(id: string): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'properties', id), {
    status: 'pending_review' satisfies PropertyStatus,
    updatedAt: serverTimestamp(),
  })
}

/** Content update — does not change status, ownerId or createdBy. */
export async function updateProperty(
  id: string,
  input: Omit<PropertyInput, 'status' | 'ownerId'>,
): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'properties', id), {
    title: input.title.trim(),
    description: input.description.trim(),
    propertyType: input.propertyType,
    hsEligible: input.hsEligible,
    city: input.city.trim(),
    neighborhood: input.neighborhood.trim() || null,
    nightlyPriceCents: Math.round(input.nightlyPriceCents),
    currency: 'BRL',
    capacity: input.capacity,
    photos: buildPhotos(input.photoUrl),
    amenities: parseAmenities(input.amenitiesText),
    houseRules: input.houseRules.trim(),
    hostNote: input.hostNote.trim() || null,
    updatedAt: serverTimestamp(),
  })
}

export async function deleteProperty(id: string): Promise<void> {
  await deleteDoc(doc(getFirebaseFirestore(), 'properties', id))
}

export async function archiveProperty(id: string): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'properties', id), {
    status: 'archived' satisfies PropertyStatus,
    updatedAt: serverTimestamp(),
  })
}
