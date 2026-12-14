import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData,
} from 'firebase/firestore'
import { isServiceOrderStatus, type ServiceOrderStatus } from '@matsu/shared'

import { getFirebaseFirestore } from '@/lib/firebase/client'
import { getProperty } from '@/features/properties/api'
import type { ReservationRecord } from '@/features/reservations/types'

export type ServiceOrderRecord = {
  id: string
  propertyId: string
  reservationId: string
  type: 'cleaning'
  status: ServiceOrderStatus
  dueAt: string | null
  assignedOpsId: string | null
  propertyTitle?: string
  createdAt: unknown
  updatedAt?: unknown
  completedAt?: string | null
}

function mapOrder(id: string, data: DocumentData): ServiceOrderRecord {
  const statusRaw = data.status
  return {
    id,
    propertyId: String(data.propertyId ?? ''),
    reservationId: String(data.reservationId ?? ''),
    type: 'cleaning',
    status:
      typeof statusRaw === 'string' && isServiceOrderStatus(statusRaw)
        ? statusRaw
        : 'requested',
    dueAt: typeof data.dueAt === 'string' ? data.dueAt : null,
    assignedOpsId: typeof data.assignedOpsId === 'string' ? data.assignedOpsId : null,
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt,
    completedAt: typeof data.completedAt === 'string' ? data.completedAt : null,
  }
}

export async function createCleaningOrderForReservation(
  reservation: ReservationRecord,
): Promise<string> {
  const existing = await getDocs(
    query(
      collection(getFirebaseFirestore(), 'service_orders'),
      where('reservationId', '==', reservation.id),
    ),
  )
  if (!existing.empty) return existing.docs[0].id

  const ref = await addDoc(collection(getFirebaseFirestore(), 'service_orders'), {
    propertyId: reservation.propertyId,
    reservationId: reservation.id,
    type: 'cleaning',
    status: 'requested',
    dueAt: reservation.checkOut,
    assignedOpsId: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    completedAt: null,
  })
  return ref.id
}

export async function listOpenServiceOrders(): Promise<ServiceOrderRecord[]> {
  const snap = await getDocs(collection(getFirebaseFirestore(), 'service_orders'))
  const open = new Set(['requested', 'scheduled', 'assigned', 'in_progress'])
  const rows = snap.docs
    .map((d) => mapOrder(d.id, d.data()))
    .filter((o) => open.has(o.status))
    .sort((a, b) => (a.dueAt ?? '').localeCompare(b.dueAt ?? ''))
  return Promise.all(
    rows.map(async (o) => {
      const property = await getProperty(o.propertyId)
      return { ...o, propertyTitle: property?.title }
    }),
  )
}

export async function assignServiceOrder(
  orderId: string,
  opsId: string | null,
): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'service_orders', orderId), {
    assignedOpsId: opsId,
    status: opsId ? 'assigned' : 'requested',
    updatedAt: serverTimestamp(),
  })
}

export async function completeServiceOrder(orderId: string): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'service_orders', orderId), {
    status: 'completed',
    completedAt: new Date().toISOString(),
    updatedAt: serverTimestamp(),
  })
}