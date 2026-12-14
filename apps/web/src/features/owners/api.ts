import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
} from 'firebase/firestore'
import { createUserWithEmailAndPassword, getAuth, signOut } from 'firebase/auth'
import { deleteApp, initializeApp } from 'firebase/app'

import { getFirebaseFirestore } from '@/lib/firebase/client'
import { getFirebaseWebConfig } from '@/lib/firebase/env'

import type { OwnerInput, OwnerRecord, OwnerUpdateInput } from './types'

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function asBool(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function mapOwner(id: string, data: DocumentData): OwnerRecord {
  return {
    id,
    email: asString(data.email),
    displayName: asString(data.displayName) || asString(data.email),
    phone: asString(data.phone) || null,
    notes: asString(data.notes) || null,
    active: data.active === undefined ? true : asBool(data.active, true),
    payoutAccount:
      data.payoutAccount && typeof data.payoutAccount === 'object'
        ? {
            holderName: asString((data.payoutAccount as { holderName?: unknown }).holderName) || null,
            taxId: asString((data.payoutAccount as { taxId?: unknown }).taxId) || null,
            pixKey: asString((data.payoutAccount as { pixKey?: unknown }).pixKey) || null,
          }
        : null,
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt,
  }
}

async function countPropertiesForOwner(ownerId: string): Promise<number> {
  try {
    const snap = await getDocs(
      query(collection(getFirebaseFirestore(), 'properties'), where('ownerId', '==', ownerId)),
    )
    return snap.size
  } catch {
    return 0
  }
}

export async function listOwners(): Promise<OwnerRecord[]> {
  const snap = await getDocs(
    query(collection(getFirebaseFirestore(), 'users'), where('role', '==', 'owner')),
  )
  const owners = snap.docs.map((d) => mapOwner(d.id, d.data()))
  const withCounts = await Promise.all(
    owners.map(async (o) => ({
      ...o,
      propertyCount: await countPropertiesForOwner(o.id),
    })),
  )
  return withCounts.sort((a, b) =>
    a.displayName.localeCompare(b.displayName, 'pt-BR', { sensitivity: 'base' }),
  )
}

export async function getOwner(id: string): Promise<OwnerRecord | null> {
  const snap = await getDoc(doc(getFirebaseFirestore(), 'users', id))
  if (!snap.exists()) return null
  const data = snap.data()
  if (asString(data.role) !== 'owner') return null
  const owner = mapOwner(snap.id, data)
  owner.propertyCount = await countPropertiesForOwner(id)
  return owner
}

export async function createOwner(input: OwnerInput): Promise<string> {
  const config = getFirebaseWebConfig()
  if (!config) throw new Error('Firebase não configurado')

  const email = input.email.trim().toLowerCase()
  const password = input.password
  if (password.length < 6) throw new Error('Senha temporária deve ter ao menos 6 caracteres.')

  const secondary = initializeApp(config, `owner-create-${Date.now()}`)
  try {
    const cred = await createUserWithEmailAndPassword(getAuth(secondary), email, password)
    const uid = cred.user.uid
    await setDoc(doc(getFirebaseFirestore(), 'users', uid), {
      role: 'owner',
      email,
      displayName: input.displayName.trim(),
      phone: input.phone.trim() || null,
      notes: input.notes.trim() || null,
      active: input.active,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
    await signOut(getAuth(secondary))
    return uid
  } finally {
    await deleteApp(secondary)
  }
}

export async function updateOwner(id: string, input: OwnerUpdateInput): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'users', id), {
    displayName: input.displayName.trim(),
    phone: input.phone.trim() || null,
    notes: input.notes.trim() || null,
    active: input.active,
    updatedAt: serverTimestamp(),
  })
}

export async function deactivateOwner(id: string): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'users', id), {
    active: false,
    updatedAt: serverTimestamp(),
  })
}

export async function activateOwner(id: string): Promise<void> {
  await updateDoc(doc(getFirebaseFirestore(), 'users', id), {
    active: true,
    updatedAt: serverTimestamp(),
  })
}

/** Lightweight list for property form select (id + label). */
export async function listOwnerOptions(): Promise<Array<{ id: string; label: string }>> {
  const snap = await getDocs(
    query(collection(getFirebaseFirestore(), 'users'), where('role', '==', 'owner')),
  )
  return snap.docs
    .map((d) => ({ id: d.id, data: d.data() }))
    .filter((x) => x.data.active !== false)
    .map((x) => ({
      id: x.id,
      label: asString(x.data.displayName) || asString(x.data.email) || x.id,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'))
}
