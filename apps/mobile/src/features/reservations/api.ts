import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  where,
  type DocumentData,
} from 'firebase/firestore'
import {
  calculateStayPricing,
  isReservationStatus,
  type ReservationStatus,
} from '@matsu/shared'

import { getFirebaseFirestore } from '../../lib/firebase/client'

export type GuestReservation = {
  id: string
  propertyId: string
  propertyTitle?: string
  checkIn: string
  checkOut: string
  nightCount: number
  totalCents: number
  status: ReservationStatus
  createdAt: unknown
}

function mapReservation(id: string, data: DocumentData): GuestReservation {
  const statusRaw = data.status
  return {
    id,
    propertyId: String(data.propertyId ?? ''),
    checkIn: String(data.checkIn ?? ''),
    checkOut: String(data.checkOut ?? ''),
    nightCount: Number(data.nightCount ?? 0),
    totalCents: Number(data.totalCents ?? 0),
    status:
      typeof statusRaw === 'string' && isReservationStatus(statusRaw)
        ? statusRaw
        : 'pending_payment',
    createdAt: data.createdAt ?? null,
  }
}

function datesOverlap(aIn: string, aOut: string, bIn: string, bOut: string): boolean {
  return aIn < bOut && bIn < aOut
}

export async function listGuestReservations(guestId: string): Promise<GuestReservation[]> {
  const snap = await getDocs(
    query(
      collection(getFirebaseFirestore(), 'reservations'),
      where('guestId', '==', guestId),
    ),
  )
  const rows = snap.docs.map((d) => mapReservation(d.id, d.data()))
  return rows.sort((a, b) => b.checkIn.localeCompare(a.checkIn))
}

export async function getGuestReservation(id: string): Promise<GuestReservation | null> {
  const snap = await getDoc(doc(getFirebaseFirestore(), 'reservations', id))
  if (!snap.exists()) return null
  const row = mapReservation(snap.id, snap.data())
  const prop = await getDoc(doc(getFirebaseFirestore(), 'properties', row.propertyId))
  if (prop.exists()) row.propertyTitle = String(prop.data().title ?? '')
  return row
}

export async function createGuestReservation(input: {
  guestId: string
  propertyId: string
  nightlyPriceCents: number
  checkIn: string
  checkOut: string
}): Promise<string> {
  const pricing = calculateStayPricing({
    nightlyPriceCents: input.nightlyPriceCents,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
  })
  if (pricing.nightCount < 1) {
    throw new Error('Selecione ao menos uma noite.')
  }

  const blocking = new Set(['pending_payment', 'pending_approval', 'confirmed', 'checked_in'])
  try {
    const existing = await getDocs(
      query(
        collection(getFirebaseFirestore(), 'reservations'),
        where('propertyId', '==', input.propertyId),
      ),
    )
    for (const d of existing.docs) {
      const row = mapReservation(d.id, d.data())
      if (!blocking.has(row.status)) continue
      if (datesOverlap(input.checkIn, input.checkOut, row.checkIn, row.checkOut)) {
        throw new Error('Datas indisponíveis para este imóvel.')
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message.startsWith('Datas indisponíveis')) throw err
    /* Guest cannot list all property reservations; overlap is reviewed by admin. */
  }

  const ref = await addDoc(collection(getFirebaseFirestore(), 'reservations'), {
    propertyId: input.propertyId,
    guestId: input.guestId,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    nightCount: Math.round(pricing.nightCount),
    nightlyPriceCentsSnapshot: Math.round(input.nightlyPriceCents),
    subtotalCents: Math.round(pricing.subtotalCents),
    feesCents: Math.round(pricing.feesCents),
    totalCents: Math.round(pricing.totalCents),
    currency: 'BRL',
    status: 'pending_payment',
    paymentMode: 'manual',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return ref.id
}