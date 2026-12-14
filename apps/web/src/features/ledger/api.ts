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
import { PLATFORM_COMMISSION_BPS, type LedgerEntryKind } from '@matsu/shared'

import { getFirebaseFirestore } from '@/lib/firebase/client'

export type LedgerRecord = {
  id: string
  reservationId: string
  propertyId: string
  ownerId: string
  kind: LedgerEntryKind
  amountCents: number
  currency: 'BRL'
  source: 'manual' | 'mercadopago'
  payoutMarked: boolean
  createdAt: unknown
  createdBy: string
}

function mapLedger(id: string, data: DocumentData): LedgerRecord {
  return {
    id,
    reservationId: String(data.reservationId ?? ''),
    propertyId: String(data.propertyId ?? ''),
    ownerId: String(data.ownerId ?? ''),
    kind: data.kind as LedgerEntryKind,
    amountCents: Number(data.amountCents ?? 0),
    currency: 'BRL',
    source: data.source === 'mercadopago' ? 'mercadopago' : 'manual',
    payoutMarked: data.payoutMarked === true,
    createdAt: data.createdAt ?? null,
    createdBy: String(data.createdBy ?? ''),
  }
}

export async function createLedgerForConfirmedReservation(input: {
  reservationId: string
  propertyId: string
  ownerId: string
  totalCents: number
  adminUid: string
}): Promise<void> {
  const commissionCents = Math.floor((input.totalCents * PLATFORM_COMMISSION_BPS) / 10_000)
  const ownerNetCents = input.totalCents - commissionCents

  const base = {
    reservationId: input.reservationId,
    propertyId: input.propertyId,
    ownerId: input.ownerId,
    currency: 'BRL' as const,
    source: 'manual' as const,
    payoutMarked: false,
    createdAt: serverTimestamp(),
    createdBy: input.adminUid,
  }

  await addDoc(collection(getFirebaseFirestore(), 'ledger_entries'), {
    ...base,
    kind: 'commission',
    amountCents: commissionCents,
  })
  await addDoc(collection(getFirebaseFirestore(), 'ledger_entries'), {
    ...base,
    kind: 'owner_net',
    amountCents: ownerNetCents,
  })
}

export async function listLedgerEntries(): Promise<LedgerRecord[]> {
  const snap = await getDocs(collection(getFirebaseFirestore(), 'ledger_entries'))
  return snap.docs.map((d) => mapLedger(d.id, d.data()))
}

export async function listLedgerForOwner(ownerId: string): Promise<LedgerRecord[]> {
  const snap = await getDocs(
    query(collection(getFirebaseFirestore(), 'ledger_entries'), where('ownerId', '==', ownerId)),
  )
  return snap.docs.map((d) => mapLedger(d.id, d.data()))
}

export async function markLedgerPayout(entryId: string, payoutMarked: boolean): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'ledger_entries', entryId), {
    payoutMarked,
    updatedAt: serverTimestamp(),
  })
}

export function sumLedgerByKind(
  entries: LedgerRecord[],
  kind: LedgerEntryKind,
): number {
  return entries
    .filter((e) => e.kind === kind)
    .reduce((sum, e) => sum + e.amountCents, 0)
}