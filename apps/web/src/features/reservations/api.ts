import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData,
} from 'firebase/firestore'
import {
  isPaymentMode,
  isReservationStatus,
  type ReservationStatus,
} from '@matsu/shared'

import { getFirebaseFirestore } from '@/lib/firebase/client'
import { createCleaningOrderForReservation } from '@/features/service-orders/api'
import { createLedgerForConfirmedReservation } from '@/features/ledger/api'
import { getProperty, listPropertiesForOwner } from '@/features/properties/api'

import type { ReservationRecord } from './types'

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function mapReservation(id: string, data: DocumentData): ReservationRecord {
  const statusRaw = data.status
  const paymentModeRaw = data.paymentMode
  return {
    id,
    propertyId: asString(data.propertyId),
    guestId: asString(data.guestId),
    checkIn: asString(data.checkIn),
    checkOut: asString(data.checkOut),
    nightCount: asNumber(data.nightCount),
    nightlyPriceCentsSnapshot: asNumber(data.nightlyPriceCentsSnapshot),
    subtotalCents: asNumber(data.subtotalCents),
    feesCents: asNumber(data.feesCents),
    totalCents: asNumber(data.totalCents),
    currency: 'BRL',
    status:
      typeof statusRaw === 'string' && isReservationStatus(statusRaw)
        ? statusRaw
        : 'pending_payment',
    paymentMode:
      typeof paymentModeRaw === 'string' && isPaymentMode(paymentModeRaw)
        ? paymentModeRaw
        : 'manual',
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt,
    confirmedAt: asString(data.confirmedAt) || null,
    confirmedBy: asString(data.confirmedBy) || null,
    cancelledAt: asString(data.cancelledAt) || null,
    cancellationReason: asString(data.cancellationReason) || null,
  }
}

async function enrichReservation(row: ReservationRecord): Promise<ReservationRecord> {
  const [prop, guest] = await Promise.all([
    getProperty(row.propertyId),
    getDoc(doc(getFirebaseFirestore(), 'users', row.guestId)),
  ])
  return {
    ...row,
    propertyTitle: prop?.title,
    guestEmail: guest.exists() ? asString(guest.data()?.email) : undefined,
  }
}

export async function listReservationsForAdmin(): Promise<ReservationRecord[]> {
  const snap = await getDocs(collection(getFirebaseFirestore(), 'reservations'))
  const rows = snap.docs.map((d) => mapReservation(d.id, d.data()))
  const enriched = await Promise.all(rows.map((r) => enrichReservation(r)))
  return enriched.sort((a, b) => {
    const aTime = a.checkIn
    const bTime = b.checkIn
    return bTime.localeCompare(aTime)
  })
}

export async function listReservationsForOwner(ownerId: string): Promise<ReservationRecord[]> {
  const properties = await listPropertiesForOwner(ownerId)
  const results: ReservationRecord[] = []
  for (const property of properties) {
    const snap = await getDocs(
      query(
        collection(getFirebaseFirestore(), 'reservations'),
        where('propertyId', '==', property.id),
      ),
    )
    for (const d of snap.docs) {
      results.push(
        await enrichReservation({
          ...mapReservation(d.id, d.data()),
          propertyTitle: property.title,
        }),
      )
    }
  }
  return results.sort((a, b) => b.checkIn.localeCompare(a.checkIn))
}

export async function getReservation(id: string): Promise<ReservationRecord | null> {
  const snap = await getDoc(doc(getFirebaseFirestore(), 'reservations', id))
  if (!snap.exists()) return null
  return enrichReservation(mapReservation(snap.id, snap.data()))
}

export async function confirmReservationManual(
  reservationId: string,
  adminUid: string,
): Promise<void> {
  const reservation = await getReservation(reservationId)
  if (!reservation) throw new Error('Reserva não encontrada.')
  if (reservation.status !== 'pending_payment' && reservation.status !== 'pending_approval') {
    throw new Error('Reserva não está aguardando confirmação.')
  }
  const property = await getProperty(reservation.propertyId)
  if (!property?.ownerId) throw new Error('Imóvel sem proprietário vinculado.')

  await updateDoc(doc(getFirebaseFirestore(), 'reservations', reservationId), {
    status: 'confirmed',
    confirmedAt: new Date().toISOString(),
    confirmedBy: adminUid,
    updatedAt: serverTimestamp(),
  })

  await createLedgerForConfirmedReservation({
    reservationId,
    propertyId: reservation.propertyId,
    ownerId: property.ownerId,
    totalCents: reservation.totalCents,
    adminUid,
  })
}

export async function cancelReservation(
  reservationId: string,
  reason: string,
): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'reservations', reservationId), {
    status: 'cancelled' satisfies ReservationStatus,
    cancelledAt: new Date().toISOString(),
    cancellationReason: reason.trim() || null,
    updatedAt: serverTimestamp(),
  })
}

export async function setReservationStatus(
  reservationId: string,
  status: Extract<ReservationStatus, 'checked_in' | 'checked_out'>,
): Promise<void> {
  const reservation = await getReservation(reservationId)
  if (!reservation) throw new Error('Reserva não encontrada.')

  await updateDoc(doc(getFirebaseFirestore(), 'reservations', reservationId), {
    status,
    updatedAt: serverTimestamp(),
  })

  if (status === 'checked_out') {
    await createCleaningOrderForReservation(reservation)
  }
}

export function datesOverlap(
  aIn: string,
  aOut: string,
  bIn: string,
  bOut: string,
): boolean {
  return aIn < bOut && bIn < aOut
}

export async function listBlockingReservations(propertyId: string): Promise<ReservationRecord[]> {
  const snap = await getDocs(
    query(
      collection(getFirebaseFirestore(), 'reservations'),
      where('propertyId', '==', propertyId),
    ),
  )
  const blocking = new Set(['pending_payment', 'confirmed', 'checked_in', 'pending_approval'])
  return snap.docs
    .map((d) => mapReservation(d.id, d.data()))
    .filter((r) => blocking.has(r.status))
}
